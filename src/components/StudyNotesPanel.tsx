import { useEffect, useState } from 'react';
import {
  AlertTriangle,
  Award,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Copy,
  Lightbulb,
  Sparkles,
  Target,
  XCircle,
} from 'lucide-react';
import { CHAPTERS as SYLLABUS_CHAPTERS } from '../data';
import type { ChapterId } from '../types/study';

interface StudyNotesPanelProps {
  chapterId: ChapterId;
  selfCheckResults: Record<string, Record<string, boolean>>;
  onRecordSelfCheck: (topicId: string, questionId: string, isCorrect: boolean) => void;
}

export function StudyNotesPanel({
  chapterId,
  selfCheckResults,
  onRecordSelfCheck,
}: StudyNotesPanelProps) {
  const syllabusChapter = SYLLABUS_CHAPTERS.find((c) => c.id === chapterId);
  const topics = syllabusChapter?.topics ?? [];
  const [selectedTopicId, setSelectedTopicId] = useState<string>(topics[0]?.id ?? '');
  const [revealed, setRevealed] = useState<Record<string, boolean>>({});
  const [chosenMcq, setChosenMcq] = useState<Record<string, string>>({});
  const [copiedIdx, setCopiedIdx] = useState<number | null>(null);

  useEffect(() => {
    if (topics.length > 0 && !topics.some((t) => t.id === selectedTopicId)) {
      setSelectedTopicId(topics[0].id);
    }
  }, [chapterId, topics, selectedTopicId]);

  if (!syllabusChapter || topics.length === 0) return null;
  const activeTopic = topics.find((t) => t.id === selectedTopicId) ?? topics[0];

  const handleCopy = (idx: number, content: string) => {
    navigator.clipboard?.writeText(content);
    setCopiedIdx(idx);
    window.setTimeout(() => setCopiedIdx(null), 1500);
  };

  return (
    <div className="flex flex-col gap-5 min-w-0">
      {/* Chapter Exam Overview & Missing Alerts */}
      <div className="rounded-[20px] bg-light-surface-container-low p-4 sm:p-5 flex flex-col gap-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="font-mono text-xs font-semibold text-light-primary">
            {syllabusChapter.bookMapping} · {syllabusChapter.hours}h
          </span>
          <span className="inline-flex items-center gap-1 rounded-full bg-accent-yellow px-3 py-0.5 font-label text-[11px] font-medium text-light-on-surface">
            <Award className="w-3.5 h-3.5" aria-hidden="true" />
            {syllabusChapter.courseOutcomes}
          </span>
        </div>
        <p className="font-body text-xs sm:text-sm text-light-on-surface-variant leading-relaxed">
          <strong className="text-light-on-surface">40/40 Exam Focus: </strong>
          {syllabusChapter.examFocusSummary}
        </p>
        {syllabusChapter.missingAlerts.length > 0 && (
          <div className="rounded-2xl bg-light-tertiary-container/60 border border-light-tertiary/20 px-3.5 py-2.5 text-xs text-light-on-tertiary-container flex items-start gap-2">
            <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5 text-light-tertiary" aria-hidden="true" />
            <div className="space-y-1">
              {syllabusChapter.missingAlerts.map((alert, i) => (
                <p key={i} className="leading-relaxed">
                  {alert}
                </p>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Topic Selector Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start min-w-0">
        <aside className="lg:col-span-4 flex flex-col gap-1.5 max-h-60 lg:max-h-[540px] overflow-y-auto pr-1">
          <div className="font-title text-xs font-semibold uppercase tracking-wider text-light-on-surface-variant px-2 pb-1">
            Syllabus Topics ({topics.length})
          </div>
          {topics.map((t) => {
            const active = t.id === activeTopic.id;
            const topicChecks = selfCheckResults[t.id] ?? {};
            const solvedCount = Object.values(topicChecks).filter(Boolean).length;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => setSelectedTopicId(t.id)}
                className={`w-full text-left rounded-2xl px-3.5 py-2.5 transition-colors cursor-pointer border ${
                  active
                    ? 'bg-light-primary text-light-on-primary border-light-primary shadow-sm'
                    : 'bg-light-surface-container-low/80 hover:bg-light-surface-container text-light-on-surface border-transparent'
                }`}
              >
                <div className="flex items-center justify-between gap-2 text-[11px] font-mono opacity-85">
                  <span>Topic {t.code}</span>
                  <span>
                    {solvedCount}/{t.selfCheck.length} ✓
                  </span>
                </div>
                <div className="mt-0.5 font-title text-xs sm:text-sm font-semibold leading-snug">
                  {t.title}
                </div>
              </button>
            );
          })}
        </aside>

        {/* Active Topic Deep Mentor Guide */}
        <div className="lg:col-span-8 flex flex-col gap-4 min-w-0">
          {activeTopic.missingNoteFlag && (
            <div className="rounded-2xl bg-light-tertiary-container/60 border border-light-tertiary/25 p-3.5 text-xs text-light-on-tertiary-container flex items-start gap-2">
              <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5 text-light-tertiary" />
              <span>{activeTopic.missingNoteFlag}</span>
            </div>
          )}

          {/* Header */}
          <div className="rounded-[20px] bg-light-surface-container-low p-4 sm:p-5">
            <div className="flex flex-wrap items-center gap-2 text-[11px] font-mono text-light-primary">
              <span>{activeTopic.code}</span>
              <span>· {activeTopic.estimatedMinutes} min read</span>
              <span>· Sources: {activeTopic.sourceRefs.join(', ')}</span>
            </div>
            <h3 className="mt-1.5 font-headline text-lg sm:text-xl font-bold text-light-on-surface">
              {activeTopic.title}
            </h3>
            <p className="mt-1.5 font-body text-sm font-medium text-light-primary">
              {activeTopic.simpleExplanation.hook}
            </p>
          </div>

          {/* 1. Plain-English Explanation + Analogy + Steps */}
          <div className="rounded-[20px] bg-light-surface-container-lowest border border-light-outline-variant/60 p-4 sm:p-5 flex flex-col gap-4">
            <div className="flex items-center gap-2 font-title text-sm font-bold text-light-on-surface">
              <Lightbulb className="w-4 h-4 text-light-primary shrink-0" />
              <span>Plain-English Breakdown</span>
            </div>

            <div className="space-y-2.5 font-body text-sm leading-relaxed text-light-on-surface-variant">
              {activeTopic.simpleExplanation.paragraphs.map((p, i) => (
                <p key={i}>{p}</p>
              ))}
            </div>

            <div className="rounded-2xl bg-accent-lavender/30 border border-light-primary/20 p-3.5">
              <div className="flex items-center gap-1.5 font-title text-xs font-bold text-light-primary">
                <Sparkles className="w-3.5 h-3.5 shrink-0" />
                <span>Real-World Analogy: {activeTopic.simpleExplanation.analogyTitle}</span>
              </div>
              <p className="mt-1 font-body text-xs sm:text-sm leading-relaxed text-light-on-surface">
                {activeTopic.simpleExplanation.analogyBody}
              </p>
            </div>

            <div>
              <div className="font-label text-[11px] font-semibold uppercase tracking-wider text-light-on-surface-variant mb-2">
                Step-by-Step Method
              </div>
              <ol className="space-y-1.5">
                {activeTopic.simpleExplanation.stepByStep.map((step, i) => (
                  <li
                    key={i}
                    className="flex items-start gap-2.5 rounded-xl bg-light-surface-container-low px-3 py-2 text-xs sm:text-sm leading-relaxed"
                  >
                    <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-light-primary text-light-on-primary text-[11px] font-bold mt-0.5">
                      {i + 1}
                    </span>
                    <span>{step}</span>
                  </li>
                ))}
              </ol>
            </div>
          </div>

          {/* 2. Takeaways, Formulas & Worked Examples */}
          <div className="rounded-[20px] bg-light-surface-container-lowest border border-light-outline-variant/60 p-4 sm:p-5 flex flex-col gap-4 min-w-0">
            <h4 className="font-title text-sm font-bold text-light-on-surface">
              Key Rules, Formulas &amp; Reference Snippets
            </h4>
            <ul className="space-y-1.5 text-xs sm:text-sm">
              {activeTopic.keyTakeaways.map((item, i) => (
                <li key={i} className="flex items-start gap-2 leading-relaxed">
                  <CheckCircle2 className="w-4 h-4 shrink-0 text-light-primary mt-0.5" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>

            {activeTopic.formulasOrSnippets.map((block, idx) => (
              <div
                key={idx}
                className="rounded-2xl overflow-hidden border border-light-outline-variant/70 min-w-0"
              >
                <div className="flex items-center justify-between gap-2 bg-light-surface-container px-3.5 py-2 text-xs font-semibold">
                  <span className="truncate">{block.label}</span>
                  <button
                    type="button"
                    onClick={() => handleCopy(idx, block.content)}
                    className="inline-flex items-center gap-1 rounded-full bg-light-surface-container-lowest px-2.5 py-0.5 text-[11px] cursor-pointer shrink-0"
                  >
                    {copiedIdx === idx ? (
                      <Check className="w-3 h-3 text-emerald-600" />
                    ) : (
                      <Copy className="w-3 h-3" />
                    )}
                    {copiedIdx === idx ? 'Copied' : 'Copy'}
                  </button>
                </div>
                <pre className="bg-light-inverse-surface text-light-inverse-on-surface p-3.5 font-mono text-[11px] sm:text-xs overflow-x-auto leading-relaxed">
                  <code>{block.content}</code>
                </pre>
              </div>
            ))}

            {activeTopic.workedExamples.length > 0 && (
              <div className="space-y-3 pt-1">
                <div className="font-label text-[11px] font-semibold uppercase tracking-wider text-light-on-surface-variant">
                  Worked Exam Examples
                </div>
                {activeTopic.workedExamples.map((ex, i) => (
                  <div
                    key={i}
                    className="rounded-2xl bg-light-surface-container-low p-3.5 text-xs sm:text-sm space-y-2"
                  >
                    <div className="font-title font-bold">{ex.title}</div>
                    <p className="whitespace-pre-wrap text-light-on-surface-variant">{ex.problem}</p>
                    <ol className="list-decimal pl-5 space-y-1">
                      {ex.steps.map((s, si) => (
                        <li key={si}>{s}</li>
                      ))}
                    </ol>
                    <div className="inline-block rounded-full bg-accent-mint/70 px-3 py-1 font-mono text-xs font-semibold text-light-on-surface">
                      Result: {ex.finalAnswer}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* 3. 40/40 Exam Tips & Common Traps */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="rounded-[20px] bg-accent-mint/35 border border-light-outline-variant/50 p-4 space-y-2">
              <div className="flex items-center gap-1.5 font-title text-xs font-bold text-light-on-surface">
                <Award className="w-4 h-4 text-light-primary" />
                <span>40/40 Examiner Checklist</span>
              </div>
              <ul className="space-y-1.5 text-xs leading-relaxed text-light-on-surface">
                {activeTopic.examTips40.map((tip, i) => (
                  <li key={i}>• {tip}</li>
                ))}
              </ul>
            </div>

            <div className="rounded-[20px] bg-light-error-container/45 border border-light-error/20 p-4 space-y-2">
              <div className="flex items-center gap-1.5 font-title text-xs font-bold text-light-on-error-container">
                <AlertTriangle className="w-4 h-4 text-light-error" />
                <span>Common Traps to Avoid</span>
              </div>
              <ul className="space-y-1.5 text-xs leading-relaxed text-light-on-error-container">
                {activeTopic.commonTraps.map((trap, i) => (
                  <li key={i}>• {trap}</li>
                ))}
              </ul>
            </div>
          </div>

          {/* 4. Quick Inline Self-Check */}
          <div className="rounded-[20px] bg-light-surface-container-low p-4 sm:p-5 space-y-3">
            <div className="flex items-center gap-2 font-title text-sm font-bold text-light-on-surface">
              <Target className="w-4 h-4 text-light-primary" />
              <span>Quick Self-Check ({activeTopic.selfCheck.length} Questions)</span>
            </div>

            {activeTopic.selfCheck.map((q, idx) => {
              const isOpen = !!revealed[q.id];
              const chosen = chosenMcq[q.id];
              const status = selfCheckResults[activeTopic.id]?.[q.id];
              return (
                <div
                  key={q.id}
                  className="rounded-2xl bg-light-surface-container-lowest border border-light-outline-variant/60 p-3.5 space-y-2.5"
                >
                  <div className="flex items-start justify-between gap-2 text-xs sm:text-sm font-medium">
                    <span>
                      <strong className="text-light-primary mr-1.5">Q{idx + 1}.</strong>
                      {q.prompt}
                    </span>
                    {q.marks && (
                      <span className="shrink-0 rounded-full bg-light-surface-container px-2 py-0.5 font-mono text-[11px]">
                        {q.marks}M
                      </span>
                    )}
                  </div>

                  {q.options && (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      {q.options.map((opt) => {
                        const isSel = chosen === opt;
                        const isRight = opt === q.answer;
                        return (
                          <button
                            key={opt}
                            type="button"
                            onClick={() => {
                              setChosenMcq((p) => ({ ...p, [q.id]: opt }));
                              setRevealed((p) => ({ ...p, [q.id]: true }));
                              onRecordSelfCheck(activeTopic.id, q.id, isRight);
                            }}
                            className={`rounded-xl border px-3 py-2 text-left text-xs transition cursor-pointer ${
                              isSel
                                ? isRight
                                  ? 'bg-accent-mint/60 border-emerald-600 font-semibold'
                                  : 'bg-light-error-container border-light-error'
                                : 'bg-light-surface-container-low border-light-outline-variant/60 hover:bg-light-surface-container'
                            }`}
                          >
                            {opt}
                          </button>
                        );
                      })}
                    </div>
                  )}

                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <button
                      type="button"
                      onClick={() => setRevealed((p) => ({ ...p, [q.id]: !p[q.id] }))}
                      className="inline-flex items-center gap-1 rounded-full bg-light-surface-container px-3 py-1 font-label text-xs font-medium text-light-primary cursor-pointer"
                    >
                      {isOpen ? (
                        <>
                          <ChevronUp className="w-3.5 h-3.5" /> Hide Answer
                        </>
                      ) : (
                        <>
                          <ChevronDown className="w-3.5 h-3.5" /> Reveal Answer
                        </>
                      )}
                    </button>

                    {isOpen && (
                      <div className="flex items-center gap-1.5 text-xs">
                        <button
                          type="button"
                          onClick={() => onRecordSelfCheck(activeTopic.id, q.id, true)}
                          className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 cursor-pointer border ${
                            status === true
                              ? 'bg-accent-mint border-emerald-600 font-semibold'
                              : 'bg-light-surface-container-low border-light-outline-variant/60'
                          }`}
                        >
                          <Check className="w-3 h-3" /> Got it
                        </button>
                        <button
                          type="button"
                          onClick={() => onRecordSelfCheck(activeTopic.id, q.id, false)}
                          className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 cursor-pointer border ${
                            status === false
                              ? 'bg-light-error-container border-light-error font-semibold'
                              : 'bg-light-surface-container-low border-light-outline-variant/60'
                          }`}
                        >
                          <XCircle className="w-3 h-3" /> Review
                        </button>
                      </div>
                    )}
                  </div>

                  {isOpen && (
                    <div className="rounded-xl bg-light-surface-container-low p-3 text-xs leading-relaxed space-y-1">
                      <div>
                        <strong className="text-light-primary">Answer: </strong>
                        {q.answer}
                      </div>
                      <div className="text-light-on-surface-variant">
                        <strong>Reasoning: </strong>
                        {q.reasoning}
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
