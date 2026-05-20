import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { ArrowLeft, Plus, Play, Trash2, ChevronUp, ChevronDown } from 'lucide-react';
import { auth, db } from '../firebase';
import { ref, set } from 'firebase/database';

const OPTION_COLORS = ['red', 'blue', 'yellow', 'green'];
const OPTION_LABELS = ['▲', '◆', '●', '■'];
const TIME_OPTIONS = [10, 20, 30, 60];

const newQuestion = () => ({ text: '', options: ['', '', '', ''], correctIndex: 0, timeLimit: 20, explanation: '' });

export default function QuizBuilder() {
  const [topic, setTopic] = useState('');
  const [description, setDescription] = useState('');
  const [questions, setQuestions] = useState([newQuestion()]);
  const [saving, setSaving] = useState(false);
  const navigate = useNavigate();

  const addQuestion = () => setQuestions(prev => [...prev, newQuestion()]);

  const removeQuestion = (i) => {
    if (questions.length === 1) return;
    setQuestions(prev => prev.filter((_, idx) => idx !== i));
  };

  const moveQuestion = (i, dir) => {
    const arr = [...questions];
    const target = i + dir;
    if (target < 0 || target >= arr.length) return;
    [arr[i], arr[target]] = [arr[target], arr[i]];
    setQuestions(arr);
  };

  const updateQuestion = (i, field, value) => {
    setQuestions(prev => prev.map((q, idx) => idx === i ? { ...q, [field]: value } : q));
  };

  const updateOption = (qi, oi, value) => {
    setQuestions(prev => prev.map((q, idx) => {
      if (idx !== qi) return q;
      const options = [...q.options];
      options[oi] = value;
      return { ...q, options };
    }));
  };

  const generateRoomCode = () => Math.random().toString(36).substring(2, 6).toUpperCase();

  const handleSaveAndHost = async (e) => {
    e.preventDefault();
    if (!auth.currentUser) return;
    if (!topic.trim()) return alert('Please enter a quiz title.');
    for (const q of questions) {
      if (!q.text.trim()) return alert('All questions must have text.');
      for (const opt of q.options) if (!opt.trim()) return alert('All answer options must be filled in.');
    }

    setSaving(true);
    const uid = auth.currentUser.uid;
    const quizId = `quiz_${Date.now()}`;
    const roomCode = generateRoomCode();

    // Save to library
    await set(ref(db, `userQuizzes/${uid}/${quizId}`), {
      topic,
      description,
      questions,
      createdAt: Date.now(),
      type: 'manual'
    });

    // Create room
    await set(ref(db, `rooms/${roomCode}`), {
      hostId: uid,
      state: 'lobby',
      topic,
      quizId,
      questions,
      currentQuestionIndex: 0,
      createdAt: Date.now()
    });

    setSaving(false);
    navigate(`/room/${roomCode}?role=host`);
  };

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
            <h2 style={{ margin: 0 }}>Quiz Builder</h2>
            <p style={{ margin: 0 }}>Build your quiz, then host it live with a room code.</p>
          </div>
        </div>

        <form onSubmit={handleSaveAndHost}>
          {/* Quiz Settings */}
          <div className="card mb-6">
            <h3 className="mb-4">Quiz Details</h3>
            <div className="flex flex-col gap-4">
              <div className="field">
                <label className="field-label">Quiz Title *</label>
                <input className="input" type="text" placeholder="e.g. Weekly Team Trivia" value={topic} onChange={(e) => setTopic(e.target.value)} required />
              </div>
              <div className="field">
                <label className="field-label">Description (Optional)</label>
                <textarea className="textarea" placeholder="Brief description of this quiz..." value={description} onChange={(e) => setDescription(e.target.value)} />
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
                    <h4 style={{ margin: 0, color: 'var(--text-muted)' }}>Question {qi + 1} of {questions.length}</h4>
                  </div>
                  <div className="flex gap-2">
                    <button type="button" onClick={() => moveQuestion(qi, -1)} className="btn btn-ghost btn-icon btn-sm" disabled={qi === 0}><ChevronUp size={15} /></button>
                    <button type="button" onClick={() => moveQuestion(qi, 1)} className="btn btn-ghost btn-icon btn-sm" disabled={qi === questions.length - 1}><ChevronDown size={15} /></button>
                    <button type="button" onClick={() => removeQuestion(qi)} className="btn btn-danger btn-icon btn-sm" disabled={questions.length === 1}><Trash2 size={15} /></button>
                  </div>
                </div>

                <div className="field mb-4">
                  <label className="field-label">Question Text</label>
                  <textarea className="textarea" placeholder="Type your question here..." value={q.text} onChange={(e) => updateQuestion(qi, 'text', e.target.value)} required />
                </div>

                <div className="field mb-5">
                  <label className="field-label">Answers — click the circle to mark the correct one</label>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
                    {q.options.map((opt, oi) => (
                      <div key={oi} className="option-row">
                        <input type="radio" className="correct-radio" name={`correct-${qi}`} checked={q.correctIndex === oi} onChange={() => updateQuestion(qi, 'correctIndex', oi)} />
                        <div className="flex items-center gap-2 flex-1" style={{ background: 'var(--surface2)', borderRadius: 8, padding: '0.5rem 0.75rem', border: q.correctIndex === oi ? '1.5px solid var(--primary)' : '1.5px solid var(--border)' }}>
                          <div className="option-color-dot" style={{ backgroundColor: ['#e03131','#1971c2','#e67700','#2f9e44'][oi] }} />
                          <input
                            type="text"
                            placeholder={`Option ${oi + 1}`}
                            value={opt}
                            onChange={(e) => updateOption(qi, oi, e.target.value)}
                            style={{ background: 'transparent', border: 'none', outline: 'none', color: 'var(--text)', fontFamily: 'Outfit', fontSize: '0.95rem', width: '100%' }}
                            required
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="flex gap-6 flex-col" style={{ flexDirection: 'row', alignItems: 'center', flexWrap: 'wrap', gap: '1.5rem' }}>
                  <div className="field" style={{ margin: 0 }}>
                    <label className="field-label mb-2">Time Limit</label>
                    <div className="time-selector">
                      {TIME_OPTIONS.map(t => (
                        <button key={t} type="button" className={`time-pill ${q.timeLimit === t ? 'active' : ''}`} onClick={() => updateQuestion(qi, 'timeLimit', t)}>
                          {t}s
                        </button>
                      ))}
                    </div>
                  </div>
                  <div className="field flex-1" style={{ margin: 0 }}>
                    <label className="field-label">Explanation (optional)</label>
                    <input className="input" type="text" placeholder="Fun fact or explanation..." value={q.explanation} onChange={(e) => updateQuestion(qi, 'explanation', e.target.value)} />
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Actions */}
          <div className="flex gap-4" style={{ flexWrap: 'wrap' }}>
            <button type="button" onClick={addQuestion} className="btn btn-ghost flex-1">
              <Plus size={18} /> Add Question
            </button>
            <button type="submit" className="btn btn-primary btn-lg flex-1" disabled={saving}>
              {saving ? <><span className="spin-anim" style={{ width:18,height:18,border:'3px solid rgba(255,255,255,0.3)',borderTopColor:'white',borderRadius:'50%',display:'inline-block' }} /> Saving...</> : <><Play size={18} /> Save & Host Quiz</>}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
