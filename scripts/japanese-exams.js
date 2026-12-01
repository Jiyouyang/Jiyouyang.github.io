(() => {
  'use strict';

  const { text, updateLabels } = window.JYStudy;
  const byId = id => document.getElementById(id);
  const storageKey = 'jy-japanese-exams-v1';
  const editor = byId('exam-editor');
  const form = byId('exam-form');
  const examInputs = form.querySelector('.exam-fields');
  const sectionList = byId('exam-sections');
  const importFile = byId('exam-file');
  const scoreFields = ['actual', 'estimate', 'max'];
  const countFields = ['questions', 'wrong', 'accuracy'];
  const examFields = ['title', 'date', 'level', ...scoreFields, ...countFields, 'source', 'sectionsComplete'];
  const sectionFields = ['name', ...scoreFields, ...countFields, 'topics', 'notes'];
  const empty = () => ({ version: 1, exams: [], studyNotes: [] });
  let data = empty();
  let selected = null;
  let editing = null;
  let temporary = false;
  let statusKey = '';
  let statusValues = {};

  function string(value, limit) {
    if (value == null) return '';
    if (typeof value !== 'string' || value.length > limit) throw new Error('text');
    return value.trim();
  }
  function number(value, whole = false) {
    if (value == null || value === '') return null;
    if (typeof value !== 'number' || !Number.isFinite(value) || value < 0 ||
        (whole && !Number.isSafeInteger(value))) throw new Error('number');
    return value;
  }
  function scores(record) {
    const actual = number(record.actual);
    const estimate = number(record.estimate);
    const max = number(record.max);
    if (max !== null && (actual > max || estimate > max)) throw new Error('score limit');
    return { actual, estimate, max };
  }
  function counts(value) {
    const questions = number(value.questions, true);
    const wrong = number(value.wrong, true);
    const accuracy = number(value.accuracy);
    if (questions !== null && wrong > questions) throw new Error('wrong count');
    if (accuracy > 100) throw new Error('accuracy');
    return { questions, wrong, accuracy };
  }
  function section(value) {
    const name = string(value.name, 120);
    if (!name) throw new Error('name');
    const topics = [...new Set((value.topics ?? []).map(topic => string(topic, 200)).filter(Boolean))];
    return { name, ...scores(value), ...counts(value), topics, notes: string(value.notes, 2000) };
  }
  function exam(value) {
    const title = string(value.title, 160);
    if (!title) throw new Error('title');
    const date = string(value.date, 10);
    if (date && (!/^\d{4}-\d{2}-\d{2}$/.test(date) || new Date(date).toISOString().slice(0, 10) !== date)) {
      throw new Error('date');
    }
    return {
      id: string(value.id, 100) || crypto.randomUUID(),
      title, date: date || null, level: string(value.level, 40), source: string(value.source, 400),
      ...scores(value), ...counts(value), sectionsComplete: value.sectionsComplete === true,
      sections: (value.sections ?? []).map(section)
    };
  }
  function studyNote(value) {
    const note = {
      topic: string(value.topic, 200), note: string(value.note, 2000), source: string(value.source, 400)
    };
    if (!note.topic && !note.note) throw new Error('empty note');
    return note;
  }
  function readData(value) {
    if (value.version !== 1 || !Array.isArray(value.exams) ||
        !(value.studyNotes === undefined || Array.isArray(value.studyNotes))) throw new Error('schema version');
    return { version: 1, exams: value.exams.map(exam), studyNotes: (value.studyNotes ?? []).map(studyNote) };
  }
  const published = readData(JSON.parse(byId('published-exams').textContent));
  const publishedEdition = 'n2-20261201';
  function signature({ id, ...record }) {
    return JSON.stringify(record);
  }
  function addPublished(records) {
    const ids = new Set(records.exams.map(item => item.id));
    const contents = new Set(records.exams.map(signature));
    const missing = published.exams.filter(item => !ids.has(item.id) && !contents.has(signature(item)));
    return { ...records, exams: [...missing, ...records.exams] };
  }
  function load() {
    const raw = localStorage.getItem(storageKey);
    if (raw === null) return addPublished(empty());
    const saved = JSON.parse(raw);
    const records = readData(saved);
    return saved.publishedEdition === publishedEdition ? records : addPublished(records);
  }
  try { data = load(); } catch { data = addPublished(empty()); temporary = true; }

  function latestData() {
    if (!temporary) {
      try { return load(); } catch { temporary = true; }
    }
    return data;
  }
  function store(next) {
    data = next;
    if (!temporary) {
      try { localStorage.setItem(storageKey, JSON.stringify({ ...next, publishedEdition })); } catch { temporary = true; }
    }
  }
  function status(key, values = {}) {
    statusKey = key;
    statusValues = values;
    renderStatus();
  }
  function renderStatus() {
    byId('tracker-message').textContent = [
      statusKey ? text(statusKey, statusValues) : '',
      temporary ? text('msg.temporary') : ''
    ].filter(Boolean).join(' ');
  }

  function content(tag, value, parent) {
    const element = document.createElement(tag);
    element.textContent = value ?? '';
    parent.append(element);
    return element;
  }
  function tableRow(body, cells) {
    const row = document.createElement('tr');
    for (const [index, value] of cells.entries()) {
      const cell = content(index === 0 ? 'th' : 'td', value, row);
      if (index === 0) cell.scope = 'row';
    }
    body.append(row);
    return row;
  }
  function countAccuracy(value) {
    if (value.questions > 0 && value.wrong !== null) return (value.questions - value.wrong) / value.questions;
    return value.accuracy == null ? null : value.accuracy / 100;
  }
  function percent(value) {
    if (value === null) return '';
    return new Intl.NumberFormat(document.documentElement.lang, { style: 'percent', maximumFractionDigits: 1 }).format(value);
  }
  function totals(sections) {
    if (!sections.length || sections.some(item => item.questions === null || item.wrong === null)) {
      return { questions: null, wrong: null };
    }
    return sections.reduce((sum, item) => ({
      questions: sum.questions + item.questions,
      wrong: sum.wrong + item.wrong
    }), { questions: 0, wrong: 0 });
  }
  function orderedExams() {
    return data.exams.slice().reverse().sort((a, b) => (b.date ?? '').localeCompare(a.date ?? ''));
  }
  function renderExams() {
    const body = byId('exam-rows');
    body.replaceChildren();
    for (const record of orderedExams()) {
      const counts = record.sectionsComplete && record.questions === null && record.wrong === null
        ? { ...totals(record.sections), accuracy: record.accuracy } : record;
      const title = [record.title, record.level].filter(Boolean).join(' · ');
      const row = tableRow(body, [
        '', record.date, record.actual, record.estimate, record.max, counts.questions, counts.wrong, percent(countAccuracy(counts))
      ]);
      const button = content('button', title, row.firstElementChild);
      button.type = 'button';
      button.className = 'exam-link';
      button.dataset.exam = record.id;
      button.setAttribute('aria-controls', 'exam-detail');
      button.setAttribute('aria-label', text('tracker.view') + ' · ' + title);
    }
    byId('exam-empty').hidden = data.exams.length > 0;
    byId('exam-history-scroll').hidden = !data.exams.length;
    byId('exam-export').disabled = data.exams.length === 0 && data.studyNotes.length === 0;
  }
  function renderDetail() {
    const record = data.exams.find(item => item.id === selected);
    byId('exam-detail').hidden = !record;
    if (!record) return;
    byId('detail-title').textContent = record.title;
    byId('detail-source').textContent = record.source ? text('tracker.source', { source: record.source }) : '';
    const body = byId('detail-rows');
    body.replaceChildren();
    for (const item of record.sections) {
      tableRow(body, [
        item.name, item.actual, item.estimate, item.max, item.questions, item.wrong, percent(countAccuracy(item)),
        item.topics.join(' · '), item.notes
      ]);
    }
  }
  function renderReview() {
    const counts = new Map();
    const addTopic = topic => counts.set(topic, (counts.get(topic) || 0) + 1);
    for (const record of data.exams) for (const item of record.sections) item.topics.forEach(addTopic);
    for (const item of data.studyNotes) if (item.topic) addTopic(item.topic);
    const topics = [...counts].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0], document.documentElement.lang));
    const weak = byId('weak-list');
    weak.replaceChildren();
    for (const [topic, count] of topics) content('li', text('topic.frequency', { topic, count }), weak);
    byId('weak-empty').hidden = topics.length > 0;

    const notes = byId('study-note-list');
    notes.replaceChildren();
    byId('study-notes').hidden = !data.studyNotes.length;
    for (const item of data.studyNotes) {
      content('li', [item.topic, item.note, item.source && text('tracker.source', { source: item.source })].filter(Boolean).join(' · '), notes);
    }

    const scored = orderedExams().find(record => record.sections.some(item => (countAccuracy(item) ?? 1) < 1));
    const weakest = scored?.sections
      .filter(item => countAccuracy(item) !== null)
      .sort((a, b) => countAccuracy(a) - countAccuracy(b))[0];
    const separator = document.documentElement.lang === 'en' ? ', ' : '、';
    const target = topics.slice(0, 3).map(([topic]) => topic).join(separator) || weakest?.name;
    const plan = byId('review-plan');
    plan.replaceChildren();
    byId('plan-basis').textContent = topics.length ? text('plan.topicBasis') : weakest
      ? text('plan.sectionBasis', { exam: scored.title, section: weakest.name, rate: percent(countAccuracy(weakest)) }) : text('plan.empty');
    if (target) {
      content('li', text('plan.day1', { topic: target }), plan);
      content('li', text('plan.day3', { topic: target }), plan);
      content('li', text('plan.day7'), plan);
    } else {
      content('li', text('plan.collect'), plan);
    }
  }
  function render() {
    renderExams();
    renderDetail();
    renderReview();
    renderStatus();
  }

  function input(label, name, type, options = {}) {
    const wrap = document.createElement('label');
    const title = content('span', '', wrap);
    title.dataset.i18n = 'field.' + label;
    const control = document.createElement(type === 'textarea' ? 'textarea' : 'input');
    control.name = name;
    if (type !== 'textarea') control.type = type;
    Object.assign(control, options);
    wrap.append(control);
    return wrap;
  }
  function addSection(value = {}) {
    const row = document.createElement('fieldset');
    row.className = 'exam-fields exam-section';
    content('legend', '', row).dataset.i18n = 'field.section';
    row.append(input('section', 'name', 'text', { required: true, maxLength: 120 }));
    for (const key of [...scoreFields, 'questions', 'wrong']) {
      row.append(input(key, key, 'number', { min: '0', step: scoreFields.includes(key) ? 'any' : '1' }));
    }
    row.append(input('accuracyInput', 'accuracy', 'number', { min: '0', max: '100', step: 'any' }));
    const topics = input('topics', 'topics', 'textarea', { rows: 3, maxLength: 2000 });
    topics.classList.add('exam-wide');
    topics.querySelector('textarea').dataset.i18nPlaceholder = 'editor.topicHint';
    const notes = input('notes', 'notes', 'textarea', { rows: 3, maxLength: 2000 });
    notes.classList.add('exam-wide');
    row.append(topics, notes);
    const remove = content('button', '', row);
    remove.type = 'button';
    remove.className = 'study-button';
    remove.dataset.i18n = 'editor.removeSection';
    remove.addEventListener('click', () => { row.remove(); byId('section-add').focus(); });
    for (const key of sectionFields) {
      row.querySelector('[name="' + key + '"]').value = key === 'topics' ? (value.topics ?? []).join('\n') : value[key] ?? '';
    }
    sectionList.append(row);
    updateLabels(row);
    return row;
  }
  function openEditor(record) {
    editing = record?.id ?? null;
    for (const key of examFields) {
      const control = examInputs.querySelector('[name="' + key + '"]');
      if (control.type === 'checkbox') control.checked = record?.[key] === true;
      else control.value = record?.[key] ?? '';
    }
    sectionList.replaceChildren();
    for (const item of record?.sections ?? []) addSection(item);
    byId('exam-delete').hidden = !record;
    byId('editor-message').textContent = '';
    byId('editor-title').dataset.i18n = record ? 'tracker.edit' : 'tracker.add';
    updateLabels(editor);
    editor.showModal();
  }
  function fieldValue(control) {
    if (control.type === 'checkbox') return control.checked;
    if (control.type === 'number') return control.value === '' ? null : control.valueAsNumber;
    if (control.name === 'topics') return control.value.split('\n');
    return control.value;
  }
  form.addEventListener('submit', event => {
    event.preventDefault();
    const examRecord = { id: editing };
    for (const key of examFields) examRecord[key] = fieldValue(examInputs.querySelector('[name="' + key + '"]'));
    examRecord.sections = [...sectionList.children].map(row =>
      Object.fromEntries(sectionFields.map(key => [key, fieldValue(row.querySelector('[name="' + key + '"]'))])));
    let saved;
    try { saved = exam(examRecord); } catch {
      byId('editor-message').textContent = text('msg.invalid');
      return;
    }
    const next = latestData();
    next.exams = [...next.exams.filter(item => item.id !== saved.id), saved];
    store(next);
    selected = saved.id;
    status(temporary ? '' : 'msg.saved');
    editor.close();
    render();
  });

  byId('exam-add').addEventListener('click', () => openEditor());
  byId('exam-edit').addEventListener('click', () => openEditor(data.exams.find(item => item.id === selected)));
  byId('exam-cancel').addEventListener('click', () => editor.close());
  byId('section-add').addEventListener('click', () => addSection().querySelector('[name="name"]').focus());
  byId('exam-delete').addEventListener('click', () => {
    if (!editing || !window.confirm(text('editor.confirm'))) return;
    const next = latestData();
    next.exams = next.exams.filter(item => item.id !== editing);
    store(next);
    selected = null;
    status('msg.deleted');
    editor.close();
    render();
  });
  byId('exam-rows').addEventListener('click', event => {
    const button = event.target.closest('button[data-exam]');
    if (!button) return;
    selected = button.dataset.exam;
    renderDetail();
    const heading = byId('detail-title');
    heading.tabIndex = -1;
    heading.focus();
  });
  byId('exam-import').addEventListener('click', () => importFile.click());
  importFile.addEventListener('change', async () => {
    const file = importFile.files[0];
    importFile.value = '';
    if (!file) return;
    let imported;
    try {
      if (file.size > 2_000_000) throw new Error('import size');
      imported = readData(JSON.parse(await file.text()));
    } catch {
      status('msg.badImport');
      return;
    }
    const next = latestData();
    const ids = new Set(next.exams.map(item => item.id));
    const knownExams = new Set(next.exams.map(signature));
    const knownNotes = new Set(next.studyNotes.map(item => JSON.stringify(item)));
    let exams = 0, notes = 0;
    for (const item of imported.exams) {
      const key = signature(item);
      if (ids.has(item.id) || knownExams.has(key)) continue;
      ids.add(item.id);
      knownExams.add(key);
      next.exams.push(item);
      exams++;
    }
    for (const item of imported.studyNotes) {
      const key = JSON.stringify(item);
      if (knownNotes.has(key)) continue;
      knownNotes.add(key);
      next.studyNotes.push(item);
      notes++;
    }
    store(next);
    status('msg.imported', { exams, notes });
    render();
  });
  byId('exam-export').addEventListener('click', () => {
    const url = URL.createObjectURL(new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' }));
    const link = document.createElement('a');
    link.href = url;
    link.download = 'japanese-mock-exams.json';
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  });
  window.addEventListener('storage', event => {
    if (!temporary && (event.key === storageKey || event.key === null)) {
      data = latestData();
      render();
    }
  });
  new MutationObserver(render).observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] });
  render();
})();
