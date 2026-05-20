import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { ArrowLeft, Play, Copy, Check, AlertCircle, CheckCircle, FileText, Upload } from 'lucide-react';
import { auth, db } from '../firebase';
import { ref, set } from 'firebase/database';
import { parseBulkText, BULK_FORMAT_EXAMPLE } from '../utils/bulkParser';

const TIME_OPTIONS = [10, 20, 30, 60];

export default function BulkImport() {
  const [rawText, setRawText] = useState('');
  const [topic, setTopic] = useState('');
  const [preview, setPreview] = useState(null); // parsed questions
  const [errors, setErrors] = useState([]);
  const [copied, setCopied] = useState(false);
  const [saving, setSaving] = useState(false);
  const [step, setStep] = useState(1); // 1 = input, 2 = preview
  const navigate = useNavigate();

  const handleParse = () => {
    if (!rawText.trim()) return setErrors(['Please paste your questions first.']);
    const { questions, errors: parseErrors } = parseBulkText(rawText);
    setErrors(parseErrors);
    if (questions.length > 0) {
      setPreview(questions);
      if (parseErrors.length === 0) setStep(2);
    }
  };

  const handleCopyFormat = () => {
    navigator.clipboard.writeText(BULK_FORMAT_EXAMPLE);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const updatePreviewQuestion = (qi, field, value) => {
    setPreview(prev => prev.map((q, i) => i === qi ? { ...q, [field]: value } : q));
  };

  const removePreviewQuestion = (qi) => {
    setPreview(prev => prev.filter((_, i) => i !== qi));
  };

  const generateRoomCode = () => Math.random().toString(36).substring(2, 6).toUpperCase();

  const handleSaveAndHost = async () => {
    if (!topic.trim()) return alert('Please enter a quiz title.');
    if (!preview || preview.length === 0) return;
    if (!auth.currentUser) return navigate('/login');

    setSaving(true);
    const uid = auth.currentUser.uid;
    const quizId = `quiz_${Date.now()}`;
    const roomCode = generateRoomCode();

    await set(ref(db, `userQuizzes/${uid}/${quizId}`), {
      topic,
      questions: preview,
      createdAt: Date.now(),
      type: 'bulk'
    });

    await set(ref(db, `rooms/${roomCode}`), {
      hostId: uid,
      state: 'lobby',
      topic,
      quizId,
      questions: preview,
      currentQuestionIndex: 0,
      createdAt: Date.now()
    });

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
        <div className="mb-8">
          <h2 style={{ margin: 0 }}>Bulk Quiz Import</h2>
          <p>Paste your questions in the standard format — we'll parse everything automatically.</p>
        </div>

        {/* Step Indicator */}
        <div className="flex items-center gap-3 mb-8">
          {[['1', 'Paste Questions'], ['2', 'Preview & Edit'], ['3', 'Host']].map(([num, label], i) => (
            <div key={i} className="flex items-center gap-2">
              <div style={{
                width: 32, height: 32, borderRadius: '50%',
                background: step > i ? 'var(--primary)' : step === i + 1 ? 'var(--primary)' : 'var(--surface2)',
                border: `2px solid ${step >= i + 1 ? 'var(--primary)' : 'var(--border)'}`,
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                fontSize: '0.85rem', fontWeight: 800, color: step >= i + 1 ? 'white' : 'var(--text-muted)',
                flexShrink: 0
              }}>
                {step > i + 1 ? <Check size={16} /> : num}
              </div>
              <span style={{ fontWeight: 600, fontSize: '0.9rem', color: step === i + 1 ? 'var(--text)' : 'var(--text-muted)' }}>{label}</span>
              {i < 2 && <div style={{ width: 40, height: 2, background: 'var(--border)', borderRadius: 2 }} />}
            </div>
          ))}
        </div>

        {step === 1 && (
          <div className="grid-2" style={{ alignItems: 'start' }}>
            {/* Left: Input */}
            <div className="flex flex-col gap-5">
              <div className="card">
                <div className="flex justify-between items-center mb-4">
                  <h3 style={{ margin: 0 }}>Paste Your Questions</h3>
                  <span className="badge badge-primary">{rawText.split(/\n\s*\n/).filter(b => b.trim()).length} blocks detected</span>
                </div>

                <div className="field mb-4">
                  <label className="field-label">Quiz Title</label>
                  <input
                    className="input"
                    type="text"
                    placeholder="e.g. Science Chapter 5 Test"
                    value={topic}
                    onChange={(e) => setTopic(e.target.value)}
                  />
                </div>

                <div className="field mb-4">
                  <label className="field-label">Questions (paste below)</label>
                  <textarea
                    className="textarea"
                    style={{ minHeight: '280px', fontFamily: 'monospace', fontSize: '0.9rem', lineHeight: 1.7 }}
                    placeholder={`Q: Your question here?\nA: Option 1\nB: Option 2\nC: Option 3\nD: Option 4\nANS: A\n\nQ: Next question...`}
                    value={rawText}
                    onChange={(e) => setRawText(e.target.value)}
                  />
                </div>

                {errors.length > 0 && (
                  <div className="mb-4" style={{ background: 'rgba(239,68,68,0.08)', border: '1px solid rgba(239,68,68,0.3)', borderRadius: 10, padding: '1rem' }}>
                    <div className="flex items-center gap-2 mb-2" style={{ color: '#f87171', fontWeight: 700 }}>
                      <AlertCircle size={16} /> {errors.length} error{errors.length > 1 ? 's' : ''} found
                    </div>
                    {errors.map((e, i) => (
                      <p key={i} style={{ margin: '0.25rem 0', fontSize: '0.875rem', color: '#f87171' }}>• {e}</p>
                    ))}
                  </div>
                )}

                <button onClick={handleParse} className="btn btn-primary btn-full btn-lg">
                  <FileText size={18} /> Parse Questions
                </button>
              </div>
            </div>

            {/* Right: Format Guide */}
            <div className="card" style={{ alignSelf: 'start' }}>
              <div className="flex justify-between items-center mb-4">
                <h3 style={{ margin: 0 }}>📋 Format Guide</h3>
                <button onClick={handleCopyFormat} className="btn btn-ghost btn-sm">
                  {copied ? <><Check size={14} /> Copied!</> : <><Copy size={14} /> Copy Example</>}
                </button>
              </div>

              <div style={{ background: 'var(--surface2)', border: '1px solid var(--border)', borderRadius: 10, padding: '1.25rem', fontFamily: 'monospace', fontSize: '0.85rem', lineHeight: 1.9, overflowX: 'auto' }}>
                <span style={{ color: '#4ade80' }}>Q:</span> What is the capital of France?{'\n'}
                <span style={{ color: '#60a5fa' }}>A:</span> London{'\n'}
                <span style={{ color: '#fb923c' }}>B:</span> <span style={{ background: 'rgba(99,102,241,0.2)', padding: '0 4px', borderRadius: 3 }}>Paris</span>{'\n'}
                <span style={{ color: '#f472b6' }}>C:</span> Berlin{'\n'}
                <span style={{ color: '#a78bfa' }}>D:</span> Madrid{'\n'}
                <span style={{ color: '#facc15' }}>ANS:</span> B{'\n'}
                <span style={{ color: '#94a3b8' }}>TIME:</span> 20 <em style={{ color: 'var(--text-muted)', fontSize: '0.8rem' }}>(optional)</em>{'\n'}
                <span style={{ color: '##94a3b8' }}>EXP:</span> Fun fact here... <em style={{ color: 'var(--text-muted)', fontSize: '0.8rem' }}>(optional)</em>
              </div>

              <div className="flex flex-col gap-3 mt-5">
                {[
                  ['Q:', 'Question text (required)'],
                  ['A: B: C: D:', 'Four answer options (all required)'],
                  ['ANS:', 'Correct answer letter: A, B, C, or D'],
                  ['TIME:', 'Seconds per question: 10, 20, 30, 60 (default: 20)'],
                  ['EXP:', 'Explanation shown after answer (optional)'],
                  ['Blank line', 'Separates each question block'],
                ].map(([key, desc]) => (
                  <div key={key} className="flex gap-3" style={{ fontSize: '0.875rem' }}>
                    <code style={{ background: 'var(--surface2)', padding: '2px 8px', borderRadius: 6, color: 'var(--primary-hover)', fontWeight: 700, whiteSpace: 'nowrap' }}>{key}</code>
                    <span style={{ color: 'var(--text-muted)' }}>{desc}</span>
                  </div>
                ))}
              </div>

              <div className="mt-5 p-3" style={{ background: 'rgba(99,102,241,0.08)', border: '1px solid rgba(99,102,241,0.3)', borderRadius: 10 }}>
                <p style={{ margin: 0, fontSize: '0.875rem' }}>
                  💡 <strong>Pro tip:</strong> Separate each question with a blank line. You can import as many questions as you want at once — no limit!
                </p>
              </div>
            </div>
          </div>
        )}

        {step === 2 && preview && (
          <div>
            <div className="flex items-center justify-between mb-6" style={{ flexWrap: 'wrap', gap: '1rem' }}>
              <div className="flex items-center gap-3">
                <CheckCircle size={24} style={{ color: '#4ade80' }} />
                <div>
                  <h3 style={{ margin: 0 }}>{preview.length} questions parsed successfully!</h3>
                  {errors.length > 0 && <p style={{ margin: 0, color: '#fbbf24', fontSize: '0.85rem' }}>{errors.length} question(s) had errors and were skipped.</p>}
                </div>
              </div>
              <div className="flex gap-3">
                <button onClick={() => { setStep(1); setPreview(null); }} className="btn btn-ghost">← Edit Text</button>
                <button onClick={handleSaveAndHost} className="btn btn-primary btn-lg" disabled={saving || preview.length === 0}>
                  {saving ? 'Creating Room...' : <><Play size={18} /> Save & Host ({preview.length} Qs)</>}
                </button>
              </div>
            </div>

            {!topic.trim() && (
              <div className="card mb-5">
                <div className="field">
                  <label className="field-label">Quiz Title (required before hosting)</label>
                  <input className="input" type="text" placeholder="Enter a title for this quiz..." value={topic} onChange={(e) => setTopic(e.target.value)} />
                </div>
              </div>
            )}

            <div className="flex flex-col gap-4">
              {preview.map((q, qi) => (
                <div key={qi} className="card card-sm" style={{ borderLeft: '3px solid var(--primary)' }}>
                  <div className="flex justify-between items-center mb-3">
                    <span className="badge badge-primary">Q{qi + 1}</span>
                    <div className="flex items-center gap-3">
                      <div className="time-selector">
                        {TIME_OPTIONS.map(t => (
                          <button key={t} type="button" className={`time-pill ${q.timeLimit === t ? 'active' : ''}`} onClick={() => updatePreviewQuestion(qi, 'timeLimit', t)}>{t}s</button>
                        ))}
                      </div>
                      <button onClick={() => removePreviewQuestion(qi)} className="btn btn-danger btn-sm btn-icon">✕</button>
                    </div>
                  </div>
                  <p style={{ fontWeight: 700, margin: '0 0 0.75rem', color: 'var(--text)' }}>{q.text}</p>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.5rem' }}>
                    {q.options.map((opt, oi) => (
                      <div key={oi} style={{
                        padding: '0.5rem 0.75rem', borderRadius: 8, fontSize: '0.875rem', fontWeight: 600,
                        background: oi === q.correctIndex ? 'rgba(34,197,94,0.15)' : 'var(--surface2)',
                        border: `1.5px solid ${oi === q.correctIndex ? 'rgba(34,197,94,0.5)' : 'var(--border)'}`,
                        color: oi === q.correctIndex ? '#4ade80' : 'var(--text-muted)',
                        display: 'flex', alignItems: 'center', gap: '0.5rem'
                      }}>
                        <span style={{ fontWeight: 800 }}>{['A', 'B', 'C', 'D'][oi]}.</span> {opt}
                        {oi === q.correctIndex && <CheckCircle size={14} style={{ marginLeft: 'auto' }} />}
                      </div>
                    ))}
                  </div>
                  {q.explanation && <p style={{ margin: '0.75rem 0 0', fontSize: '0.8rem', color: 'var(--text-muted)' }}>💡 {q.explanation}</p>}
                </div>
              ))}
            </div>

            <div className="flex gap-4 mt-8">
              <button onClick={() => { setStep(1); setPreview(null); }} className="btn btn-ghost flex-1">← Back & Edit</button>
              <button onClick={handleSaveAndHost} className="btn btn-primary btn-lg flex-1" disabled={saving || preview.length === 0 || !topic.trim()}>
                {saving ? 'Creating...' : <><Play size={18} /> Save & Host Quiz</>}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
