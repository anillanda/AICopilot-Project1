"use client";

import { useEffect, useMemo, useState } from "react";

type Answer = {
  type: "coding" | "technical" | "behavioral";
  answer: string;
  key_points: string[];
  code: string | null;
  complexity: { time: string; space: string };
  explanation?: string;
};

type Session = {
  id: string;
  createdAt: string;
  questions: { question: string; answer: Answer }[];
};

const demoAnswer = (q: string): Answer => {
  const lower = q.toLowerCase();
  const coding = /write|implement|code|function|algorithm|array|leetcode|sql query|class /.test(lower);
  const behavioral = /tell me about yourself|strength|weakness|conflict|failure|challenge|leadership|why do you want/.test(lower);
  if (coding) return {
    type: "coding",
    answer: "Use a clear, interview-friendly approach first, then implement it with the requested language.",
    key_points: ["Clarify inputs and edge cases", "Choose the simplest correct data structure", "Explain the trade-offs before coding"],
    code: "def solve(items):\n    # Replace with the problem-specific implementation\n    return items",
    complexity: { time: "Depends on the chosen approach", space: "Depends on the chosen approach" },
    explanation: "State the invariant, walk through one example, then discuss complexity."
  };
  if (behavioral) return {
    type: "behavioral",
    answer: "A strong answer should be specific and structured. Give the situation, explain your actions, and finish with the measurable result and what you learned.",
    key_points: ["Use a concrete example", "Focus on your actions", "End with the result and lesson"],
    code: null,
    complexity: { time: "N/A", space: "N/A" }
  };
  return {
    type: "technical",
    answer: "Give a direct definition, explain how it works, and add one practical example. Then mention the main trade-off or limitation.",
    key_points: ["Define the concept", "Explain the mechanism", "Give a practical example", "Mention a trade-off"],
    code: null,
    complexity: { time: "N/A", space: "N/A" }
  };
};

export default function Home() {
  const [user, setUser] = useState<string | null>(null);
  const [authMode, setAuthMode] = useState<"signin" | "signup">("signin");
  const [email, setEmail] = useState("");
  const [question, setQuestion] = useState("");
  const [answer, setAnswer] = useState<Answer | null>(null);
  const [loading, setLoading] = useState(false);
  const [session, setSession] = useState<Session | null>(null);
  const [history, setHistory] = useState<Session[]>([]);
  const [view, setView] = useState<"home" | "interview" | "history">("home");
  const [live, setLive] = useState(false);
  const [listening, setListening] = useState(false);

  useEffect(() => {
    const savedUser = localStorage.getItem("ia_user");
    if (savedUser) setUser(savedUser);
    const savedHistory = localStorage.getItem("ia_history");
    if (savedHistory) setHistory(JSON.parse(savedHistory));
  }, []);

  const saveHistory = (items: Session[]) => {
    setHistory(items);
    localStorage.setItem("ia_history", JSON.stringify(items));
  };

  const signIn = () => {
    if (!email.includes("@")) return;
    localStorage.setItem("ia_user", email);
    setUser(email);
  };

  const startInterview = () => {
    const s = { id: crypto.randomUUID(), createdAt: new Date().toISOString(), questions: [] };
    setSession(s);
    setAnswer(null);
    setQuestion("");
    setView("interview");
  };

  const getAnswer = async () => {
    if (!question.trim()) return;
    setLoading(true);
    try {
      const res = await fetch("/api/interview/answer", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ question, language: "python", mode: "auto" })
      });
      if (!res.ok) throw new Error("Answer request failed");
      const data = await res.json();
      setAnswer(data);
      if (session) {
        const updated = { ...session, questions: [...session.questions, { question, answer: data }] };
        setSession(updated);
      }
    } catch {
      const data = demoAnswer(question);
      setAnswer(data);
      if (session) {
        const updated = { ...session, questions: [...session.questions, { question, answer: data }] };
        setSession(updated);
      }
    } finally {
      setLoading(false);
    }
  };

  const endInterview = () => {
    if (session && session.questions.length) {
      saveHistory([session, ...history]);
    }
    setSession(null);
    setAnswer(null);
    setQuestion("");
    setView("home");
    setLive(false);
    setListening(false);
  };

  const copyAnswer = async () => {
    if (!answer) return;
    const text = [answer.answer, answer.code ? `\n${answer.code}` : "", answer.explanation ? `\n${answer.explanation}` : ""].join("");
    await navigator.clipboard.writeText(text);
  };

  const toggleListening = () => {
    setLive(true);
    setListening((v) => !v);
  };

  if (!user) {
    return (
      <main className="auth-shell">
        <section className="auth-card">
          <div className="brand-mark">IA</div>
          <h1>Interview Assistant</h1>
          <p className="muted">Focused AI help for technical, coding and behavioral interviews.</p>
          <div className="tabs">
            <button className={authMode === "signin" ? "active" : ""} onClick={() => setAuthMode("signin")}>Sign in</button>
            <button className={authMode === "signup" ? "active" : ""} onClick={() => setAuthMode("signup")}>Create account</button>
          </div>
          <label>Email</label>
          <input value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" />
          <button className="primary wide" onClick={signIn}>{authMode === "signin" ? "Sign in" : "Create account"}</button>
          <p className="tiny">Demo authentication is local-only. Replace it with your production identity provider before launch.</p>
        </section>
      </main>
    );
  }

  return (
    <main className="app-shell">
      <header className="topbar">
        <div className="brand"><span className="brand-mark small">IA</span><span>Interview Assistant</span></div>
        <nav>
          <button className={view === "home" ? "nav-active" : ""} onClick={() => setView("home")}>Dashboard</button>
          <button className={view === "interview" ? "nav-active" : ""} onClick={startInterview}>Interview</button>
          <button className={view === "history" ? "nav-active" : ""} onClick={() => setView("history")}>History</button>
          <button onClick={() => { localStorage.removeItem("ia_user"); setUser(null); }}>Sign out</button>
        </nav>
      </header>

      {view === "home" && (
        <section className="dashboard">
          <div className="hero">
            <div>
              <span className="eyebrow">CANDIDATE WORKSPACE</span>
              <h2>Ready for your interview?</h2>
              <p>Get concise, interview-ready help for technical, coding and behavioral questions.</p>
              <button className="primary" onClick={startInterview}>Start Interview</button>
            </div>
            <div className="hero-card">
              <div className="live-dot" />
              <strong>Assistant ready</strong>
              <span>Fast question → answer workflow</span>
            </div>
          </div>
          <div className="section-title"><h3>Recent sessions</h3><button className="link" onClick={() => setView("history")}>View all</button></div>
          <div className="session-grid">
            {history.slice(0, 3).map(s => (
              <button key={s.id} className="session-card" onClick={() => { setSession(s); setView("history"); }}>
                <strong>Interview session</strong><span>{new Date(s.createdAt).toLocaleString()}</span><small>{s.questions.length} questions</small>
              </button>
            ))}
            {!history.length && <div className="empty">No sessions yet. Start your first interview.</div>}
          </div>
        </section>
      )}

      {view === "interview" && (
        <section className="workspace">
          <div className="workspace-head">
            <div><span className="eyebrow">INTERVIEW SESSION</span><h2>Live Interview Assistant</h2></div>
            <div className="actions"><button className={live ? "secondary live-on" : "secondary"} onClick={toggleListening}>{listening ? "● Listening" : "Start Live Assistant"}</button><button className="danger" onClick={endInterview}>End</button></div>
          </div>
          {listening && <div className="listening"><span>●</span> Listening for the next question. Microphone capture is active.</div>}
          <div className="question-card">
            <label>Interview question</label>
            <textarea value={question} onChange={(e) => setQuestion(e.target.value)} placeholder="Paste or type the interview question here..." />
            <div className="question-actions"><span>Mode: Auto · Language: Python</span><button className="primary" disabled={loading || !question.trim()} onClick={getAnswer}>{loading ? "Generating..." : "Get Answer"}</button></div>
          </div>
          {answer && (
            <div className="answer-card">
              <div className="answer-head"><div><span className="eyebrow">{answer.type.toUpperCase()}</span><h3>Suggested answer</h3></div><button className="secondary" onClick={copyAnswer}>Copy</button></div>
              <p className="answer-text">{answer.answer}</p>
              {answer.key_points.length > 0 && <div><h4>Key points</h4><ul>{answer.key_points.map((x, i) => <li key={i}>{x}</li>)}</ul></div>}
              {answer.code && <><h4>Code</h4><pre><code>{answer.code}</code></pre></>}
              {answer.code && <div className="complexity"><span><b>Time</b>{answer.complexity.time}</span><span><b>Space</b>{answer.complexity.space}</span></div>}
              {answer.explanation && <><h4>Explanation</h4><p className="muted">{answer.explanation}</p></>}
            </div>
          )}
        </section>
      )}

      {view === "history" && (
        <section className="history">
          <div className="workspace-head"><div><span className="eyebrow">YOUR SESSIONS</span><h2>Interview history</h2></div><button className="primary" onClick={startInterview}>New interview</button></div>
          {session && session.questions.length > 0 && (
            <div className="history-detail"><h3>Selected session</h3>{session.questions.map((q, i) => <div className="history-item" key={i}><strong>{q.question}</strong><span className="pill">{q.answer.type}</span><p>{q.answer.answer}</p></div>)}</div>
          )}
          <div className="session-grid">{history.map(s => <button className="session-card" key={s.id} onClick={() => setSession(s)}><strong>Interview session</strong><span>{new Date(s.createdAt).toLocaleString()}</span><small>{s.questions.length} questions</small></button>)}</div>
        </section>
      )}
    </main>
  );
}