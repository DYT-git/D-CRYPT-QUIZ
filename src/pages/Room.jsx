import { useState, useEffect, useRef, useCallback } from 'react';
import { useParams, useSearchParams, useLocation, useNavigate } from 'react-router-dom';
import { db, auth } from '../firebase';
import { ref, onValue, set, update, push, onDisconnect } from 'firebase/database';
import { Users, Play, Copy, Trophy, ArrowRight, CheckCircle, XCircle, Zap, BarChart2, Download, Share2, QrCode } from 'lucide-react';
import { QRCodeSVG } from 'qrcode.react';
import { playCorrect, playWrong, playTick, playStreak } from '../utils/sounds';

/* ─── Constants ─── */
const OPTION_COLORS = ['red', 'blue', 'yellow', 'green'];
const OPTION_BG = ['#c0392b', '#1565c0', '#e65100', '#1b5e20'];
const OPTION_SYMBOLS = ['▲', '◆', '●', '■'];
const KEY_MAP = { '1': 0, '2': 1, '3': 2, '4': 3 };
const REVEAL_SECONDS = 6;
const BRAND = 'D-CRYPT';

/* ─── Timer Ring ─── */
function TimerRing({ timeLeft, total }) {
  const r = 34;
  const circ = 2 * Math.PI * r;
  const progress = Math.max(0, timeLeft / total);
  const urgent = timeLeft <= Math.min(5, total * 0.25);
  return (
    <div className="timer-ring-wrap">
      <svg width="80" height="80" viewBox="0 0 80 80">
        <circle className="timer-ring-bg" cx="40" cy="40" r={r} />
        <circle className={`timer-ring-fg ${urgent ? 'urgent' : ''}`} cx="40" cy="40" r={r}
          strokeDasharray={circ} strokeDashoffset={circ * (1 - progress)} />
      </svg>
      <span className={`timer-number ${urgent ? 'urgent' : ''}`}>{timeLeft}</span>
    </div>
  );
}

/* ─── Answer Distribution (Slido-style) ─── */
function AnswerDistribution({ options, stats, correctIndex }) {
  const counts = [0, 0, 0, 0];
  Object.values(stats || {}).forEach(s => {
    if (s.selected !== undefined) counts[s.selected]++;
  });
  const total = counts.reduce((a, b) => a + b, 0);

  return (
    <div className="card mb-5" style={{ background: 'rgba(99,102,241,0.05)', borderColor: 'rgba(99,102,241,0.2)' }}>
      <div className="flex items-center gap-2 mb-3">
        <BarChart2 size={18} style={{ color: 'var(--primary-hover)' }} />
        <span style={{ fontWeight: 700, fontSize: '0.9rem' }}>Answer Distribution — {total} response{total !== 1 ? 's' : ''}</span>
      </div>
      <div className="dist-bar-wrap">
        {options.map((opt, i) => {
          const count = counts[i];
          const pct = total > 0 ? Math.round((count / total) * 100) : 0;
          const isCorrect = i === correctIndex;
          return (
            <div key={i} className="dist-row">
              <div className="dist-label" style={{ background: OPTION_BG[i], outline: isCorrect ? '2px solid #4ade80' : 'none', outlineOffset: 2 }}>
                {OPTION_SYMBOLS[i]}
              </div>
              <div className="dist-bar-bg">
                <div
                  className="dist-bar-fill"
                  style={{
                    width: `${pct}%`,
                    background: isCorrect
                      ? 'linear-gradient(90deg, #16a34a, #22c55e)'
                      : `linear-gradient(90deg, ${OPTION_BG[i]}cc, ${OPTION_BG[i]})`,
                  }}
                >
                  {pct > 15 ? `${pct}%` : ''}
                </div>
              </div>
              <span className="dist-count">{count}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

/* ─── Leaderboard Component ─── */
function Leaderboard({ players, title, subtitle }) {
  const sorted = [...players].sort((a, b) => b.score - a.score).slice(0, 10);
  return (
    <div>
      <div className="text-center mb-6">
        <Trophy size={44} style={{ color: '#facc15', marginBottom: '0.5rem' }} className="float-anim" />
        <h2>{title}</h2>
        {subtitle && <p className="mt-2">{subtitle}</p>}
      </div>
      <div className="flex flex-col gap-3">
        {sorted.map((p, i) => (
          <div key={p.id} className="leaderboard-item">
            <div className={`rank-badge ${i === 0 ? 'rank-1' : i === 1 ? 'rank-2' : i === 2 ? 'rank-3' : 'rank-other'}`}>
              {i === 0 ? '🥇' : i === 1 ? '🥈' : i === 2 ? '🥉' : i + 1}
            </div>
            <div style={{ flex: 1 }}>
              <div style={{ fontWeight: 600 }}>{p.name}</div>
              {(p.bestStreak || p.streak) >= 3 && (
                <div style={{ fontSize: '0.75rem', color: '#f59e0b' }}>🔥 Best streak: {p.bestStreak || p.streak}</div>
              )}
            </div>
            <div className="flex flex-col items-end">
              <span style={{ fontWeight: 800, color: 'var(--primary-hover)', fontSize: '1.1rem' }}>{(p.score || 0).toLocaleString()}</span>
              <span className="text-xs text-muted">pts</span>
            </div>
          </div>
        ))}
        {sorted.length === 0 && <p className="text-center text-muted">No players joined.</p>}
      </div>
    </div>
  );
}

/* ─── Analytics Panel ─── */
function AnalyticsPanel({ questions, questionStats }) {
  if (!questionStats || !questions) return null;
  return (
    <div className="card mt-6">
      <div className="flex items-center gap-2 mb-5">
        <BarChart2 size={20} style={{ color: 'var(--primary-hover)' }} />
        <h3 style={{ margin: 0 }}>Question Analytics</h3>
      </div>
      <div className="flex flex-col gap-5">
        {questions.map((q, i) => {
          const stats = questionStats?.[i] || {};
          const total = Object.keys(stats).length;
          const correct = Object.values(stats).filter(s => s.correct).length;
          const pct = total > 0 ? Math.round((correct / total) * 100) : 0;
          const color = pct >= 70 ? '#4ade80' : pct >= 40 ? '#facc15' : '#f87171';
          return (
            <div key={i}>
              <div className="flex justify-between items-center mb-2">
                <span style={{ fontWeight: 600, fontSize: '0.9rem', flex: 1, marginRight: '1rem', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                  Q{i + 1}. {q.text}
                </span>
                <span style={{ fontWeight: 800, color, flexShrink: 0 }}>{pct}%</span>
              </div>
              <div className="analytics-bar-wrap">
                <div className="analytics-bar-bg">
                  <div className="analytics-bar-fill" style={{ width: `${pct}%`, background: color }} />
                </div>
                <span className="text-xs text-muted">{correct}/{total}</span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

/* ─── Download Results Canvas ─── */
const downloadResults = (players, topic) => {
  const sorted = [...players].sort((a, b) => b.score - a.score).slice(0, 10);
  const W = 620, ROW = 64, HEADER = 180, FOOTER = 60;
  const H = HEADER + sorted.length * ROW + FOOTER;
  const canvas = document.createElement('canvas');
  canvas.width = W * 2; canvas.height = H * 2;
  const ctx = canvas.getContext('2d');
  ctx.scale(2, 2);

  // Background
  const bg = ctx.createLinearGradient(0, 0, W, H);
  bg.addColorStop(0, '#0f0f1a'); bg.addColorStop(1, '#1a1a2e');
  ctx.fillStyle = bg; ctx.fillRect(0, 0, W, H);

  // Top accent bar
  const accent = ctx.createLinearGradient(0, 0, W, 0);
  accent.addColorStop(0, '#6366f1'); accent.addColorStop(1, '#a78bfa');
  ctx.fillStyle = accent; ctx.fillRect(0, 0, W, 4);

  // Header
  ctx.fillStyle = '#6366f1'; ctx.font = 'bold 14px sans-serif';
  ctx.fillText('D-CRYPT QUIZ PLATFORM', 40, 40);
  ctx.fillStyle = '#f1f5f9'; ctx.font = 'bold 22px sans-serif';
  ctx.fillText(topic || 'Quiz Results', 40, 70);
  ctx.fillStyle = '#94a3b8'; ctx.font = '13px sans-serif';
  ctx.fillText(`Final Leaderboard · ${sorted.length} players · ${new Date().toLocaleDateString()}`, 40, 96);

  // Trophy
  ctx.font = '32px sans-serif'; ctx.fillText('🏆', W - 70, 78);

  // Divider
  ctx.fillStyle = 'rgba(255,255,255,0.08)'; ctx.fillRect(0, HEADER - 20, W, 1);

  // Rows
  const rankColors = ['#f59e0b', '#94a3b8', '#b45309'];
  const optBg = ['rgba(99,102,241,0.08)', 'rgba(99,102,241,0.04)'];
  sorted.forEach((p, i) => {
    const y = HEADER + i * ROW;
    ctx.fillStyle = optBg[i % 2]; ctx.fillRect(0, y, W, ROW);
    // Rank
    ctx.fillStyle = rankColors[i] || '#475569';
    ctx.font = `bold 18px sans-serif`;
    const medal = i === 0 ? '🥇' : i === 1 ? '🥈' : i === 2 ? '🥉' : `${i + 1}.`;
    ctx.fillText(medal, 24, y + ROW / 2 + 7);
    // Name
    ctx.fillStyle = '#f1f5f9'; ctx.font = `600 16px sans-serif`;
    ctx.fillText(p.name, 72, y + ROW / 2 + 6);
    // Score
    ctx.fillStyle = '#818cf8'; ctx.font = `bold 17px sans-serif`;
    const scoreStr = `${(p.score || 0).toLocaleString()} pts`;
    ctx.fillText(scoreStr, W - ctx.measureText(scoreStr).width - 24, y + ROW / 2 + 6);
    // Streak
    if ((p.bestStreak || 0) >= 3) {
      ctx.fillStyle = '#f59e0b'; ctx.font = `12px sans-serif`;
      ctx.fillText(`🔥 ${p.bestStreak} streak`, 72, y + ROW / 2 + 24);
    }
  });

  // Footer
  ctx.fillStyle = 'rgba(255,255,255,0.06)'; ctx.fillRect(0, H - FOOTER, W, 1);
  ctx.fillStyle = '#475569'; ctx.font = '12px sans-serif';
  ctx.fillText('Created with D-CRYPT Quiz Platform', 40, H - FOOTER / 2 + 6);

  // Download
  const link = document.createElement('a');
  link.download = `dcrypt-results-${Date.now()}.png`;
  link.href = canvas.toDataURL('image/png', 1.0);
  link.click();
};

/* ─── Share Results ─── */
const shareResults = async (players, topic) => {
  const sorted = [...players].sort((a, b) => b.score - a.score).slice(0, 3);
  const text = `🏆 D-CRYPT Quiz Results — ${topic}\n\n` +
    sorted.map((p, i) => `${['🥇','🥈','🥉'][i]} ${p.name}: ${p.score} pts`).join('\n') +
    '\n\nPlay at D-CRYPT Quiz Platform!';
  if (navigator.share) {
    await navigator.share({ title: 'D-CRYPT Quiz Results', text });
  } else {
    navigator.clipboard.writeText(text);
    alert('Results copied to clipboard!');
  }
};

/* ══════════════════════════════════════════
   MAIN ROOM COMPONENT
══════════════════════════════════════════ */
export default function Room() {
  const { roomId } = useParams();
  const [searchParams] = useSearchParams();
  const role = searchParams.get('role');
  const location = useLocation();
  const navigate = useNavigate();

  const [roomData, setRoomData] = useState(null);
  const [playerId, setPlayerId] = useState(null);
  const [timeLeft, setTimeLeft] = useState(20);
  const [selectedAnswer, setSelectedAnswer] = useState(null);
  const [copied, setCopied] = useState(false);
  const [currentStreak, setCurrentStreak] = useState(0);
  const [showStreakAnim, setShowStreakAnim] = useState(false);
  const [showQR, setShowQR] = useState(false);
  const timerRef = useRef(null);
  const lastTickRef = useRef(0);

  const inviteUrl = `${window.location.origin}/join?room=${roomId}`;

  /* ── Player join ── */
  useEffect(() => {
    if (role !== 'player') return;
    const pName = location.state?.playerName || 'Guest';
    const newRef = push(ref(db, `rooms/${roomId}/players`));
    set(newRef, { name: pName, score: 0, streak: 0, bestStreak: 0 });
    setPlayerId(newRef.key);
    onDisconnect(newRef).remove();
    return () => set(newRef, null).catch(() => {});
  }, []); // eslint-disable-line

  /* ── Room listener ── */
  useEffect(() => {
    const unsub = onValue(ref(db, `rooms/${roomId}`), snap => {
      if (!snap.exists()) { navigate('/'); return; }
      setRoomData(snap.val());
    });
    return () => unsub();
  }, [roomId, navigate]);

  /* ── Timer ── */
  useEffect(() => {
    if (!roomData) return;
    if (timerRef.current) clearInterval(timerRef.current);
    if (roomData.state === 'question' && roomData.questionEndTime) {
      const tick = () => {
        const rem = Math.max(0, Math.ceil((roomData.questionEndTime - Date.now()) / 1000));
        setTimeLeft(rem);
        if (rem <= 5 && rem !== lastTickRef.current) { lastTickRef.current = rem; if (rem > 0) playTick(); }
        if (rem === 0 && role === 'host') { clearInterval(timerRef.current); update(ref(db, `rooms/${roomId}`), { state: 'reveal' }); }
      };
      tick(); timerRef.current = setInterval(tick, 300);
    }
    if (roomData.state === 'reveal' && role === 'host') {
      const t = setTimeout(() => update(ref(db, `rooms/${roomId}`), { state: 'leaderboard' }), REVEAL_SECONDS * 1000);
      return () => { clearTimeout(t); if (timerRef.current) clearInterval(timerRef.current); };
    }
    return () => { if (timerRef.current) clearInterval(timerRef.current); };
  }, [roomData?.state, roomData?.questionEndTime]); // eslint-disable-line

  useEffect(() => { if (roomData?.state === 'question') setSelectedAnswer(null); }, [roomData?.currentQuestionIndex, roomData?.state]);

  /* ── Keyboard shortcuts ── */
  const handleKey = useCallback((e) => {
    if (role !== 'player' || roomData?.state !== 'question' || selectedAnswer !== null) return;
    const idx = KEY_MAP[e.key];
    if (idx !== undefined) submitAnswer(idx);
  }, [role, roomData?.state, selectedAnswer]); // eslint-disable-line
  useEffect(() => { window.addEventListener('keydown', handleKey); return () => window.removeEventListener('keydown', handleKey); }, [handleKey]);

  /* ── Host actions ── */
  const startGame = () => {
    const q = roomData.questions[0];
    update(ref(db, `rooms/${roomId}`), { state: 'question', currentQuestionIndex: 0, questionEndTime: Date.now() + (q.timeLimit || 20) * 1000 });
  };

  const nextQuestion = () => {
    const next = roomData.currentQuestionIndex + 1;
    if (next >= roomData.questions.length) {
      update(ref(db, `rooms/${roomId}`), { state: 'finished' });
      if (auth.currentUser && roomData.players) {
        const arr = Object.values(roomData.players).sort((a, b) => b.score - a.score);
        set(ref(db, `users/${auth.currentUser.uid}/pastQuizzes/${roomId}`), {
          topic: roomData.topic || 'Quiz', createdAt: Date.now(), winner: arr[0] || null, totalPlayers: arr.length
        });
      }
    } else {
      const q = roomData.questions[next];
      update(ref(db, `rooms/${roomId}`), { state: 'question', currentQuestionIndex: next, questionEndTime: Date.now() + (q.timeLimit || 20) * 1000 });
    }
  };

  /* ── Player submits answer ── */
  const submitAnswer = (index) => {
    if (selectedAnswer !== null || roomData?.state !== 'question' || !playerId) return;
    setSelectedAnswer(index);
    const q = roomData.questions[roomData.currentQuestionIndex];
    const isCorrect = index === q.correctIndex;
    // Record answer with selected index for distribution
    set(ref(db, `rooms/${roomId}/questionStats/${roomData.currentQuestionIndex}/${playerId}`), { correct: isCorrect, selected: index });
    if (isCorrect) {
      playCorrect();
      const ns = currentStreak + 1; setCurrentStreak(ns);
      if (ns >= 3) { setShowStreakAnim(true); playStreak(); setTimeout(() => setShowStreakAnim(false), 1800); }
      const points = 100 + Math.max(0, timeLeft) * 10 + (ns >= 3 ? Math.min(ns * 15, 150) : 0);
      const cur = roomData.players?.[playerId]?.score || 0;
      update(ref(db, `rooms/${roomId}/players/${playerId}`), { score: cur + points, streak: ns, bestStreak: Math.max(roomData.players?.[playerId]?.bestStreak || 0, ns) });
    } else {
      playWrong(); setCurrentStreak(0);
      update(ref(db, `rooms/${roomId}/players/${playerId}`), { streak: 0 });
    }
  };

  const copyLink = () => { navigator.clipboard.writeText(inviteUrl); setCopied(true); setTimeout(() => setCopied(false), 2000); };

  /* Render guards */
  if (!roomData) return (
    <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      <span className="spin-anim" style={{ width: 40, height: 40, border: '4px solid var(--border)', borderTopColor: 'var(--primary)', borderRadius: '50%', display: 'inline-block' }} />
    </div>
  );

  const players = roomData.players ? Object.entries(roomData.players).map(([id, p]) => ({ id, ...p })) : [];
  const currentQ = roomData.questions?.[roomData.currentQuestionIndex];
  const totalQ = roomData.questions?.length || 0;
  const questionTotal = currentQ?.timeLimit || 20;
  const currentStats = roomData.questionStats?.[roomData.currentQuestionIndex] || {};

  /* ══════════════════════════════════════════ LOBBY ══════════════════════════════════════════ */
  if (roomData.state === 'lobby') return (
    <div className="page" style={{ paddingTop: '2rem', paddingBottom: '3rem' }}>
      <div style={{ maxWidth: 520, width: '100%', margin: '0 auto' }}>
        {role === 'host' ? (
          <>
            {/* Room code card */}
            <div className="card card-animate text-center mb-4">
              <p style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.12em', marginBottom: '0.5rem' }}>Room Code</p>
              <div className="room-code">{roomId}</div>
              <p className="text-muted mt-2" style={{ fontSize: '0.875rem' }}>Players visit the site and enter this code to join</p>

              <div className="flex gap-3 mt-4">
                <button onClick={copyLink} className="btn btn-ghost flex-1">
                  {copied ? <><CheckCircle size={16} style={{ color: '#4ade80' }} /> Copied!</> : <><Copy size={16} /> Copy Invite Link</>}
                </button>
                <button onClick={() => setShowQR(!showQR)} className="btn btn-ghost flex-1">
                  <QrCode size={16} /> {showQR ? 'Hide QR' : 'Show QR Code'}
                </button>
              </div>

              {/* QR Code */}
              {showQR && (
                <div className="mt-4 card-animate">
                  <div className="qr-wrapper">
                    <QRCodeSVG value={inviteUrl} size={160} level="H" />
                    <div className="qr-label">Scan to join · Room {roomId}</div>
                  </div>
                  <p className="text-muted text-xs mt-3">Players can scan this with their phone camera to join instantly</p>
                </div>
              )}
            </div>

            {/* Players */}
            <div className="card mb-4">
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-2">
                  <Users size={18} style={{ color: 'var(--primary-hover)' }} />
                  <span className="font-bold">{players.length} player{players.length !== 1 ? 's' : ''} joined</span>
                </div>
                <span className="badge badge-primary">{roomData.topic}</span>
              </div>
              <div className="player-grid" style={{ maxHeight: 160, overflowY: 'auto' }}>
                {players.map(p => <div key={p.id} className="player-chip"><Zap size={12} style={{ color: 'var(--primary-hover)' }} />{p.name}</div>)}
                {players.length === 0 && <p className="text-muted text-sm">Waiting for players...</p>}
              </div>
            </div>

            <button onClick={startGame} className="btn btn-primary btn-full btn-lg" disabled={players.length === 0}>
              <Play size={20} /> Start Quiz ({totalQ} Questions)
            </button>
          </>
        ) : (
          <div className="card card-animate text-center">
            <Zap size={48} style={{ color: 'var(--primary-hover)' }} className="float-anim" />
            <h3 className="mt-4 mb-2">You're in! 🎉</h3>
            <p className="mb-4">Waiting for the host to start...</p>
            <div className="badge badge-primary mx-auto" style={{ width: 'fit-content', marginBottom: '1rem' }}>Room: {roomId}</div>
            <div className="player-grid justify-center" style={{ maxHeight: 200, overflowY: 'auto' }}>
              {players.map(p => <div key={p.id} className="player-chip"><Zap size={12} style={{ color: 'var(--primary-hover)' }} />{p.name}</div>)}
            </div>
          </div>
        )}
      </div>
    </div>
  );

  /* ══════════════════════════════════════════ QUESTION ══════════════════════════════════════════ */
  if (roomData.state === 'question' && currentQ) return (
    <div className="page" style={{ minHeight: '100vh', justifyContent: 'center' }}>
      <div style={{ position: 'fixed', top: 0, left: 0, right: 0, zIndex: 50, background: 'rgba(15,15,26,0.95)', backdropFilter: 'blur(12px)', borderBottom: '1px solid var(--border)', padding: '0.6rem 1.5rem', display: 'flex', alignItems: 'center', gap: '1rem' }}>
        <span style={{ fontWeight: 700, fontSize: '0.85rem', color: 'var(--text-muted)', minWidth: 60 }}>Q {roomData.currentQuestionIndex + 1}/{totalQ}</span>
        <div className="progress-bar-wrap flex-1">
          <div className={`progress-bar-fill ${timeLeft <= Math.min(5, questionTotal * 0.25) ? 'urgent' : ''}`} style={{ width: `${(timeLeft / questionTotal) * 100}%` }} />
        </div>
        {role === 'player' && currentStreak >= 2 && <div className="streak-badge">🔥 {currentStreak}</div>}
        <TimerRing timeLeft={timeLeft} total={questionTotal} />
      </div>

      {showStreakAnim && (
        <div style={{ position: 'fixed', top: '50%', left: '50%', transform: 'translate(-50%,-50%)', zIndex: 200, pointerEvents: 'none' }}>
          <div className="streak-badge" style={{ fontSize: '2rem', padding: '0.75rem 2rem' }}>🔥 {currentStreak} in a row!</div>
        </div>
      )}

      <div className="page-inner" style={{ paddingTop: '90px', paddingBottom: '2rem', maxWidth: 780 }}>
        <div className="card text-center mb-6" style={{ padding: '2rem 2.5rem' }}>
          <h2 style={{ fontSize: 'clamp(1.1rem,3vw,1.6rem)', lineHeight: 1.4, margin: 0 }}>{currentQ.text}</h2>
          {role === 'player' && selectedAnswer !== null && <p className="mt-4 text-muted text-sm">✅ Submitted! Waiting for results...</p>}
        </div>
        <div className="answer-grid">
          {currentQ.options.map((opt, i) => (
            <button key={i} className={`answer-btn ${OPTION_COLORS[i]} ${selectedAnswer === i ? 'correct' : ''}`}
              disabled={role === 'host' || (role === 'player' && selectedAnswer !== null)} onClick={() => submitAnswer(i)}>
              <div className="answer-icon">{role === 'player' ? <span className="key-hint">{i + 1}</span> : OPTION_SYMBOLS[i]}</div>
              <span>{opt}</span>
            </button>
          ))}
        </div>
        {role === 'player' && <p className="text-center mt-4 text-xs text-muted">Press <strong>1 2 3 4</strong> to answer fast</p>}
        {role === 'host' && (
          <div className="text-center mt-6">
            <button onClick={() => update(ref(db, `rooms/${roomId}`), { state: 'reveal' })} className="btn btn-ghost btn-sm">Skip to Results</button>
          </div>
        )}
      </div>
    </div>
  );

  /* ══════════════════════════════════════════ REVEAL ══════════════════════════════════════════ */
  if (roomData.state === 'reveal' && currentQ) {
    const isCorrect = selectedAnswer === currentQ.correctIndex;
    const noAnswer = selectedAnswer === null;
    return (
      <div className="page" style={{ minHeight: '100vh', justifyContent: 'center' }}>
        <div style={{ position: 'fixed', top: 0, left: 0, right: 0, zIndex: 50, background: 'rgba(15,15,26,0.95)', backdropFilter: 'blur(12px)', borderBottom: '1px solid var(--border)', padding: '0.75rem 1.5rem', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <span style={{ fontWeight: 700 }}>Q {roomData.currentQuestionIndex + 1}/{totalQ} — Results</span>
          {role === 'player' && (
            <span className={`badge ${isCorrect ? 'badge-success' : 'badge-warning'}`}>
              {isCorrect ? `✅ +${100 + timeLeft * 10} pts` : noAnswer ? '⏰ Time\'s up' : '❌ Wrong'}
            </span>
          )}
        </div>
        <div className="page-inner" style={{ paddingTop: '90px', paddingBottom: '2rem', maxWidth: 780 }}>
          {role === 'player' && (
            <div className="card text-center mb-5" style={{ background: isCorrect ? 'rgba(34,197,94,0.1)' : 'rgba(239,68,68,0.1)', borderColor: isCorrect ? 'rgba(34,197,94,0.4)' : 'rgba(239,68,68,0.4)' }}>
              {isCorrect ? (
                <><CheckCircle size={36} style={{ color: '#4ade80', marginBottom: '0.5rem' }} /><h3 className="text-success">Correct!</h3>
                {currentStreak >= 3 && <div className="streak-badge mt-2" style={{ width: 'fit-content', margin: '0.5rem auto 0' }}>🔥 {currentStreak} in a row!</div>}</>
              ) : (
                <><XCircle size={36} style={{ color: '#f87171', marginBottom: '0.5rem' }} /><h3 className="text-danger">{noAnswer ? "Time's up!" : 'Wrong answer'}</h3></>
              )}
            </div>
          )}
          <div className="card mb-5">
            <h3 className="mb-4" style={{ opacity: 0.85, fontSize: '1rem' }}>{currentQ.text}</h3>
            <div className="answer-grid">
              {currentQ.options.map((opt, i) => {
                const isC = i === currentQ.correctIndex;
                const isW = i === selectedAnswer && !isC;
                return (
                  <button key={i} className={`answer-btn ${OPTION_COLORS[i]} ${isC ? 'correct' : ''} ${isW ? 'selected-wrong' : (!isC ? 'wrong' : '')}`} disabled>
                    <div className="answer-icon">{isC ? '✓' : OPTION_SYMBOLS[i]}</div>
                    <span>{opt}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* SLIDO-STYLE Answer Distribution */}
          <AnswerDistribution options={currentQ.options} stats={currentStats} correctIndex={currentQ.correctIndex} />

          {currentQ.explanation && (
            <div className="card mb-5" style={{ background: 'rgba(99,102,241,0.08)', borderColor: 'rgba(99,102,241,0.3)' }}>
              <p style={{ margin: 0 }}>
                <span style={{ color: 'var(--primary-hover)', fontWeight: 700 }}>💡 Did you know? </span>{currentQ.explanation}
              </p>
            </div>
          )}

          {role === 'host' && (
            <div className="text-center">
              <p className="text-muted text-sm mb-3">Leaderboard shows in {REVEAL_SECONDS}s...</p>
              <button onClick={() => update(ref(db, `rooms/${roomId}`), { state: 'leaderboard' })} className="btn btn-primary">
                Show Leaderboard <ArrowRight size={16} />
              </button>
            </div>
          )}
          {role === 'player' && <p className="text-center text-muted mt-4 text-sm">Waiting for host...</p>}
        </div>
      </div>
    );
  }

  /* ══════════════════════════════════════════ LEADERBOARD ══════════════════════════════════════════ */
  if (roomData.state === 'leaderboard') return (
    <div className="page-center">
      <div className="card card-animate max-w-sm w-full">
        <Leaderboard players={players} title={`After Q${roomData.currentQuestionIndex + 1}`}
          subtitle={`${totalQ - roomData.currentQuestionIndex - 1} question(s) remaining`} />
        {role === 'host' && (
          <button onClick={nextQuestion} className="btn btn-primary btn-full btn-lg mt-8">
            {roomData.currentQuestionIndex + 1 >= totalQ ? '🏆 Final Results' : 'Next Question →'}
          </button>
        )}
        {role === 'player' && <p className="text-center text-muted mt-6 text-sm">Waiting for host...</p>}
      </div>
    </div>
  );

  /* ══════════════════════════════════════════ FINISHED ══════════════════════════════════════════ */
  if (roomData.state === 'finished') return (
    <div className="page" style={{ paddingBottom: '3rem' }}>
      <div className="page-inner" style={{ maxWidth: 680 }}>
        <div className="card card-animate mb-6">
          <Leaderboard players={players} title="🎉 Final Results!" subtitle={`Topic: ${roomData.topic}`} />

          {/* Share & Download Buttons */}
          <div className="flex gap-3 mt-8 flex-wrap">
            <button onClick={() => navigate('/')} className="btn btn-ghost" style={{ minWidth: 100 }}>Home</button>
            {role === 'host' && <button onClick={() => navigate('/dashboard')} className="btn btn-ghost" style={{ minWidth: 130 }}>Dashboard</button>}
            <button onClick={() => shareResults(players, roomData.topic)} className="btn btn-ghost flex-1" style={{ minWidth: 130 }}>
              <Share2 size={16} /> Share Results
            </button>
            <button onClick={() => downloadResults(players, roomData.topic)} className="btn btn-primary flex-1" style={{ minWidth: 160 }}>
              <Download size={16} /> Download Image
            </button>
          </div>
        </div>

        {/* Per-Question Analytics (host only) */}
        {role === 'host' && <AnalyticsPanel questions={roomData.questions} questionStats={roomData.questionStats} />}
      </div>
    </div>
  );

  return null;
}
