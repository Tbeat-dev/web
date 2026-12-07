import { useEffect, useRef, useState } from 'react';
import { BrowserRouter, Link, NavLink, Route, Routes, useLocation } from 'react-router-dom';
import { Menu, X, LogOut, Crown, Swords } from 'lucide-react';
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
import { useAuth } from './hooks/useApp.js';
import './styles/global.css';

function AmbientCanvasBackdrop() {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

    let animId = 0;
    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);

    const handleResize = () => {
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    };
    window.addEventListener('resize', handleResize);

    const particles = Array.from({ length: 48 }, (_, i) => ({
      x: Math.random() * width,
      y: Math.random() * height,
      r: 0.9 + Math.random() * 1.8,
      vx: (Math.random() - 0.5) * 0.25,
      vy: -0.18 - Math.random() * 0.4,
      alpha: 0.16 + Math.random() * 0.42,
      color: i % 3 === 0 ? '67, 177, 177' : '240, 215, 146',
    }));

    let tick = 0;
    const renderFrame = () => {
      tick += 0.006;
      ctx.clearRect(0, 0, width, height);

      const grad = ctx.createRadialGradient(
        width * (0.5 + Math.sin(tick) * 0.06),
        height * (0.3 + Math.cos(tick * 0.7) * 0.05),
        40,
        width * 0.5,
        height * 0.45,
        Math.max(width, height) * 0.9
      );
      grad.addColorStop(0, 'rgba(34, 46, 52, 0.34)');
      grad.addColorStop(0.5, 'rgba(14, 13, 18, 0.86)');
      grad.addColorStop(1, 'rgba(10, 9, 12, 1)');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, width, height);

      for (const p of particles) {
        if (!prefersReducedMotion) {
          p.x += p.vx + Math.sin(tick + p.y * 0.008) * 0.12;
          p.y += p.vy;
          if (p.y < -10) {
            p.y = height + 10;
            p.x = Math.random() * width;
          }
          if (p.x < -10) p.x = width + 10;
          if (p.x > width + 10) p.x = -10;
        }

        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(${p.color}, ${p.alpha})`;
        ctx.fill();
      }

      if (!prefersReducedMotion) {
        animId = window.requestAnimationFrame(renderFrame);
      }
    };

    renderFrame();
    return () => {
      if (animId) window.cancelAnimationFrame(animId);
      window.removeEventListener('resize', handleResize);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      className="fixed inset-0 -z-10 h-full w-full pointer-events-none"
      aria-hidden="true"
    />
  );
}

const NAV_ITEMS = [
  { to: '/', label: 'Đại Sảnh', end: true },
  { to: '/about', label: 'Biên Niên Sử' },
  { to: '/project', label: 'Nhiệm Vụ' },
  { to: '/history', label: 'Thư Viện Lore' },
  { to: '/download', label: 'Kho Tải' },
];

function AppShell() {
  const { user, logout } = useAuth();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const location = useLocation();

  useEffect(() => {
    setMobileMenuOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    if (!mobileMenuOpen) return undefined;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') setMobileMenuOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [mobileMenuOpen]);

  return (
    <div className="relative min-h-screen flex flex-col text-parchment">
      <AmbientCanvasBackdrop />

      {/* Top Game Portal Bar: Strict 3-Zone Contract */}
      <header className="sticky top-0 z-40 border-b border-gold-deep/30 bg-obsidian/90 backdrop-blur-md shadow-[0_8px_28px_rgba(0,0,0,0.45)]">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
          {/* Zone 1: Brand Emblem & Wordmark */}
          <Link
            to="/"
            className="group inline-flex items-center gap-2.5 whitespace-nowrap shrink-0 rounded px-1 py-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold"
          >
            <span className="flex h-8 w-8 items-center justify-center rounded-lg border border-gold-deep/45 bg-gradient-to-b from-gold/20 to-obsidian text-gold transition-transform duration-200 group-hover:scale-105 group-hover:border-gold">
              <Swords className="h-4 w-4" aria-hidden="true" />
            </span>
            <span className="font-display text-xl sm:text-2xl font-bold tracking-wide text-gold rpg-label-hover">
              T-beat Guild
            </span>
          </Link>

          {/* Zone 2: Animated Game Portal Navigation Links */}
          <nav
            aria-label="Điều hướng chính"
            className="hidden md:flex items-center gap-5 lg:gap-7"
          >
            {NAV_ITEMS.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                className={({ isActive }) =>
                  `group relative inline-flex items-center gap-1.5 py-2 text-sm font-semibold whitespace-nowrap shrink-0 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold rounded after:absolute after:inset-x-0 after:bottom-0 after:h-0.5 after:bg-gradient-to-r after:from-teal after:via-gold after:to-teal after:transition-transform after:duration-200 after:origin-center ${
                    isActive
                      ? 'text-gold after:scale-x-100'
                      : 'text-parchment/80 hover:text-gold after:scale-x-0 hover:after:scale-x-75'
                  }`
                }
              >
                {({ isActive }) => (
                  <>
                    {isActive && (
                      <span
                        className="text-[10px] text-gold rpg-label-glow"
                        aria-hidden="true"
                      >
                        ◆
                      </span>
                    )}
                    <span className="rpg-label-hover">{item.label}</span>
                  </>
                )}
              </NavLink>
            ))}
          </nav>

          {/* Zone 3: 1 primary action + mobile drawer trigger */}
          <div className="flex items-center gap-2 shrink-0">
            {user ? (
              <div className="hidden md:flex items-center gap-2">
                <Link
                  to="/dashboard"
                  className="group inline-flex items-center gap-2 rounded-lg border border-gold-deep/45 bg-gold/12 px-3.5 py-1.5 text-sm font-semibold text-gold whitespace-nowrap shrink-0 hover:bg-gold/20 hover:border-gold/70 transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold"
                >
                  <Crown className="h-4 w-4 shrink-0 text-gold" aria-hidden="true" />
                  <span className="max-w-[130px] truncate rpg-label-hover">{user.name}</span>
                </Link>
                <button
                  type="button"
                  onClick={logout}
                  className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-red-400/25 bg-red-500/10 text-red-300 hover:bg-red-500/20 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-400"
                  aria-label="Đăng xuất"
                  title="Đăng xuất"
                >
                  <LogOut className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            ) : (
              <Link
                to="/login"
                className="rpg-btn-primary hidden md:inline-flex min-h-[38px] px-4 py-1.5 text-sm"
              >
                <span>Vào Guild</span>
              </Link>
            )}

            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              className="inline-flex md:hidden h-11 w-11 items-center justify-center rounded-lg border border-gold-deep/35 bg-ironwood/90 text-gold hover:bg-forge transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold"
              aria-label={mobileMenuOpen ? 'Đóng menu' : 'Mở menu'}
              aria-expanded={mobileMenuOpen}
            >
              {mobileMenuOpen ? (
                <X className="h-5 w-5" aria-hidden="true" />
              ) : (
                <Menu className="h-5 w-5" aria-hidden="true" />
              )}
            </button>
          </div>
        </div>

        {/* Mobile Drawer Navigation */}
        {mobileMenuOpen && (
          <div className="md:hidden border-t border-gold-deep/25 bg-ironwood/98 backdrop-blur-lg">
            <nav
              aria-label="Điều hướng di động"
              className="mx-auto flex max-w-7xl flex-col gap-1.5 px-4 py-4"
            >
              {NAV_ITEMS.map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.end}
                  className={({ isActive }) =>
                    `group flex min-h-[44px] items-center gap-2 rounded-lg px-3.5 text-base font-semibold transition-colors ${
                      isActive
                        ? 'bg-gold/14 text-gold border border-gold-deep/45'
                        : 'text-parchment/85 hover:bg-white/5 hover:text-gold'
                    }`
                  }
                >
                  {({ isActive }) => (
                    <>
                      <span
                        className={`text-xs ${isActive ? 'text-gold rpg-label-glow' : 'text-muted/50'}`}
                        aria-hidden="true"
                      >
                        ◆
                      </span>
                      <span className="rpg-label-hover">{item.label}</span>
                    </>
                  )}
                </NavLink>
              ))}

              <div className="mt-3 pt-3 border-t border-white/10 flex flex-col gap-2">
                {user ? (
                  <>
                    <Link
                      to="/dashboard"
                      className="flex min-h-[44px] items-center gap-2 rounded-lg border border-gold-deep/40 bg-gold/10 px-3.5 text-base font-semibold text-gold"
                    >
                      <Crown className="h-4 w-4 shrink-0" aria-hidden="true" />
                      <span>Hồ Sơ: {user.name}</span>
                    </Link>
                    <button
                      type="button"
                      onClick={logout}
                      className="flex min-h-[44px] items-center justify-center gap-2 rounded-lg border border-red-400/30 bg-red-500/10 px-3.5 text-sm font-semibold text-red-300 cursor-pointer"
                    >
                      <LogOut className="h-4 w-4" aria-hidden="true" />
                      <span>Đăng Xuất</span>
                    </button>
                  </>
                ) : (
                  <Link
                    to="/login"
                    className="rpg-btn-primary flex min-h-[44px] w-full text-base"
                  >
                    Vào Guild
                  </Link>
                )}
              </div>
            </nav>
          </div>
        )}
      </header>

      {/* Main Route Viewport */}
      <main className="flex-1 w-full mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/about" element={<About />} />
          <Route path="/project" element={<Project />} />
          <Route path="/history" element={<History />} />
          <Route path="/history/chapter/:id" element={<StoryDetail />} />
          <Route path="/download" element={<Download />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route
            path="/dashboard"
            element={
              <ProtectedRoute>
                <Dashboard />
              </ProtectedRoute>
            }
          />
        </Routes>
      </main>

      {/* Quiet Guild Footer */}
      <footer className="border-t border-gold-deep/20 bg-obsidian/85">
        <div className="mx-auto flex max-w-7xl flex-col gap-4 px-4 py-6 text-sm text-muted sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
          <div className="flex items-center gap-2.5">
            <span className="font-display text-base font-bold text-gold rpg-label-rune">
              T-beat Guild
            </span>
            <span aria-hidden="true">·</span>
            <span>Xưởng Rèn Game Nhập Vai Độc Lập</span>
          </div>
          <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs sm:text-sm">
            <Link to="/about" className="group hover:text-gold transition-colors">
              <span className="rpg-label-hover inline-block">Biên Niên Sử</span>
            </Link>
            <Link to="/project" className="group hover:text-gold transition-colors">
              <span className="rpg-label-hover inline-block">Nhiệm Vụ</span>
            </Link>
            <Link to="/history" className="group hover:text-gold transition-colors">
              <span className="rpg-label-hover inline-block">Thư Viện Lore</span>
            </Link>
            <Link to="/download" className="group hover:text-gold transition-colors">
              <span className="rpg-label-hover inline-block">Kho Tải</span>
            </Link>
            <a
              href="mailto:tbeat.studio@gmail.com"
              className="group hover:text-gold transition-colors"
            >
              <span className="rpg-label-hover inline-block">tbeat.studio@gmail.com</span>
            </a>
          </div>
        </div>
      </footer>
    </div>
  );
}

function App() {
  return (
    <BrowserRouter>
      <AppShell />
    </BrowserRouter>
  );
}

export default App;
