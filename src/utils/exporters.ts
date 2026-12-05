import { QuestionBankItem } from '../types/study';
import { COURSE_METADATA } from '../data/syllabusAudit';

export type ExportFormat = 'markdown' | 'html' | 'csv' | 'json';
export type ExportMode = 'questions-only' | 'with-solutions';

function triggerDownload(filename: string, mimeType: string, content: string): void {
  const blob = new Blob([content], { type: `${mimeType};charset=utf-8` });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function escapeCsvCell(val: string | number): string {
  const str = String(val ?? '');
  if (/[",\r\n]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

export function buildMarkdownExport(
  questions: QuestionBankItem[],
  mode: ExportMode,
  filterLabel: string
): string {
  const totalMarks = questions.reduce((sum, q) => sum + q.marks, 0);
  const lines: string[] = [
    `# ${COURSE_METADATA.courseCode} ${COURSE_METADATA.courseName} — 40/40 Practice Question Bank`,
    '',
    `- **Mode:** ${mode === 'questions-only' ? 'Questions Only (Self-Test)' : 'Questions + Detailed Solutions & Marking Scheme'}`,
    `- **Filter Scope:** ${filterLabel}`,
    `- **Question Count:** ${questions.length} · **Total Marks:** ${totalMarks}`,
    `- **Generated:** ${new Date().toLocaleString()}`,
    '',
    '---',
    '',
  ];

  questions.forEach((q, idx) => {
    lines.push(
      `### Q${idx + 1}. [Chapter ${q.chapterId} · ${q.type.toUpperCase()} · ${q.marks} Mark${q.marks > 1 ? 's' : ''} · ${q.difficulty.toUpperCase()}]`
    );
    lines.push(`*Topic: ${q.topicTitle} (${q.sourceTag})*`);
    lines.push('');
    lines.push(q.question);
    lines.push('');

    if (q.options && q.options.length > 0) {
      q.options.forEach((opt, i) => {
        const letter = String.fromCharCode(65 + i);
        lines.push(`- **${letter})** ${opt}`);
      });
      lines.push('');
    }

    if (mode === 'with-solutions') {
      lines.push(`> **Answer:** ${q.answer}`);
      lines.push('');
      lines.push('**Step-by-Step Solution:**');
      q.solutionSteps.forEach((step, sIdx) => {
        lines.push(`${sIdx + 1}. ${step}`);
      });
      lines.push('');
      lines.push('**40/40 Marking Scheme:**');
      q.markingScheme.forEach((m) => lines.push(`- ${m}`));
      lines.push('');
      lines.push(`**Common Trap to Avoid:** ${q.commonMistake}`);
      lines.push('');
    }

    lines.push('---');
    lines.push('');
  });

  return lines.join('\n');
}

export function buildCsvExport(questions: QuestionBankItem[], mode: ExportMode): string {
  const baseHeaders = ['ID', 'Chapter', 'Topic', 'Type', 'Difficulty', 'Marks', 'Source', 'Question', 'Options'];
  const solutionHeaders = ['Answer', 'Solution_Steps', 'Marking_Scheme', 'Common_Mistake'];
  const headers = mode === 'with-solutions' ? [...baseHeaders, ...solutionHeaders] : baseHeaders;

  const rows = [headers.map(escapeCsvCell).join(',')];

  questions.forEach((q) => {
    const opts = q.options
      ? q.options.map((o, i) => `${String.fromCharCode(65 + i)}) ${o}`).join(' | ')
      : '';
    const baseCols = [
      q.id,
      `Chapter ${q.chapterId}`,
      q.topicTitle,
      q.type.toUpperCase(),
      q.difficulty,
      q.marks,
      q.sourceTag,
      q.question,
      opts,
    ];
    const rowCols =
      mode === 'with-solutions'
        ? [
            ...baseCols,
            q.answer,
            q.solutionSteps.join(' -> '),
            q.markingScheme.join(' ; '),
            q.commonMistake,
          ]
        : baseCols;

    rows.push(rowCols.map(escapeCsvCell).join(','));
  });

  return rows.join('\r\n');
}

export function buildJsonExport(
  questions: QuestionBankItem[],
  mode: ExportMode,
  filterLabel: string
): string {
  const payload = {
    course: `${COURSE_METADATA.courseCode} ${COURSE_METADATA.courseName}`,
    mode,
    filterLabel,
    exportedAt: new Date().toISOString(),
    totalQuestions: questions.length,
    totalMarks: questions.reduce((s, q) => s + q.marks, 0),
    questions: questions.map((q) =>
      mode === 'questions-only'
        ? {
            id: q.id,
            chapterId: q.chapterId,
            topicTitle: q.topicTitle,
            type: q.type,
            difficulty: q.difficulty,
            marks: q.marks,
            sourceTag: q.sourceTag,
            question: q.question,
            options: q.options ?? [],
          }
        : q
    ),
  };
  return JSON.stringify(payload, null, 2);
}

export function buildPrintableHtmlExport(
  questions: QuestionBankItem[],
  mode: ExportMode,
  filterLabel: string
): string {
  const totalMarks = questions.reduce((s, q) => s + q.marks, 0);
  const cards = questions
    .map((q, idx) => {
      const optionsHtml =
        q.options && q.options.length > 0
          ? `<ul class="opts">${q.options
              .map((o, i) => `<li><strong>${String.fromCharCode(65 + i)})</strong> ${escapeHtml(o)}</li>`)
              .join('')}</ul>`
          : '';

      const solutionHtml =
        mode === 'with-solutions'
          ? `<div class="sol">
              <div><strong>Answer:</strong> ${escapeHtml(q.answer)}</div>
              <div class="subhead">Step-by-Step Solution</div>
              <ol>${q.solutionSteps.map((s) => `<li>${escapeHtml(s)}</li>`).join('')}</ol>
              <div class="subhead">Marking Scheme (40/40 Rubric)</div>
              <ul>${q.markingScheme.map((m) => `<li>${escapeHtml(m)}</li>`).join('')}</ul>
              <div class="trap"><strong>Common Trap:</strong> ${escapeHtml(q.commonMistake)}</div>
            </div>`
          : `<div class="answer-space">Write your answer / trace here...</div>`;

      return `<article class="q-card">
        <div class="q-meta">
          <span class="badge">Q${idx + 1}</span>
          <span>Chapter ${q.chapterId} · ${escapeHtml(q.topicTitle)}</span>
          <span class="marks">${q.type.toUpperCase()} · ${q.marks} Mark${q.marks > 1 ? 's' : ''} · ${q.difficulty.toUpperCase()}</span>
        </div>
        <div class="q-text">${escapeHtml(q.question).replace(/\n/g, '<br/>')}</div>
        ${optionsHtml}
        ${solutionHtml}
      </article>`;
    })
    .join('\n');

  return `<!doctype html>
<html lang="en">
<head>
<meta charset="UTF-8" />
<title>${COURSE_METADATA.courseCode} Practice Bank (${mode})</title>
<style>
  body { font-family: 'Segoe UI', system-ui, sans-serif; max-width: 900px; margin: 24px auto; padding: 0 20px; color: #0f172a; line-height: 1.5; }
  header { border-bottom: 2px solid #1e293b; padding-bottom: 12px; margin-bottom: 20px; display: flex; justify-content: space-between; align-items: flex-end; gap: 16px; }
  h1 { margin: 0; font-size: 20px; }
  .meta { font-size: 13px; color: #475569; margin-top: 4px; }
  .print-btn { background: #4f46e5; color: #fff; border: 0; padding: 8px 14px; border-radius: 6px; cursor: pointer; font-weight: 600; }
  .q-card { border: 1px solid #cbd5e1; border-radius: 8px; padding: 14px 16px; margin-bottom: 14px; break-inside: avoid; }
  .q-meta { display: flex; flex-wrap: wrap; gap: 8px; align-items: center; font-size: 12px; color: #475569; margin-bottom: 8px; }
  .badge { background: #eef2ff; color: #3730a3; padding: 2px 8px; border-radius: 999px; font-weight: 700; }
  .marks { margin-left: auto; font-weight: 600; color: #0f172a; }
  .q-text { font-size: 14.5px; font-weight: 500; white-space: pre-wrap; }
  .opts { list-style: none; padding-left: 8px; margin: 10px 0 0; }
  .opts li { margin: 4px 0; font-size: 14px; }
  .sol { margin-top: 12px; padding-top: 10px; border-top: 1px dashed #cbd5e1; font-size: 13.5px; background: #f8fafc; padding: 10px 12px; border-radius: 6px; }
  .subhead { font-weight: 700; margin-top: 8px; font-size: 12.5px; text-transform: uppercase; letter-spacing: 0.03em; color: #334155; }
  .sol ol, .sol ul { margin: 4px 0 6px; padding-left: 20px; }
  .trap { margin-top: 6px; color: #991b1b; }
  .answer-space { margin-top: 12px; border: 1px dashed #cbd5e1; border-radius: 6px; padding: 18px 12px; font-size: 12px; color: #94a3b8; }
  @media print { .print-btn { display: none; } body { margin: 0; max-width: 100%; } }
</style>
</head>
<body>
<header>
  <div>
    <h1>${escapeHtml(COURSE_METADATA.courseCode)} · ${escapeHtml(COURSE_METADATA.courseName)} (${mode === 'questions-only' ? 'Practice Sheet' : 'Answer Key & Solutions'})</h1>
    <div class="meta">Scope: ${escapeHtml(filterLabel)} | Questions: ${questions.length} | Total Marks: ${totalMarks}</div>
  </div>
  <button class="print-btn" onclick="window.print()">Print / Save as PDF</button>
</header>
${cards}
</body>
</html>`;
}

export function downloadQuestionBank(
  questions: QuestionBankItem[],
  format: ExportFormat,
  mode: ExportMode,
  filterLabel: string
): void {
  const slug = mode === 'questions-only' ? 'questions-only' : 'with-solutions';
  const dateStamp = new Date().toISOString().slice(0, 10);

  if (format === 'markdown') {
    const md = buildMarkdownExport(questions, mode, filterLabel);
    triggerDownload(`n2t-40-40-bank-${slug}-${dateStamp}.md`, 'text/markdown', md);
  } else if (format === 'csv') {
    const csv = buildCsvExport(questions, mode);
    triggerDownload(`n2t-40-40-bank-${slug}-${dateStamp}.csv`, 'text/csv', csv);
  } else if (format === 'json') {
    const json = buildJsonExport(questions, mode, filterLabel);
    triggerDownload(`n2t-40-40-bank-${slug}-${dateStamp}.json`, 'application/json', json);
  } else {
    const html = buildPrintableHtmlExport(questions, mode, filterLabel);
    triggerDownload(`n2t-40-40-bank-${slug}-${dateStamp}.html`, 'text/html', html);
  }
}

export function openPrintPreview(
  questions: QuestionBankItem[],
  mode: ExportMode,
  filterLabel: string
): void {
  const html = buildPrintableHtmlExport(questions, mode, filterLabel);
  const win = window.open('', '_blank');
  if (win) {
    win.document.open();
    win.document.write(html);
    win.document.close();
  } else {
    // Fallback if popup blocked: download printable HTML directly
    downloadQuestionBank(questions, 'html', mode, filterLabel);
  }
}
