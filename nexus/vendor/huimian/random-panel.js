import { availableTags, canonicalTag, colorFields, normalizeHex, randomFields, taggedOptions } from './part-tags.js';
import { generateRandomAvatar } from './random.js';

const storageKey = 'huimian:random-rules:v1';
const fieldGroups = [
  ['形象', ['presentation', 'rig', 'age', 'face', 'ears']],
  ['发型和五官', ['hair', 'brows', 'eyes', 'nose', 'mouth', 'markings', 'beard']],
  ['服装和饰品', ['collar', 'headwear', 'earrings', 'eyewear', 'backwear']],
  ['配色和背景', [...Object.keys(colorFields), 'backgroundMode']],
];
const fieldTitle = field => randomFields[field] ?? '通用标签（整张头像）';
const blankRule = () => ({ include: [], exclude: [], value: '' });
const hasRules = rule => rule.include.length > 0 || rule.exclude.length > 0 || Boolean(rule.value);

function make(tag, classes, label) {
  const element = document.createElement(tag);
  if (classes) element.className = classes;
  if (label) element.textContent = label;
  return element;
}

function restoreDraft() {
  const draft = { rules: new Map(), affinity: 0 };
  try {
    const saved = JSON.parse(localStorage.getItem(storageKey) ?? '{}');
    if (Number.isFinite(saved.affinity)) draft.affinity = saved.affinity;
    for (const field of ['general', ...Object.keys(randomFields)]) {
      if (!Object.hasOwn(saved, field)) continue;
      const rule = saved[field];
      if (!rule || typeof rule !== 'object') continue;
      const tags = key => Array.isArray(rule[key])
        ? [...new Set(rule[key].map(tag => canonicalTag(field, tag)).filter(Boolean))] : [];
      const value = Object.hasOwn(colorFields, field) ? normalizeHex(rule.value) :
        Object.hasOwn(taggedOptions, field) && Object.hasOwn(taggedOptions[field], rule.value) ? rule.value : '';
      const next = { include: tags('include'), exclude: tags('exclude'), value: value || '' };
      if (hasRules(next)) draft.rules.set(field, next);
    }
  } catch {
    // A missing or unreadable draft leaves the in-memory editor empty.
  }
  return draft;
}

export function bindRandomPanel(onGenerated) {
  const $ = selector => document.querySelector(selector);
  const dialog = $('#random-panel');
  const opener = $('#open-random-panel');
  const fieldInput = $('#random-field');
  const valueInput = $('#random-value');
  const hexInput = $('#random-hex');
  const picker = $('#random-color-picker');
  const search = $('#random-tag-search');
  const tagList = $('#random-tag-list');
  const ruleList = $('#random-rule-list');
  const errorBox = $('#random-errors');
  const clearButton = $('#clear-random-rules');
  const affinityInput = $('#random-affinity');
  const affinityValue = $('#random-affinity-value');
  const draft = restoreDraft();
  const { rules } = draft;
  affinityInput.value = draft.affinity;
  let mode = 'include';

  fieldInput.add(new Option(fieldTitle('general'), 'general'));
  for (const [label, fields] of fieldGroups) {
    const group = make('optgroup');
    group.label = label;
    for (const field of fields) group.append(new Option(fieldTitle(field), field));
    fieldInput.append(group);
  }

  function setErrors(messages, focus = false) {
    errorBox.hidden = messages.length === 0;
    errorBox.replaceChildren(...messages.map(message => make('p', '', message)));
    if (focus && messages.length) errorBox.focus();
  }

  function remember() {
    const draft = new Map();
    for (const [field, rule] of rules) {
      const value = Object.hasOwn(colorFields, field) ? normalizeHex(rule.value) ?? '' : rule.value;
      draft.set(field, { ...rule, value });
    }
    try {
      localStorage.setItem(storageKey, JSON.stringify({ ...Object.fromEntries(draft), affinity: affinityInput.valueAsNumber }));
    } catch {
      // This session can still use the form if local storage is unavailable.
    }
  }

  function update(field, change) {
    const rule = rules.get(field) ?? blankRule();
    change(rule);
    if (hasRules(rule)) rules.set(field, rule);
    else rules.delete(field);
    setErrors([]);
    remember();
    renderSummary();
  }

  function updateTagButton(button, rule) {
    const tag = button.dataset.tag;
    const selected = rule.include.includes(tag) ? 'include' : rule.exclude.includes(tag) ? 'exclude' : '';
    button.dataset.state = selected;
    button.setAttribute('aria-pressed', String(selected === mode));
    const prefix = selected === 'include' ? '命中' : selected === 'exclude' ? '排除' : '未选';
    button.setAttribute('aria-label', tag + '，' + prefix);
    button.firstElementChild.textContent = selected === 'include' ? '＋' : selected === 'exclude' ? '−' : '';
  }

  function renderTags() {
    const field = fieldInput.value;
    const term = search.value.normalize('NFKC').trim();
    const canonical = canonicalTag(field, term);
    const rule = rules.get(field) ?? blankRule();
    const groups = Object.entries(availableTags(field)).map(([kind, tags]) => [
      kind, tags.filter(tag => !term || tag.includes(term) || tag === canonical),
    ]).filter(([, tags]) => tags.length);
    tagList.replaceChildren();
    if (!groups.length) {
      tagList.append(make('p', 'random-empty', '没有找到相关标签。'));
      return;
    }
    for (const [kind, tags] of groups) {
      const group = make('div', 'random-tag-group');
      const title = make('span', 'random-tag-label', kind === 'specific' ? '专属标签' : '通用标签');
      const list = make('div', 'random-chips');
      list.setAttribute('role', 'group');
      list.setAttribute('aria-label', title.textContent);
      for (const tag of tags) {
        const button = make('button', 'random-chip');
        button.type = 'button';
        button.dataset.tag = tag;
        const sign = make('span', 'random-chip-sign');
        sign.setAttribute('aria-hidden', 'true');
        button.append(sign, make('span', '', tag));
        updateTagButton(button, rule);
        list.append(button);
      }
      group.append(title, list);
      tagList.append(group);
    }
  }

  function showField() {
    const field = fieldInput.value;
    const rule = rules.get(field) ?? blankRule();
    const color = Object.hasOwn(colorFields, field);
    $('#random-value-field').hidden = field === 'general' || color;
    $('#random-color-field').hidden = !color;
    if (color) {
      hexInput.value = rule.value.toUpperCase();
      picker.value = normalizeHex(rule.value) ?? '#569cd6';
    } else if (field !== 'general') {
      valueInput.replaceChildren(new Option('留空 · 自由随机', ''));
      for (const [id, label] of Object.entries(taggedOptions[field])) valueInput.add(new Option(label, id));
      valueInput.value = rule.value;
    }
    $('#random-scope-note').textContent = field === 'general'
      ? '每个命中标签都要出现在头像中。选「常规」会避开带「奇异」标签的配置。'
      : '本部件的专属标签和通用标签都可以用来筛选。';
    search.value = '';
    renderTags();
  }

  function renderSummary() {
    let selections = 0;
    ruleList.replaceChildren();
    for (const [field, rule] of rules) {
      const row = make('div', 'random-rule');
      const title = make('button', 'random-rule-title', fieldTitle(field));
      title.type = 'button';
      title.dataset.editRule = field;
      const list = make('div', 'random-rule-chips');
      function addChip(text, kind, key, value) {
        selections++;
        const chip = make('button', 'random-rule-chip');
        chip.type = 'button';
        Object.assign(chip.dataset, { ruleField: field, kind, key, value });
        chip.setAttribute('aria-label', '移除' + fieldTitle(field) + '的' + text);
        const cross = make('span', 'random-remove-sign', '×');
        cross.setAttribute('aria-hidden', 'true');
        chip.append(make('span', '', text), cross);
        list.append(chip);
      }
      if (rule.value) {
        const label = taggedOptions[field]?.[rule.value] ?? rule.value.toUpperCase();
        addChip(label, 'value', 'value', rule.value);
      }
      for (const tag of rule.include) addChip('命中 ' + tag, 'include', 'include', tag);
      for (const tag of rule.exclude) addChip('排除 ' + tag, 'exclude', 'exclude', tag);
      row.append(title, list);
      ruleList.append(row);
    }
    if (!selections) ruleList.append(make('p', 'random-empty', '还没有条件。可以直接生成，或先指定部件、颜色及标签。'));
    renderAffinity();
    $('#random-rule-status').textContent = selections ? '已设 ' + selections + ' 条条件' : '还没有条件';
    opener.setAttribute('aria-label', selections ? '随机生成，已设 ' + selections + ' 条条件' : '随机生成');
  }

  function renderAffinity() {
    const value = affinityInput.valueAsNumber;
    const display = value > 0 ? '+' + value : String(value).replace('-', '−');
    const description = value === 0 ? '无关联' : value > 0 ? '相关' : '相反';
    affinityValue.value = display;
    affinityInput.setAttribute('aria-valuetext', display + '，' + description);
    clearButton.disabled = !rules.size && value === 0;
  }

  function generate(completely) {
    const { config, issues } = completely ? generateRandomAvatar() :
      generateRandomAvatar(Object.fromEntries(rules), { affinity: affinityInput.valueAsNumber });
    if (!config) {
      setErrors(issues, true);
      return;
    }
    dialog.close();
    onGenerated(config, completely || rules.size === 0);
  }

  fieldInput.addEventListener('change', showField);
  valueInput.addEventListener('change', () => update(fieldInput.value, rule => { rule.value = valueInput.value; }));
  hexInput.addEventListener('input', () => {
    const color = normalizeHex(hexInput.value);
    if (color) picker.value = color;
    update(fieldInput.value, rule => { rule.value = color ?? hexInput.value.trim(); });
  });
  picker.addEventListener('input', () => {
    hexInput.value = picker.value.toUpperCase();
    update(fieldInput.value, rule => { rule.value = picker.value; });
  });
  search.addEventListener('input', renderTags);
  dialog.querySelectorAll('[name="random-tag-mode"]').forEach(input => input.addEventListener('change', () => {
    mode = input.value;
    const rule = rules.get(fieldInput.value) ?? blankRule();
    tagList.querySelectorAll('[data-tag]').forEach(button => updateTagButton(button, rule));
  }));
  tagList.addEventListener('click', event => {
    const button = event.target.closest('[data-tag]');
    if (!button) return;
    const { tag } = button.dataset;
    const field = fieldInput.value;
    update(field, rule => {
      const wasSelected = rule[mode].includes(tag);
      rule.include = rule.include.filter(value => value !== tag);
      rule.exclude = rule.exclude.filter(value => value !== tag);
      if (!wasSelected) rule[mode].push(tag);
    });
    updateTagButton(button, rules.get(field) ?? blankRule());
  });
  ruleList.addEventListener('click', event => {
    const edit = event.target.closest('[data-edit-rule]');
    if (edit) {
      fieldInput.value = edit.dataset.editRule;
      showField();
      fieldInput.focus();
      return;
    }
    const chip = event.target.closest('[data-rule-field]');
    if (!chip) return;
    const { ruleField, key, value } = chip.dataset;
    update(ruleField, rule => {
      if (key === 'value') rule.value = '';
      else rule[key] = rule[key].filter(entry => entry !== value);
    });
    if (fieldInput.value === ruleField) {
      if (key === 'value') showField();
      else renderTags();
    }
    const next = [...ruleList.querySelectorAll('[data-edit-rule]')].find(button => button.dataset.editRule === ruleField);
    (next || fieldInput).focus();
  });
  clearButton.addEventListener('click', () => {
    rules.clear();
    affinityInput.value = '0';
    remember();
    setErrors([]);
    showField();
    renderSummary();
    fieldInput.focus();
  });
  affinityInput.addEventListener('input', renderAffinity);
  affinityInput.addEventListener('change', remember);
  $('#random-form').addEventListener('submit', event => {
    event.preventDefault();
    generate(false);
  });
  // Enter in search edits the current label search rather than submitting the form.
  search.addEventListener('keydown', event => {
    if (event.key === 'Enter') event.preventDefault();
  });
  $('#random-completely').addEventListener('click', () => generate(true));
  $('#close-random-panel').addEventListener('click', () => dialog.close());
  dialog.addEventListener('close', () => opener.focus({ preventScroll: true }));
  opener.addEventListener('click', () => {
    setErrors([]);
    showField();
    renderSummary();
    dialog.showModal();
  });
  renderSummary();
}
