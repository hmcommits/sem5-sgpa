(function (global) {
  'use strict';

  /**
   * 7 raw input courses from Excel rows 3-9 (Diff and Expected columns removed).
   */
  const INPUT_SUBJECTS = [
    {
      id: 'se',
      name: 'Software Engineering',
      subtitle: '',
      hasTheory: true,
      maxIat: 40,
      maxEndSem: 60,
      maxTw: 25,
      hasOral: true,
      maxOral: 25,
      totalMax: 150,
    },
    {
      id: 'cn',
      name: 'Computer Network',
      subtitle: '',
      hasTheory: true,
      maxIat: 40,
      maxEndSem: 60,
      maxTw: 25,
      hasOral: true,
      maxOral: 25,
      totalMax: 150,
    },
    {
      id: 'aisc',
      name: 'Artificial Intelligence & Soft Computing',
      subtitle: '',
      hasTheory: true,
      maxIat: 40,
      maxEndSem: 60,
      maxTw: 25,
      hasOral: true,
      maxOral: 25,
      totalMax: 150,
    },
    {
      id: 'pe1',
      name: 'Program Elective-I',
      subtitle: 'Datawarehouse & Mining / Computer Graphics / Internet Programming',
      hasTheory: true,
      maxIat: 40,
      maxEndSem: 60,
      maxTw: 25,
      hasOral: false,
      maxOral: 0,
      totalMax: 125,
    },
    {
      id: 'mdm',
      name: 'Multidisciplinary Minor',
      subtitle: '',
      hasTheory: true,
      maxIat: 40,
      maxEndSem: 60,
      maxTw: 25,
      hasOral: true,
      maxOral: 25,
      totalMax: 150,
    },
    {
      id: 'oe',
      name: 'Open Elective',
      subtitle: "University's cross-faculty bucket",
      hasTheory: false,
      maxIat: 0,
      maxEndSem: 0,
      maxTw: 50,
      hasOral: false,
      maxOral: 0,
      totalMax: 50,
    },
    {
      id: 'iks',
      name: 'Indian Knowledge System (IKS)',
      subtitle: 'Common syllabus per group',
      hasTheory: false,
      maxIat: 0,
      maxEndSem: 0,
      maxTw: 50,
      hasOral: false,
      maxOral: 0,
      totalMax: 50,
    },
  ];

  /**
   * Official 12-Subject SGPA structure from Excel rows 19-30.
   */
  const SGPA_SUBJECTS = [
    { id: 'se_th', name: 'Software Engineering (Theory)', sourceId: 'se', kind: 'theory', maxMarks: 100, credit: 3 },
    { id: 'se_lab', name: 'Software Engineering Lab', sourceId: 'se', kind: 'lab', maxMarks: 50, credit: 1 },
    { id: 'cn_th', name: 'Computer Network (Theory)', sourceId: 'cn', kind: 'theory', maxMarks: 100, credit: 3 },
    { id: 'cn_lab', name: 'Computer Network Lab', sourceId: 'cn', kind: 'lab', maxMarks: 50, credit: 1 },
    { id: 'aisc_th', name: 'Artificial Intelligence & Soft Computing (Theory)', sourceId: 'aisc', kind: 'theory', maxMarks: 100, credit: 3 },
    { id: 'aisc_lab', name: 'Artificial Intelligence & Soft Computing Lab', sourceId: 'aisc', kind: 'lab', maxMarks: 50, credit: 1 },
    { id: 'pe1_th', name: 'Program Elective-I (Theory)', sourceId: 'pe1', kind: 'theory', maxMarks: 100, credit: 3 },
    { id: 'pe1_lab', name: 'Program Elective-I Lab', sourceId: 'pe1', kind: 'tw_only', maxMarks: 25, credit: 1 },
    { id: 'mdm_th', name: 'Multidisciplinary Minor (Theory)', sourceId: 'mdm', kind: 'theory', maxMarks: 100, credit: 3 },
    { id: 'mdm_lab', name: 'Multidisciplinary Minor Lab', sourceId: 'mdm', kind: 'lab', maxMarks: 50, credit: 1 },
    { id: 'oe', name: 'Open Elective', sourceId: 'oe', kind: 'tw_only', maxMarks: 50, credit: 2 },
    { id: 'iks', name: 'Indian Knowledge System (IKS)', sourceId: 'iks', kind: 'tw_only', maxMarks: 50, credit: 2 },
  ];

  /**
   * Grade thresholds matching Excel IF(D>=90,...) and GP formulas.
   */
  const GRADE_SCALE = [
    { minPct: 90, range: '90% – 100%', grade: 'O', gp: 10, label: 'Outstanding' },
    { minPct: 80, range: '80% – 89.99%', grade: 'A+', gp: 9, label: 'Excellent' },
    { minPct: 70, range: '70% – 79.99%', grade: 'A', gp: 8, label: 'Very Good' },
    { minPct: 60, range: '60% – 69.99%', grade: 'B+', gp: 7, label: 'Good' },
    { minPct: 55, range: '55% – 59.99%', grade: 'B', gp: 6, label: 'Above Average' },
    { minPct: 50, range: '50% – 54.99%', grade: 'C', gp: 5, label: 'Average' },
    { minPct: 40, range: '40% – 49.99%', grade: 'D', gp: 4, label: 'Pass' },
    { minPct: -Infinity, range: '< 40%', grade: 'F', gp: 0, label: 'Fail' },
  ];

  /**
   * Clean IEEE-754 decimal noise at 12 significant decimal places so
   * comparisons behave consistently with Excel's 15-digit arithmetic.
   */
  function cleanFloat(value) {
    if (!Number.isFinite(value)) return 0;
    return Math.round(value * 1e12) / 1e12;
  }

  /**
   * Round to 2 decimal places using half-away-from-zero (matching Excel 0.00 format).
   */
  function formatFixed2(value) {
    if (!Number.isFinite(value)) return '0.00';
    const sign = value < 0 ? -1 : 1;
    const abs = Math.abs(value);
    const rounded = Math.round(cleanFloat(abs * 100)) / 100;
    return (sign * rounded).toFixed(2);
  }

  function parseNumericInput(raw) {
    if (raw === null || raw === undefined || raw === '') {
      return { value: 0, isBlank: true, isInvalidNumber: false };
    }
    const num = typeof raw === 'number' ? raw : Number(String(raw).trim());
    if (!Number.isFinite(num)) {
      return { value: 0, isBlank: false, isInvalidNumber: true };
    }
    return { value: num, isBlank: false, isInvalidNumber: false };
  }

  function getGradeFromPercentage(pct) {
    const cleanPct = cleanFloat(pct);
    for (let i = 0; i < GRADE_SCALE.length; i++) {
      if (cleanPct >= GRADE_SCALE[i].minPct) {
        return {
          grade: GRADE_SCALE[i].grade,
          gp: GRADE_SCALE[i].gp,
          label: GRADE_SCALE[i].label,
        };
      }
    }
    return { grade: 'F', gp: 0, label: 'Fail' };
  }

  /**
   * Calculate marks totals, 12-subject breakdown, and SGPA strictly matching Excel.
   * @param {Object<string, {iat1?: number|string, iat2?: number|string, endSem?: number|string, tw?: number|string, oral?: number|string}>} marksBySubject
   */
  function calculateSem5(marksBySubject) {
    const inputMap = marksBySubject || {};
    const entryRows = [];
    const entryById = {};
    const warnings = [];

    let totalIat1 = 0;
    let totalIat2 = 0;
    let totalIatObtained = 0;
    let totalIatMax = 0;
    let totalEndSemObtained = 0;
    let totalEndSemMax = 0;
    let totalTwObtained = 0;
    let totalTwMax = 0;
    let totalOralObtained = 0;
    let totalOralMax = 0;
    let grandTotalMax = 0;
    let grandTotalObtained = 0;

    let enteredFieldCount = 0;
    let totalFieldCount = 0;

    for (let i = 0; i < INPUT_SUBJECTS.length; i++) {
      const spec = INPUT_SUBJECTS[i];
      const raw = inputMap[spec.id] || {};
      const fieldWarnings = {};

      let iat1 = 0;
      let iat2 = 0;
      let iatSum = 0;
      let endSem = 0;

      if (spec.hasTheory) {
        totalFieldCount += 3;
        const pIat1 = parseNumericInput(raw.iat1);
        const pIat2 = parseNumericInput(raw.iat2);
        const pEnd = parseNumericInput(raw.endSem);

        if (!pIat1.isBlank) enteredFieldCount++;
        if (!pIat2.isBlank) enteredFieldCount++;
        if (!pEnd.isBlank) enteredFieldCount++;

        iat1 = pIat1.value;
        iat2 = pIat2.value;
        iatSum = cleanFloat(iat1 + iat2);
        endSem = pEnd.value;

        if (pIat1.isInvalidNumber || iat1 < 0) {
          fieldWarnings.iat1 = 'Must be ≥ 0';
          warnings.push({ subjectId: spec.id, field: 'iat1', message: `${spec.name}: IAT-I must be ≥ 0` });
        }
        if (pIat2.isInvalidNumber || iat2 < 0) {
          fieldWarnings.iat2 = 'Must be ≥ 0';
          warnings.push({ subjectId: spec.id, field: 'iat2', message: `${spec.name}: IAT-II must be ≥ 0` });
        }
        if (iatSum > spec.maxIat) {
          fieldWarnings.iatSum = `Exceeds max ${spec.maxIat}`;
          warnings.push({
            subjectId: spec.id,
            field: 'iatSum',
            message: `${spec.name}: IAT-I + IAT-II (${iatSum}) exceeds max ${spec.maxIat}`,
          });
        }
        if (pEnd.isInvalidNumber || endSem < 0) {
          fieldWarnings.endSem = 'Must be ≥ 0';
          warnings.push({ subjectId: spec.id, field: 'endSem', message: `${spec.name}: End Sem must be ≥ 0` });
        } else if (endSem > spec.maxEndSem) {
          fieldWarnings.endSem = `Exceeds max ${spec.maxEndSem}`;
          warnings.push({
            subjectId: spec.id,
            field: 'endSem',
            message: `${spec.name}: End Sem (${endSem}) exceeds max ${spec.maxEndSem}`,
          });
        }

        totalIat1 = cleanFloat(totalIat1 + iat1);
        totalIat2 = cleanFloat(totalIat2 + iat2);
        totalIatObtained = cleanFloat(totalIatObtained + iatSum);
        totalIatMax += spec.maxIat;
        totalEndSemObtained = cleanFloat(totalEndSemObtained + endSem);
        totalEndSemMax += spec.maxEndSem;
      }

      totalFieldCount += 1;
      const pTw = parseNumericInput(raw.tw);
      if (!pTw.isBlank) enteredFieldCount++;
      const tw = pTw.value;

      if (pTw.isInvalidNumber || tw < 0) {
        fieldWarnings.tw = 'Must be ≥ 0';
        warnings.push({ subjectId: spec.id, field: 'tw', message: `${spec.name}: Term Work must be ≥ 0` });
      } else if (tw > spec.maxTw) {
        fieldWarnings.tw = `Exceeds max ${spec.maxTw}`;
        warnings.push({
          subjectId: spec.id,
          field: 'tw',
          message: `${spec.name}: Term Work (${tw}) exceeds max ${spec.maxTw}`,
        });
      }

      totalTwObtained = cleanFloat(totalTwObtained + tw);
      totalTwMax += spec.maxTw;

      let oral = 0;
      if (spec.hasOral) {
        totalFieldCount += 1;
        const pOral = parseNumericInput(raw.oral);
        if (!pOral.isBlank) enteredFieldCount++;
        oral = pOral.value;

        if (pOral.isInvalidNumber || oral < 0) {
          fieldWarnings.oral = 'Must be ≥ 0';
          warnings.push({ subjectId: spec.id, field: 'oral', message: `${spec.name}: Oral & Pract. must be ≥ 0` });
        } else if (oral > spec.maxOral) {
          fieldWarnings.oral = `Exceeds max ${spec.maxOral}`;
          warnings.push({
            subjectId: spec.id,
            field: 'oral',
            message: `${spec.name}: Oral & Pract. (${oral}) exceeds max ${spec.maxOral}`,
          });
        }

        totalOralObtained = cleanFloat(totalOralObtained + oral);
        totalOralMax += spec.maxOral;
      }

      const rowObtained = cleanFloat(iatSum + endSem + tw + oral);
      const rowMax = spec.totalMax;

      const entryRow = {
        spec: spec,
        iat1: iat1,
        iat2: iat2,
        iatSum: iatSum,
        endSem: endSem,
        tw: tw,
        oral: oral,
        obtained: rowObtained,
        max: rowMax,
        fieldWarnings: fieldWarnings,
      };
      entryRows.push(entryRow);
      entryById[spec.id] = entryRow;
    }

    grandTotalMax = totalIatMax + totalEndSemMax + totalTwMax + totalOralMax;
    grandTotalObtained = cleanFloat(totalIatObtained + totalEndSemObtained + totalTwObtained + totalOralObtained);

    // Build Official 12-Subject SGPA rows (Excel rows 19-30)
    const sgpaRows = [];
    let sgpaMarksObtainedSum = 0;
    let sgpaMaxMarksSum = 0;
    let totalCredits = 0;
    let totalGpXCredit = 0;
    let failedCount = 0;

    for (let j = 0; j < SGPA_SUBJECTS.length; j++) {
      const item = SGPA_SUBJECTS[j];
      const src = entryById[item.sourceId];

      let obtained = 0;
      if (item.kind === 'theory') {
        obtained = cleanFloat(src.iatSum + src.endSem);
      } else if (item.kind === 'lab') {
        obtained = cleanFloat(src.tw + src.oral);
      } else {
        obtained = cleanFloat(src.tw);
      }

      const percentage = (obtained / item.maxMarks) * 100;
      const gradeInfo = getGradeFromPercentage(percentage);
      const gpXCredit = item.credit * gradeInfo.gp;

      if (gradeInfo.grade === 'F') {
        failedCount++;
      }

      sgpaRows.push({
        id: item.id,
        name: item.name,
        sourceId: item.sourceId,
        kind: item.kind,
        obtained: obtained,
        maxMarks: item.maxMarks,
        percentage: cleanFloat(percentage),
        credit: item.credit,
        grade: gradeInfo.grade,
        gradeLabel: gradeInfo.label,
        gp: gradeInfo.gp,
        gpXCredit: gpXCredit,
      });

      sgpaMarksObtainedSum = cleanFloat(sgpaMarksObtainedSum + obtained);
      sgpaMaxMarksSum += item.maxMarks;
      totalCredits += item.credit;
      totalGpXCredit = cleanFloat(totalGpXCredit + gpXCredit);
    }

    const overallPercentage = sgpaMaxMarksSum > 0 ? (sgpaMarksObtainedSum / sgpaMaxMarksSum) * 100 : 0;
    const sgpa = totalCredits > 0 ? totalGpXCredit / totalCredits : 0;

    return {
      entryRows: entryRows,
      entryTotals: {
        iat1: totalIat1,
        iat2: totalIat2,
        iatObtained: totalIatObtained,
        iatMax: totalIatMax,
        endSemObtained: totalEndSemObtained,
        endSemMax: totalEndSemMax,
        twObtained: totalTwObtained,
        twMax: totalTwMax,
        oralObtained: totalOralObtained,
        oralMax: totalOralMax,
        grandObtained: grandTotalObtained,
        grandMax: grandTotalMax,
      },
      sgpaRows: sgpaRows,
      sgpaTotals: {
        marksObtained: sgpaMarksObtainedSum,
        maxMarks: sgpaMaxMarksSum,
        overallPercentage: cleanFloat(overallPercentage),
        overallPercentageFormatted: formatFixed2(overallPercentage),
        totalCredits: totalCredits,
        totalGpXCredit: totalGpXCredit,
        sgpa: sgpa,
        sgpaFormatted: formatFixed2(sgpa),
        failedCount: failedCount,
      },
      progress: {
        enteredFields: enteredFieldCount,
        totalFields: totalFieldCount,
      },
      warnings: warnings,
    };
  }

  const api = {
    INPUT_SUBJECTS: INPUT_SUBJECTS,
    SGPA_SUBJECTS: SGPA_SUBJECTS,
    GRADE_SCALE: GRADE_SCALE,
    cleanFloat: cleanFloat,
    formatFixed2: formatFixed2,
    getGradeFromPercentage: getGradeFromPercentage,
    calculateSem5: calculateSem5,
  };

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = api;
  } else {
    global.Sem5Calc = api;
  }
})(typeof window !== 'undefined' ? window : globalThis);
