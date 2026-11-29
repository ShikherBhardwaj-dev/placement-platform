import { useCallback, useEffect, useRef, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import api from '../api';
import { useAuth } from '../context/AuthContext';

const fmt = (s) =>
  `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;

export default function TakeTest() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const storeKey = `test-session:${user.id}:${id}`; // per user and per test

  const [test, setTest] = useState(null);
  const [error, setError] = useState('');
  const [answers, setAnswers] = useState({}); // { questionId: selectedOption }
  const [current, setCurrent] = useState(0);
  const [secondsLeft, setSecondsLeft] = useState(0);
  const [submitting, setSubmitting] = useState(false);

  const endsAtRef = useRef(0);
  const answersRef = useRef({});
  const submittedRef = useRef(false);
  const autoTriedRef = useRef(false);

  // Load the test and restore (or start) the session
    // Load the test, start (or resume) the server-side timer, restore saved answers
  useEffect(() => {
    let cancelled = false;
    Promise.all([api.get(`/tests/${id}`), api.post(`/tests/${id}/start`)])
      .then(([testRes, startRes]) => {
        if (cancelled) return;
        const t = testRes.data.data;
        const s = startRes.data.data; // { secondsLeft, resumed, enforced }
        let saved = null;
        try {
          saved = JSON.parse(localStorage.getItem(storeKey));
        } catch {
          saved = null;
        }
        // Redis down (enforced:false): keep the old browser-only deadline
        const fallback = s.enforced === false && saved && saved.endsAt;
        const endsAt = fallback ? saved.endsAt : Date.now() + s.secondsLeft * 1000;
        const keep = (s.resumed || fallback) && saved;
        endsAtRef.current = endsAt;
        answersRef.current = keep ? saved.answers || {} : {};
        localStorage.setItem(storeKey, JSON.stringify({ endsAt, answers: answersRef.current }));
        setAnswers(answersRef.current);
        setTest(t);
      })
      .catch((e) => {
        if (!cancelled) setError(e.response?.data?.message || 'Could not load the test');
      });
    return () => {
      cancelled = true;
    };
  }, [id, storeKey]);

  const submit = useCallback(async () => {
    if (submittedRef.current) return;
    submittedRef.current = true;
    setSubmitting(true);
    try {
      const payload = Object.entries(answersRef.current).map(([questionId, selected]) => ({
        questionId,
        selected,
      }));
      const { data } = await api.post(`/tests/${id}/submit`, { answers: payload });
      localStorage.removeItem(storeKey);
      navigate(`/student/tests/${id}/result`, { replace: true, state: { result: data.data } });
    } catch (e) {
      if (e.response?.status === 403) localStorage.removeItem(storeKey);
      submittedRef.current = false;
      setSubmitting(false);
      setError(e.response?.data?.message || 'Submission failed. Your answers are saved; try again.');
    }
  }, [id, navigate, storeKey]);

  // Countdown based on the stored end time, so refreshes can't reset it
  useEffect(() => {
    if (!test) return undefined;
    const tick = () => {
      const left = Math.max(0, Math.ceil((endsAtRef.current - Date.now()) / 1000));
      setSecondsLeft(left);
      if (left === 0 && !autoTriedRef.current) {
        autoTriedRef.current = true; // auto-submit only once
        submit();
      }
    };
    tick();
    const timer = setInterval(tick, 1000);
    return () => clearInterval(timer);
  }, [test, submit]);

  // Warn before closing the tab mid-test
  useEffect(() => {
    const warn = (e) => {
      if (!submittedRef.current) {
        e.preventDefault();
        e.returnValue = '';
      }
    };
    window.addEventListener('beforeunload', warn);
    return () => window.removeEventListener('beforeunload', warn);
  }, []);

  const choose = (questionId, option) => {
    const next = { ...answersRef.current, [questionId]: option };
    answersRef.current = next;
    setAnswers(next);
    try {
      localStorage.setItem(storeKey, JSON.stringify({ endsAt: endsAtRef.current, answers: next }));
    } catch {
      /* storage full or blocked: the in-memory answers still work */
    }
  };

  if (error && !test) {
    return (
      <div className="mx-auto max-w-3xl p-6 page-enter">
        <div className="rounded-2xl border border-red-200 bg-red-50/90 p-5 text-red-800 shadow-xs">
          <p className="font-semibold">Unable to load test</p>
          <p className="mt-1 text-sm text-red-700">{error}</p>
        </div>
      </div>
    );
  }
  if (!test) {
    return (
      <div className="mx-auto max-w-3xl p-8 text-center page-enter">
        <div className="inline-block h-8 w-8 animate-spin rounded-full border-4 border-brand-600 border-r-transparent" />
        <p className="mt-3 text-sm font-medium text-slate-600">Preparing test questions...</p>
      </div>
    );
  }

  const total = test.questions.length;
  const q = test.questions[current];
  const answered = test.questions.filter((x) => answers[x._id] !== undefined).length;
  const low = secondsLeft <= 60;

  const confirmSubmit = () => {
    if (window.confirm(`You answered ${answered} of ${total} questions. Submit now?`)) submit();
  };

  return (
    <div className="mx-auto max-w-4xl space-y-6 page-enter">
      {/* Sticky Header with Timer & Progress */}
      <header className="sticky top-16 z-20 -mx-4 border-y border-slate-200/80 bg-white/90 px-4 py-3.5 backdrop-blur-md shadow-xs sm:mx-0 sm:rounded-2xl sm:border sm:px-6">
        <div className="flex items-center justify-between gap-4">
          <div className="min-w-0">
            <h1 className="truncate text-base sm:text-lg font-bold text-slate-900 tracking-tight">
              {test.title}
            </h1>
            <div className="mt-0.5 flex items-center gap-2">
              <span className="text-xs text-slate-500 font-medium">
                Answered <span className="font-bold text-slate-800 tabular-nums">{answered}</span> of{' '}
                <span className="font-bold text-slate-800 tabular-nums">{total}</span>
              </span>
              <div className="hidden sm:block h-1.5 w-28 rounded-full bg-slate-100 overflow-hidden">
                <div
                  className="h-full bg-brand-600 rounded-full transition-all duration-300"
                  style={{ width: `${(answered / (total || 1)) * 100}%` }}
                />
              </div>
            </div>
          </div>

          {/* Timer Display */}
          <div
            className={`shrink-0 flex items-center gap-1.5 rounded-xl px-3.5 py-1.5 font-mono text-base font-bold shadow-2xs border ${
              low
                ? 'bg-rose-50 text-rose-700 border-rose-200 animate-pulse'
                : 'bg-slate-100 text-slate-800 border-slate-200/80'
            }`}
          >
            <span className="text-xs font-sans text-slate-600 font-medium uppercase tracking-wider mr-1">Time</span>
            <span className="tabular-nums">{fmt(secondsLeft)}</span>
          </div>
        </div>
      </header>

      {error && (
        <div className="rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-800 shadow-xs">
          {error}
        </div>
      )}

      {/* Current Question Card */}
      <div className="rounded-2xl border border-slate-200/80 bg-white p-6 sm:p-8 shadow-xs">
        <div className="flex items-center justify-between gap-2 mb-3">
          <span className="inline-flex items-center rounded-lg bg-brand-50 px-2.5 py-1 text-xs font-bold text-brand-700 border border-brand-200">
            Question {current + 1} of {total}
          </span>
          {q.topic && (
            <span className="text-xs font-semibold text-slate-500 uppercase tracking-wide">
              {q.topic}
            </span>
          )}
        </div>

        <h2 className="mb-6 text-lg sm:text-xl font-bold text-slate-900 leading-snug">
          {q.title}
        </h2>

        {/* Options */}
        <div className="space-y-3">
          {q.options.map((opt, optIndex) => {
            const selected = answers[q._id] === opt;
            const optionLetter = String.fromCharCode(65 + optIndex);

            return (
              <button
                key={opt}
                type="button"
                disabled={submitting}
                onClick={() => choose(q._id, opt)}
                className={`group flex items-center gap-3.5 w-full rounded-xl border p-4 text-left transition duration-150 cursor-pointer ${
                  selected
                    ? 'border-brand-600 bg-brand-50/70 text-brand-950 ring-2 ring-brand-500/25 shadow-xs font-medium'
                    : 'border-slate-200 bg-white text-slate-700 hover:border-brand-300 hover:bg-slate-50/80'
                }`}
              >
                <div
                  className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-xs font-bold transition ${
                    selected
                      ? 'bg-brand-600 text-white shadow-2xs'
                      : 'bg-slate-100 text-slate-600 group-hover:bg-slate-200'
                  }`}
                >
                  {optionLetter}
                </div>
                <span className="flex-1 text-sm">{opt}</span>
              </button>
            );
          })}
        </div>

        {/* Nav Controls */}
        <div className="mt-8 flex items-center justify-between border-t border-slate-100 pt-5">
          <button
            type="button"
            disabled={current === 0}
            onClick={() => setCurrent((c) => c - 1)}
            className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40 transition shadow-2xs"
          >
            Previous
          </button>
          <button
            type="button"
            disabled={current === total - 1}
            onClick={() => setCurrent((c) => c + 1)}
            className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40 transition shadow-2xs"
          >
            Next
          </button>
        </div>
      </div>

      {/* Question Palette */}
      <div className="rounded-2xl border border-slate-200/80 bg-white p-5 sm:p-6 shadow-xs">
        <div className="flex items-center justify-between mb-3.5">
          <p className="text-xs font-bold uppercase tracking-wider text-slate-500">
            Question Palette
          </p>
          <div className="flex items-center gap-3 text-[11px] text-slate-500">
            <span className="flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-full bg-brand-600" />
              Answered
            </span>
            <span className="flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-full bg-slate-200" />
              Unanswered
            </span>
          </div>
        </div>

        <div className="flex flex-wrap gap-2">
          {test.questions.map((qq, i) => {
            const isAnswered = answers[qq._id] !== undefined;
            const isCurrent = i === current;

            return (
              <button
                key={qq._id}
                type="button"
                onClick={() => setCurrent(i)}
                className={`h-9 w-9 rounded-xl text-xs font-bold transition cursor-pointer ${
                  isAnswered
                    ? 'bg-brand-600 text-white shadow-2xs'
                    : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                } ${
                  isCurrent ? 'ring-2 ring-brand-600 ring-offset-2' : ''
                }`}
              >
                {i + 1}
              </button>
            );
          })}
        </div>
      </div>

      {/* Submit Action */}
      <div className="flex items-center justify-between pt-2">
        <p className="text-xs text-slate-500">
          Ensure all questions are reviewed before submitting.
        </p>
        <button
          type="button"
          disabled={submitting}
          onClick={confirmSubmit}
          className="rounded-xl bg-gradient-to-r from-brand-600 to-indigo-600 px-7 py-3 text-sm font-bold text-white shadow-md shadow-brand-500/20 hover:from-brand-700 hover:to-indigo-700 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-50 transition cursor-pointer"
        >
          {submitting ? 'Submitting Test...' : 'Finish & Submit Test'}
        </button>
      </div>
    </div>
  );
}
