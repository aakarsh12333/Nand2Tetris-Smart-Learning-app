import { AlertTriangle, CheckCircle2, Info, X } from 'lucide-react';
import { COURSE_METADATA, SYLLABUS_AUDIT_ITEMS } from '../data/syllabusAudit';

interface SyllabusGapsModalProps {
  open: boolean;
  onClose: () => void;
}

export function SyllabusGapsModal({ open, onClose }: SyllabusGapsModalProps) {
  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-light-on-surface/45 backdrop-blur-[2px] p-3 sm:p-6"
      role="dialog"
      aria-modal="true"
      onClick={onClose}
    >
      <div
        className="w-full max-w-3xl max-h-[90vh] rounded-[24px] sm:rounded-[28px] bg-light-surface-container-lowest shadow-xl flex flex-col overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-5 py-4 border-b border-light-surface-container-high flex items-center justify-between gap-3">
          <div>
            <h2 className="font-headline text-lg sm:text-xl font-bold text-light-on-surface">
              Syllabus Coverage &amp; Flagged Missing Details
            </h2>
            <p className="font-body text-xs text-light-on-surface-variant">
              {COURSE_METADATA.courseCode} {COURSE_METADATA.courseName} · End-Term ={' '}
              {COURSE_METADATA.evaluation.endTerm} Marks (Zero details invented)
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close syllabus audit"
            className="w-9 h-9 rounded-full bg-light-surface-container-low flex items-center justify-center cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-4 sm:p-6 overflow-y-auto space-y-3 text-xs leading-relaxed">
          {SYLLABUS_AUDIT_ITEMS.map((item) => (
            <div
              key={item.id}
              className="rounded-2xl bg-light-surface-container-low border border-light-outline-variant/60 p-4 space-y-1.5"
            >
              <div className="flex flex-wrap items-center justify-between gap-2 font-title font-bold text-light-on-surface">
                <span className="flex items-center gap-1.5">
                  <AlertTriangle className="w-4 h-4 text-light-tertiary shrink-0" />
                  {item.syllabusItem}
                </span>
                <span className="rounded-full bg-accent-yellow px-2.5 py-0.5 text-[10px] font-medium">
                  {item.status === 'partial-missing-notes' ? 'Missing Handout' : 'Naming Variance'}
                </span>
              </div>
              <p className="text-light-on-surface-variant">{item.details}</p>
              {item.whatToSupply && (
                <p className="flex items-start gap-1.5 text-light-primary font-medium">
                  <Info className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                  <span>To supply: {item.whatToSupply}</span>
                </p>
              )}
            </div>
          ))}
        </div>

        <div className="px-5 py-3.5 border-t border-light-surface-container-high flex items-center justify-between text-xs">
          <span className="inline-flex items-center gap-1.5 text-emerald-700 font-medium">
            <CheckCircle2 className="w-4 h-4" /> All other syllabus topics are 100% mapped.
          </span>
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-1.5 rounded-full bg-light-primary text-light-on-primary font-label font-medium cursor-pointer"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}
