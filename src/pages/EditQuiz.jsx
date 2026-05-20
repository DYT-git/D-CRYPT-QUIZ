import { useState, useEffect } from 'react';
import { useNavigate, useParams, Link } from 'react-router-dom';
import { ArrowLeft, Play, Trash2, ChevronUp, ChevronDown, Save } from 'lucide-react';
import { auth, db } from '../firebase';
import { ref, get, set, update } from 'firebase/database';

const OPTION_COLORS = ['#e03131', '#1971c2', '#e67700', '#2f9e44'];
const TIME_OPTIONS = [10, 20, 30, 60];
const newQuestion = () => ({ text: '', options: ['', '', '', ''], correctIndex: 0, timeLimit: 20, explanation: '' });

export default function EditQuiz() {
  const { quizId } = useParams();
  const navigate = useNavigate();
  const [topic, setTopic] = useState('');
  const [description, setDescription] = useState('');
  const [questions, setQuestions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [hosting, setHosting] = useState(false);

  useEffect(() => {
    const load = async () => {
      const user = auth.currentUser;
      if (!user) { navigate('/login'); return; }
      const snap = await get(ref(db, `userQuizzes/${user.uid}/${quizId}`));
      if (!snap.exists()) { alert('Quiz not found.'); navigate('/dashboard'); return; }
      const data = snap.val();
      setTopic(data.topic || '');
      setDescription(data.description || '');
      setQuestions(data.questions || [newQuestion()]);
      setLoading(false);
    };
    load();
  }, [quizId, navigate]);

  const addQuestion = () => setQuestions(prev => [...prev, newQuestion()]);
  const removeQuestion = (i) => { if (questions.length === 1) return; setQuestions(prev => prev.filter((_, idx) => idx !== i)); };
  const moveQuestion = (i, dir) => {
    const arr = [...questions];
    const t = i + dir;
    if (t < 0 || t >= arr.length) return;
    [arr[i], arr[t]] = [arr[t], arr[i]];
    setQuestions(arr);
  };
  const updateQ = (i, field, val) => setQuestions(prev => prev.map((q, idx) => idx === i ? { ...q, [field]: val } : q));
  const updateOpt = (qi, oi, val) => setQuestions(prev => prev.map((q, idx) => {
    if (idx !== qi) return q;
    const opts = [...q.options]; opts[oi] = val; return { ...q, options: opts };
  }));

  const generateRoomCode = () => Math.random().toString(36).substring(2, 6).toUpperCase();

  const validate = () => {
    if (!topic.trim()) { alert('Please enter a quiz title.'); return false; }
    for (const q of questions) {
      if (!q.text.trim()) { alert('All questions must have text.'); return false; }
      for (const o of q.options) if (!o.trim()) { alert('All answer options must be filled.'); return false; }
    }
    return true;
  };

  const handleSave = async () => {
    if (!validate()) return;
    setSaving(true);
    const uid = auth.currentUser.uid;
    await update(ref(db, `userQuizzes/${uid}/${quizId}`), { topic, description, questions, updatedAt: Date.now() });
    setSaving(false);
    alert('Quiz saved!');
  };

  const handleSaveAndHost = async () => {
    if (!validate()) return;
    setHosting(true);
    const uid = auth.currentUser.uid;
    await update(ref(db, `userQuizzes/${uid}/${quizId}`), { topic, description, questions, updatedAt: Date.now() });
    const roomCode = generateRoomCode();
    await set(ref(db, `rooms/${roomCode}`), {
      hostId: uid,
      state: 'lobby',
      topic,
      quizId,
      questions,
      currentQuestionIndex: 0,
      createdAt: Date.now()
    });
    navigate(`/room/${roomCode}?role=host`);
  };

  if (loading) return (
    <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      <span className="spin-anim" style={{ width: 40, height: 40, border: '4px solid var(--border)', borderTopColor: 'var(--primary)', borderRadius: '50%', display: 'inline-block' }} />
    </div>
  );

  return (
    <div className="page page-padded">
      <div className="top-bar">
        <span className="top-bar-logo text-gradient">D-CRYPT</span>
        <Link to="/dashboard" className="btn btn-ghost btn-sm flex items-center gap-2" style={{ textDecoration: 'none' }}>
          <ArrowLeft size={16} /> Dashboard
        </Link>
      </div>

      <div className="page-inner">
        <div className="flex items-center gap-4 mb-8">
          <div>
            <h2 style={{ margin: 0 }}>Edit Quiz</h2>
            <p style={{ margin: 0 }}>Make changes and save or host directly.</p>
          </div>
        </div>

        {/* Quiz Details */}
        <div className="card mb-6">
          <h3 className="mb-4">Quiz Details</h3>
          <div className="flex flex-col gap-4">
            <div className="field">
              <label className="field-label">Quiz Title</label>
              <input className="input" type="text" value={topic} onChange={(e) => setTopic(e.target.value)} placeholder="Quiz title..." />
            </div>
            <div className="field">
              <label className="field-label">Description (Optional)</label>
              <textarea className="textarea" value={description} onChange={(e) => setDescription(e.target.value)} placeholder="Brief description..." />
            </div>
          </div>
        </div>

        {/* Questions */}
        <div className="flex flex-col gap-4 mb-6">
          {questions.map((q, qi) => (
            <div key={qi} className="question-card">
              <div className="question-card-header">
                <div className="flex items-center gap-3">
                  <span className="badge badge-primary">Q{qi + 1}</span>
                  <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>{questions.length} questions total</span>
                </div>
                <div className="flex gap-2">
                  <button type="button" onClick={() => moveQuestion(qi, -1)} className="btn btn-ghost btn-icon btn-sm" disabled={qi === 0}><ChevronUp size={15} /></button>
                  <button type="button" onClick={() => moveQuestion(qi, 1)} className="btn btn-ghost btn-icon btn-sm" disabled={qi === questions.length - 1}><ChevronDown size={15} /></button>
                  <button type="button" onClick={() => removeQuestion(qi)} className="btn btn-danger btn-icon btn-sm" disabled={questions.length === 1}><Trash2 size={15} /></button>
                </div>
              </div>

              <div className="field mb-4">
                <label className="field-label">Question Text</label>
                <textarea className="textarea" value={q.text} onChange={(e) => updateQ(qi, 'text', e.target.value)} placeholder="Type your question..." />
              </div>

              <div className="field mb-5">
                <label className="field-label">Answers — radio = correct answer</label>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
                  {q.options.map((opt, oi) => (
                    <div key={oi} className="option-row">
                      <input type="radio" className="correct-radio" name={`correct-${qi}`} checked={q.correctIndex === oi} onChange={() => updateQ(qi, 'correctIndex', oi)} />
                      <div className="flex items-center gap-2 flex-1" style={{ background: 'var(--surface2)', borderRadius: 8, padding: '0.5rem 0.75rem', border: q.correctIndex === oi ? '1.5px solid var(--primary)' : '1.5px solid var(--border)' }}>
                        <div className="option-color-dot" style={{ backgroundColor: OPTION_COLORS[oi] }} />
                        <input type="text" placeholder={`Option ${oi + 1}`} value={opt} onChange={(e) => updateOpt(qi, oi, e.target.value)} style={{ background: 'transparent', border: 'none', outline: 'none', color: 'var(--text)', fontFamily: 'Outfit', fontSize: '0.95rem', width: '100%' }} />
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="flex gap-6" style={{ flexWrap: 'wrap', alignItems: 'center' }}>
                <div className="field" style={{ margin: 0 }}>
                  <label className="field-label mb-2">Time Limit</label>
                  <div className="time-selector">
                    {TIME_OPTIONS.map(t => (
                      <button key={t} type="button" className={`time-pill ${q.timeLimit === t ? 'active' : ''}`} onClick={() => updateQ(qi, 'timeLimit', t)}>{t}s</button>
                    ))}
                  </div>
                </div>
                <div className="field flex-1" style={{ margin: 0 }}>
                  <label className="field-label">Explanation (optional)</label>
                  <input className="input" type="text" placeholder="Fun fact..." value={q.explanation} onChange={(e) => updateQ(qi, 'explanation', e.target.value)} />
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Actions */}
        <div className="flex gap-4" style={{ flexWrap: 'wrap' }}>
          <button type="button" onClick={addQuestion} className="btn btn-ghost" style={{ minWidth: 160 }}>+ Add Question</button>
          <button onClick={handleSave} className="btn btn-ghost flex-1" disabled={saving} style={{ minWidth: 160 }}>
            <Save size={16} /> {saving ? 'Saving...' : 'Save Changes'}
          </button>
          <button onClick={handleSaveAndHost} className="btn btn-primary btn-lg flex-1" disabled={hosting} style={{ minWidth: 180 }}>
            {hosting ? 'Starting...' : <><Play size={18} /> Save & Host Now</>}
          </button>
        </div>
      </div>
    </div>
  );
}
