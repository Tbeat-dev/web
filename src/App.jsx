import { useEffect, useRef, useState } from 'react';
import { BrowserRouter, Link, Route, Routes } from 'react-router-dom';
import About from './pages/About.jsx';
import Home from './pages/Home.jsx';
import Project from './pages/project.jsx';
import History from './pages/History.jsx';
import StoryDetail from './pages/StoryDetail.jsx';
import Download from './pages/Dowload.jsx';
import Login from './pages/Login.jsx';
import Register from './pages/Register.jsx';
import Dashboard from './pages/Dashboard.jsx';
import ProtectedRoute from './components/ProtectedRoute.jsx';
import Icon from './components/Icon.jsx';
import { useAuth } from './hooks/useApp.js';
import comicVideo from './assets/videos/comic.mp4';
import './styles/global.css';

const backgroundVideo = comicVideo;

function AmbientVideoFallback() {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animId = 0;
    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);

    const handleResize = () => {
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    };
    window.addEventListener('resize', handleResize);

    const particles = Array.from({ length: 65 }, (_, i) => ({
      x: Math.random() * width,
      y: Math.random() * height,
      r: 1 + Math.random() * 2.4,
      vx: (Math.random() - 0.5) * 0.35,
      vy: -0.25 - Math.random() * 0.55,
      alpha: 0.25 + Math.random() * 0.65,
      color: i % 3 === 0 ? '67, 177, 177' : '255, 215, 0',
    }));

    let tick = 0;
    const draw = () => {
      tick += 0.008;
      ctx.clearRect(0, 0, width, height);

      // Deep dark-fantasy atmospheric gradient backdrop
      const grad = ctx.createRadialGradient(
        width * (0.5 + Math.sin(tick) * 0.08),
        height * (0.4 + Math.cos(tick * 0.8) * 0.06),
        40,
        width * 0.5,
        height * 0.5,
        Math.max(width, height) * 0.85
      );
      grad.addColorStop(0, 'rgba(38, 62, 74, 0.55)');
      grad.addColorStop(0.45, 'rgba(18, 22, 34, 0.85)');
      grad.addColorStop(1, 'rgba(6, 8, 12, 1)');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, width, height);

      for (const p of particles) {
        p.x += p.vx + Math.sin(tick + p.y * 0.01) * 0.18;
        p.y += p.vy;
        if (p.y < -10) {
          p.y = height + 10;
          p.x = Math.random() * width;
        }
        if (p.x < -10) p.x = width + 10;
        if (p.x > width + 10) p.x = -10;

        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(${p.color}, ${p.alpha})`;
        ctx.shadowBlur = 12;
        ctx.shadowColor = `rgba(${p.color}, 0.7)`;
        ctx.fill();
      }
      ctx.shadowBlur = 0;

      animId = window.requestAnimationFrame(draw);
    };

    animId = window.requestAnimationFrame(draw);
    return () => {
      window.cancelAnimationFrame(animId);
      window.removeEventListener('resize', handleResize);
    };
  }, []);

  return <canvas ref={canvasRef} className="background-video" aria-hidden="true" />;
}

function App() {
  const { user, logout } = useAuth();
  const [videoFailed, setVideoFailed] = useState(false);

  return (
    <BrowserRouter>
      <main className="app-shell">
        {backgroundVideo && !videoFailed ? (
          <video
            autoPlay
            loop
            muted
            playsInline
            preload="auto"
            className="background-video"
            src={backgroundVideo}
            onError={() => setVideoFailed(true)}
          />
        ) : (
          <AmbientVideoFallback />
        )}

        <nav className="nav">
          <Link to="/">Đại Sảnh</Link>
          <Link to="/about">Biên Niên Sử</Link>
          <Link to="/project">Nhiệm Vụ</Link>
          <Link to="/history">Thư Viện Lore</Link>
          <Link to="/download">Kho Tải Game</Link>

          {user ? (
            <div className="nav-auth">
              <Link to="/dashboard" className="dashboard-link">
                <Icon name="crown" size={20} style={{ marginRight: '6px', verticalAlign: 'text-bottom' }} />
                {user.name}
              </Link>
              <button onClick={logout} className="logout-button">Rời Cổng</button>
            </div>
          ) : (
            <Link className="login-link" to="/login">Vào Guild</Link>
          )}
        </nav>

        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/about" element={<About />} />
          <Route path="/project" element={<Project />} />
          <Route path="/history" element={<History />} />
          <Route path="/history/chapter/:id" element={<StoryDetail />} />
          <Route path="/download" element={<Download />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/dashboard" element={
            <ProtectedRoute><Dashboard /></ProtectedRoute>
          } />
        </Routes>
      </main>
    </BrowserRouter>
  );
}

export default App;
