import { useMemo, useState } from 'react';
import {
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Download,
  Eye,
  EyeOff,
  FileCode2,
  FileJson,
  FileSpreadsheet,
  FileText,
  Printer,
  RotateCcw,
  Search,
  Shuffle,
  Sparkles,
} from 'lucide-react';
import { CHAPTERS as SYLLABUS_CHAPTERS } from '../data';
import { QUESTION_BANK } from '../data/questionBank';
import type {
  ChapterId,
  DifficultyLevel,
  QuestionBankItem,
  QuestionType,
} from '../types/study';
import {
  downloadQuestionBank,
  openPrintPreview,
  type ExportFormat,
  type ExportMode,
} from '../utils/exporters';

interface QuestionBankSectionProps {
  bankStatus: Record<string, 'mastered' | 'review'>;
  onSetBankStatus: (questionId: string, status: 'mastered' | 'review') => void;
  compactChapterId?: ChapterId;
}

function buildMock40ExamIds(seed: number): string[] {
  const rotatePick = <T,>(arr: T[], offset: number): T | undefined =>
    arr.length ? arr[(offset + seed) % arr.length] : undefined;

  const picked: QuestionBankItem[] = [];
  ([1, 2, 3, 4] as ChapterId[]).forEach((ch, idx) => {
    const item = rotatePick(
      QUESTION_BANK.filter((q) => q.chapterId === ch && q.marks === 1),
      idx
    );
    if (item) picked.push(item);
  });
  ([1, 2, 3, 4] as ChapterId[]).forEach((ch, idx) => {
    const item = rotatePick(
      QUESTION_BANK.filter((q) => q.chapterId === ch && q.marks === 2),
      idx + 1
    );
    if (item) picked.push(item);
  });
  const item4 = rotatePick(
    QUESTION_BANK.filter((q) => q.marks === 4),
    0
  );
  if (item4) picked.push(item4);

  ([1, 2, 3, 4] as ChapterId[])
    .filter((_, idx) => idx !== seed % 4)
    .forEach((ch, idx) => {
      const item = rotatePick(
        QUESTION_BANK.filter((q) => q.chapterId === ch && q.marks === 8),
        idx
      );
      if (item) picked.push(item);
    });

  return picked.map((q) => q.id);
}

export function QuestionBankSection({
  bankStatus,
  onSetBankStatus,
  compactChapterId,
}: QuestionBankSectionProps) {
  const [chapterFilter, setChapterFilter] = useState<ChapterId | 'all'>(
    compactChapterId ?? 'all'
  );
  const [topicFilter, setTopicFilter] = useState<string>('all');
  const [typeFilter, setTypeFilter] = useState<QuestionType | 'all'>('all');
  const [difficultyFilter, setDifficultyFilter] = useState<DifficultyLevel | 'all'>('all');
  const [searchText, setSearchText] = useState('');
  const [mock40Mode, setMock40Mode] = useState(false);
  const [mockSeed, setMockSeed] = useState(0);
  const [revealedIds, setRevealedIds] = useState<Record<string, boolean>>({});
  const [selectedMcqOpt, setSelectedMcqOpt] = useState<Record<string, number>>({});
  const [exportMode, setExportMode] = useState<ExportMode>('with-solutions');

  const effectiveChapter = compactChapterId ?? chapterFilter;

  const availableTopics = useMemo(() => {
    const rel =
      effectiveChapter === 'all'
        ? SYLLABUS_CHAPTERS
        : SYLLABUS_CHAPTERS.filter((c) => c.id === effectiveChapter);
    return rel.flatMap((c) => c.topics);
  }, [effectiveChapter]);

  const mockIds = useMemo(() => new Set(buildMock40ExamIds(mockSeed)), [mockSeed]);

  const filteredQuestions = useMemo(() => {
    if (mock40Mode && !compactChapterId) {
      return QUESTION_BANK.filter((q) => mockIds.has(q.id));
    }
    const qLower = searchText.trim().toLowerCase();
    return QUESTION_BANK.filter((q) => {
      if (effectiveChapter !== 'all' && q.chapterId !== effectiveChapter) return false;
      if (topicFilter !== 'all' && q.topicId !== topicFilter) return false;
      if (typeFilter !== 'all' && q.type !== typeFilter) return false;
      if (difficultyFilter !== 'all' && q.difficulty !== difficultyFilter) return false;
      if (qLower) {
        const hay = `${q.question} ${q.topicTitle} ${q.answer} ${q.sourceTag}`.toLowerCase();
        if (!hay.includes(qLower)) return false;
      }
      return true;
    });
  }, [
    effectiveChapter,
    topicFilter,
    typeFilter,
    difficultyFilter,
    searchText,
    mock40Mode,
    compactChapterId,
    mockIds,
  ]);

  const totalMarks = filteredQuestions.reduce((sum, q) => sum + q.marks, 0);
  const masteredCount = Object.values(bankStatus).filter((v) => v === 'mastered').length;

  const filterLabel = useMemo(() => {
    if (mock40Mode && !compactChapterId) {
      return `40/40 Mock Exam Set #${mockSeed + 1} (Chapters 1–4)`;
    }
    const parts: string[] = [
      effectiveChapter === 'all' ? 'All Chapters (1–4)' : `Chapter ${effectiveChapter}`,
    ];
    if (typeFilter !== 'all') parts.push(typeFilter.toUpperCase());
    if (difficultyFilter !== 'all') parts.push(difficultyFilter.toUpperCase());
    return parts.join(' · ');
  }, [mock40Mode, compactChapterId, mockSeed, effectiveChapter, typeFilter, difficultyFilter]);

  const allRevealed =
    filteredQuestions.length > 0 && filteredQuestions.every((q) => !!revealedIds[q.id]);

  const toggleRevealAll = () => {
    const target = !allRevealed;
    const next = { ...revealedIds };
    filteredQuestions.forEach((q) => {
      next[q.id] = target;
    });
    setRevealedIds(next);
  };

  const handleExport = (fmt: ExportFormat) => {
    downloadQuestionBank(filteredQuestions, fmt, exportMode, filterLabel);
  };

  return (
    <section
      id={compactChapterId ? undefined : 'question-bank'}
      aria-label="40/40 Practice Question Bank and Exports"
      className={
        compactChapterId
          ? 'flex flex-col gap-4 min-w-0'
          : 'rounded-[24px] bg-light-surface-container-lowest p-4 sm:p-6 shadow-sm flex flex-col gap-5 min-w-0'
      }
    >
      {/* Header Row */}
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="min-w-0">
          <div className="inline-flex items-center gap-1.5 rounded-full bg-accent-lavender/35 px-3 py-1 font-mono text-[11px] font-medium text-light-primary">
            <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
            <span>
              {masteredCount}/{QUESTION_BANK.length} Mastered · 40/40 End-Term Prep
            </span>
          </div>
          <h2 className="mt-2 font-headline text-xl sm:text-[22px] leading-[28px] font-semibold text-light-on-surface">
            {compactChapterId
              ? `Chapter ${compactChapterId} Practice Questions (${filteredQuestions.length})`
              : '40/40 Practice Question Bank & Downloads'}
          </h2>
          <p className="font-body text-xs sm:text-[14px] leading-[20px] text-light-on-surface-variant">
            MCQ (1M), Short Answer (2M), Numerical/Trace (4M–5M) &amp; Long Answer (8M) with marking rubrics.
          </p>
        </div>

        {!compactChapterId && (
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setMock40Mode((m) => !m)}
              className={`inline-flex items-center gap-2 px-4 py-2 rounded-full font-label text-xs font-medium transition-colors cursor-pointer ${
                mock40Mode
                  ? 'bg-light-primary text-light-on-primary shadow-sm'
                  : 'bg-accent-yellow text-light-on-surface hover:bg-accent-lavender/70'
              }`}
            >
              <Sparkles className="w-3.5 h-3.5" />
              {mock40Mode ? 'Exit 40-Mark Mock' : 'Build 40-Mark Mock Exam'}
            </button>
            {mock40Mode && (
              <button
                type="button"
                onClick={() => setMockSeed((s) => s + 1)}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-full bg-light-surface-container-low text-light-primary font-label text-xs font-medium cursor-pointer"
              >
                <Shuffle className="w-3.5 h-3.5" /> New 40M Set
              </button>
            )}
          </div>
        )}
      </div>

      {/* Export Bar */}
      <div className="rounded-[20px] bg-light-surface-container-low p-3.5 sm:p-4 flex flex-col gap-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2 font-title text-xs sm:text-sm font-semibold text-light-on-surface">
            <Download className="w-4 h-4 text-light-primary shrink-0" />
            <span>
              Download Bank ({filteredQuestions.length} Qs · {totalMarks} Marks)
            </span>
          </div>

          <div className="grid grid-cols-2 sm:inline-flex w-full sm:w-auto gap-1 rounded-full bg-light-surface-container-lowest p-1 border border-light-outline-variant/60 text-xs">
            <button
              type="button"
              onClick={() => setExportMode('questions-only')}
              className={`px-3 py-1 rounded-full font-label font-medium transition-colors cursor-pointer ${
                exportMode === 'questions-only'
                  ? 'bg-light-primary text-light-on-primary'
                  : 'text-light-on-surface-variant'
              }`}
            >
              Questions Only
            </button>
            <button
              type="button"
              onClick={() => setExportMode('with-solutions')}
              className={`px-3 py-1 rounded-full font-label font-medium transition-colors cursor-pointer ${
                exportMode === 'with-solutions'
                  ? 'bg-light-primary text-light-on-primary'
                  : 'text-light-on-surface-variant'
              }`}
            >
              + Solutions
            </button>
          </div>
        </div>

        <div className="grid grid-cols-2 sm:flex sm:flex-wrap gap-2">
          <button
            type="button"
            disabled={filteredQuestions.length === 0}
            onClick={() => handleExport('markdown')}
            className="inline-flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-full bg-light-surface-container-lowest border border-light-outline-variant/70 text-xs font-medium hover:bg-light-surface-container cursor-pointer disabled:opacity-40"
          >
            <FileText className="w-3.5 h-3.5 text-light-primary" /> Markdown (.md)
          </button>
          <button
            type="button"
            disabled={filteredQuestions.length === 0}
            onClick={() => openPrintPreview(filteredQuestions, exportMode, filterLabel)}
            className="inline-flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-full bg-light-surface-container-lowest border border-light-outline-variant/70 text-xs font-medium hover:bg-light-surface-container cursor-pointer disabled:opacity-40"
          >
            <Printer className="w-3.5 h-3.5 text-rose-600" /> Print / PDF
          </button>
          <button
            type="button"
            disabled={filteredQuestions.length === 0}
            onClick={() => handleExport('html')}
            className="inline-flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-full bg-light-surface-container-lowest border border-light-outline-variant/70 text-xs font-medium hover:bg-light-surface-container cursor-pointer disabled:opacity-40"
          >
            <FileCode2 className="w-3.5 h-3.5 text-amber-600" /> HTML View
          </button>
          <button
            type="button"
            disabled={filteredQuestions.length === 0}
            onClick={() => handleExport('csv')}
            className="inline-flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-full bg-light-surface-container-lowest border border-light-outline-variant/70 text-xs font-medium hover:bg-light-surface-container cursor-pointer disabled:opacity-40"
          >
            <FileSpreadsheet className="w-3.5 h-3.5 text-emerald-600" /> CSV (.csv)
          </button>
          <button
            type="button"
            disabled={filteredQuestions.length === 0}
            onClick={() => handleExport('json')}
            className="col-span-2 sm:col-span-1 inline-flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-full bg-light-surface-container-lowest border border-light-outline-variant/70 text-xs font-medium hover:bg-light-surface-container cursor-pointer disabled:opacity-40"
          >
            <FileJson className="w-3.5 h-3.5 text-sky-600" /> JSON (.json)
          </button>
        </div>
      </div>

      {/* Filters */}
      {(!mock40Mode || compactChapterId) && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-2.5">
          <div className="relative sm:col-span-2 lg:col-span-2">
            <Search className="w-4 h-4 text-light-on-surface-variant absolute left-3 top-2.5 pointer-events-none" />
            <input
              type="text"
              value={searchText}
              onChange={(e) => setSearchText(e.target.value)}
              placeholder="Filter questions (ALU, PC, Fill.asm...)"
              className="w-full rounded-full bg-light-surface-container-low border border-light-outline-variant/60 py-2 pl-9 pr-3 text-xs focus:outline-none focus:ring-2 focus:ring-light-primary"
            />
          </div>

          {!compactChapterId && (
            <select
              value={chapterFilter}
              onChange={(e) => {
                const v = e.target.value === 'all' ? 'all' : (Number(e.target.value) as ChapterId);
                setChapterFilter(v);
                setTopicFilter('all');
              }}
              aria-label="Filter bank by chapter"
              className="rounded-full bg-light-surface-container-low border border-light-outline-variant/60 px-3 py-2 text-xs"
            >
              <option value="all">All Chapters (1–4)</option>
              {SYLLABUS_CHAPTERS.map((c) => (
                <option key={c.id} value={c.id}>
                  Ch {c.id}: {c.title}
                </option>
              ))}
            </select>
          )}

          <select
            value={topicFilter}
            onChange={(e) => setTopicFilter(e.target.value)}
            aria-label="Filter bank by topic"
            className="rounded-full bg-light-surface-container-low border border-light-outline-variant/60 px-3 py-2 text-xs"
          >
            <option value="all">All Topics</option>
            {availableTopics.map((t) => (
              <option key={t.id} value={t.id}>
                {t.code} {t.title}
              </option>
            ))}
          </select>

          <div className="grid grid-cols-2 gap-2">
            <select
              value={typeFilter}
              onChange={(e) => setTypeFilter(e.target.value as QuestionType | 'all')}
              aria-label="Filter bank by type"
              className="rounded-full bg-light-surface-container-low border border-light-outline-variant/60 px-2.5 py-2 text-xs"
            >
              <option value="all">All Types</option>
              <option value="mcq">MCQ (1M)</option>
              <option value="short">Short (2M)</option>
              <option value="numerical">Trace/Num</option>
              <option value="long">Long (8M)</option>
            </select>

            <select
              value={difficultyFilter}
              onChange={(e) => setDifficultyFilter(e.target.value as DifficultyLevel | 'all')}
              aria-label="Filter bank by difficulty"
              className="rounded-full bg-light-surface-container-low border border-light-outline-variant/60 px-2.5 py-2 text-xs"
            >
              <option value="all">All Diff</option>
              <option value="easy">Easy</option>
              <option value="medium">Medium</option>
              <option value="hard">Hard</option>
            </select>
          </div>
        </div>
      )}

      {/* Action Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
        <div className="flex items-center gap-2">
          <span className="font-mono text-light-on-surface-variant">
            Showing {filteredQuestions.length} question{filteredQuestions.length === 1 ? '' : 's'} ({totalMarks} Marks)
          </span>
          {(searchText || chapterFilter !== 'all' || topicFilter !== 'all' || typeFilter !== 'all' || difficultyFilter !== 'all') && (
            <button
              type="button"
              onClick={() => {
                if (!compactChapterId) setChapterFilter('all');
                setTopicFilter('all');
                setTypeFilter('all');
                setDifficultyFilter('all');
                setSearchText('');
              }}
              className="inline-flex items-center gap-1 text-light-primary hover:underline cursor-pointer"
            >
              <RotateCcw className="w-3 h-3" /> Reset
            </button>
          )}
        </div>

        <button
          type="button"
          onClick={toggleRevealAll}
          className="inline-flex items-center gap-1.5 rounded-full bg-light-surface-container px-3 py-1 font-label font-medium text-light-primary cursor-pointer"
        >
          {allRevealed ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
          {allRevealed ? 'Hide All Solutions' : 'Reveal All Solutions'}
        </button>
      </div>

      {/* Question Cards */}
      <div className="space-y-3">
        {filteredQuestions.map((q, idx) => {
          const isOpen = !!revealedIds[q.id];
          const status = bankStatus[q.id];
          const pickedOpt = selectedMcqOpt[q.id];

          return (
            <article
              key={q.id}
              className="rounded-[20px] bg-light-surface-container-low/75 border border-light-outline-variant/60 p-4 space-y-3"
            >
              <div className="flex flex-wrap items-center justify-between gap-2 text-[11px]">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="rounded-full bg-accent-lavender/50 px-2.5 py-0.5 font-title font-bold text-light-on-surface">
                    Q{idx + 1} · Ch {q.chapterId}
                  </span>
                  <span className="font-semibold text-light-on-surface">{q.topicTitle}</span>
                  <span className="text-light-on-surface-variant">({q.sourceTag})</span>
                </div>
                <span className="rounded-full bg-light-surface-container-lowest px-2.5 py-0.5 font-mono font-semibold text-light-primary">
                  {q.type.toUpperCase()} · {q.marks}M · {q.difficulty}
                </span>
              </div>

              <p className="font-body text-sm font-medium leading-relaxed whitespace-pre-wrap break-words">
                {q.question}
              </p>

              {q.options && q.options.length > 0 && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {q.options.map((opt, oIdx) => {
                    const isSel = pickedOpt === oIdx;
                    const isRight = q.correctOptionIndex === oIdx;
                    return (
                      <button
                        key={oIdx}
                        type="button"
                        onClick={() => {
                          setSelectedMcqOpt((p) => ({ ...p, [q.id]: oIdx }));
                          setRevealedIds((p) => ({ ...p, [q.id]: true }));
                          onSetBankStatus(q.id, isRight ? 'mastered' : 'review');
                        }}
                        className={`rounded-xl border px-3 py-2 text-left text-xs transition cursor-pointer ${
                          isSel
                            ? isRight
                              ? 'bg-accent-mint/70 border-emerald-600 font-semibold'
                              : 'bg-light-error-container border-light-error'
                            : isOpen && isRight
                              ? 'bg-accent-mint/50 border-emerald-600'
                              : 'bg-light-surface-container-lowest border-light-outline-variant/60 hover:bg-light-surface-container'
                        }`}
                      >
                        <strong className="mr-1.5">{String.fromCharCode(65 + oIdx)})</strong>
                        {opt}
                      </button>
                    );
                  })}
                </div>
              )}

              <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => setRevealedIds((p) => ({ ...p, [q.id]: !p[q.id] }))}
                  className="inline-flex items-center gap-1 rounded-full bg-light-surface-container-lowest border border-light-outline-variant/70 px-3 py-1 font-label text-xs font-medium text-light-primary cursor-pointer"
                >
                  {isOpen ? (
                    <>
                      <ChevronUp className="w-3.5 h-3.5" /> Hide Answer &amp; Rubric
                    </>
                  ) : (
                    <>
                      <ChevronDown className="w-3.5 h-3.5" /> Reveal Answer &amp; Rubric
                    </>
                  )}
                </button>

                <div className="flex items-center gap-1.5 text-xs">
                  <button
                    type="button"
                    onClick={() => onSetBankStatus(q.id, 'mastered')}
                    className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 cursor-pointer border ${
                      status === 'mastered'
                        ? 'bg-accent-mint border-emerald-600 font-semibold'
                        : 'bg-light-surface-container-lowest border-light-outline-variant/60 text-light-on-surface-variant'
                    }`}
                  >
                    <CheckCircle2 className="w-3.5 h-3.5" /> Mastered
                  </button>
                  <button
                    type="button"
                    onClick={() => onSetBankStatus(q.id, 'review')}
                    className={`rounded-full px-2.5 py-1 cursor-pointer border ${
                      status === 'review'
                        ? 'bg-accent-yellow border-amber-600 font-semibold'
                        : 'bg-light-surface-container-lowest border-light-outline-variant/60 text-light-on-surface-variant'
                    }`}
                  >
                    Review
                  </button>
                </div>
              </div>

              {isOpen && (
                <div className="rounded-2xl bg-light-surface-container-lowest border border-light-outline-variant/60 p-3.5 text-xs space-y-2 leading-relaxed">
                  <div>
                    <strong className="text-light-primary">Answer: </strong>
                    {q.answer}
                  </div>
                  <div>
                    <div className="font-semibold uppercase tracking-wide text-[11px] text-light-on-surface-variant">
                      Step-by-Step Solution
                    </div>
                    <ol className="list-decimal pl-4 mt-1 space-y-0.5">
                      {q.solutionSteps.map((s, si) => (
                        <li key={si}>{s}</li>
                      ))}
                    </ol>
                  </div>
                  <div>
                    <div className="font-semibold uppercase tracking-wide text-[11px] text-light-primary">
                      40/40 Marking Scheme
                    </div>
                    <ul className="list-disc pl-4 mt-1 space-y-0.5">
                      {q.markingScheme.map((m, mi) => (
                        <li key={mi}>{m}</li>
                      ))}
                    </ul>
                  </div>
                  <div className="rounded-xl bg-light-error-container/50 p-2 text-light-on-error-container">
                    <strong>Common Trap: </strong>
                    {q.commonMistake}
                  </div>
                </div>
              )}
            </article>
          );
        })}
      </div>
    </section>
  );
}
