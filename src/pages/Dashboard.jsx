import { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { auth, db } from '../firebase';
import { ref, set, get } from 'firebase/database';
import { LogOut, PlusCircle, Sparkles, Loader, PenTool, History, Play, Trash2, Trophy, Edit, Upload } from 'lucide-react';
import { generateQuizQuestions } from '../gemini';

const DIFFICULTY_OPTIONS = [
  { value: 'easy', label: '🟢 Easy', desc: 'Beginner friendly' },
  { value: 'medium', label: '🟡 Medium', desc: 'General knowledge' },
  { value: 'hard', label: '🔴 Hard', desc: 'Expert level' },
];

export default function Dashboard() {
  const [user, setUser] = useState(null);
  const [topic, setTopic] = useState('');
  const [difficulty, setDifficulty] = useState('medium');
  const [isGenerating, setIsGenerating] = useState(false);
  const [error, setError] = useState('');
  const [savedQuizzes, setSavedQuizzes] = useState([]);
  const [pastQuizzes, setPastQuizzes] = useState([]);
  const [activeTab, setActiveTab] = useState('library');
  const navigate = useNavigate();

  useEffect(() => {
    const unsubscribe = auth.onAuthStateChanged(async (currentUser) => {
      if (currentUser) { setUser(currentUser); loadData(currentUser.uid); }
      else navigate('/login');
    });
    return () => unsubscribe();
  }, [navigate]);

  const loadData = async (uid) => {
    const qSnap = await get(ref(db, `userQuizzes/${uid}`));
    if (qSnap.exists()) {
      const arr = [];
      qSnap.forEach(c => arr.push({ id: c.key, ...c.val() }));
      setSavedQuizzes(arr.sort((a, b) => b.createdAt - a.createdAt));
    }
    const pSnap = await get(ref(db, `users/${uid}/pastQuizzes`));
    if (pSnap.exists()) {
      const arr = [];
      pSnap.forEach(c => arr.push({ id: c.key, ...c.val() }));
      setPastQuizzes(arr.sort((a, b) => b.createdAt - a.createdAt));
    }
  };

  const generateRoomCode = () => Math.random().toString(36).substring(2, 6).toUpperCase();

  const saveAndHostQuiz = async (questions, quizTopic, quizId = null, quizType = 'ai') => {
    const roomCode = generateRoomCode();
    const uid = auth.currentUser.uid;
    const finalId = quizId || `quiz_${Date.now()}`;

    if (!quizId) {
      await set(ref(db, `userQuizzes/${uid}/${finalId}`), {
        topic: quizTopic, questions, createdAt: Date.now(), type: quizType, difficulty
      });
    }

    await set(ref(db, `rooms/${roomCode}`), {
      hostId: uid, state: 'lobby', topic: quizTopic, quizId: finalId,
      questions, currentQuestionIndex: 0, createdAt: Date.now()
    });

    navigate(`/room/${roomCode}?role=host`);
  };

  const handleAIGenerate = async (e) => {
    e.preventDefault();
    if (!topic.trim()) return setError('Please enter a topic.');
    setError(''); setIsGenerating(true);
    try {
      const questions = await generateQuizQuestions(topic, difficulty);
      await saveAndHostQuiz(questions, topic);
    } catch (err) { setError(err.message); }
    finally { setIsGenerating(false); }
  };

  const handleDeleteQuiz = async (quizId, e) => {
    e.stopPropagation();
    if (!confirm('Delete this quiz?')) return;
    await set(ref(db, `userQuizzes/${user.uid}/${quizId}`), null);
    setSavedQuizzes(prev => prev.filter(q => q.id !== quizId));
  };

  const TYPE_BADGE = {
    ai: { label: 'AI', color: 'badge-primary', icon: <Sparkles size={11} /> },
    manual: { label: 'Manual', color: 'badge-success', icon: <PenTool size={11} /> },
    bulk: { label: 'Bulk', color: 'badge-warning', icon: <Upload size={11} /> },
  };

  if (!user) return <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>Loading...</div>;

  return (
    <div className="page page-padded">
      <div className="top-bar">
        <span className="top-bar-logo text-gradient">D-CRYPT</span>
        <button onClick={() => auth.signOut()} className="btn btn-ghost btn-sm flex items-center gap-2">
          <LogOut size={16} /> Logout
        </button>
      </div>

      <div className="page-inner">
        <h2 className="mb-2">Host Dashboard</h2>
        <p className="mb-8">Create, manage and host your quizzes.</p>

        <div className="grid-2">
          {/* LEFT: Create */}
          <div className="flex flex-col gap-5">

            {/* AI Generator */}
            <div className="card">
              <div className="flex items-center gap-3 mb-5">
                <Sparkles size={24} style={{ color: 'var(--primary-hover)' }} />
                <div><h3 style={{ margin: 0 }}>AI Quiz Generator</h3><p style={{ margin: 0, fontSize: '0.85rem' }}>Gemini creates 5 questions instantly.</p></div>
              </div>
              {error && <div className="mb-4 text-sm text-danger" style={{ padding: '0.75rem', background: 'rgba(239,68,68,0.1)', borderRadius: '8px' }}>{error}</div>}
              <form onSubmit={handleAIGenerate} className="flex flex-col gap-3">
                <input className="input" type="text" placeholder="e.g. Solar System, French History..." value={topic} onChange={(e) => setTopic(e.target.value)} disabled={isGenerating} />

                {/* Difficulty Selector */}
                <div>
                  <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', fontWeight: 700, marginBottom: '0.5rem', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Difficulty</p>
                  <div className="flex gap-2">
                    {DIFFICULTY_OPTIONS.map(d => (
                      <button
                        key={d.value}
                        type="button"
                        onClick={() => setDifficulty(d.value)}
                        className="flex-1"
                        style={{
                          padding: '0.5rem', borderRadius: 10, border: `1.5px solid ${difficulty === d.value ? 'var(--primary)' : 'var(--border)'}`,
                          background: difficulty === d.value ? 'var(--primary-glow)' : 'var(--surface2)',
                          cursor: 'pointer', fontFamily: 'Outfit', color: 'var(--text)', textAlign: 'center'
                        }}
                      >
                        <div style={{ fontWeight: 700, fontSize: '0.85rem' }}>{d.label}</div>
                        <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{d.desc}</div>
                      </button>
                    ))}
                  </div>
                </div>

                <button type="submit" className="btn btn-primary btn-full" disabled={isGenerating}>
                  {isGenerating ? <><Loader size={18} className="spin-anim" /> Generating...</> : <><Sparkles size={18} /> Generate & Host</>}
                </button>
              </form>
            </div>

            {/* Manual Builder */}
            <div className="card">
              <div className="flex items-center gap-3 mb-4">
                <PenTool size={24} style={{ color: 'var(--primary-hover)' }} />
                <div><h3 style={{ margin: 0 }}>Manual Builder</h3><p style={{ margin: 0, fontSize: '0.85rem' }}>Write your own custom questions.</p></div>
              </div>
              <Link to="/build" className="btn btn-ghost btn-full" style={{ textDecoration: 'none' }}>
                <PlusCircle size={18} /> Build Question by Question
              </Link>
            </div>

            {/* Bulk Import */}
            <div className="card" style={{ border: '1.5px dashed var(--border)', background: 'transparent' }}>
              <div className="flex items-center gap-3 mb-4">
                <Upload size={24} style={{ color: 'var(--primary-hover)' }} />
                <div>
                  <h3 style={{ margin: 0 }}>Bulk Import</h3>
                  <p style={{ margin: 0, fontSize: '0.85rem' }}>Paste 50+ questions at once using a simple text format.</p>
                </div>
              </div>
              <Link to="/bulk" className="btn btn-ghost btn-full" style={{ textDecoration: 'none' }}>
                <Upload size={18} /> Import from Text Format
              </Link>
            </div>
          </div>

          {/* RIGHT: Library & Analytics */}
          <div className="card" style={{ alignSelf: 'flex-start' }}>
            <div className="flex gap-2 mb-6">
              <button className={`btn btn-sm flex-1 ${activeTab === 'library' ? 'btn-primary' : 'btn-ghost'}`} onClick={() => setActiveTab('library')}>
                <PenTool size={16} /> Library ({savedQuizzes.length})
              </button>
              <button className={`btn btn-sm flex-1 ${activeTab === 'analytics' ? 'btn-primary' : 'btn-ghost'}`} onClick={() => setActiveTab('analytics')}>
                <History size={16} /> History ({pastQuizzes.length})
              </button>
            </div>

            {activeTab === 'library' && (
              <div className="flex flex-col gap-3">
                {savedQuizzes.length === 0 ? (
                  <div className="text-center" style={{ padding: '2rem', color: 'var(--text-muted)' }}>
                    <PenTool size={32} style={{ opacity: 0.4, marginBottom: '0.75rem' }} />
                    <p>No quizzes saved yet. Create one above!</p>
                  </div>
                ) : savedQuizzes.map(quiz => {
                  const badge = TYPE_BADGE[quiz.type] || TYPE_BADGE['manual'];
                  return (
                    <div key={quiz.id} className="quiz-lib-card">
                      <div className="flex justify-between items-start">
                        <div style={{ flex: 1, minWidth: 0 }}>
                          <div className="flex items-center gap-2 mb-1 flex-wrap">
                            <span className={`badge ${badge.color}`}>{badge.icon} {badge.label}</span>
                            {quiz.difficulty && <span className="badge badge-primary" style={{ fontSize: '0.75rem' }}>{quiz.difficulty}</span>}
                          </div>
                          <h4 style={{ marginBottom: '0.25rem', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{quiz.topic}</h4>
                          <p style={{ fontSize: '0.8rem', margin: 0 }}>{quiz.questions?.length || 0} questions · {new Date(quiz.createdAt).toLocaleDateString()}</p>
                        </div>
                        <div className="flex gap-2 ml-3">
                          <Link to={`/edit/${quiz.id}`} className="btn btn-sm btn-ghost btn-icon" title="Edit" style={{ textDecoration: 'none' }}>
                            <Edit size={14} />
                          </Link>
                          <button onClick={() => saveAndHostQuiz(quiz.questions, quiz.topic, quiz.id, quiz.type)} className="btn btn-sm btn-primary btn-icon" title="Host now">
                            <Play size={14} />
                          </button>
                          <button onClick={(e) => handleDeleteQuiz(quiz.id, e)} className="btn btn-sm btn-danger btn-icon" title="Delete">
                            <Trash2 size={14} />
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}

            {activeTab === 'analytics' && (
              <div className="flex flex-col gap-3">
                {pastQuizzes.length === 0 ? (
                  <div className="text-center" style={{ padding: '2rem', color: 'var(--text-muted)' }}>
                    <Trophy size={32} style={{ opacity: 0.4, marginBottom: '0.75rem' }} />
                    <p>No quiz history yet.</p>
                  </div>
                ) : pastQuizzes.map(quiz => (
                  <div key={quiz.id} className="card card-sm" style={{ cursor: 'default' }}>
                    <div className="flex justify-between items-center mb-2">
                      <h4 style={{ fontSize: '0.95rem' }}>{quiz.topic || 'Custom Quiz'}</h4>
                      <span className="text-xs text-muted">{new Date(quiz.createdAt).toLocaleDateString()}</span>
                    </div>
                    <div className="flex gap-4 text-sm">
                      <span className="text-muted">{quiz.totalPlayers || 0} players</span>
                      {quiz.winner && <span className="text-warning">🏆 {quiz.winner.name} — {quiz.winner.score} pts</span>}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
