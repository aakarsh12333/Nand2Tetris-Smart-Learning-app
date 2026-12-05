import { ArrowRight, ExternalLink, Laptop, Loader2 } from 'lucide-react';
import firebaseConfig from '../../firebase-applet-config.json';
import { HERO_IMAGE } from '../data/curriculum';
import { ResilientImage } from './ResilientImage';

interface WelcomeAuthViewProps {
  onSignIn: () => Promise<void>;
  onContinueGuest: () => void;
  signingIn: boolean;
  authError: string | null;
}

export function WelcomeAuthView({
  onSignIn,
  onContinueGuest,
  signingIn,
  authError,
}: WelcomeAuthViewProps) {
  return (
    <div className="min-h-screen w-full bg-light-surface-container-low flex items-center justify-center p-3 sm:p-6 lg:p-8">
      <main className="w-full max-w-5xl rounded-[24px] sm:rounded-[32px] bg-light-surface-container-lowest shadow-md overflow-hidden grid grid-cols-1 lg:grid-cols-12 items-stretch">
        {/* Visual Side */}
        <section
          aria-label="Welcome artwork"
          className="lg:col-span-6 bg-accent-lavender p-5 sm:p-8 lg:p-10 flex flex-col justify-between gap-5 sm:gap-8 relative overflow-hidden"
        >
          <div className="flex items-start">
            <div className="inline-block -rotate-3 border border-light-surface-container-lowest/75 px-4 py-2.5 sm:px-5 sm:py-3 rounded-[16px] bg-light-surface-container-lowest/15">
              <div className="font-display text-xl sm:text-2xl lg:text-[28px] leading-tight font-bold text-light-on-surface">
                Welcome
                <br />
                to Smart
                <br />
                <span className="text-[#FACC15] drop-shadow-[0_1px_1px_rgba(28,26,35,0.2)]">
                  Learning
                </span>
              </div>
            </div>
          </div>

          <div className="rounded-[20px] sm:rounded-[24px] bg-light-surface-container-lowest p-2.5 sm:p-3 shadow-md">
            <ResilientImage
              src={HERO_IMAGE}
              alt="Desk lamp illuminating an open Nand2Tetris computer architecture textbook and microchip"
              fallbackLabel="Nand2Tetris Smart Learning"
              className="w-full h-44 sm:h-60 lg:h-72 object-cover rounded-[14px] sm:rounded-[16px]"
            />
          </div>
        </section>

        {/* Action Side: Clean White Surface & Google Sign-In */}
        <section
          aria-label="Sign in to start learning"
          className="lg:col-span-6 bg-light-surface-container-lowest p-5 sm:p-8 lg:p-12 flex flex-col justify-between gap-6 sm:gap-8"
        >
          <div className="flex flex-col gap-2.5 sm:gap-3">
            <span className="font-mono text-xs font-medium text-light-primary">
              ETCCNT301 Nand2Tetris-I · Chapters 1–4 (40/40 Exam Hub)
            </span>
            <h1 className="font-display text-2xl sm:text-3xl lg:text-[40px] leading-[1.15] tracking-[-0.5px] font-bold text-light-on-surface text-balance">
              Discover Your Path
            </h1>
            <p className="font-body text-sm sm:text-[16px] leading-relaxed sm:leading-[26px] text-light-on-surface-variant text-pretty">
              Master Boolean logic, Sequential memory, Hack CPU architecture,
              and Machine Language &amp; Assembler from scratch—with mentor
              guides, interactive circuits, and a downloadable 40/40 exam bank.
            </p>
          </div>

          <div className="flex flex-col gap-4">
            <div className="grid grid-cols-3 gap-2 sm:gap-3 border-y border-light-surface-container-high py-3.5 sm:py-4 text-center sm:text-left">
              <div>
                <div className="font-headline text-base sm:text-lg font-bold text-light-on-surface tabular-nums">
                  4 / 30
                </div>
                <div className="font-label text-[11px] sm:text-xs text-light-on-surface-variant">
                  Units &amp; Topics
                </div>
              </div>
              <div>
                <div className="font-headline text-base sm:text-lg font-bold text-light-on-surface tabular-nums">
                  64 Qs
                </div>
                <div className="font-label text-[11px] sm:text-xs text-light-on-surface-variant">
                  40/40 Exam Bank
                </div>
              </div>
              <div>
                <div className="font-headline text-base sm:text-lg font-bold text-light-on-surface tabular-nums">
                  4
                </div>
                <div className="font-label text-[11px] sm:text-xs text-light-on-surface-variant">
                  Live Simulators
                </div>
              </div>
            </div>

            {authError && (
              <div
                role="alert"
                className="rounded-2xl bg-light-error-container px-4 py-3 font-body text-xs leading-relaxed text-light-on-error-container break-words space-y-2.5"
              >
                <p>{authError}</p>
                {authError.includes('not authorized') && (
                  <div className="flex flex-wrap items-center gap-2 pt-0.5">
                    <a
                      href={`https://console.firebase.google.com/project/${firebaseConfig.projectId}/authentication/settings`}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 rounded-full bg-light-surface-container-lowest px-3 py-1 font-label text-[11px] font-semibold text-light-primary hover:underline"
                    >
                      Open Firebase Auth Settings <ExternalLink className="w-3 h-3" />
                    </a>
                    <button
                      type="button"
                      onClick={onContinueGuest}
                      className="inline-flex items-center gap-1 rounded-full bg-light-primary px-3 py-1 font-label text-[11px] font-semibold text-light-on-primary cursor-pointer"
                    >
                      Enter App (Local Mode)
                    </button>
                  </div>
                )}
              </div>
            )}

            <div className="flex items-center justify-between gap-2.5 sm:gap-4 pt-1">
              <button
                type="button"
                onClick={() => void onSignIn()}
                disabled={signingIn}
                className="flex-1 min-w-0 inline-flex items-center justify-center gap-2 px-4 sm:px-7 py-3.5 rounded-full bg-light-primary text-light-on-primary font-label text-sm sm:text-[15px] font-medium shadow-sm hover:bg-light-secondary disabled:opacity-60 transition-colors cursor-pointer"
              >
                {signingIn ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin shrink-0" aria-hidden="true" />
                    <span className="truncate">Signing in...</span>
                  </>
                ) : (
                  <span className="truncate">Get Started with Google</span>
                )}
              </button>

              <button
                type="button"
                onClick={() => void onSignIn()}
                disabled={signingIn}
                aria-label="Continue with Google Sign-In"
                className="inline-flex items-center justify-center w-12 h-12 rounded-full border-2 border-light-primary/40 text-light-primary hover:bg-light-surface-container-low disabled:opacity-60 transition-colors cursor-pointer shrink-0"
              >
                <ArrowRight className="w-5 h-5" aria-hidden="true" />
              </button>
            </div>

            <button
              type="button"
              onClick={onContinueGuest}
              className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-full border border-light-outline-variant/70 bg-light-surface-container-low/60 hover:bg-light-surface-container text-light-on-surface-variant hover:text-light-on-surface font-label text-xs font-medium transition-colors cursor-pointer"
            >
              <Laptop className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span>Continue in Local Study Mode (Save on This Device)</span>
            </button>
          </div>
        </section>
      </main>
    </div>
  );
}
