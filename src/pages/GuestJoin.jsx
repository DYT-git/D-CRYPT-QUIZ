import { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { ArrowLeft, Play, User } from 'lucide-react';
import { db } from '../firebase';
import { ref, get } from 'firebase/database';

export default function GuestJoin() {
  const [searchParams] = useSearchParams();
  const initialRoom = searchParams.get('room') || '';
  const [roomCode, setRoomCode] = useState(initialRoom.toUpperCase());
  const [playerName, setPlayerName] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleJoin = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const roomRef = ref(db, `rooms/${roomCode}`);
      const snapshot = await get(roomRef);
      if (!snapshot.exists()) {
        setError('Room not found. Double-check the code.');
      } else if (snapshot.val().state === 'finished') {
        setError('This quiz has already ended.');
      } else {
        navigate(`/room/${roomCode}?role=player`, { state: { playerName } });
      }
    } catch {
      setError('Connection error. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="page-center">
      <div className="card card-animate max-w-sm w-full">
        <Link to="/" className="flex items-center gap-2 mb-6 text-sm font-bold" style={{ textDecoration: 'none', color: 'var(--text-muted)' }}>
          <ArrowLeft size={16} /> Back to Home
        </Link>

        <h2 className="mb-2">Join Quiz</h2>
        <p className="mb-6">Enter the room code from your host's screen.</p>

        {error && (
          <div className="mb-4 text-sm text-danger" style={{ padding: '0.75rem 1rem', background: 'rgba(239,68,68,0.1)', borderRadius: '8px', border: '1px solid rgba(239,68,68,0.3)' }}>
            {error}
          </div>
        )}

        <form onSubmit={handleJoin} className="flex flex-col gap-4">
          <div className="field">
            <label className="field-label">Room Code</label>
            <input
              className="input"
              type="text"
              placeholder="e.g. AB12"
              value={roomCode}
              onChange={(e) => setRoomCode(e.target.value.toUpperCase())}
              maxLength={6}
              style={{ fontSize: '1.5rem', fontWeight: '800', letterSpacing: '0.15em', textAlign: 'center', textTransform: 'uppercase' }}
              required
            />
          </div>
          <div className="field">
            <label className="field-label">Your Nickname</label>
            <input
              className="input"
              type="text"
              placeholder="Enter your name"
              value={playerName}
              onChange={(e) => setPlayerName(e.target.value)}
              maxLength={20}
              required
            />
          </div>
          <button type="submit" className="btn btn-primary btn-full btn-lg mt-2" disabled={loading}>
            {loading ? <span className="spin-anim" style={{ display: 'inline-block', width: 20, height: 20, border: '3px solid rgba(255,255,255,0.3)', borderTopColor: 'white', borderRadius: '50%' }} /> : <><Play size={20} /> Join Room</>}
          </button>
        </form>
      </div>
    </div>
  );
}
