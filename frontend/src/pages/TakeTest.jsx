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
  useEffect(() => {
    let cancelled = false;
    api
      .get(`/tests/${id}`)
      .then(({ data }) => {
        if (cancelled) return;
        const t = data.data;
        let session = null;
        try {
          session = JSON.parse(localStorage.getItem(storeKey));
        } catch {
          session = null;
        }
        if (!session || !session.endsAt) {
          session = { endsAt: Date.now() + t.duration * 60 * 1000, answers: {} };
          localStorage.setItem(storeKey, JSON.stringify(session));
        }
        endsAtRef.current = session.endsAt;
        answersRef.current = session.answers || {};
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
      <div className="mx-auto max-w-3xl p-6">
        <p className="rounded-lg border border-red-200 bg-red-50 p-4 text-red-700">{error}</p>
      </div>
    );
  }
  if (!test) return <p className="p-6">Loading test...</p>;

  const total = test.questions.length;
  const q = test.questions[current];
  const answered = test.questions.filter((x) => answers[x._id] !== undefined).length;
  const low = secondsLeft <= 60;

  const confirmSubmit = () => {
    if (window.confirm(`You answered ${answered} of ${total} questions. Submit now?`)) submit();
  };

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <header className="sticky top-16 z-20 -mx-4 border-y border-slate-200 bg-white/95 px-4 py-3 backdrop-blur sm:mx-0 sm:rounded-xl sm:border sm:px-5">
        <div className="flex items-center justify-between gap-4">
          <div className="min-w-0">
            <h1 className="truncate text-lg font-semibold text-slate-900">{test.title}</h1>
            <div className="mt-1 flex items-center gap-3">
              <p className="text-sm text-slate-500">{answered} of {total} answered</p>
            </div>
          </div>
          <div
            className={`shrink-0 rounded-lg px-3 py-2 font-mono text-lg font-semibold ${
              low ? 'bg-red-100 text-red-700' : 'bg-slate-100 text-slate-800'
            }`}
          >
            {fmt(secondsLeft)}
          </div>
        </div>
      </header>

      {error && (
        <p className="mb-4 rounded-lg border border-red-200 bg-red-50 p-3 text-red-700">{error}</p>
      )}

      <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
        <p className="mb-1 text-sm text-slate-500">
          Question {current + 1} of {total} · {q.topic}
        </p>
        <h2 className="mb-4 text-lg font-medium">{q.title}</h2>
        <div className="space-y-2">
          {q.options.map((opt) => {
            const selected = answers[q._id] === opt;
            return (
              <button
                key={opt}
                type="button"
                disabled={submitting}
                onClick={() => choose(q._id, opt)}
                className={`w-full rounded-lg border px-4 py-3 text-left transition ${
                  selected
                    ? 'border-brand-600 bg-brand-50 text-brand-900 ring-2 ring-brand-500/20'
                    : 'border-slate-200 bg-white text-slate-700 hover:border-brand-300 hover:bg-slate-50'
                }`}
              >
                {opt}
              </button>
            );
          })}
        </div>

        <div className="mt-6 flex items-center justify-between border-t border-slate-100 pt-5">
          <button
            type="button"
            disabled={current === 0}
            onClick={() => setCurrent((c) => c - 1)}
            className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 disabled:cursor-not-allowed disabled:opacity-40"
          >
            Previous
          </button>
          <button
            type="button"
            disabled={current === total - 1}
            onClick={() => setCurrent((c) => c + 1)}
            className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 disabled:cursor-not-allowed disabled:opacity-40"
          >
            Next
          </button>
        </div>
      </div>

      <div className="rounded-xl border border-slate-200 bg-white p-4">
        <p className="mb-3 text-sm font-medium text-slate-700">Question palette</p>
        <div className="flex flex-wrap gap-2">
        {test.questions.map((qq, i) => (
          <button
            key={qq._id}
            type="button"
            onClick={() => setCurrent(i)}
            className={`h-9 w-9 rounded-lg text-sm font-medium ${
              answers[qq._id] !== undefined ? 'bg-brand-600 text-white' : 'bg-slate-100 text-slate-700'
            } ${i === current ? 'ring-2 ring-brand-500 ring-offset-2' : ''}`}
          >
            {i + 1}
          </button>
        ))}
        </div>
      </div>

      <div className="mt-6 text-right">
        <button
          type="button"
          disabled={submitting}
          onClick={confirmSubmit}
          className="rounded-lg bg-brand-600 px-6 py-2.5 font-medium text-white shadow-sm hover:bg-brand-700 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {submitting ? 'Submitting...' : 'Submit test'}
        </button>
      </div>
    </div>
  );
}