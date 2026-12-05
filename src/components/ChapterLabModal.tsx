import { useEffect, useState } from 'react';
import {
  BookOpen,
  Check,
  CheckCircle2,
  Circle,
  Clock,
  Code2,
  Cpu,
  FileQuestion,
  Heart,
  ListChecks,
  Pin,
  X,
} from 'lucide-react';
import type { ChapterData } from '../data/curriculum';
import type { ChapterId } from '../types/study';
import { HardwareVisualizerStudio } from './HardwareVisualizerStudio';
import { QuestionBankSection } from './QuestionBankSection';
import { StudyNotesPanel } from './StudyNotesPanel';

interface ChapterLabModalProps {
  chapter: ChapterData | null;
  isActiveChapter: boolean;
  isBookmarked: boolean;
  completedLessons: string[];
  selfCheckResults: Record<string, Record<string, boolean>>;
  bankStatus: Record<string, 'mastered' | 'review'>;
  onClose: () => void;
  onToggleLesson: (lessonId: string, chapterId: number) => void;
  onToggleBookmark: (chapterId: number) => void;
  onSetActiveChapter: (chapterId: number) => void;
  onLogStudyMinutes: (mins: number) => void;
  onSimulationStep: () => void;
  onRecordSelfCheck: (topicId: string, questionId: string, isCorrect: boolean) => void;
  onSetBankStatus: (questionId: string, status: 'mastered' | 'review') => void;
}

type ModalTab = 'notes' | 'labs' | 'visualizer' | 'questions';

export function ChapterLabModal({
  chapter,
  isActiveChapter,
  isBookmarked,
  completedLessons,
  selfCheckResults,
  bankStatus,
  onClose,
  onToggleLesson,
  onToggleBookmark,
  onSetActiveChapter,
  onLogStudyMinutes,
  onSimulationStep,
  onRecordSelfCheck,
  onSetBankStatus,
}: ChapterLabModalProps) {
  const [activeTab, setActiveTab] = useState<ModalTab>('notes');
  const [selectedLessonId, setSelectedLessonId] = useState<string>('');
  const [loggedToast, setLoggedToast] = useState(false);

  useEffect(() => {
    if (chapter && chapter.lessons.length > 0) {
      const firstIncomplete = chapter.lessons.find(
        (l) => !completedLessons.includes(l.id)
      );
      setSelectedLessonId(
        firstIncomplete ? firstIncomplete.id : chapter.lessons[0].id
      );
      setActiveTab('notes');
    }
  }, [chapter]);

  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    if (chapter) {
      window.addEventListener('keydown', handleKey);
    }
    return () => window.removeEventListener('keydown', handleKey);
  }, [chapter, onClose]);

  if (!chapter) return null;

  const selectedLesson =
    chapter.lessons.find((l) => l.id === selectedLessonId) || chapter.lessons[0];
  const chapterCompletedCount = chapter.lessons.filter((l) =>
    completedLessons.includes(l.id)
  ).length;
  const pct = Math.round((chapterCompletedCount / chapter.lessons.length) * 100);

  const handleLogFiveMins = () => {
    onLogStudyMinutes(5);
    setLoggedToast(true);
    window.setTimeout(() => setLoggedToast(false), 1800);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-light-on-surface/45 backdrop-blur-[2px] p-2 sm:p-4 lg:p-6"
      role="dialog"
      aria-modal="true"
      aria-labelledby="chapter-modal-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-6xl max-h-[94vh] sm:max-h-[90vh] rounded-[22px] sm:rounded-[28px] bg-light-surface-container-lowest shadow-xl flex flex-col overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal Header */}
        <div className="px-4 py-3.5 sm:px-6 sm:py-5 border-b border-light-surface-container-high flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-col gap-1 min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <span
                className={`inline-flex items-center px-3 py-0.5 rounded-full ${chapter.badgeColorClass} text-light-on-surface font-label text-xs font-medium`}
              >
                {chapter.label}
              </span>
              <span className="font-mono text-xs text-light-primary">
                {chapter.featuredChip}
              </span>
              <span className="font-label text-xs text-light-on-surface-variant tabular-nums">
                · {chapterCompletedCount}/{chapter.lessons.length} labs ({pct}%)
              </span>
            </div>
            <h2
              id="chapter-modal-title"
              className="font-headline text-lg sm:text-2xl font-bold text-light-on-surface truncate"
            >
              {chapter.title}
            </h2>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => onToggleBookmark(chapter.id)}
              aria-label={isBookmarked ? 'Remove bookmark' : 'Bookmark chapter'}
              className={`inline-flex items-center justify-center w-9 h-9 sm:w-10 sm:h-10 rounded-full transition-colors cursor-pointer ${
                isBookmarked
                  ? 'bg-light-surface-container text-light-primary'
                  : 'bg-light-surface-container-low text-light-on-surface-variant hover:text-light-primary'
              }`}
            >
              <Heart className={`w-4 h-4 ${isBookmarked ? 'fill-current' : ''}`} />
            </button>

            <button
              type="button"
              onClick={() => onSetActiveChapter(chapter.id)}
              disabled={isActiveChapter}
              className={`inline-flex items-center gap-1.5 px-3 sm:px-4 py-2 rounded-full font-label text-xs font-medium transition-colors whitespace-nowrap ${
                isActiveChapter
                  ? 'bg-accent-mint/70 text-light-on-surface cursor-default'
                  : 'bg-light-surface-container-low text-light-primary hover:bg-light-surface-container cursor-pointer'
              }`}
            >
              <Pin className="w-3.5 h-3.5" aria-hidden="true" />
              <span className="hidden sm:inline">{isActiveChapter ? 'Active Chapter' : 'Set Active'}</span>
              <span className="sm:hidden">{isActiveChapter ? 'Active' : 'Set'}</span>
            </button>

            <button
              type="button"
              onClick={onClose}
              aria-label="Close chapter workspace"
              className="inline-flex items-center justify-center w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-light-surface-container-low text-light-on-surface-variant hover:bg-light-surface-container hover:text-light-on-surface transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Workspace Tab Bar */}
        <div className="px-4 sm:px-6 py-2.5 bg-light-surface-container-low/70 border-b border-light-surface-container-high flex flex-wrap gap-1.5">
          {[
            { id: 'notes', label: '40/40 Study Notes', icon: BookOpen },
            { id: 'labs', label: `HDL / ASM Labs (${chapter.lessons.length})`, icon: ListChecks },
            { id: 'visualizer', label: 'Interactive Visualizer', icon: Cpu },
            { id: 'questions', label: 'Chapter Exam Questions', icon: FileQuestion },
          ].map((t) => {
            const Icon = t.icon;
            const selected = activeTab === t.id;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => setActiveTab(t.id as ModalTab)}
                className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full font-label text-xs font-medium transition-colors cursor-pointer ${
                  selected
                    ? 'bg-light-primary text-light-on-primary shadow-sm'
                    : 'bg-light-surface-container-lowest text-light-on-surface-variant hover:text-light-on-surface'
                }`}
              >
                <Icon className="w-3.5 h-3.5 shrink-0" />
                <span>{t.label}</span>
              </button>
            );
          })}
        </div>

        {/* Modal Body */}
        <div className="p-4 sm:p-6 overflow-y-auto flex-1 min-w-0">
          {activeTab === 'notes' && (
            <StudyNotesPanel
              chapterId={chapter.id as ChapterId}
              selfCheckResults={selfCheckResults}
              onRecordSelfCheck={onRecordSelfCheck}
            />
          )}

          {activeTab === 'visualizer' && (
            <HardwareVisualizerStudio
              compact
              initialTab={chapter.id as 1 | 2 | 3 | 4}
              onSimulationStep={onSimulationStep}
            />
          )}

          {activeTab === 'labs' && (
            <div className="grid grid-cols-1 md:grid-cols-12 gap-5 items-start">
              <div className="md:col-span-6 flex flex-col gap-2">
                <div className="flex items-center justify-between">
                  <h3 className="font-title text-sm font-semibold text-light-on-surface">
                    Lab Checklist ({chapter.lessons.length} Lessons)
                  </h3>
                  <button
                    type="button"
                    onClick={handleLogFiveMins}
                    className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-light-surface-container-low text-light-primary hover:bg-light-surface-container font-label text-xs font-medium transition-colors cursor-pointer"
                  >
                    {loggedToast ? (
                      <>
                        <Check className="w-3.5 h-3.5" aria-hidden="true" />
                        +5m Logged
                      </>
                    ) : (
                      <>
                        <Clock className="w-3.5 h-3.5" aria-hidden="true" />
                        Log +5m Study
                      </>
                    )}
                  </button>
                </div>

                <div className="flex flex-col gap-1.5 max-h-80 overflow-y-auto pr-1">
                  {chapter.lessons.map((lesson) => {
                    const done = completedLessons.includes(lesson.id);
                    const active = selectedLesson.id === lesson.id;
                    return (
                      <div
                        key={lesson.id}
                        className={`rounded-2xl px-3.5 py-2.5 flex items-center justify-between gap-2 transition-colors ${
                          active
                            ? 'bg-light-surface-container border border-light-primary/30'
                            : 'bg-light-surface-container-low/70 hover:bg-light-surface-container-low border border-transparent'
                        }`}
                      >
                        <button
                          type="button"
                          onClick={() => onToggleLesson(lesson.id, chapter.id)}
                          aria-label={`Mark ${lesson.title} as ${done ? 'incomplete' : 'complete'}`}
                          className="shrink-0 text-light-primary cursor-pointer"
                        >
                          {done ? (
                            <CheckCircle2 className="w-5 h-5 fill-light-primary/15" />
                          ) : (
                            <Circle className="w-5 h-5 text-light-outline" />
                          )}
                        </button>

                        <button
                          type="button"
                          onClick={() => setSelectedLessonId(lesson.id)}
                          className="flex-1 text-left min-w-0 cursor-pointer"
                        >
                          <div className="flex items-center gap-2">
                            <span
                              className={`font-title text-sm font-medium truncate ${
                                done
                                  ? 'text-light-on-surface-variant line-through'
                                  : 'text-light-on-surface'
                              }`}
                            >
                              {lesson.title}
                            </span>
                          </div>
                          <div className="font-mono text-[11px] text-light-primary">
                            {lesson.chipName} · {lesson.durationMins}m
                          </div>
                        </button>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Selected Chip Reference Panel */}
              <div className="md:col-span-6 rounded-[20px] bg-light-surface-container-low p-4 flex flex-col gap-3 min-w-0">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <Code2 className="w-4 h-4 text-light-primary" aria-hidden="true" />
                    <span className="font-mono text-sm font-semibold text-light-on-surface">
                      {selectedLesson.chipName}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => onToggleLesson(selectedLesson.id, chapter.id)}
                    className={`px-3 py-1 rounded-full font-label text-xs font-medium cursor-pointer transition-colors ${
                      completedLessons.includes(selectedLesson.id)
                        ? 'bg-accent-mint text-light-on-surface'
                        : 'bg-light-primary text-light-on-primary hover:bg-light-secondary'
                    }`}
                  >
                    {completedLessons.includes(selectedLesson.id) ? 'Completed' : 'Mark Done'}
                  </button>
                </div>

                <div>
                  <h4 className="font-title text-base font-semibold text-light-on-surface">
                    {selectedLesson.title}
                  </h4>
                  <p className="font-body text-xs text-light-on-surface-variant mt-1">
                    {selectedLesson.summary}
                  </p>
                </div>

                <pre className="rounded-2xl bg-light-inverse-surface text-light-inverse-on-surface p-3.5 font-mono text-xs overflow-x-auto leading-relaxed">
                  <code>{selectedLesson.hdlSnippet}</code>
                </pre>

                <div className="flex items-center gap-2 text-[11px] font-label text-light-on-surface-variant">
                  <Cpu className="w-3.5 h-3.5 text-light-primary" aria-hidden="true" />
                  <span>
                    Duration ~{selectedLesson.durationMins} mins · Click &quot;40/40 Study Notes&quot; for full exam prep
                  </span>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'questions' && (
            <QuestionBankSection
              compactChapterId={chapter.id as ChapterId}
              bankStatus={bankStatus}
              onSetBankStatus={onSetBankStatus}
            />
          )}
        </div>
      </div>
    </div>
  );
}
