(() => {
  'use strict';

  const { text, updateLabels } = window.JYStudy;
  const root = document.documentElement;
  const level = document.getElementById('score-level');
  const sections = document.getElementById('score-sections');
  const total = document.getElementById('score-total');
  const sectionTemplate = document.getElementById('score-section-template');
  const rowTemplate = document.getElementById('score-row-template');
  const drafts = new Map();

  function markInvalid(input, invalid) {
    if (invalid) input.setAttribute('aria-invalid', 'true');
    else input.removeAttribute('aria-invalid');
  }

  function readRow(row) {
    const [questions, wrong] = row.querySelectorAll('input');
    const q = questions.valueAsNumber;
    const w = wrong.valueAsNumber;
    const invalidQuestions = questions.validity.badInput ||
      (questions.value !== '' && (!Number.isSafeInteger(q) || q < 1));
    const invalidWrong = wrong.validity.badInput ||
      (wrong.value !== '' && (!Number.isSafeInteger(w) || w < 0 ||
        (Number.isSafeInteger(q) && q >= 1 && w > q)));

    markInvalid(questions, invalidQuestions);
    markInvalid(wrong, invalidWrong);
    wrong.setCustomValidity(invalidWrong ? text('score.invalid') : '');
    row.querySelector('.score-error').hidden = !(invalidQuestions || invalidWrong);

    if (invalidQuestions || invalidWrong || questions.value === '' || wrong.value === '') return null;
    return { questions: q, wrong: w };
  }

  function scoreText(value, max) {
    const formatted = value === null ? '—' :
      new Intl.NumberFormat(root.lang, { maximumFractionDigits: 1 }).format(value);
    return formatted + ' / ' + max;
  }

  function render() {
    const scores = [];
    for (const section of sections.children) {
      const title = text(section.dataset.label);
      section.querySelector('h2').textContent = title;
      const rows = [...section.querySelectorAll('.score-row')];
      rows.forEach((row, index) => {
        row.querySelector('legend').textContent = text('score.group', { n: index + 1 });
        const remove = row.querySelector('.score-remove');
        remove.hidden = rows.length === 1;
        remove.setAttribute('aria-label', text('score.removeGroup', { n: index + 1 }));
      });

      const max = Number(section.dataset.max);
      const counts = rows.map(readRow);
      const complete = counts.every(Boolean);
      const questions = complete ? counts.reduce((sum, row) => sum + row.questions, 0) : 0;
      const wrong = complete ? counts.reduce((sum, row) => sum + row.wrong, 0) : 0;
      const estimate = complete ? (questions - wrong) / questions * max : null;
      scores.push(estimate);
      const output = section.querySelector('.score-points');
      output.setAttribute('aria-label', title);
      output.value = scoreText(estimate, max);
      section.querySelector('.score-counts').textContent = complete
        ? text('score.counts', { correct: questions - wrong, questions, wrong }) : '';
    }
    total.value = scoreText(scores.every(score => score !== null)
      ? scores.reduce((sum, score) => sum + score, 0) : null, 180);
  }

  function addRow(section) {
    const row = rowTemplate.content.firstElementChild.cloneNode(true);
    section.querySelector('.score-rows').append(row);
    return row;
  }

  function showLevel() {
    if (!drafts.has(level.value)) {
      const ranges = ['N5', 'N4'].includes(level.value)
        ? [['score.combined', 120], ['score.listening', 60]]
        : [['score.language', 60], ['score.reading', 60], ['score.listening', 60]];
      drafts.set(level.value, ranges.map(([label, max]) => {
        const section = sectionTemplate.content.firstElementChild.cloneNode(true);
        section.dataset.label = label;
        section.dataset.max = max;
        addRow(section);
        return section;
      }));
    }
    sections.replaceChildren(...drafts.get(level.value));
    updateLabels(sections);
    render();
  }

  sections.addEventListener('input', render);
  sections.addEventListener('click', event => {
    const add = event.target.closest('[data-i18n="score.add"]');
    const remove = event.target.closest('.score-remove');
    if (add) {
      const row = addRow(add.closest('.score-section'));
      updateLabels(row);
      render();
      row.querySelector('input').focus();
    } else if (remove) {
      const section = remove.closest('.score-section');
      remove.closest('.score-row').remove();
      render();
      section.querySelector('[data-i18n="score.add"]').focus();
    }
  });
  level.addEventListener('change', showLevel);
  new MutationObserver(render).observe(root, { attributes: true, attributeFilter: ['lang'] });
  showLevel();
})();
