(function () {
  'use strict';

  const STORAGE_KEY = 'mu_sem5_pointer_marks_v1';
  const calc = window.Sem5Calc;

  // Sample realistic marks for quick previewing
  const SAMPLE_MARKS = {
    se: { iat1: 16, iat2: 17, endSem: 46, tw: 22, oral: 21 },
    cn: { iat1: 15, iat2: 18, endSem: 42, tw: 21, oral: 20 },
    aisc: { iat1: 18, iat2: 17, endSem: 50, tw: 23, oral: 23 },
    pe1: { iat1: 14, iat2: 16, endSem: 44, tw: 20 },
    mdm: { iat1: 17, iat2: 16, endSem: 48, tw: 22, oral: 22 },
    oe: { tw: 44 },
    iks: { tw: 46 },
  };

  /** @type {Object<string, Object<string, HTMLInputElement>>} */
  const inputRefs = {};
  /** @type {Object<string, Object<string, HTMLElement>>} */
  const entryCellRefs = {};
  /** @type {Object<string, Object<string, HTMLElement>>} */
  const sgpaCellRefs = {};

  function gradeClassName(grade) {
    if (grade === 'A+') return 'grade-Ap';
    if (grade === 'B+') return 'grade-Bp';
    return 'grade-' + grade;
  }

  function formatNumberDisplay(num) {
    const clean = calc.cleanFloat(num);
    if (Number.isInteger(clean)) return String(clean);
    return String(clean);
  }

  function formatPctDisplay(pct) {
    const clean = calc.cleanFloat(pct);
    if (Number.isInteger(clean)) return clean + '%';
    return calc.formatFixed2(clean) + '%';
  }

  function createInput(subjectId, field, ariaLabel, maxHint) {
    const input = document.createElement('input');
    input.type = 'number';
    input.step = 'any';
    input.min = '0';
    if (typeof maxHint === 'number') {
      input.max = String(maxHint);
    }
    input.placeholder = '0';
    input.className = 'mark-input';
    input.dataset.subjectId = subjectId;
    input.dataset.field = field;
    input.setAttribute('aria-label', ariaLabel);
    return input;
  }

  function buildEntryTable() {
    const tbody = document.getElementById('entry-tbody');
    tbody.innerHTML = '';

    calc.INPUT_SUBJECTS.forEach(function (spec) {
      inputRefs[spec.id] = {};
      entryCellRefs[spec.id] = {};

      const tr = document.createElement('tr');

      // Subject name
      const tdName = document.createElement('td');
      const nameSpan = document.createElement('span');
      nameSpan.className = 'subject-name';
      nameSpan.textContent = spec.name;
      tdName.appendChild(nameSpan);
      if (spec.subtitle) {
        const subSpan = document.createElement('span');
        subSpan.className = 'subject-sub';
        subSpan.textContent = spec.subtitle;
        tdName.appendChild(subSpan);
      }
      tr.appendChild(tdName);

      // IAT-I
      const tdIat1 = document.createElement('td');
      tdIat1.className = 'num-cell';
      if (spec.hasTheory) {
        const inp1 = createInput(spec.id, 'iat1', spec.name + ' IAT-I', spec.maxIat);
        inputRefs[spec.id].iat1 = inp1;
        tdIat1.appendChild(inp1);
      } else {
        tdIat1.innerHTML = '<span class="na-dash">—</span>';
      }
      tr.appendChild(tdIat1);

      // IAT-II
      const tdIat2 = document.createElement('td');
      tdIat2.className = 'num-cell';
      if (spec.hasTheory) {
        const inp2 = createInput(spec.id, 'iat2', spec.name + ' IAT-II', spec.maxIat);
        inputRefs[spec.id].iat2 = inp2;
        tdIat2.appendChild(inp2);
      } else {
        tdIat2.innerHTML = '<span class="na-dash">—</span>';
      }
      tr.appendChild(tdIat2);

      // Total IAT
      const tdIatTot = document.createElement('td');
      tdIatTot.className = 'num-cell iat-total-cell';
      if (spec.hasTheory) {
        const spanObt = document.createElement('span');
        spanObt.textContent = '0';
        const spanMax = document.createElement('span');
        spanMax.className = 'max-tag';
        spanMax.innerHTML = ' / <span class="fixed-val">' + spec.maxIat + '</span>';
        const warnEl = document.createElement('span');
        warnEl.className = 'cell-warn-text';
        tdIatTot.appendChild(spanObt);
        tdIatTot.appendChild(spanMax);
        tdIatTot.appendChild(warnEl);
        entryCellRefs[spec.id].iatTd = tdIatTot;
        entryCellRefs[spec.id].iatSum = spanObt;
        entryCellRefs[spec.id].iatWarn = warnEl;
      } else {
        tdIatTot.innerHTML = '<span class="na-dash">—</span>';
      }
      tr.appendChild(tdIatTot);

      // End Sem
      const tdEnd = document.createElement('td');
      tdEnd.className = 'num-cell';
      if (spec.hasTheory) {
        const grp = document.createElement('div');
        grp.className = 'input-group';
        const inpEnd = createInput(spec.id, 'endSem', spec.name + ' End Sem Exam Marks', spec.maxEndSem);
        const maxTag = document.createElement('span');
        maxTag.className = 'max-tag';
        maxTag.innerHTML = '/ <span class="fixed-val">' + spec.maxEndSem + '</span>';
        grp.appendChild(inpEnd);
        grp.appendChild(maxTag);
        const warnEl = document.createElement('span');
        warnEl.className = 'cell-warn-text';
        tdEnd.appendChild(grp);
        tdEnd.appendChild(warnEl);
        inputRefs[spec.id].endSem = inpEnd;
        entryCellRefs[spec.id].endWarn = warnEl;
      } else {
        tdEnd.innerHTML = '<span class="na-dash">—</span>';
      }
      tr.appendChild(tdEnd);

      // Term Work
      const tdTw = document.createElement('td');
      tdTw.className = 'num-cell';
      {
        const grp = document.createElement('div');
        grp.className = 'input-group';
        const inpTw = createInput(spec.id, 'tw', spec.name + ' Term Work', spec.maxTw);
        const maxTag = document.createElement('span');
        maxTag.className = 'max-tag';
        maxTag.innerHTML = '/ <span class="fixed-val">' + spec.maxTw + '</span>';
        grp.appendChild(inpTw);
        grp.appendChild(maxTag);
        const warnEl = document.createElement('span');
        warnEl.className = 'cell-warn-text';
        tdTw.appendChild(grp);
        tdTw.appendChild(warnEl);
        inputRefs[spec.id].tw = inpTw;
        entryCellRefs[spec.id].twWarn = warnEl;
      }
      tr.appendChild(tdTw);

      // Oral & Pract
      const tdOral = document.createElement('td');
      tdOral.className = 'num-cell';
      if (spec.hasOral) {
        const grp = document.createElement('div');
        grp.className = 'input-group';
        const inpOral = createInput(spec.id, 'oral', spec.name + ' Oral and Practical', spec.maxOral);
        const maxTag = document.createElement('span');
        maxTag.className = 'max-tag';
        maxTag.innerHTML = '/ <span class="fixed-val">' + spec.maxOral + '</span>';
        grp.appendChild(inpOral);
        grp.appendChild(maxTag);
        const warnEl = document.createElement('span');
        warnEl.className = 'cell-warn-text';
        tdOral.appendChild(grp);
        tdOral.appendChild(warnEl);
        inputRefs[spec.id].oral = inpOral;
        entryCellRefs[spec.id].oralWarn = warnEl;
      } else {
        tdOral.innerHTML = '<span class="na-dash">—</span>';
      }
      tr.appendChild(tdOral);

      // Row Total Obtained / Max
      const tdTot = document.createElement('td');
      tdTot.className = 'num-cell';
      const rowObt = document.createElement('strong');
      rowObt.textContent = '0';
      const rowMax = document.createElement('span');
      rowMax.className = 'max-tag';
      rowMax.innerHTML = ' / <span class="fixed-val">' + spec.totalMax + '</span>';
      tdTot.appendChild(rowObt);
      tdTot.appendChild(rowMax);
      entryCellRefs[spec.id].rowObt = rowObt;
      tr.appendChild(tdTot);

      tbody.appendChild(tr);
    });
  }

  function buildSgpaTable() {
    const tbody = document.getElementById('sgpa-tbody');
    tbody.innerHTML = '';

    calc.SGPA_SUBJECTS.forEach(function (item, idx) {
      sgpaCellRefs[item.id] = {};
      const tr = document.createElement('tr');

      const tdIdx = document.createElement('td');
      tdIdx.className = 'idx-cell';
      tdIdx.textContent = String(idx + 1);
      tr.appendChild(tdIdx);

      const tdName = document.createElement('td');
      tdName.className = 'subject-name';
      tdName.textContent = item.name;
      tr.appendChild(tdName);

      const tdObt = document.createElement('td');
      tdObt.className = 'num-cell';
      tdObt.textContent = '0';
      sgpaCellRefs[item.id].obt = tdObt;
      tr.appendChild(tdObt);

      const tdMax = document.createElement('td');
      tdMax.className = 'num-cell fixed-val';
      tdMax.textContent = String(item.maxMarks);
      tr.appendChild(tdMax);

      const tdPct = document.createElement('td');
      tdPct.className = 'num-cell';
      tdPct.textContent = '0%';
      sgpaCellRefs[item.id].pct = tdPct;
      tr.appendChild(tdPct);

      const tdCredit = document.createElement('td');
      tdCredit.className = 'num-cell fixed-val';
      tdCredit.textContent = String(item.credit);
      tr.appendChild(tdCredit);

      const tdGrade = document.createElement('td');
      tdGrade.className = 'center-cell';
      const badge = document.createElement('span');
      badge.className = 'grade-badge grade-F';
      badge.textContent = 'F';
      tdGrade.appendChild(badge);
      sgpaCellRefs[item.id].badge = badge;
      tr.appendChild(tdGrade);

      const tdGp = document.createElement('td');
      tdGp.className = 'num-cell';
      tdGp.textContent = '0';
      sgpaCellRefs[item.id].gp = tdGp;
      tr.appendChild(tdGp);

      const tdGpCredit = document.createElement('td');
      tdGpCredit.className = 'num-cell';
      tdGpCredit.textContent = '0';
      sgpaCellRefs[item.id].gpXCredit = tdGpCredit;
      tr.appendChild(tdGpCredit);

      tbody.appendChild(tr);
    });
  }

  function buildGradeScale() {
    const grid = document.getElementById('grade-scale-grid');
    grid.innerHTML = '';

    calc.GRADE_SCALE.forEach(function (entry) {
      const card = document.createElement('div');
      card.className = 'scale-item';

      const badge = document.createElement('span');
      badge.className = 'grade-badge ' + gradeClassName(entry.grade);
      badge.textContent = entry.grade;
      card.appendChild(badge);

      const gpEl = document.createElement('div');
      gpEl.className = 'scale-gp';
      gpEl.textContent = 'GP: ' + entry.gp;
      card.appendChild(gpEl);

      const rangeEl = document.createElement('div');
      rangeEl.className = 'scale-range';
      rangeEl.textContent = entry.range;
      card.appendChild(rangeEl);

      grid.appendChild(card);
    });
  }

  function readStateFromInputs() {
    const state = {};
    calc.INPUT_SUBJECTS.forEach(function (spec) {
      state[spec.id] = {};
      const refs = inputRefs[spec.id];
      Object.keys(refs).forEach(function (field) {
        state[spec.id][field] = refs[field].value;
      });
    });
    return state;
  }

  function writeStateToInputs(state) {
    calc.INPUT_SUBJECTS.forEach(function (spec) {
      const subjData = (state && state[spec.id]) || {};
      const refs = inputRefs[spec.id];
      Object.keys(refs).forEach(function (field) {
        const val = subjData[field];
        refs[field].value = val !== undefined && val !== null ? String(val) : '';
      });
    });
  }

  function saveState(state) {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (_) {
      // Ignore storage failures in restricted contexts
    }
  }

  function loadSavedState() {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      return raw ? JSON.parse(raw) : null;
    } catch (_) {
      return null;
    }
  }

  function renderCalculation() {
    const state = readStateFromInputs();
    const res = calc.calculateSem5(state);
    saveState(state);

    // Update entry table computed cells & inline warnings
    res.entryRows.forEach(function (row) {
      const id = row.spec.id;
      const refs = inputRefs[id];
      const cells = entryCellRefs[id];
      const fw = row.fieldWarnings;

      if (row.spec.hasTheory) {
        cells.iatSum.textContent = formatNumberDisplay(row.iatSum);
        const iatInvalid = Boolean(fw.iat1 || fw.iat2 || fw.iatSum);
        cells.iatTd.classList.toggle('is-invalid', iatInvalid);
        cells.iatWarn.textContent = fw.iatSum || '';

        refs.iat1.classList.toggle('is-invalid', Boolean(fw.iat1 || fw.iatSum));
        refs.iat2.classList.toggle('is-invalid', Boolean(fw.iat2 || fw.iatSum));
        refs.endSem.classList.toggle('is-invalid', Boolean(fw.endSem));
        cells.endWarn.textContent = fw.endSem || '';
      }

      refs.tw.classList.toggle('is-invalid', Boolean(fw.tw));
      cells.twWarn.textContent = fw.tw || '';

      if (row.spec.hasOral) {
        refs.oral.classList.toggle('is-invalid', Boolean(fw.oral));
        cells.oralWarn.textContent = fw.oral || '';
      }

      cells.rowObt.textContent = formatNumberDisplay(row.obtained);
    });

    // Entry table totals
    const et = res.entryTotals;
    document.getElementById('tot-iat1').textContent = formatNumberDisplay(et.iat1);
    document.getElementById('tot-iat2').textContent = formatNumberDisplay(et.iat2);
    document.getElementById('tot-iat-obt').textContent = formatNumberDisplay(et.iatObtained);
    document.getElementById('tot-iat-max').textContent = String(et.iatMax);
    document.getElementById('tot-end-obt').textContent = formatNumberDisplay(et.endSemObtained);
    document.getElementById('tot-end-max').textContent = String(et.endSemMax);
    document.getElementById('tot-tw-obt').textContent = formatNumberDisplay(et.twObtained);
    document.getElementById('tot-tw-max').textContent = String(et.twMax);
    document.getElementById('tot-oral-obt').textContent = formatNumberDisplay(et.oralObtained);
    document.getElementById('tot-oral-max').textContent = String(et.oralMax);
    document.getElementById('tot-grand-obt').textContent = formatNumberDisplay(et.grandObtained);
    document.getElementById('tot-grand-max').textContent = String(et.grandMax);

    // 12-subject SGPA table
    res.sgpaRows.forEach(function (row) {
      const cells = sgpaCellRefs[row.id];
      cells.obt.textContent = formatNumberDisplay(row.obtained);
      cells.pct.textContent = formatPctDisplay(row.percentage);
      cells.pct.title = row.percentage + '%';
      cells.badge.textContent = row.grade;
      cells.badge.className = 'grade-badge ' + gradeClassName(row.grade);
      cells.gp.textContent = String(row.gp);
      cells.gpXCredit.textContent = formatNumberDisplay(row.gpXCredit);
    });

    const st = res.sgpaTotals;
    document.getElementById('sgpa-tot-obt').textContent = formatNumberDisplay(st.marksObtained);
    document.getElementById('sgpa-tot-max').textContent = String(st.maxMarks);
    document.getElementById('sgpa-tot-pct').textContent = st.overallPercentageFormatted + '%';
    document.getElementById('sgpa-tot-credits').textContent = String(st.totalCredits);
    document.getElementById('sgpa-tot-gpxc').textContent = formatNumberDisplay(st.totalGpXCredit);

    document.getElementById('sgpa-fraction').textContent =
      '= ' + formatNumberDisplay(st.totalGpXCredit) + ' ÷ ' + st.totalCredits;
    document.getElementById('sgpa-final-value').textContent = st.sgpaFormatted;

    // KPI Cards
    document.getElementById('kpi-sgpa').textContent = st.sgpaFormatted;
    document.getElementById('kpi-sgpa-formula').textContent =
      'Σ(GP × Credit) ÷ ' + st.totalCredits + ' = ' + formatNumberDisplay(st.totalGpXCredit) + ' / ' + st.totalCredits;
    document.getElementById('kpi-total-marks').textContent = formatNumberDisplay(st.marksObtained);
    const barPct = Math.max(0, Math.min(100, (st.marksObtained / st.maxMarks) * 100));
    document.getElementById('kpi-marks-bar').style.width = barPct.toFixed(2) + '%';
    document.getElementById('kpi-overall-pct').textContent = st.overallPercentageFormatted + '%';

    const passedCount = res.sgpaRows.length - st.failedCount;
    document.getElementById('kpi-grade-status').textContent =
      passedCount + ' of ' + res.sgpaRows.length + ' subjects passing (≥ 40%)';

    document.getElementById('kpi-gp-credit').textContent = formatNumberDisplay(st.totalGpXCredit);
    document.getElementById('kpi-progress').textContent =
      st.totalCredits + ' Credits · ' + res.progress.enteredFields + ' / ' + res.progress.totalFields + ' fields entered';

    // Validation Banner
    const banner = document.getElementById('validation-banner');
    const list = document.getElementById('validation-list');
    if (res.warnings.length > 0) {
      list.innerHTML = '';
      res.warnings.forEach(function (w) {
        const li = document.createElement('li');
        li.textContent = w.message;
        list.appendChild(li);
      });
      banner.classList.remove('hidden');
    } else {
      list.innerHTML = '';
      banner.classList.add('hidden');
    }
  }

  function wireEvents() {
    const tbody = document.getElementById('entry-tbody');
    tbody.addEventListener('input', function (e) {
      if (e.target && e.target.classList.contains('mark-input')) {
        renderCalculation();
      }
    });

    // Smooth Enter-key navigation across enabled inputs
    tbody.addEventListener('keydown', function (e) {
      if (e.key === 'Enter' && e.target && e.target.classList.contains('mark-input')) {
        e.preventDefault();
        const allInputs = Array.from(tbody.querySelectorAll('.mark-input'));
        const idx = allInputs.indexOf(e.target);
        if (idx >= 0 && idx + 1 < allInputs.length) {
          allInputs[idx + 1].focus();
          allInputs[idx + 1].select();
        }
      }
    });

    document.getElementById('btn-clear').addEventListener('click', function () {
      writeStateToInputs(null);
      renderCalculation();
    });

    document.getElementById('btn-sample').addEventListener('click', function () {
      writeStateToInputs(SAMPLE_MARKS);
      renderCalculation();
    });
  }

  function init() {
    buildEntryTable();
    buildSgpaTable();
    buildGradeScale();
    wireEvents();

    const saved = loadSavedState();
    if (saved) {
      writeStateToInputs(saved);
    }
    renderCalculation();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
