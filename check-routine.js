const fs = require('fs');
const path = require('path');

const WINDOW_MINUTES = 60;          // how late (after notify_time) a run may still send (safe: duplicates are blocked below)
const SENT_DIR = path.join(__dirname, '.sent');   // markers of already-sent reminders (kept between runs via Actions cache)
// Master on/off switches (admin panel: Telegram on/off). Missing file or value = ON.
let SWITCH = {};
try { SWITCH = JSON.parse(fs.readFileSync(path.join(__dirname, 'notifications.json'), 'utf8')); } catch (e) {}
const ON = key => SWITCH[key] !== false;
const FORCE_TEST = process.env.FORCE_TEST === 'true';
const FORCE_ATTENDANCE = process.env.FORCE_ATTENDANCE === 'true';   // manual test: send the attendance report right now
const ATTENDANCE_AT = 15 * 60;                                    // Wednesday 15:00 Dhaka time (same safe window as routines)

// Current time in Bangladesh
const formatter = new Intl.DateTimeFormat('en-US', {
  timeZone: 'Asia/Dhaka', hourCycle: 'h23', hour: '2-digit', minute: '2-digit', weekday: 'long'
});
const parts = formatter.formatToParts(new Date());
const dateStr = new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Dhaka' }).format(new Date()); // YYYY-MM-DD
const currentHour = parseInt(parts.find(p => p.type === 'hour').value, 10) % 24;
const currentMinute = parseInt(parts.find(p => p.type === 'minute').value, 10);
const todayDayName = parts.find(p => p.type === 'weekday').value;
const currentMinutes = currentHour * 60 + currentMinute;

function parseTimeToMinutes(value) {
  const s = String(value).replace(/["']/g, '').trim();
  if (/^\d{5,}$/.test(s)) {                       // seconds, e.g. 54600
    const t = parseInt(s, 10);
    return Math.floor(t / 3600) * 60 + Math.floor((t % 3600) / 60);
  }
  if (/[:.]/.test(s)) {                           // 15:10 or 15.10
    const [h, m] = s.split(/[:.]/);
    return parseInt(h, 10) * 60 + parseInt(m, 10);
  }
  if (/^\d+$/.test(s)) {                          // 1510
    const p = s.padStart(4, '0');
    return parseInt(p.slice(0, 2), 10) * 60 + parseInt(p.slice(2), 10);
  }
  return null;
}

async function sendTelegramMessage(text) {
  const token = process.env.TELEGRAM_TOKEN;
  const chatId = process.env.TELEGRAM_CHAT_ID;
  if (!token || !chatId) {
    console.error('Missing TELEGRAM_TOKEN or TELEGRAM_CHAT_ID (check repo Settings > Secrets and variables > Actions).');
    process.exit(1);
  }
  // HTML ফরম্যাট ব্যবহার করা হচ্ছে যাতে বোল্ড ট্যাগ কাজ করে
const res = await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ chat_id: chatId, text: text, parse_mode: 'HTML' }) // 🌟 এখানে parse_mode: 'HTML' যোগ করা হলো
});
  const body = await res.text();
  if (!res.ok) {
    console.error(`Telegram rejected the message (HTTP ${res.status}): ${body}`);
    process.exit(1);
  }
  console.log('Message sent successfully!', body);
}

async function checkRoutine() {
  console.log(`Dhaka time now: ${todayDayName} ${currentHour}:${String(currentMinute).padStart(2, '0')}`);

  if (FORCE_TEST) {
    await sendTelegramMessage('✅ Test from GitHub Actions: secrets and workflow are working.');
    return;
  }

  fs.mkdirSync(SENT_DIR, { recursive: true });
  for (const m of fs.readdirSync(SENT_DIR)) {      // drop markers from previous days
    if (!m.startsWith(dateStr)) fs.unlinkSync(path.join(SENT_DIR, m));
  }

  if (!ON('routineEnabled')) { console.log('Routine notifications are OFF (notifications.json).'); return; }
  const routinePath = path.join(__dirname, '_routine');
  if (!fs.existsSync(routinePath)) { console.log('No _routine folder.'); return; }

  const files = fs.readdirSync(routinePath).filter(f => f.toLowerCase().includes(todayDayName.toLowerCase()));
  if (!files.length) { console.log(`No routine file for ${todayDayName}.`); return; }

  for (const file of files) {                       // every file for today, e.g. wednesday.md AND wednesday-1.md
    console.log(`--- ${file}`);
    const content = fs.readFileSync(path.join(routinePath, file), 'utf8').replace(/\r/g, '');
    const frontmatter = content.split('---')[1];
    if (!frontmatter) { console.log('No frontmatter found.'); continue; }

    const get = key => (frontmatter.match(new RegExp(`${key}:\\s*"?([^"\\n]+)"?`)) || [])[1];
    const subject = get('subject'), rawEvent = get('event_time'), rawNotify = get('notify_time');
    if (!subject || !rawEvent || !rawNotify) { console.log('Missing subject/event_time/notify_time.'); continue; }

    const notifyFlag = (get('notify') || '').trim().toLowerCase();
    if (notifyFlag === 'false') { console.log('This slot has notifications OFF, skipping.'); continue; }
    const notifyMinutes = parseTimeToMinutes(rawNotify);
    const eventMinutes = parseTimeToMinutes(rawEvent);
    if (notifyMinutes === null) { console.log(`Could not parse notify_time: ${rawNotify}`); continue; }

    const diff = currentMinutes - notifyMinutes;
    console.log(`notify_time=${rawNotify} (${notifyMinutes} min), now=${currentMinutes} min, diff=${diff}`);

    const marker = path.join(SENT_DIR, `${dateStr}__${file}__${rawNotify.trim()}`.replace(/[^\w.-]/g, '_'));
    if (fs.existsSync(marker)) { console.log('Already sent today, skipping.'); continue; }

    if (diff >= 0 && diff <= WINDOW_MINUTES) {
      const pad = n => String(n).padStart(2, '0');
      const shown = eventMinutes === null ? rawEvent.trim()
        : `${pad(Math.floor(eventMinutes / 60))}:${pad(eventMinutes % 60)}`;
      // Details বা Body অংশটুকু বের করা
const body = content.split('---')[2] ? content.split('---')[2].trim() : "";

// মেসেজটি সুন্দর করে সাজানো
let messageText = `🔔 <b>Routine Reminder</b>\n\n`;
messageText += `আজকে তোমার এই প্রাইভেট রুটিন আছে:\n\n`;
messageText += `📚 <b>বিষয়:</b> ${subject.trim()}\n`;
messageText += `⏰ <b>সময়:</b> ${shown}\n`;

// যদি বিস্তারিত কিছু লেখা থাকে, তবে সেটাও যোগ হবে
if (body) {
    messageText += `\n📝 <b>বিস্তারিত:</b>\n${body}`;
}

await sendTelegramMessage(messageText);
      fs.writeFileSync(marker, new Date().toISOString());
      if (process.env.GITHUB_OUTPUT) fs.appendFileSync(process.env.GITHUB_OUTPUT, 'sent=true\n');
    } else {
      console.log('Outside notification window, nothing to send.');
    }
  }
}

// ===== Custom reminders (reminders.json) — separate from the routine =====
const h = t => String(t ?? '').replace(/[&<>]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]));
async function checkReminders() {
  if (FORCE_TEST) return;
  if (!ON('remindersEnabled')) { console.log('Reminders notifications are OFF (notifications.json).'); return; }
  let list = [];
  try { list = JSON.parse(fs.readFileSync(path.join(__dirname, 'reminders.json'), 'utf8')).items || []; }
  catch (e) { console.log('No reminders.json (or unreadable) — skipping reminders.'); return; }
  fs.mkdirSync(SENT_DIR, { recursive: true });
  const crypto = require('crypto');
  for (const r of list) {
    if (!r || r.active === false || !r.title) continue;
    const when = parseTimeToMinutes(r.time);
    if (when === null) continue;
    const today = r.repeat === 'weekly'
      ? (r.days || []).some(d => String(d).toLowerCase() === todayDayName.toLowerCase())
      : String(r.date || '').slice(0, 10) === dateStr;
    if (!today) continue;
    const diff = currentMinutes - when;
    const id = crypto.createHash('md5').update(`${r.title}|${r.time}`).digest('hex').slice(0, 10);
    const marker = path.join(SENT_DIR, `${dateStr}__reminder__${id}`);
    console.log(`reminder "${r.title}" at ${r.time}: diff=${diff}`);
    if (fs.existsSync(marker)) { console.log('Already sent today, skipping.'); continue; }
    if (diff >= 0 && diff <= WINDOW_MINUTES) {
      const pad = n => String(n).padStart(2, '0');
      let text = `${h(r.icon || '⏰')} <b>Reminder</b>\n\n📌 <b>${h(r.title)}</b>\n🕐 ${pad(Math.floor(when / 60))}:${pad(when % 60)}`;
      if (r.message && String(r.message).trim()) text += `\n\n${h(String(r.message).trim())}`;
      await sendTelegramMessage(text);
      fs.writeFileSync(marker, new Date().toISOString());
      if (process.env.GITHUB_OUTPUT) fs.appendFileSync(process.env.GITHUB_OUTPUT, 'sent=true\n');
    }
  }
}

// ===== Weekly attendance report (every Wednesday, 3:00 PM Dhaka) =====
async function fetchAttendance() {
  const url = process.env.SUPABASE_URL, key = process.env.SUPABASE_KEY;
  if (!url || !key) throw new Error('Missing SUPABASE_URL or SUPABASE_KEY (add them in repo Settings > Secrets and variables > Actions).');
  const headers = { apikey: key };
  if (!key.startsWith('sb_')) headers.Authorization = `Bearer ${key}`;
  const res = await fetch(`${url}/rest/v1/attendance_state?id=eq.1&select=data`, { headers });
  if (!res.ok) throw new Error(`Supabase error (${res.status})`);
  const rows = await res.json();
  if (!rows.length) throw new Error('No attendance data yet.');
  return { start: '2026-09-24', target: 75, baseAtt: 0, baseTot: 0, marks: {}, holidays: {}, ...rows[0].data };
}

// Same maths as the Telegram /status worker, so both always agree
function attendanceMessage(S, title) {
  const [yy, mm, dd] = dateStr.split('-').map(Number);
  const today = new Date(yy, mm - 1, dd);
  const key = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  const parse = k => { const [a, b, c] = k.split('-').map(Number); return new Date(a, b - 1, c); };
  const isOff = d => d.getDay() === 5 || d.getDay() === 6 || S.holidays[key(d)] !== undefined;

  let att = +S.baseAtt || 0, tot = +S.baseTot || 0;
  const tk = key(today);
  for (let d = parse(S.start); d <= today; d.setDate(d.getDate() + 1)) {
    if (isOff(d)) continue;
    const k = key(d), m = S.marks[k];
    if (k === tk && !m) continue;                   // today not marked yet: don't count it
    tot++; if (m === 'p') att++;
  }

  const pct = tot ? att / tot * 100 : 0, T = (+S.target || 75) / 100;
  let tip;
  if (!tot) tip = 'No days counted yet.';
  else if (pct / 100 >= T) {
    const k = Math.floor(att / T - tot + 1e-9);
    tip = k > 0 ? `🎯 You can miss <b>${k}</b> more day${k > 1 ? 's' : ''} and stay at ${S.target}%.` : `🎯 Right at your ${S.target}% target — don't miss a day!`;
  } else if (T >= 1) tip = '⚠️ Target is 100% — one absence is permanent.';
  else { const x = Math.ceil((T * tot - att) / (1 - T) - 1e-9); tip = `⚠️ Attend the next <b>${x}</b> day${x > 1 ? 's' : ''} in a row to reach ${S.target}%.`; }

  const todayMark = isOff(today) ? 'No class today' : S.marks[tk] === 'p' ? 'Present ✓' : S.marks[tk] === 'a' ? 'Absent' : 'Not marked yet';
  return `• <b>${title}</b>\n\n🟢 Present: ${att}\n🔴 Absent: ${tot - att}\n○ Total: ${tot}\n⚫️ Today: ${todayMark}\n\n📈 <b>Percentage: ${pct.toFixed(1)}%</b>\n${tip}`;
}

async function checkWeeklyAttendance() {
  if (FORCE_TEST) return;
  if (!FORCE_ATTENDANCE && !ON('attendanceReportEnabled')) { console.log('Weekly attendance report is OFF (notifications.json).'); return; }
  fs.mkdirSync(SENT_DIR, { recursive: true });
  const marker = path.join(SENT_DIR, `${dateStr}__attendance-weekly`);
  if (!FORCE_ATTENDANCE) {
    if (todayDayName !== 'Wednesday') return;
    if (fs.existsSync(marker)) { console.log('Weekly attendance already sent today, skipping.'); return; }
    const diff = currentMinutes - ATTENDANCE_AT;
    console.log(`weekly attendance: diff=${diff}`);
    if (!(diff >= 0 && diff <= WINDOW_MINUTES)) { console.log('Outside the Wednesday 3 PM window.'); return; }
  }
  try {
    const S = await fetchAttendance();
    await sendTelegramMessage(attendanceMessage(S, FORCE_ATTENDANCE ? 'Attendance Report (test)' : 'Weekly Attendance Report'));
  } catch (e) { console.error('Weekly attendance failed:', e.message); return; }   // never break the routine reminders
  if (!FORCE_ATTENDANCE) {                                                      // a manual test must not block Wednesday's real message
    fs.writeFileSync(marker, new Date().toISOString());
    if (process.env.GITHUB_OUTPUT) fs.appendFileSync(process.env.GITHUB_OUTPUT, 'sent=true\n');
  }
}

checkRoutine().then(checkReminders).then(checkWeeklyAttendance);
