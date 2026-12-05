import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { onAuthStateChanged, type User } from 'firebase/auth';
import {
  doc,
  getDoc,
  onSnapshot,
  serverTimestamp,
  setDoc,
  updateDoc,
} from 'firebase/firestore';
import {
  AlertTriangle,
  ArrowRight,
  ArrowUpRight,
  Award,
  BarChart3,
  Bell,
  BookOpen,
  Check,
  Clock,
  Cpu,
  FileQuestion,
  Heart,
  Home,
  Library,
  Loader2,
  LogIn,
  LogOut,
  MoreVertical,
  Pause,
  Play,
  PlayCircle,
  Plus,
  RotateCcw,
  Search,
  SlidersHorizontal,
  TrendingUp,
  X,
} from 'lucide-react';
import { ChapterLabModal } from './components/ChapterLabModal';
import { HardwareVisualizerStudio } from './components/HardwareVisualizerStudio';
import { QuestionBankSection } from './components/QuestionBankSection';
import { ResilientImage } from './components/ResilientImage';
import { SyllabusGapsModal } from './components/SyllabusGapsModal';
import { WelcomeAuthView } from './components/WelcomeAuthView';
import {
  CHAPTERS,
  GOAL_READER_IMAGE,
  HERO_IMAGE,
  MONTHLY_PROGRESS,
} from './data/curriculum';
import { ALL_TOPICS } from './data';
import {
  OperationType,
  auth,
  completeRedirectSignIn,
  createEmptyProgress,
  db,
  formatFirebaseAuthError,
  formatFirestoreErrorMessage,
  getCurrentMonthBucket,
  getTodayIsoDate,
  signInWithGoogle,
  signOutUser,
  type MonthlyMap,
  type UserProgressDoc,
} from './firebase';

type NavSection = 'home' | 'chapters' | 'bank' | 'simulations' | 'plan';
type ChapterFilter = 'all' | 'bookmarked' | 'in-progress' | 'completed';
type ChartMetric = 'lessons' | 'hours';

interface ProgressState {
  activeChapterId: number | null;
  completedLessons: string[];
  bookmarkedChapterIds: number[];
  todayMins: number;
  dailyGoalMins: number;
  weeklyStudyMins: number;
  monthlyLessons: MonthlyMap;
  monthlyHours: MonthlyMap;
  lastStudyDate: string;
  simulationsRun: number;
}

const EMPTY_PROGRESS: ProgressState = {
  activeChapterId: null,
  completedLessons: [],
  bookmarkedChapterIds: [],
  todayMins: 0,
  dailyGoalMins: 45,
  weeklyStudyMins: 0,
  monthlyLessons: { oct: 0, nov: 0, dec: 0, jan: 0 },
  monthlyHours: { oct: 0, nov: 0, dec: 0, jan: 0 },
  lastStudyDate: '',
  simulationsRun: 0,
};

function getBarHeightPx(value: number, maxVal: number): number {
  if (value <= 0 || maxVal <= 0) return 44;
  const ratio = Math.min(1, value / maxVal);
  return Math.round(64 + ratio * 124);
}

const LOCAL_PROGRESS_KEY = 'n2t_smart_progress_local_v1';
const LOCAL_EXAM_PREP_KEY = 'n2t_smart_exam_prep_v1';
const LOCAL_GUEST_FLAG_KEY = 'n2t_smart_guest_mode_v1';

interface ExamPrepState {
  selfCheckResults: Record<string, Record<string, boolean>>;
  bankStatus: Record<string, 'mastered' | 'review'>;
}

const EMPTY_EXAM_PREP: ExamPrepState = {
  selfCheckResults: {},
  bankStatus: {},
};

export default function App() {
  const [authReady, setAuthReady] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [guestMode, setGuestMode] = useState<boolean>(() => {
    try {
      return localStorage.getItem(LOCAL_GUEST_FLAG_KEY) === 'true';
    } catch {
      return false;
    }
  });
  const [signingIn, setSigningIn] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);
  const [syncWarning, setSyncWarning] = useState<string | null>(null);
  const [progressLoaded, setProgressLoaded] = useState(false);
  const [progress, setProgress] = useState<ProgressState>(() => {
    try {
      const raw = localStorage.getItem(LOCAL_PROGRESS_KEY);
      return raw ? ({ ...EMPTY_PROGRESS, ...JSON.parse(raw) } as ProgressState) : EMPTY_PROGRESS;
    } catch {
      return EMPTY_PROGRESS;
    }
  });
  const [examPrep, setExamPrep] = useState<ExamPrepState>(() => {
    try {
      const raw = localStorage.getItem(LOCAL_EXAM_PREP_KEY);
      return raw ? ({ ...EMPTY_EXAM_PREP, ...JSON.parse(raw) } as ExamPrepState) : EMPTY_EXAM_PREP;
    } catch {
      return EMPTY_EXAM_PREP;
    }
  });

  const [activeNav, setActiveNav] = useState<NavSection>('home');
  const [searchQuery, setSearchQuery] = useState('');
  const [chapterFilter, setChapterFilter] = useState<ChapterFilter>('all');
  const [filterMenuOpen, setFilterMenuOpen] = useState(false);
  const [openModalChapterId, setOpenModalChapterId] = useState<number | null>(null);
  const [gapsModalOpen, setGapsModalOpen] = useState(false);

  const [timerRunning, setTimerRunning] = useState(false);
  const [timerSeconds, setTimerSeconds] = useState(0);

  const [chartMetric, setChartMetric] = useState<ChartMetric>('lessons');
  const [chartMenuOpen, setChartMenuOpen] = useState(false);
  const [selectedMonthId, setSelectedMonthId] = useState<keyof MonthlyMap>(
    getCurrentMonthBucket()
  );

  const [notifOpen, setNotifOpen] = useState(false);
  const [profileMenuOpen, setProfileMenuOpen] = useState(false);
  const [confirmReset, setConfirmReset] = useState(false);

  const filterRef = useRef<HTMLDivElement>(null);
  const notifRef = useRef<HTMLDivElement>(null);
  const chartMenuRef = useRef<HTMLDivElement>(null);
  const profileRef = useRef<HTMLDivElement>(null);

  // Debounced simulation counter batching to keep Firestore writes quota-efficient
  const pendingSimCountRef = useRef<number>(0);
  const simFlushTimerRef = useRef<number | null>(null);
  const latestProgressRef = useRef<ProgressState>(progress);
  latestProgressRef.current = progress;

  // Persist local cache & exam self-check/bank status automatically
  useEffect(() => {
    try {
      localStorage.setItem(LOCAL_PROGRESS_KEY, JSON.stringify(progress));
    } catch {
      // ignore quota errors
    }
  }, [progress]);

  useEffect(() => {
    try {
      localStorage.setItem(LOCAL_EXAM_PREP_KEY, JSON.stringify(examPrep));
    } catch {
      // ignore quota errors
    }
  }, [examPrep]);

  // Complete any redirect-based Google sign-in & subscribe to Firebase Auth state
  useEffect(() => {
    completeRedirectSignIn().catch((err) => {
      setAuthError(formatFirebaseAuthError(err));
    });

    const unsub = onAuthStateChanged(auth, (firebaseUser) => {
      setUser(firebaseUser);
      setAuthReady(true);
      if (firebaseUser) {
        setGuestMode(false);
        setAuthError(null);
        setSyncWarning(null);
        try {
          localStorage.removeItem(LOCAL_GUEST_FLAG_KEY);
        } catch {
          // ignore
        }
      } else if (!localStorage.getItem(LOCAL_GUEST_FLAG_KEY)) {
        setProgressLoaded(false);
        setTimerRunning(false);
        setTimerSeconds(0);
      }
    });
    return unsub;
  }, []);

  // Initialize & sync user's Firestore progress document (non-blocking fallback to localStorage on sync errors)
  const uid = user?.uid ?? null;
  useEffect(() => {
    if (!authReady) return;
    if (!uid) {
      if (guestMode) setProgressLoaded(true);
      return;
    }

    let unsub: (() => void) | null = null;
    let cancelled = false;
    const docPath = `userProgress/${uid}`;
    const docRef = doc(db, 'userProgress', uid);

    async function initAndSubscribe() {
      try {
        const snap = await getDoc(docRef);
        if (cancelled) return;

        if (!snap.exists()) {
          const initialDoc = createEmptyProgress(uid!);
          try {
            await setDoc(docRef, initialDoc);
          } catch (writeErr) {
            const msg = formatFirestoreErrorMessage(writeErr, OperationType.CREATE, docPath);
            if (!cancelled) {
              setSyncWarning(`Cloud progress sync paused (${msg}). Saving locally on this device.`);
              setProgressLoaded(true);
            }
            return;
          }
        }

        if (cancelled) return;

        unsub = onSnapshot(
          docRef,
          (snapshot) => {
            if (!snapshot.exists()) {
              setProgress(EMPTY_PROGRESS);
              setProgressLoaded(true);
              return;
            }
            const data = snapshot.data() as Partial<UserProgressDoc>;
            setSyncWarning(null);
            setProgress({
              activeChapterId:
                typeof data.activeChapterId === 'number' ? data.activeChapterId : null,
              completedLessons: Array.isArray(data.completedLessons)
                ? data.completedLessons.slice(0, 60)
                : [],
              bookmarkedChapterIds: Array.isArray(data.bookmarkedChapterIds)
                ? data.bookmarkedChapterIds.slice(0, 4)
                : [],
              todayMins: typeof data.todayMins === 'number' ? data.todayMins : 0,
              dailyGoalMins:
                typeof data.dailyGoalMins === 'number' ? data.dailyGoalMins : 45,
              weeklyStudyMins:
                typeof data.weeklyStudyMins === 'number' ? data.weeklyStudyMins : 0,
              monthlyLessons: data.monthlyLessons ?? {
                oct: 0,
                nov: 0,
                dec: 0,
                jan: 0,
              },
              monthlyHours: data.monthlyHours ?? {
                oct: 0,
                nov: 0,
                dec: 0,
                jan: 0,
              },
              lastStudyDate:
                typeof data.lastStudyDate === 'string' ? data.lastStudyDate : '',
              simulationsRun:
                typeof data.simulationsRun === 'number' ? data.simulationsRun : 0,
            });
            setProgressLoaded(true);
          },
          (snapErr) => {
            const msg = formatFirestoreErrorMessage(snapErr, OperationType.GET, docPath);
            if (!cancelled) {
              setSyncWarning(`Cloud sync unavailable (${msg}). Using local device storage.`);
              setProgressLoaded(true);
            }
          }
        );
      } catch (err) {
        if (!cancelled) {
          const msg = formatFirestoreErrorMessage(err, OperationType.GET, docPath);
          setSyncWarning(`Offline / Firestore unreachable (${msg}). Using local device storage.`);
          setProgressLoaded(true);
        }
      }
    }

    void initAndSubscribe();

    return () => {
      cancelled = true;
      if (unsub) unsub();
    };
  }, [authReady, uid, guestMode]);

  // Close popovers on outside click
  useEffect(() => {
    const handleOutside = (e: MouseEvent) => {
      const target = e.target as Node;
      if (filterRef.current && !filterRef.current.contains(target)) {
        setFilterMenuOpen(false);
      }
      if (notifRef.current && !notifRef.current.contains(target)) {
        setNotifOpen(false);
      }
      if (chartMenuRef.current && !chartMenuRef.current.contains(target)) {
        setChartMenuOpen(false);
      }
      if (profileRef.current && !profileRef.current.contains(target)) {
        setProfileMenuOpen(false);
        setConfirmReset(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, []);

  const persistUpdate = useCallback(
    async (payload: Record<string, unknown>) => {
      if (!uid) return;
      const docPath = `userProgress/${uid}`;
      try {
        await updateDoc(doc(db, 'userProgress', uid), {
          ...payload,
          updatedAt: serverTimestamp(),
        });
      } catch (err) {
        const msg = formatFirestoreErrorMessage(err, OperationType.UPDATE, docPath);
        setSyncWarning(`Saved locally (cloud sync warning: ${msg}).`);
      }
    },
    [uid]
  );

  const canTrackStudy = Boolean(uid || guestMode);

  const handleLogStudyMinutes = useCallback(
    (mins: number) => {
      if (!canTrackStudy || mins <= 0) return;
      const curr = latestProgressRef.current;
      const todayIso = getTodayIsoDate();
      const baseToday = curr.lastStudyDate === todayIso ? curr.todayMins : 0;
      const nextToday = Math.min(1440, baseToday + mins);
      const nextWeekly = Math.min(10080, curr.weeklyStudyMins + mins);
      const bucket = getCurrentMonthBucket();
      const nextMonthlyHours: MonthlyMap = {
        ...curr.monthlyHours,
        [bucket]: Math.min(
          500,
          Math.round((curr.monthlyHours[bucket] + mins / 60) * 100) / 100
        ),
      };

      setProgress((prev) => ({
        ...prev,
        todayMins: nextToday,
        weeklyStudyMins: nextWeekly,
        monthlyHours: nextMonthlyHours,
        lastStudyDate: todayIso,
      }));

      void persistUpdate({
        todayMins: nextToday,
        weeklyStudyMins: nextWeekly,
        monthlyHours: nextMonthlyHours,
        lastStudyDate: todayIso,
      });
    },
    [canTrackStudy, persistUpdate]
  );

  // Live focus study timer (writes once per elapsed minute, never per second)
  useEffect(() => {
    if (!timerRunning || !canTrackStudy) return;
    const id = window.setInterval(() => {
      setTimerSeconds((prev) => {
        if (prev + 1 >= 60) {
          handleLogStudyMinutes(1);
          return 0;
        }
        return prev + 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [timerRunning, canTrackStudy, handleLogStudyMinutes]);

  const handleSimulationStep = useCallback(() => {
    if (!canTrackStudy) return;
    pendingSimCountRef.current += 1;
    setProgress((prev) => ({
      ...prev,
      simulationsRun: prev.simulationsRun + 1,
      lastStudyDate: getTodayIsoDate(),
    }));

    if (simFlushTimerRef.current) {
      window.clearTimeout(simFlushTimerRef.current);
    }
    simFlushTimerRef.current = window.setTimeout(() => {
      const delta = pendingSimCountRef.current;
      pendingSimCountRef.current = 0;
      if (delta <= 0) return;
      const nextCount = Math.min(100000, latestProgressRef.current.simulationsRun);
      void persistUpdate({
        simulationsRun: nextCount,
        lastStudyDate: getTodayIsoDate(),
      });
    }, 1500);
  }, [canTrackStudy, persistUpdate]);

  useEffect(() => {
    return () => {
      if (simFlushTimerRef.current) {
        window.clearTimeout(simFlushTimerRef.current);
      }
    };
  }, []);

  const handleGoogleSignIn = async () => {
    setSigningIn(true);
    setAuthError(null);
    try {
      await signInWithGoogle();
    } catch (err) {
      setAuthError(formatFirebaseAuthError(err));
    } finally {
      setSigningIn(false);
    }
  };

  const handleContinueGuest = () => {
    setAuthError(null);
    setGuestMode(true);
    setProgressLoaded(true);
    try {
      localStorage.setItem(LOCAL_GUEST_FLAG_KEY, 'true');
    } catch {
      // ignore
    }
  };

  const handleSignOut = async () => {
    setProfileMenuOpen(false);
    setTimerRunning(false);
    setGuestMode(false);
    try {
      localStorage.removeItem(LOCAL_GUEST_FLAG_KEY);
    } catch {
      // ignore
    }
    if (user) {
      await signOutUser();
    }
  };

  const handleResetProgress = async () => {
    if (!canTrackStudy) return;
    setTimerRunning(false);
    setTimerSeconds(0);
    setConfirmReset(false);
    setProfileMenuOpen(false);
    setProgress(EMPTY_PROGRESS);
    setExamPrep(EMPTY_EXAM_PREP);
    await persistUpdate({
      activeChapterId: null,
      completedLessons: [],
      bookmarkedChapterIds: [],
      todayMins: 0,
      dailyGoalMins: 45,
      weeklyStudyMins: 0,
      monthlyLessons: { oct: 0, nov: 0, dec: 0, jan: 0 },
      monthlyHours: { oct: 0, nov: 0, dec: 0, jan: 0 },
      lastStudyDate: '',
      simulationsRun: 0,
    });
  };

  const toggleBookmark = (chapterId: number) => {
    if (!canTrackStudy) return;
    const curr = latestProgressRef.current.bookmarkedChapterIds;
    const next = curr.includes(chapterId)
      ? curr.filter((id) => id !== chapterId)
      : [...curr, chapterId].slice(0, 4);

    setProgress((prev) => ({ ...prev, bookmarkedChapterIds: next }));
    void persistUpdate({ bookmarkedChapterIds: next });
  };

  const handleSetActiveChapter = (chapterId: number) => {
    if (!canTrackStudy) return;
    setProgress((prev) => ({ ...prev, activeChapterId: chapterId }));
    void persistUpdate({ activeChapterId: chapterId });
  };

  const toggleLesson = (lessonId: string, chapterId: number) => {
    if (!canTrackStudy) return;
    const curr = latestProgressRef.current;
    const exists = curr.completedLessons.includes(lessonId);
    const nextLessons = exists
      ? curr.completedLessons.filter((id) => id !== lessonId)
      : [...curr.completedLessons, lessonId].slice(0, 60);

    const bucket = getCurrentMonthBucket();
    const nextBucketCount = Math.max(
      0,
      Math.min(200, curr.monthlyLessons[bucket] + (exists ? -1 : 1))
    );
    const nextMonthlyLessons: MonthlyMap = {
      ...curr.monthlyLessons,
      [bucket]: nextBucketCount,
    };
    const nextActiveChapter = curr.activeChapterId ?? chapterId;
    const todayIso = getTodayIsoDate();

    setProgress((prev) => ({
      ...prev,
      completedLessons: nextLessons,
      monthlyLessons: nextMonthlyLessons,
      activeChapterId: nextActiveChapter,
      lastStudyDate: todayIso,
    }));

    void persistUpdate({
      completedLessons: nextLessons,
      monthlyLessons: nextMonthlyLessons,
      activeChapterId: nextActiveChapter,
      lastStudyDate: todayIso,
    });
  };

  const handleRecordSelfCheck = (topicId: string, questionId: string, isCorrect: boolean) => {
    setExamPrep((prev) => ({
      ...prev,
      selfCheckResults: {
        ...prev.selfCheckResults,
        [topicId]: {
          ...(prev.selfCheckResults[topicId] ?? {}),
          [questionId]: isCorrect,
        },
      },
    }));
  };

  const handleSetBankStatus = (questionId: string, status: 'mastered' | 'review') => {
    setExamPrep((prev) => ({
      ...prev,
      bankStatus: {
        ...prev.bankStatus,
        [questionId]: status,
      },
    }));
  };

  const activeChapter = useMemo(
    () =>
      progress.activeChapterId !== null
        ? CHAPTERS.find((c) => c.id === progress.activeChapterId) || null
        : null,
    [progress.activeChapterId]
  );

  const modalChapter = useMemo(
    () =>
      openModalChapterId !== null
        ? CHAPTERS.find((c) => c.id === openModalChapterId) || null
        : null,
    [openModalChapterId]
  );

  const filteredChapters = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return CHAPTERS.filter((chapter) => {
      const matchesQuery =
        !q ||
        chapter.keywords.toLowerCase().includes(q) ||
        chapter.title.toLowerCase().includes(q) ||
        chapter.featuredChip.toLowerCase().includes(q) ||
        chapter.description.toLowerCase().includes(q) ||
        chapter.lessons.some(
          (l) =>
            l.chipName.toLowerCase().includes(q) ||
            l.title.toLowerCase().includes(q)
        );

      if (!matchesQuery) return false;

      const doneCount = chapter.lessons.filter((l) =>
        progress.completedLessons.includes(l.id)
      ).length;

      if (chapterFilter === 'bookmarked') {
        return progress.bookmarkedChapterIds.includes(chapter.id);
      }
      if (chapterFilter === 'completed') {
        return doneCount === chapter.lessons.length;
      }
      if (chapterFilter === 'in-progress') {
        return doneCount > 0 && doneCount < chapter.lessons.length;
      }
      return true;
    });
  }, [
    searchQuery,
    chapterFilter,
    progress.bookmarkedChapterIds,
    progress.completedLessons,
  ]);

  const scrollToSection = (section: NavSection, elementId: string) => {
    setActiveNav(section);
    const el = document.getElementById(elementId);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  // Loading state while checking auth session
  if (!authReady) {
    return (
      <div className="min-h-screen w-full bg-light-surface-container-low flex items-center justify-center">
        <div className="flex items-center gap-3 text-light-on-surface-variant font-label text-sm">
          <Loader2 className="w-5 h-5 animate-spin text-light-primary" aria-hidden="true" />
          <span>Loading workspace...</span>
        </div>
      </div>
    );
  }

  // Unauthenticated Welcome / Google Sign-In Gate (with Local Study Mode option)
  if (!user && !guestMode) {
    return (
      <WelcomeAuthView
        onSignIn={handleGoogleSignIn}
        onContinueGuest={handleContinueGuest}
        signingIn={signingIn}
        authError={authError}
      />
    );
  }

  const firstName = user?.displayName?.trim().split(/\s+/)[0] || 'Student';
  const initials = (user?.displayName || user?.email || 'ST')
    .slice(0, 2)
    .toUpperCase();

  const totalSelfChecks = ALL_TOPICS.reduce((sum, t) => sum + t.selfCheck.length, 0);
  const solvedSelfChecks = Object.values(examPrep.selfCheckResults).reduce(
    (sum, map) => sum + Object.values(map).filter(Boolean).length,
    0
  );
  const masteredBankCount = Object.values(examPrep.bankStatus).filter(
    (s) => s === 'mastered'
  ).length;
  const examReadiness40 = Math.round(
    ((progress.completedLessons.length / 51) * 20 +
      (totalSelfChecks ? solvedSelfChecks / totalSelfChecks : 0) * 10 +
      Math.min(1, masteredBankCount / 24) * 10) *
      10
  ) / 10;

  const todayGoalPct = Math.min(
    100,
    Math.round((progress.todayMins / progress.dailyGoalMins) * 100)
  );
  const totalLessonsDone = progress.completedLessons.length;
  const weeklyHoursNum = progress.weeklyStudyMins / 60;
  const weeklyHoursDisplay =
    weeklyHoursNum === 0
      ? '0h'
      : Number.isInteger(weeklyHoursNum)
        ? `${weeklyHoursNum}h`
        : `${weeklyHoursNum.toFixed(1)}h`;

  const maxMonthlyValue = Math.max(
    ...MONTHLY_PROGRESS.map((m) =>
      chartMetric === 'lessons'
        ? progress.monthlyLessons[m.id as keyof MonthlyMap]
        : progress.monthlyHours[m.id as keyof MonthlyMap]
    )
  );

  const hasAnyActivity =
    totalLessonsDone > 0 ||
    progress.weeklyStudyMins > 0 ||
    progress.simulationsRun > 0;

  const selectedMonthLessons = progress.monthlyLessons[selectedMonthId];
  const selectedMonthHours = progress.monthlyHours[selectedMonthId];
  const selectedMonthMeta =
    MONTHLY_PROGRESS.find((m) => m.id === selectedMonthId) || MONTHLY_PROGRESS[0];

  return (
    <div className="min-h-screen w-full bg-light-surface-container-low text-light-on-surface font-body">
      <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 py-4 sm:py-6 lg:py-8 pb-24 lg:pb-10 flex flex-col gap-6 sm:gap-8">
        {syncWarning && (
          <div className="rounded-2xl bg-accent-yellow/70 border border-light-tertiary/25 px-4 py-2.5 text-xs text-light-on-surface flex items-center justify-between gap-3">
            <span className="flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 shrink-0 text-light-tertiary" />
              <span>{syncWarning}</span>
            </span>
            <button
              type="button"
              onClick={() => setSyncWarning(null)}
              className="text-xs font-semibold underline shrink-0 cursor-pointer"
            >
              Dismiss
            </button>
          </div>
        )}

        {/* Top App Shell Header */}
        <header className="flex flex-wrap items-center justify-between gap-3 sm:gap-4">
          {/* Authenticated User Profile Menu */}
          <div ref={profileRef} className="relative">
            <button
              type="button"
              onClick={() => setProfileMenuOpen((o) => !o)}
              aria-expanded={profileMenuOpen}
              className="flex items-center gap-2.5 sm:gap-3.5 text-left rounded-full pr-2.5 sm:pr-3 py-1 hover:bg-light-surface-container-lowest/70 transition-colors cursor-pointer"
            >
              {user?.photoURL ? (
                <img
                  src={user.photoURL}
                  alt={`${firstName} profile avatar`}
                  referrerPolicy="no-referrer"
                  className="w-10 h-10 sm:w-12 sm:h-12 rounded-full object-cover border-2 border-light-surface-container-lowest shadow-sm shrink-0"
                />
              ) : (
                <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-full bg-accent-lavender text-light-on-surface font-title font-bold text-xs sm:text-sm flex items-center justify-center border-2 border-light-surface-container-lowest shadow-sm shrink-0">
                  {initials}
                </div>
              )}
              <div className="flex flex-col min-w-0">
                <span className="font-title text-sm sm:text-[16px] leading-tight sm:leading-[22px] font-semibold text-light-on-surface truncate">
                  Hello, {firstName}
                </span>
                <span className="font-body text-xs sm:text-[14px] leading-tight sm:leading-[20px] text-light-on-surface-variant">
                  {user ? 'Synced · 40/40 Hub' : 'Local Study Mode'}
                </span>
              </div>
            </button>

            {profileMenuOpen && (
              <div className="absolute left-0 top-[calc(100%+8px)] z-30 w-64 max-w-[calc(100vw-2rem)] rounded-[22px] bg-light-surface-container-lowest shadow-xl border border-light-outline-variant/60 p-3 flex flex-col gap-2">
                <div className="px-2 py-1.5 border-b border-light-surface-container-high">
                  <div className="font-title text-xs font-semibold text-light-on-surface truncate">
                    {user?.displayName || 'Local Learner'}
                  </div>
                  <div className="font-body text-[11px] text-light-on-surface-variant truncate">
                    {user?.email || 'Saved locally in browser'}
                  </div>
                </div>

                {!user && (
                  <button
                    type="button"
                    onClick={() => {
                      setProfileMenuOpen(false);
                      void handleGoogleSignIn();
                    }}
                    className="w-full flex items-center gap-2 px-3 py-2 rounded-xl font-label text-xs font-medium bg-light-primary text-light-on-primary hover:bg-light-secondary transition-colors cursor-pointer"
                  >
                    <LogIn className="w-3.5 h-3.5" />
                    Sign in with Google to Sync
                  </button>
                )}

                {!confirmReset ? (
                  <button
                    type="button"
                    onClick={() => setConfirmReset(true)}
                    className="w-full flex items-center gap-2 px-3 py-2 rounded-xl font-label text-xs font-medium text-light-on-surface hover:bg-light-surface-container-low transition-colors cursor-pointer"
                  >
                    <RotateCcw className="w-3.5 h-3.5 text-light-on-surface-variant" />
                    Reset progress to zero
                  </button>
                ) : (
                  <div className="rounded-xl bg-light-error-container/70 p-2.5 flex flex-col gap-2">
                    <span className="font-body text-[11px] text-light-on-error-container">
                      Clear all completed lessons and study time?
                    </span>
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => void handleResetProgress()}
                        className="flex-1 py-1.5 rounded-lg bg-light-error text-light-on-error font-label text-[11px] font-medium cursor-pointer"
                      >
                        Yes, Reset
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmReset(false)}
                        className="flex-1 py-1.5 rounded-lg bg-light-surface-container-lowest text-light-on-surface font-label text-[11px] font-medium cursor-pointer"
                      >
                        Cancel
                      </button>
                    </div>
                  </div>
                )}

                <button
                  type="button"
                  onClick={() => void handleSignOut()}
                  className="w-full flex items-center gap-2 px-3 py-2 rounded-xl font-label text-xs font-medium text-light-error hover:bg-light-error-container/50 transition-colors cursor-pointer"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  Sign out
                </button>
              </div>
            )}
          </div>

          {/* Searchbar Component */}
          <div
            ref={filterRef}
            className="relative flex items-center gap-2 flex-1 min-w-0 w-full sm:w-auto sm:min-w-[220px] max-w-md order-3 lg:order-2"
          >
            <form
              role="search"
              onSubmit={(e) => {
                e.preventDefault();
                scrollToSection('chapters', 'chapters');
              }}
              className="flex items-center gap-2 w-full px-4 py-2.5 rounded-full bg-light-surface-container-lowest shadow-sm border border-light-outline-variant focus-within:ring-2 focus-within:ring-light-primary transition-shadow"
            >
              <Search
                className="w-[18px] h-[18px] text-light-on-surface-variant shrink-0"
                aria-hidden="true"
              />
              <input
                id="chapter-search-input"
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                aria-label="Search Nand2Tetris chapters and chips"
                placeholder="Search chapters, HDL chips, ALU..."
                className="w-full bg-transparent border-none p-0 font-body text-[14px] leading-[20px] text-light-on-surface placeholder:text-light-on-surface-variant focus:outline-none"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  aria-label="Clear search"
                  className="inline-flex items-center justify-center w-6 h-6 rounded-full text-light-on-surface-variant hover:text-light-on-surface cursor-pointer shrink-0"
                >
                  <X className="w-3.5 h-3.5" aria-hidden="true" />
                </button>
              )}
              <button
                type="button"
                onClick={() => setFilterMenuOpen((o) => !o)}
                aria-label="Filter chapters"
                aria-expanded={filterMenuOpen}
                className={`inline-flex items-center justify-center w-8 h-8 rounded-full transition-colors cursor-pointer shrink-0 ${
                  chapterFilter !== 'all'
                    ? 'bg-light-primary text-light-on-primary'
                    : 'bg-light-surface-container-low text-light-primary hover:bg-light-surface-container'
                }`}
              >
                <SlidersHorizontal className="w-4 h-4" aria-hidden="true" />
              </button>
            </form>

            {filterMenuOpen && (
              <div
                role="menu"
                className="absolute right-0 top-[calc(100%+8px)] z-30 w-52 rounded-[20px] bg-light-surface-container-lowest shadow-lg border border-light-outline-variant/60 p-2 flex flex-col gap-1"
              >
                {(
                  [
                    { id: 'all', label: 'All Chapters (1–4)' },
                    { id: 'bookmarked', label: 'Bookmarked Only' },
                    { id: 'in-progress', label: 'In Progress' },
                    { id: 'completed', label: 'Completed' },
                  ] as const
                ).map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    role="menuitemradio"
                    aria-checked={chapterFilter === opt.id}
                    onClick={() => {
                      setChapterFilter(opt.id);
                      setFilterMenuOpen(false);
                    }}
                    className={`w-full flex items-center justify-between px-3 py-2 rounded-xl font-label text-xs font-medium transition-colors cursor-pointer ${
                      chapterFilter === opt.id
                        ? 'bg-light-surface-container text-light-primary'
                        : 'text-light-on-surface hover:bg-light-surface-container-low'
                    }`}
                  >
                    <span>{opt.label}</span>
                    {chapterFilter === opt.id && (
                      <Check className="w-3.5 h-3.5" aria-hidden="true" />
                    )}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Pill Navigation & Notifications */}
          <div className="flex items-center gap-2 sm:gap-3 order-2 lg:order-3">
            <nav
              aria-label="Primary navigation"
              className="hidden lg:flex items-center gap-1 p-1.5 rounded-full bg-light-surface-container-lowest shadow-sm"
            >
              <button
                type="button"
                onClick={() => scrollToSection('home', 'overview')}
                aria-current={activeNav === 'home' ? 'page' : undefined}
                className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-full font-label text-xs font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                  activeNav === 'home'
                    ? 'bg-light-surface-container-low text-light-primary'
                    : 'text-light-on-surface-variant hover:bg-light-surface-container-low'
                }`}
              >
                <Home className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Home</span>
              </button>
              <button
                type="button"
                onClick={() => scrollToSection('chapters', 'chapters')}
                aria-current={activeNav === 'chapters' ? 'page' : undefined}
                className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-full font-label text-xs font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                  activeNav === 'chapters'
                    ? 'bg-light-surface-container-low text-light-primary'
                    : 'text-light-on-surface-variant hover:bg-light-surface-container-low'
                }`}
              >
                <BookOpen className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Chapters</span>
              </button>
              <button
                type="button"
                onClick={() => scrollToSection('bank', 'question-bank')}
                aria-current={activeNav === 'bank' ? 'page' : undefined}
                className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-full font-label text-xs font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                  activeNav === 'bank'
                    ? 'bg-light-surface-container-low text-light-primary'
                    : 'text-light-on-surface-variant hover:bg-light-surface-container-low'
                }`}
              >
                <FileQuestion className="w-3.5 h-3.5" aria-hidden="true" />
                <span>40/40 Bank</span>
              </button>
              <button
                type="button"
                onClick={() => scrollToSection('simulations', 'simulations')}
                aria-current={activeNav === 'simulations' ? 'page' : undefined}
                className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-full font-label text-xs font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                  activeNav === 'simulations'
                    ? 'bg-light-surface-container-low text-light-primary'
                    : 'text-light-on-surface-variant hover:bg-light-surface-container-low'
                }`}
              >
                <Cpu className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Simulators</span>
              </button>
              <button
                type="button"
                onClick={() => scrollToSection('plan', 'learning-plan')}
                aria-current={activeNav === 'plan' ? 'page' : undefined}
                className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-full font-label text-xs font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                  activeNav === 'plan'
                    ? 'bg-light-surface-container-low text-light-primary'
                    : 'text-light-on-surface-variant hover:bg-light-surface-container-low'
                }`}
              >
                <BarChart3 className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Plan</span>
              </button>
            </nav>

            <button
              type="button"
              onClick={() => setGapsModalOpen(true)}
              aria-label="View syllabus gaps and flagged details"
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-full bg-accent-yellow text-light-on-surface shadow-sm hover:opacity-90 font-label text-xs font-medium cursor-pointer shrink-0"
            >
              <AlertTriangle className="w-3.5 h-3.5 text-light-tertiary" />
              <span className="hidden sm:inline">Gaps (6)</span>
            </button>

            {/* Notifications Popover */}
            <div ref={notifRef} className="relative">
              <button
                type="button"
                onClick={() => setNotifOpen((o) => !o)}
                aria-label="Study notifications"
                aria-expanded={notifOpen}
                className="relative inline-flex items-center justify-center w-10 h-10 sm:w-11 sm:h-11 rounded-full bg-light-surface-container-lowest text-light-on-surface shadow-sm hover:bg-light-surface-container transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary cursor-pointer"
              >
                <Bell className="w-[18px] h-[18px]" aria-hidden="true" />
              </button>

              {notifOpen && (
                <div className="absolute right-0 top-[calc(100%+10px)] z-30 w-72 max-w-[calc(100vw-2rem)] rounded-[24px] bg-light-surface-container-lowest shadow-xl border border-light-outline-variant/60 p-5 flex flex-col gap-2 text-center">
                  <span className="font-title text-sm font-semibold text-light-on-surface">
                    Notifications
                  </span>
                  <p className="font-body text-xs text-light-on-surface-variant">
                    {hasAnyActivity
                      ? `Synced with your account: ${totalLessonsDone} lessons completed and ${progress.simulationsRun} simulation steps run.`
                      : 'No activity yet. Start Chapter 1 or try a hardware simulator below.'}
                  </p>
                </div>
              )}
            </div>
          </div>
        </header>

        {/* Welcome & Course Discovery Hero Banner */}
        <section
          id="overview"
          aria-label="Welcome and course discovery"
          className="rounded-[32px] bg-accent-lavender p-6 lg:p-8 shadow-sm grid grid-cols-1 lg:grid-cols-12 items-center gap-6 overflow-hidden"
        >
          <div className="lg:col-span-7 flex flex-col items-start gap-4">
            <div className="inline-block -rotate-2 border border-light-surface-container-lowest/70 px-4 py-1.5 rounded-[16px] bg-light-surface-container-lowest/20">
              <span className="font-headline text-[16px] leading-[22px] font-semibold text-light-on-surface">
                Welcome to{' '}
                <span className="px-2 py-0.5 rounded-[8px] bg-accent-yellow text-light-on-surface font-bold">
                  Nand2Tetris
                </span>
              </span>
            </div>

            <div className="flex flex-col gap-2 max-w-prose">
              <h1 className="font-display text-[30px] leading-[36px] md:text-[40px] md:leading-[48px] tracking-[-0.5px] font-bold text-light-on-surface text-balance">
                Discover Your Path from Nand to Computer
              </h1>
              <p className="font-body text-[16px] leading-[24px] text-light-on-surface text-pretty">
                Build every hardware layer from scratch with interactive logic
                gate visualizers, a live 16-bit Hack ALU datapath, clock
                waveforms, and Hack assembly simulations.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-4 pt-1">
              <button
                type="button"
                onClick={() => {
                  const targetId = activeChapter?.id ?? 1;
                  handleSetActiveChapter(targetId);
                  setOpenModalChapterId(targetId);
                }}
                className="inline-flex items-center justify-center px-7 py-3.5 rounded-full bg-light-primary text-light-on-primary font-label text-[14px] leading-[20px] font-medium shadow-sm hover:bg-light-secondary transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-on-primary cursor-pointer whitespace-nowrap"
              >
                {activeChapter ? `Resume ${activeChapter.label}` : 'Start Chapter 1'}
              </button>

              <button
                type="button"
                onClick={() => scrollToSection('simulations', 'simulations')}
                aria-label="Open Interactive Hardware Simulations"
                className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-light-surface-container-lowest text-light-primary shadow-sm hover:bg-light-surface-container transition-colors cursor-pointer"
              >
                <ArrowRight className="w-5 h-5" aria-hidden="true" />
              </button>
            </div>
          </div>

          <div className="lg:col-span-5 flex justify-center lg:justify-end">
            <div className="w-full max-w-sm rounded-[24px] bg-light-surface-container-lowest p-3 shadow-md">
              <ResilientImage
                src={HERO_IMAGE}
                alt="Warm glowing desk lamp illuminating an open hardware textbook and microchip diagram"
                fallbackLabel="Nand2Tetris Hardware Architecture"
                className="w-full h-56 object-cover rounded-[16px]"
              />
            </div>
          </div>
        </section>

        {/* Main 12-Column Learning Workspace */}
        <main className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left 8 Columns: Today's Goal, Chapters 1-4, Active Chapter */}
          <div className="lg:col-span-8 flex flex-col gap-8">
            {/* Today's Goal Card (Starts cleanly at 0 mins / 45 mins) */}
            <section aria-label="Daily study goal">
              <article className="rounded-[24px] bg-light-surface-container-lowest p-6 shadow-sm grid grid-cols-1 md:grid-cols-12 items-center gap-6">
                <div className="md:col-span-8 flex flex-col gap-4">
                  <div className="flex items-center justify-between gap-2">
                    <h2 className="font-headline text-[22px] leading-[28px] font-semibold text-light-on-surface">
                      Today&apos;s Goal
                    </h2>
                    <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-light-surface-container-low text-light-primary font-label text-[12px] leading-[16px] font-medium tabular-nums">
                      {progressLoaded ? `${todayGoalPct}% Complete` : '0% Complete'}
                    </span>
                  </div>

                  <div className="flex items-baseline justify-between gap-2">
                    <span className="font-body text-[16px] leading-[24px] text-light-on-surface-variant tabular-nums">
                      {progress.todayMins} mins / {progress.dailyGoalMins} mins
                      {timerRunning && (
                        <span className="ml-2 font-mono text-xs text-light-primary">
                          (+{String(timerSeconds).padStart(2, '0')}s)
                        </span>
                      )}
                    </span>
                    <span className="font-mono text-[13px] leading-[18px] font-medium text-light-primary">
                      {activeChapter ? `${activeChapter.featuredChip} Lab` : 'Not started'}
                    </span>
                  </div>

                  <div
                    className="w-full h-3.5 rounded-full bg-light-surface-container-high overflow-hidden"
                    role="progressbar"
                    aria-valuenow={progress.todayMins}
                    aria-valuemin={0}
                    aria-valuemax={progress.dailyGoalMins}
                    aria-label="Daily study goal progress"
                  >
                    <div
                      className="h-full rounded-full bg-light-primary transition-all duration-300"
                      style={{ width: `${todayGoalPct}%` }}
                    />
                  </div>

                  <div className="flex flex-wrap items-center gap-2 pt-0.5">
                    <button
                      type="button"
                      onClick={() => setTimerRunning((r) => !r)}
                      className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full font-label text-xs font-medium transition-colors cursor-pointer ${
                        timerRunning
                          ? 'bg-light-primary text-light-on-primary'
                          : 'bg-light-surface-container-low text-light-primary hover:bg-light-surface-container'
                      }`}
                    >
                      {timerRunning ? (
                        <>
                          <Pause className="w-3.5 h-3.5" aria-hidden="true" />
                          Pause Timer
                        </>
                      ) : (
                        <>
                          <Play className="w-3.5 h-3.5" aria-hidden="true" />
                          Start Study Timer
                        </>
                      )}
                    </button>
                    <button
                      type="button"
                      onClick={() => handleLogStudyMinutes(5)}
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-light-surface-container-low text-light-on-surface-variant hover:text-light-on-surface hover:bg-light-surface-container font-label text-xs font-medium transition-colors cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                      5 mins
                    </button>
                  </div>
                </div>

                <div className="md:col-span-4 flex justify-center md:justify-end">
                  <ResilientImage
                    src={GOAL_READER_IMAGE}
                    alt="Student reading a computer architecture book in a cozy chair"
                    fallbackLabel="Daily Study Focus"
                    className="w-36 h-36 object-contain rounded-[16px] mix-blend-multiply"
                  />
                </div>
              </article>
            </section>

            {/* Chapters 1-4 Grid */}
            <section
              id="chapters"
              aria-label="Nand2Tetris study chapters"
              className="flex flex-col gap-4"
            >
              <div className="flex items-center justify-between gap-4">
                <div>
                  <h2 className="font-headline text-[22px] leading-[28px] font-semibold text-light-on-surface">
                    Study Chapters (1 – 4)
                  </h2>
                  <p className="font-body text-[14px] leading-[20px] text-light-on-surface-variant">
                    Select any chapter to learn from scratch with its interactive
                    visualizer, HDL code, and checklist.
                  </p>
                </div>
                {(searchQuery || chapterFilter !== 'all') && (
                  <button
                    type="button"
                    onClick={() => {
                      setSearchQuery('');
                      setChapterFilter('all');
                    }}
                    className="font-label text-[14px] leading-[20px] font-medium text-light-primary hover:underline shrink-0 cursor-pointer"
                  >
                    Reset Filter
                  </button>
                )}
              </div>

              {filteredChapters.length === 0 ? (
                <div className="rounded-[24px] bg-light-surface-container-lowest p-8 shadow-sm text-center flex flex-col items-center gap-3">
                  <p className="font-title text-base font-semibold text-light-on-surface">
                    No matching chapters found
                  </p>
                  <p className="font-body text-sm text-light-on-surface-variant max-w-sm">
                    Clear your search or filter to view all four Nand2Tetris Part I chapters.
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setSearchQuery('');
                      setChapterFilter('all');
                    }}
                    className="mt-1 px-5 py-2 rounded-full bg-light-primary text-light-on-primary font-label text-xs font-medium hover:bg-light-secondary transition-colors cursor-pointer"
                  >
                    Show All Chapters
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 items-stretch">
                  {filteredChapters.map((chapter) => {
                    const isBookmarked = progress.bookmarkedChapterIds.includes(
                      chapter.id
                    );
                    const doneCount = chapter.lessons.filter((l) =>
                      progress.completedLessons.includes(l.id)
                    ).length;

                    return (
                      <article
                        key={chapter.id}
                        onClick={() => setOpenModalChapterId(chapter.id)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter' || e.key === ' ') {
                            e.preventDefault();
                            setOpenModalChapterId(chapter.id);
                          }
                        }}
                        tabIndex={0}
                        role="button"
                        aria-label={`Open ${chapter.label}: ${chapter.title}`}
                        className="group h-full rounded-[24px] bg-light-surface-container-lowest p-4 shadow-sm hover:-translate-y-1 transition-transform duration-150 ease-out flex flex-col justify-between gap-4 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary"
                      >
                        <div className="flex flex-col gap-4">
                          <div className="flex items-center justify-between gap-2">
                            <span
                              className={`inline-flex items-center px-3 py-1 rounded-full ${chapter.badgeColorClass} text-light-on-surface font-label text-[12px] leading-[16px] font-medium`}
                            >
                              {chapter.label}
                            </span>
                            <button
                              type="button"
                              aria-label={`Bookmark ${chapter.label}`}
                              aria-pressed={isBookmarked}
                              onClick={(e) => {
                                e.stopPropagation();
                                toggleBookmark(chapter.id);
                              }}
                              className={`inline-flex items-center justify-center w-9 h-9 rounded-full bg-light-surface-container-low transition-colors cursor-pointer ${
                                isBookmarked
                                  ? 'text-light-primary'
                                  : 'text-light-on-surface hover:text-light-primary'
                              }`}
                            >
                              <Heart
                                className={`w-4 h-4 ${isBookmarked ? 'fill-current' : ''}`}
                                aria-hidden="true"
                              />
                            </button>
                          </div>

                          <div className="rounded-[16px] overflow-hidden bg-light-surface-container-low">
                            <ResilientImage
                              src={chapter.image}
                              alt={chapter.imageAlt}
                              fallbackLabel={chapter.title}
                              className="w-full h-40 object-cover group-hover:scale-[1.02] transition-transform duration-200"
                            />
                          </div>

                          <div className="flex flex-col gap-1.5">
                            <h3 className="font-title text-[18px] leading-[24px] font-semibold text-light-on-surface">
                              {chapter.title}
                            </h3>
                            <p className="font-body text-[14px] leading-[20px] text-light-on-surface-variant">
                              {chapter.description}
                            </p>
                          </div>
                        </div>

                        <div className="flex items-center justify-between pt-2.5 border-t border-light-surface-container-high">
                          <div className="flex items-center gap-2">
                            <span className="font-mono text-[13px] leading-[18px] font-medium text-light-primary">
                              {chapter.featuredChip}
                            </span>
                            <span className="font-label text-[12px] leading-[16px] font-medium text-light-on-surface-variant tabular-nums">
                              · {doneCount}/{chapter.lessonCount} Lessons
                            </span>
                          </div>
                          <span className="inline-flex items-center justify-center w-8 h-8 rounded-full bg-light-surface-container-low text-light-primary group-hover:bg-light-primary group-hover:text-light-on-primary transition-colors">
                            <ArrowRight className="w-4 h-4" aria-hidden="true" />
                          </span>
                        </div>
                      </article>
                    );
                  })}
                </div>
              )}
            </section>

            {/* Active Chapter Card (Empty/Null until user starts a chapter) */}
            <section id="active-chapter" aria-label="Active chapter">
              <h2 className="font-headline text-[22px] leading-[28px] font-semibold text-light-on-surface mb-4">
                Active Chapter
              </h2>

              {!activeChapter ? (
                <article className="rounded-[24px] bg-light-surface-container p-6 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="flex flex-col gap-1">
                    <h3 className="font-title text-[18px] leading-[24px] font-semibold text-light-on-surface">
                      No active chapter selected
                    </h3>
                    <p className="font-body text-[14px] leading-[20px] text-light-on-surface-variant">
                      Begin from scratch with Chapter 1: Boolean Logic or pick any chapter above.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      handleSetActiveChapter(1);
                      setOpenModalChapterId(1);
                    }}
                    className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-full bg-light-primary text-light-on-primary font-label text-[14px] leading-[20px] font-medium shadow-sm hover:bg-light-secondary transition-colors cursor-pointer whitespace-nowrap shrink-0"
                  >
                    <PlayCircle className="w-[18px] h-[18px]" aria-hidden="true" />
                    <span>Start Chapter 1</span>
                  </button>
                </article>
              ) : (
                <article className="rounded-[24px] bg-light-surface-container p-6 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-6">
                  <div className="flex flex-col gap-1.5">
                    <h3 className="font-title text-[18px] leading-[24px] font-semibold text-light-on-surface">
                      {activeChapter.label}: {activeChapter.title}
                    </h3>
                    <p className="font-body text-[14px] leading-[20px] text-light-on-surface-variant">
                      {activeChapter.shortSubtitle}
                    </p>
                    <span className="font-mono text-xs text-light-primary tabular-nums pt-0.5">
                      {
                        activeChapter.lessons.filter((l) =>
                          progress.completedLessons.includes(l.id)
                        ).length
                      }{' '}
                      / {activeChapter.lessonCount} lessons completed
                    </span>
                  </div>

                  <div className="flex items-center gap-4 shrink-0">
                    <button
                      type="button"
                      onClick={() => setOpenModalChapterId(activeChapter.id)}
                      className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-full bg-light-primary text-light-on-primary font-label text-[14px] leading-[20px] font-medium shadow-sm hover:bg-light-secondary transition-colors cursor-pointer whitespace-nowrap"
                    >
                      <PlayCircle className="w-[18px] h-[18px]" aria-hidden="true" />
                      <span>Continue Lab</span>
                    </button>
                  </div>
                </article>
              )}
            </section>
          </div>

          {/* Right 4 Columns: Learning Plan & Progress Tracker (Zeroed from scratch) */}
          <aside
            id="learning-plan"
            aria-label="Learning plan and progress tracker"
            className="lg:col-span-4 flex flex-col gap-6"
          >
            <div className="flex items-center justify-between">
              <h2 className="font-headline text-[22px] leading-[28px] font-semibold text-light-on-surface">
                Learning Plan
              </h2>
              <span className="font-label text-[12px] leading-[16px] font-medium text-light-on-surface-variant">
                Part I · Ch 1–4
              </span>
            </div>

            {/* 40/40 Exam Readiness Pill */}
            <section
              aria-label="40/40 Exam Readiness"
              className="rounded-[24px] bg-light-surface-container-lowest p-5 shadow-sm flex items-center justify-between gap-4"
            >
              <div>
                <div className="flex items-center gap-1.5 font-label text-xs font-medium text-light-primary">
                  <Award className="w-4 h-4" aria-hidden="true" />
                  <span>End-Term 40/40 Readiness</span>
                </div>
                <div className="mt-1 font-headline text-2xl font-bold text-light-on-surface tabular-nums">
                  {examReadiness40} <span className="text-sm font-medium text-light-on-surface-variant">/ 40</span>
                </div>
                <div className="mt-0.5 font-body text-[11px] text-light-on-surface-variant">
                  {solvedSelfChecks}/{totalSelfChecks} checks · {masteredBankCount} bank Qs
                </div>
              </div>
              <button
                type="button"
                onClick={() => scrollToSection('bank', 'question-bank')}
                className="px-4 py-2 rounded-full bg-accent-lavender/40 hover:bg-accent-lavender/70 font-label text-xs font-medium text-light-on-surface transition-colors cursor-pointer shrink-0"
              >
                Open Bank
              </button>
            </section>

            {/* Progress & Time Tracker (Starts at 0h / 0) */}
            <section
              aria-label="Progress and time tracker"
              className="flex flex-col gap-2.5"
            >
              <h3 className="font-title text-[16px] leading-[22px] font-semibold text-light-on-surface">
                Progress &amp; Time Tracker
              </h3>
              <div className="grid grid-cols-2 gap-4 items-stretch">
                <button
                  type="button"
                  onClick={() => setChartMetric('hours')}
                  className={`h-full text-left rounded-[24px] bg-light-surface-container-lowest p-4 shadow-sm hover:bg-light-surface-container transition-all flex flex-col justify-between gap-4 cursor-pointer ${
                    chartMetric === 'hours' ? 'ring-2 ring-light-primary/40' : ''
                  }`}
                >
                  <div className="flex items-center gap-2">
                    <span className="inline-flex items-center justify-center w-8 h-8 rounded-full bg-light-surface-container-low text-light-on-surface shrink-0">
                      <Clock className="w-4 h-4" aria-hidden="true" />
                    </span>
                    <span className="font-label text-[12px] leading-[16px] font-medium text-light-on-surface-variant">
                      Weekly Hours
                    </span>
                  </div>
                  <div className="flex items-center justify-between w-full">
                    <span className="font-headline text-[28px] leading-[34px] font-bold text-light-on-surface tabular-nums">
                      {weeklyHoursDisplay}
                    </span>
                    <span className="inline-flex items-center justify-center w-8 h-8 rounded-full bg-light-surface-container-low text-light-on-surface">
                      <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
                    </span>
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => setChartMetric('lessons')}
                  className={`h-full text-left rounded-[24px] bg-light-surface-container-lowest p-4 shadow-sm hover:bg-light-surface-container transition-all flex flex-col justify-between gap-4 cursor-pointer ${
                    chartMetric === 'lessons' ? 'ring-2 ring-light-primary/40' : ''
                  }`}
                >
                  <div className="flex items-center gap-2">
                    <span className="inline-flex items-center justify-center w-8 h-8 rounded-full bg-light-surface-container-low text-light-on-surface shrink-0">
                      <Library className="w-4 h-4" aria-hidden="true" />
                    </span>
                    <span className="font-label text-[12px] leading-[16px] font-medium text-light-on-surface-variant">
                      Lessons Done
                    </span>
                  </div>
                  <div className="flex items-center justify-between w-full">
                    <span className="font-headline text-[28px] leading-[34px] font-bold text-light-on-surface tabular-nums">
                      {totalLessonsDone}
                    </span>
                    <span className="inline-flex items-center justify-center w-8 h-8 rounded-full bg-light-surface-container-low text-light-on-surface">
                      <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
                    </span>
                  </div>
                </button>
              </div>
            </section>

            {/* Progress Learning Bar Chart Card (Starts cleanly at 0) */}
            <section
              aria-label="Progress learning chart"
              className="rounded-[24px] bg-light-surface-container-lowest p-6 shadow-sm flex flex-col gap-6"
            >
              <div
                className="flex items-center justify-between relative"
                ref={chartMenuRef}
              >
                <h3 className="font-title text-[16px] leading-[22px] font-semibold text-light-on-surface">
                  Progress Learning
                </h3>
                <button
                  type="button"
                  onClick={() => setChartMenuOpen((o) => !o)}
                  aria-label="Chart options"
                  aria-expanded={chartMenuOpen}
                  className="inline-flex items-center justify-center w-8 h-8 rounded-full bg-light-surface-container-low text-light-on-surface-variant hover:text-light-on-surface cursor-pointer"
                >
                  <MoreVertical className="w-4 h-4" aria-hidden="true" />
                </button>

                {chartMenuOpen && (
                  <div
                    role="menu"
                    className="absolute right-0 top-[calc(100%+6px)] z-20 w-44 rounded-2xl bg-light-surface-container-lowest shadow-lg border border-light-outline-variant/60 p-1.5 flex flex-col gap-1"
                  >
                    <button
                      type="button"
                      onClick={() => {
                        setChartMetric('lessons');
                        setChartMenuOpen(false);
                      }}
                      className={`w-full flex items-center justify-between px-3 py-1.5 rounded-xl font-label text-xs font-medium cursor-pointer ${
                        chartMetric === 'lessons'
                          ? 'bg-light-surface-container text-light-primary'
                          : 'text-light-on-surface hover:bg-light-surface-container-low'
                      }`}
                    >
                      <span>Lessons Done</span>
                      {chartMetric === 'lessons' && <Check className="w-3.5 h-3.5" />}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setChartMetric('hours');
                        setChartMenuOpen(false);
                      }}
                      className={`w-full flex items-center justify-between px-3 py-1.5 rounded-xl font-label text-xs font-medium cursor-pointer ${
                        chartMetric === 'hours'
                          ? 'bg-light-surface-container text-light-primary'
                          : 'text-light-on-surface hover:bg-light-surface-container-low'
                      }`}
                    >
                      <span>Study Hours</span>
                      {chartMetric === 'hours' && <Check className="w-3.5 h-3.5" />}
                    </button>
                  </div>
                )}
              </div>

              <div className="grid grid-cols-4 gap-3 items-end pt-2 min-h-[196px]">
                {MONTHLY_PROGRESS.map((item) => {
                  const key = item.id as keyof MonthlyMap;
                  const isSelected = selectedMonthId === key;
                  const rawVal =
                    chartMetric === 'lessons'
                      ? progress.monthlyLessons[key]
                      : progress.monthlyHours[key];
                  const displayVal =
                    chartMetric === 'lessons'
                      ? rawVal
                      : rawVal === 0
                        ? '0h'
                        : `${Number(rawVal.toFixed(1))}h`;
                  const unitLabel = chartMetric === 'lessons' ? 'Lessons' : 'Hours';
                  const heightPx = getBarHeightPx(rawVal, maxMonthlyValue);

                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setSelectedMonthId(key)}
                      aria-pressed={isSelected}
                      className="flex flex-col items-center gap-2 group cursor-pointer focus-visible:outline-none"
                    >
                      <div
                        style={{ height: `${heightPx}px` }}
                        className={`w-full rounded-t-full rounded-b-[8px] ${
                          rawVal > 0 ? item.colorClass : 'bg-light-surface-container'
                        } flex flex-col items-center justify-center p-1.5 text-center transition-all duration-200 ${
                          isSelected
                            ? 'ring-2 ring-light-primary ring-offset-2 ring-offset-light-surface-container-lowest'
                            : 'opacity-90 group-hover:opacity-100'
                        }`}
                      >
                        <span className="font-title text-[14px] leading-[18px] font-semibold text-light-on-surface tabular-nums">
                          {displayVal}
                        </span>
                        {rawVal > 0 && (
                          <span className="font-label text-[10px] leading-[13px] font-medium text-light-on-surface">
                            {unitLabel}
                          </span>
                        )}
                      </div>
                      <span
                        className={`font-label text-[12px] leading-[16px] font-medium ${
                          isSelected
                            ? 'text-light-primary font-semibold'
                            : 'text-light-on-surface-variant'
                        }`}
                      >
                        {item.month}
                      </span>
                    </button>
                  );
                })}
              </div>
            </section>

            {/* Study Insight Card (Null / clean empty state until activity exists) */}
            <section
              aria-label="Study insight"
              className="rounded-[24px] bg-light-surface-container-lowest p-6 shadow-sm flex flex-col gap-3"
            >
              <div className="flex items-center justify-between">
                <h3 className="font-title text-[16px] leading-[22px] font-semibold text-light-on-surface">
                  Study Insight
                </h3>
                <span className="inline-flex items-center justify-center w-8 h-8 rounded-full bg-light-surface-container-low text-light-primary">
                  <TrendingUp className="w-4 h-4" aria-hidden="true" />
                </span>
              </div>

              {!hasAnyActivity ? (
                <p className="font-body text-[14px] leading-[20px] text-light-on-surface-variant text-pretty">
                  No study data recorded yet. Complete your first lesson or run a
                  hardware simulation to track your progress here.
                </p>
              ) : (
                <>
                  <p className="font-body text-[14px] leading-[20px] text-light-on-surface-variant text-pretty">
                    In {selectedMonthMeta.month}, you completed{' '}
                    <strong className="text-light-on-surface tabular-nums">
                      {selectedMonthLessons}
                    </strong>{' '}
                    lessons and logged{' '}
                    <strong className="text-light-on-surface tabular-nums">
                      {Number(selectedMonthHours.toFixed(1))}h
                    </strong>{' '}
                    of study, with{' '}
                    <strong className="text-light-on-surface tabular-nums">
                      {progress.simulationsRun}
                    </strong>{' '}
                    hardware simulation steps run so far.
                  </p>
                </>
              )}
            </section>
          </aside>
        </main>

        {/* Full-Width 40/40 Practice Question Bank & Exports */}
        <QuestionBankSection
          bankStatus={examPrep.bankStatus}
          onSetBankStatus={handleSetBankStatus}
        />

        {/* Full-Width Interactive Visualizers & Hardware Simulations Studio */}
        <HardwareVisualizerStudio
          initialTab={(activeChapter?.id as 1 | 2 | 3 | 4) || 1}
          onSimulationStep={handleSimulationStep}
        />
      </div>

      {/* Interactive Chapter Lab Modal (Notes, Labs, Visualizer, Exam Qs) */}
      <ChapterLabModal
        chapter={modalChapter}
        isActiveChapter={modalChapter?.id === progress.activeChapterId}
        isBookmarked={
          modalChapter
            ? progress.bookmarkedChapterIds.includes(modalChapter.id)
            : false
        }
        completedLessons={progress.completedLessons}
        selfCheckResults={examPrep.selfCheckResults}
        bankStatus={examPrep.bankStatus}
        onClose={() => setOpenModalChapterId(null)}
        onToggleLesson={toggleLesson}
        onToggleBookmark={toggleBookmark}
        onSetActiveChapter={handleSetActiveChapter}
        onLogStudyMinutes={handleLogStudyMinutes}
        onSimulationStep={handleSimulationStep}
        onRecordSelfCheck={handleRecordSelfCheck}
        onSetBankStatus={handleSetBankStatus}
      />

      <SyllabusGapsModal
        open={gapsModalOpen}
        onClose={() => setGapsModalOpen(false)}
      />

      {/* Mobile & Tablet Bottom Quick Navigation Bar */}
      <nav
        aria-label="Mobile and tablet navigation"
        className="fixed bottom-0 inset-x-0 z-30 lg:hidden bg-light-surface-container-lowest/95 backdrop-blur-md border-t border-light-outline-variant/60 px-2 py-1.5 flex items-center justify-around shadow-lg"
      >
        {(
          [
            { id: 'home', target: 'overview', label: 'Home', icon: Home },
            { id: 'chapters', target: 'chapters', label: 'Chapters', icon: BookOpen },
            { id: 'bank', target: 'question-bank', label: '40/40 Bank', icon: FileQuestion },
            { id: 'simulations', target: 'simulations', label: 'Simulators', icon: Cpu },
            { id: 'plan', target: 'learning-plan', label: 'Plan', icon: BarChart3 },
          ] as const
        ).map((item) => {
          const Icon = item.icon;
          const active = activeNav === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => scrollToSection(item.id, item.target)}
              className={`flex flex-col items-center gap-0.5 px-2.5 py-1 rounded-xl font-label text-[11px] font-medium cursor-pointer ${
                active ? 'text-light-primary font-semibold' : 'text-light-on-surface-variant'
              }`}
            >
              <Icon className="w-4 h-4" />
              <span>{item.label}</span>
            </button>
          );
        })}
      </nav>
    </div>
  );
}
