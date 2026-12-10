/* Live previews for the admin panel. They reuse the website's own styles.css, so what you see here is what visitors will see. */
(function () {
  if (!window.CMS) return;
  var h = window.h, C = window.createClass;
  var js = function (v) { return v && v.toJS ? v.toJS() : v; };
  var get = function (entry, key, d) { var v = entry.getIn(['data', key]); return v == null || v === '' ? d : js(v); };
  var day = function (s) { return String(s || '').slice(0, 10); };
  var safe = function (render) {      // never break the editor if a preview fails
    return C({ render: function () {
      try { return render.call(this); }
      catch (e) { return h('div', { style: { padding: 20, fontFamily: 'sans-serif' } }, 'Preview is not available for this entry.'); }
    } });
  };
  var chips = function (tags) { return (tags || []).map(function (t, i) { return h('span', { className: 'chip', key: i }, t); }); };

  /* ---------- Website: home + about + projects + blog in one scrollable preview ---------- */
  CMS.registerPreviewTemplate('site', safe(function () {
    var e = this.props.entry, getAsset = this.props.getAsset;
    var name = get(e, 'name', 'Your name'), tagline = get(e, 'tagline', ''), roles = get(e, 'roles', []);
    var banner = get(e, 'announcement', ''), photo = get(e, 'photo', '');
    var stats = get(e, 'stats', []), skills = get(e, 'skills', []), timeline = get(e, 'timeline', []);
    var projects = get(e, 'projects', []), socials = get(e, 'socials', []), cds = get(e, 'countdowns', []);
    var posts = (get(e, 'posts', []) || []).slice().sort(function (a, b) { return String(b.date).localeCompare(String(a.date)); });
    var postWidgets = this.props.widgetsFor('posts');
    var tools = e.getIn(['data', 'showTools']) !== false;

    var hero = h('section', { className: 'hero' },
      h('div', {},
        h('div', { className: 'eyebrow' }, 'Welcome to my personal website'),
        h('h1', {}, 'Hello, I\u2019m ', h('span', { className: 'gradient' }, name)),
        h('p', { className: 'typed' }, roles[0] || ''),
        h('p', { className: 'lead' }, tagline),
        h('a', { className: 'button' }, 'More about me'), ' ', h('a', { className: 'button secondary' }, 'Read my blog')),
      photo ? h('img', { className: 'avatar', src: getAsset(photo).toString(), alt: '' }) : h('div', { className: 'avatar' }, String(name).charAt(0).toUpperCase()));

    var allStats = [{ value: posts.filter(function (p) { return !p.draft; }).length, label: 'Blog posts' }, { value: socials.length, label: 'Social links' }].concat(stats);
    var statsEl = h('section', { className: 'stats' }, allStats.map(function (s, i) { return h('div', { className: 'stat', key: i }, h('b', {}, s.value), h('span', {}, s.label)); }));

    var toolsEl = tools ? h('section', {}, h('h2', { className: 'section-title' }, 'Handy tools'),
      h('div', { className: 'panel' }, h('b', {}, 'Focus timer \u00b7 Attendance \u00b7 Countdown'),
        h('p', { className: 'muted' }, cds.length ? cds.map(function (c) { return c.title + ' (' + day(c.date) + ')'; }).join('  \u2022  ') : 'No shared countdowns yet. Visitors can add their own.'))) : null;

    var projEl = projects.length ? h('section', {}, h('h2', { className: 'section-title' }, 'Projects'),
      h('div', { className: 'grid' }, projects.map(function (p, i) {
        return h('article', { className: 'card', key: i },
          p.image ? h('img', { className: 'cover', src: getAsset(p.image).toString(), alt: '' }) : null,
          h('h3', {}, p.title), h('p', { className: 'muted' }, p.description), h('div', {}, chips(p.tags)),
          p.link ? h('a', { className: 'button' }, 'View project \u2197') : null); }))) : null;

    var skillEl = skills.length ? h('section', {}, h('h2', { className: 'section-title' }, 'Skills'),
      h('div', { className: 'panel' }, skills.map(function (s, i) {
        return h('div', { className: 'skill in', key: i }, h('div', {}, h('span', {}, s.name), h('span', {}, s.level + '%')),
          h('div', { className: 'bar' }, h('i', { style: { width: Math.min(100, +s.level || 0) + '%' } }))); }))) : null;

    var tlEl = timeline.length ? h('section', {}, h('h2', { className: 'section-title' }, 'Journey'),
      h('div', { className: 'timeline' }, timeline.map(function (t, i) {
        return h('div', { className: 't-item', key: i }, h('div', { className: 'post-date' }, t.year), h('h3', {}, t.title), h('p', { className: 'muted' }, t.text)); }))) : null;

    var blogCards = postWidgets.map(function (p, i) {
      var d = js(p.get('data')) || {};
      return h('article', { className: 'card', key: i, style: d.draft ? { opacity: 0.55 } : null },
        h('div', { className: 'post-date' }, day(d.date) + (d.draft ? ' \u00b7 DRAFT (hidden on the website)' : '')),
        h('h3', {}, d.title || 'Untitled'),
        h('div', {}, chips(d.tags)),
        h('div', { className: 'post-body' }, p.getIn(['widgets', 'body'])));
    });
    var blogEl = h('section', {}, h('h2', { className: 'section-title' }, 'Blog'), h('div', { className: 'grid' }, blogCards));

    return h('div', {},
      banner ? h('div', { className: 'banner' }, banner) : null,
      h('main', { className: 'wrap' }, hero, statsEl, toolsEl, projEl, skillEl,
        h('h2', { className: 'section-title' }, get(e, 'aboutTitle', 'About Me')),
        h('section', { className: 'panel post-body' }, this.props.widgetFor('aboutText')), tlEl, blogEl));
  }));

  /* ---------- Weekly routine slot ---------- */
  CMS.registerPreviewTemplate('routine', safe(function () {
    var e = this.props.entry;
    return h('main', { className: 'wrap' },
      h('div', { className: 'eyebrow' }, get(e, 'day', 'Day')),
      h('h1', {}, get(e, 'subject', 'Subject')),
      h('div', { className: 'rt-slot', style: { display: 'inline-block', minWidth: 200, padding: '10px 14px', border: '1px solid var(--line)', borderRadius: 10, background: 'var(--sheet)' } },
        h('b', { style: { color: 'var(--accent)' } }, get(e, 'event_time', '--:--')),
        h('div', {}, get(e, 'subject', '')),
        h('small', { className: 'muted' }, 'Telegram reminder at ' + get(e, 'notify_time', '--:--'))),
      h('div', { className: 'panel post-body', style: { marginTop: 20 } }, this.props.widgetFor('body')));
  }));

  /* ---------- Reminders ---------- */
  CMS.registerPreviewTemplate('reminders', safe(function () {
    var items = get(this.props.entry, 'items', []);
    return h('main', { className: 'wrap' }, h('div', { className: 'eyebrow' }, 'Never miss a thing'), h('h1', {}, 'Reminders'),
      items.length ? items.map(function (r, i) {
        return h('div', { className: 'card', key: i, style: { display: 'flex', gap: 14, marginBottom: 12, opacity: r.active === false ? .5 : 1 } },
          h('div', { style: { fontSize: '1.6rem' } }, r.icon || '\u23f0'),
          h('div', {}, h('b', {}, r.title), h('div', { className: 'muted', style: { whiteSpace: 'pre-line' } }, r.message || ''),
            h('div', { className: 'post-date' }, (r.repeat === 'weekly' ? 'Every ' + (r.days || []).join(', ') : day(r.date)) + ' \u00b7 ' + (r.time || '--:--') + (r.active === false ? ' \u00b7 paused' : ''))));
      }) : h('p', { className: 'muted' }, 'No reminders yet.'));
  }));

  CMS.registerPreviewStyle('/styles.css');
  CMS.registerPreviewStyle('body{margin:0}', { raw: true });

  /* ---------- Handy links in the admin header ---------- */
  var links = [['site', 'View website', '/'], ['att', 'Attendance tracker', '/attendance-cloud.html'], ['rt', 'Routine page', '/routine.html']];
  links.forEach(function (l) {
    try { CMS.registerAdditionalLink({ id: l[0], title: l[1], data: l[2], options: { icon: 'page' } }); } catch (e) { /* older Decap: ignore */ }
  });
})();
