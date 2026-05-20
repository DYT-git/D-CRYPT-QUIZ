import { Link } from 'react-router-dom';
import { Zap, Users, Clock, BarChart2, ArrowRight, Sparkles, PenTool, Upload, Keyboard, Flame, Trophy, Play, CheckCircle, QrCode, Share2, Download } from 'lucide-react';

const stats = [
  { value: '3', label: 'Ways to Create Quizzes' },
  { value: '∞', label: 'Questions Per Quiz' },
  { value: 'Live', label: 'Real-Time Multiplayer' },
  { value: 'AI', label: 'Powered by Gemini' },
];

const creationMethods = [
  {
    icon: <Sparkles size={28} />, color: '#6366f1', glow: 'rgba(99,102,241,0.25)',
    title: 'AI Generation', badge: 'Powered by Gemini',
    desc: 'Type any topic — Gemini instantly generates smart questions with explanations. Choose Easy, Medium, or Hard difficulty.',
    bullets: ['Any topic, instantly', 'Easy / Medium / Hard', 'Auto explanations'],
  },
  {
    icon: <PenTool size={28} />, color: '#22c55e', glow: 'rgba(34,197,94,0.2)',
    title: 'Manual Builder', badge: 'Full Control',
    desc: 'Build questions one by one with full customization — pick time limits, mark correct answers, reorder questions freely.',
    bullets: ['Custom time per question', 'Reorder questions', 'Save to library'],
  },
  {
    icon: <Upload size={28} />, color: '#f59e0b', glow: 'rgba(245,158,11,0.2)',
    title: 'Bulk Import', badge: 'Save Time',
    desc: 'Paste 50+ questions at once using a simple text format. Perfect for teachers and content creators.',
    bullets: ['Import any number of Qs', 'Simple Q/A/ANS format', 'Edit before hosting'],
  },
];

const gameFeatures = [
  { icon: <Flame size={22} />, title: 'Streak Bonuses 🔥', desc: '3+ correct answers in a row earns bonus points with an explosive animation.' },
  { icon: <Clock size={22} />, title: 'Custom Timers', desc: 'Set 10s, 20s, 30s, or 60s per question. More pressure = more fun.' },
  { icon: <Keyboard size={22} />, title: 'Keyboard Shortcuts', desc: 'Press 1, 2, 3, 4 to answer instantly — no mouse needed.' },
  { icon: <QrCode size={22} />, title: 'QR Code Invites', desc: 'Generate a QR code so players can scan and join instantly on mobile.' },
  { icon: <BarChart2 size={22} />, title: 'Answer Distribution', desc: 'See which option players chose after every question — just like Slido.' },
  { icon: <Trophy size={22} />, title: 'Live Leaderboard', desc: 'Rankings shift in real-time after every question. No one is safe until the end.' },
  { icon: <Download size={22} />, title: 'Download Results', desc: 'Export the final leaderboard as a PNG image to share or keep.' },
  { icon: <Share2 size={22} />, title: 'Share Results', desc: 'Share top-3 results directly to WhatsApp, social media, or clipboard.' },
];

const steps = [
  { step: '01', icon: <Sparkles size={24} />, title: 'Create a Quiz', desc: 'Use AI, build manually, or bulk-import your questions. All quizzes are saved to your library.' },
  { step: '02', icon: <Play size={24} />, title: 'Host a Live Room', desc: 'Click "Host Now" — a 4-letter code is generated. Share via link or QR code.' },
  { step: '03', icon: <Trophy size={24} />, title: 'Play & Win!', desc: 'Live countdown timers, streaks, real-time leaderboard — and a downloadable winner card at the end.' },
];

export default function Home() {
  return (
    <div style={{ minHeight: '100vh', position: 'relative', zIndex: 1 }}>

      {/* ── HERO ── */}
      <section className="page-center" style={{ minHeight: '100vh', flexDirection: 'column', gap: '2.5rem', paddingTop: '5rem', paddingBottom: '3rem' }}>
        <div style={{ textAlign: 'center', maxWidth: 720, margin: '0 auto' }}>
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem', padding: '0.4rem 1.1rem', borderRadius: 999, background: 'rgba(99,102,241,0.12)', border: '1px solid rgba(99,102,241,0.3)', marginBottom: '1.5rem', fontSize: '0.875rem', fontWeight: 700, color: 'var(--primary-hover)' }}>
            <Zap size={14} /> Real-Time Multiplayer · AI-Powered · Free to Use
          </div>
          <h1 style={{ marginBottom: '1.25rem', fontSize: 'clamp(2.5rem, 7vw, 4.5rem)' }}>
            <span className="text-gradient">D-CRYPT</span><br />Quiz Platform
          </h1>
          <p style={{ fontSize: '1.1rem', maxWidth: 520, margin: '0 auto 2rem', color: 'var(--text-muted)', lineHeight: 1.7 }}>
            Host live multiplayer quizzes with AI-generated questions, custom builders, or bulk imports. Real-time leaderboards, streaks, QR codes — all in one place.
          </p>
          <div style={{ display: 'flex', gap: '1rem', justifyContent: 'center', flexWrap: 'wrap' }}>
            <Link to="/login" className="btn btn-primary btn-lg" style={{ textDecoration: 'none', minWidth: 200 }}>
              Start Hosting Free <ArrowRight size={18} />
            </Link>
            <Link to="/join" className="btn btn-ghost btn-lg" style={{ textDecoration: 'none', minWidth: 160 }}>
              <Users size={18} /> Join a Quiz
            </Link>
          </div>
        </div>

        {/* Stats Bar */}
        <div style={{ display: 'flex', gap: '1px', background: 'var(--border)', borderRadius: 16, overflow: 'hidden', border: '1px solid var(--border)', flexWrap: 'wrap', maxWidth: 640, width: '100%' }}>
          {stats.map((s, i) => (
            <div key={i} style={{ flex: '1 1 120px', padding: '1.25rem', textAlign: 'center', background: 'var(--surface)' }}>
              <div style={{ fontSize: 'clamp(1.5rem, 4vw, 2rem)', fontWeight: 900, color: 'var(--primary-hover)' }}>{s.value}</div>
              <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', fontWeight: 600 }}>{s.label}</div>
            </div>
          ))}
        </div>
      </section>

      {/* ── JOIN QUIZ QUICK ACCESS ── */}
      <section style={{ padding: '0 1rem 4rem', maxWidth: 700, margin: '0 auto' }}>
        <div className="card" style={{ background: 'linear-gradient(135deg, rgba(99,102,241,0.12), rgba(139,92,246,0.08))', border: '1px solid rgba(99,102,241,0.35)', textAlign: 'center', padding: '2.5rem 2rem' }}>
          <Users size={36} style={{ color: 'var(--primary-hover)', marginBottom: '1rem' }} />
          <h2 className="mb-2">Got a Room Code?</h2>
          <p className="mb-6" style={{ maxWidth: 380, margin: '0 auto 1.5rem' }}>Enter the code from your host's screen and jump straight into the quiz. No account needed!</p>
          <Link to="/join" className="btn btn-primary btn-lg" style={{ textDecoration: 'none', minWidth: 200 }}>
            <Play size={20} /> Join Quiz Now <ArrowRight size={18} />
          </Link>
        </div>
      </section>

      {/* ── HOW IT WORKS ── */}
      <section style={{ padding: '3rem 1rem 5rem', maxWidth: 900, margin: '0 auto' }}>
        <div style={{ textAlign: 'center', marginBottom: '3rem' }}>
          <span style={{ fontSize: '0.85rem', fontWeight: 700, color: 'var(--primary-hover)', textTransform: 'uppercase', letterSpacing: '0.1em' }}>How It Works</span>
          <h2 style={{ marginTop: '0.5rem' }}>From zero to live quiz in 60 seconds</h2>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '1.5rem' }}>
          {steps.map((s, i) => (
            <div key={i} className="card" style={{ position: 'relative', overflow: 'visible', animation: `slideUp 0.5s ease ${i * 0.1}s both` }}>
              <div style={{ position: 'absolute', top: -16, left: 24, fontSize: '3rem', fontWeight: 900, color: 'var(--border)', lineHeight: 1, userSelect: 'none' }}>{s.step}</div>
              <div style={{ color: 'var(--primary-hover)', marginBottom: '1rem', marginTop: '1.5rem' }}>{s.icon}</div>
              <h3 style={{ marginBottom: '0.5rem' }}>{s.title}</h3>
              <p style={{ margin: 0, fontSize: '0.9rem' }}>{s.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ── CREATION METHODS ── */}
      <section style={{ padding: '3rem 1rem 5rem', maxWidth: 1100, margin: '0 auto' }}>
        <div style={{ textAlign: 'center', marginBottom: '3rem' }}>
          <span style={{ fontSize: '0.85rem', fontWeight: 700, color: 'var(--primary-hover)', textTransform: 'uppercase', letterSpacing: '0.1em' }}>Quiz Creation</span>
          <h2 style={{ marginTop: '0.5rem' }}>3 powerful ways to create quizzes</h2>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '1.5rem' }}>
          {creationMethods.map((m, i) => (
            <div key={i} className="card" style={{ border: `1px solid ${m.color}33`, animation: `slideUp 0.5s ease ${i * 0.12}s both`, position: 'relative', overflow: 'hidden' }}>
              <div style={{ position: 'absolute', top: 0, right: 0, width: 120, height: 120, borderRadius: '50%', background: m.glow, filter: 'blur(40px)', pointerEvents: 'none' }} />
              <div style={{ color: m.color, marginBottom: '1rem' }}>{m.icon}</div>
              <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem', padding: '0.2rem 0.7rem', borderRadius: 999, background: `${m.color}22`, color: m.color, fontSize: '0.75rem', fontWeight: 700, marginBottom: '0.75rem' }}>{m.badge}</div>
              <h3 style={{ marginBottom: '0.5rem' }}>{m.title}</h3>
              <p style={{ fontSize: '0.9rem', marginBottom: '1rem' }}>{m.desc}</p>
              <div className="flex flex-col gap-2">
                {m.bullets.map((b, j) => (
                  <div key={j} style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.875rem', fontWeight: 600 }}>
                    <CheckCircle size={15} style={{ color: m.color, flexShrink: 0 }} /> {b}
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* ── GAME FEATURES ── */}
      <section style={{ padding: '3rem 1rem 5rem', maxWidth: 1100, margin: '0 auto' }}>
        <div style={{ textAlign: 'center', marginBottom: '3rem' }}>
          <span style={{ fontSize: '0.85rem', fontWeight: 700, color: 'var(--primary-hover)', textTransform: 'uppercase', letterSpacing: '0.1em' }}>Gameplay Features</span>
          <h2 style={{ marginTop: '0.5rem' }}>Everything that makes it awesome</h2>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '1rem' }}>
          {gameFeatures.map((f, i) => (
            <div key={i} className="card card-sm" style={{ display: 'flex', gap: '1rem', alignItems: 'flex-start', animation: `slideUp 0.4s ease ${i * 0.07}s both` }}>
              <div style={{ color: 'var(--primary-hover)', padding: '0.6rem', background: 'var(--primary-glow)', borderRadius: 10, flexShrink: 0 }}>{f.icon}</div>
              <div>
                <h4 style={{ marginBottom: '0.25rem' }}>{f.title}</h4>
                <p style={{ margin: 0, fontSize: '0.85rem' }}>{f.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* ── CTA BANNER ── */}
      <section style={{ padding: '2rem 1rem 5rem', maxWidth: 700, margin: '0 auto', textAlign: 'center' }}>
        <div className="card" style={{ background: 'linear-gradient(135deg, rgba(99,102,241,0.15) 0%, rgba(139,92,246,0.1) 100%)', border: '1px solid rgba(99,102,241,0.3)' }}>
          <Zap size={40} style={{ color: 'var(--primary-hover)', marginBottom: '1rem' }} className="float-anim" />
          <h2 className="mb-4">Ready to host your first quiz?</h2>
          <p className="mb-6">No setup required. Create an account, build a quiz, and you're live in under a minute.</p>
          <div style={{ display: 'flex', gap: '1rem', justifyContent: 'center', flexWrap: 'wrap' }}>
            <Link to="/login" className="btn btn-primary btn-lg" style={{ textDecoration: 'none' }}>
              Create Free Account <ArrowRight size={18} />
            </Link>
            <Link to="/join" className="btn btn-ghost btn-lg" style={{ textDecoration: 'none' }}>
              Join as Guest
            </Link>
          </div>
        </div>
      </section>

      {/* ── FOOTER ── */}
      <footer style={{ borderTop: '1px solid var(--border)', padding: '2rem 1rem', textAlign: 'center' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem', marginBottom: '0.5rem' }}>
          <Zap size={18} style={{ color: 'var(--primary-hover)' }} />
          <span style={{ fontWeight: 900, fontSize: '1.15rem' }} className="text-gradient">D-CRYPT</span>
          <span style={{ color: 'var(--text-muted)', fontWeight: 600 }}>Quiz Platform</span>
        </div>
        <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', margin: 0 }}>
          Real-time multiplayer quizzes · Powered by Firebase & Google Gemini AI
        </p>
      </footer>
    </div>
  );
}
