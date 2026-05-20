import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { useState, useEffect } from 'react';
import { Moon, Sun } from 'lucide-react';
import Home from './pages/Home';
import Login from './pages/Login';
import GuestJoin from './pages/GuestJoin';
import Dashboard from './pages/Dashboard';
import Room from './pages/Room';
import QuizBuilder from './pages/QuizBuilder';
import BulkImport from './pages/BulkImport';
import EditQuiz from './pages/EditQuiz';
import './index.css';

function App() {
  const [isDarkMode, setIsDarkMode] = useState(true);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', isDarkMode ? 'dark' : 'light');
  }, [isDarkMode]);

  const toggleTheme = () => setIsDarkMode(!isDarkMode);

  return (
    <Router>
      <button
        onClick={toggleTheme}
        className="theme-btn"
        aria-label="Toggle Theme"
      >
        {isDarkMode ? <Sun size={18} /> : <Moon size={18} />}
      </button>

      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/login" element={<Login />} />
        <Route path="/join" element={<GuestJoin />} />
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/build" element={<QuizBuilder />} />
        <Route path="/bulk" element={<BulkImport />} />
        <Route path="/edit/:quizId" element={<EditQuiz />} />
        <Route path="/room/:roomId" element={<Room />} />
      </Routes>
    </Router>
  );
}

export default App;
