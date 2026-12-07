import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  BookOpen,
  ExternalLink,
  Gamepad2,
  Maximize2,
  Minimize2,
  Search,
  Sparkles,
  X,
} from 'lucide-react';
import {
  RECENT_PROJECTS,
  TOOL_GROUPS,
  TOOLS,
} from '../config/tools.config.js';
import { storyData } from '../data/story.js';
import { useAuth } from '../hooks/useApp.js';
import Icon from '../components/Icon.jsx';
import PvzPixelGame from '../components/pvz/PvzPixelGame.jsx';
import PvzPortableEmbed from '../components/pvz/PvzPortableEmbed.jsx';
import heroForgeImg from '../assets/images/hero_rpg_forge_1796644379085.jpg';

const LAST_TOOL_KEY = 'tbeat_last_tool_id';
const OPEN_IN_HUB_KEY = 'tbeat_open_in_hub';

const STATUS_LABELS = {
  live: 'Đang hoạt động',
  beta: 'Thử nghiệm',
  soon: 'Sắp mở',
};

function EmbeddedToolPanel({ tool, fullscreen, setFullscreen, onClose }) {
  const [loaded, setLoaded] = useState(false);
  const [blocked, setBlocked] = useState(false);
  const panelRef = useRef(null);

  useEffect(() => {
    setLoaded(false);
    setBlocked(false);
    const timer = window.setTimeout(() => {
      setBlocked(true);
    }, 4200);
    return () => window.clearTimeout(timer);
  }, [tool.id]);

  useEffect(() => {
    const onFullscreenChange = () => {
      if (!document.fullscreenElement) {
        setFullscreen(false);
      } else if (document.fullscreenElement === panelRef.current) {
        setFullscreen(true);
      }
    };
    document.addEventListener('fullscreenchange', onFullscreenChange);
    return () => document.removeEventListener('fullscreenchange', onFullscreenChange);
  }, [setFullscreen]);

  const handleToggleFullscreen = async () => {
    const next = !fullscreen;
    setFullscreen(next);
    if (next) {
      try {
        if (panelRef.current?.requestFullscreen && !document.fullscreenElement) {
          await panelRef.current.requestFullscreen();
        }
      } catch {
        // Fallback when iframe restricts Fullscreen API
      }
    } else {
      try {
        if (document.fullscreenElement) {
          await document.exitFullscreen();
        }
      } catch {
        // ignore exit errors
      }
    }
  };

  const handleClose = async () => {
    if (document.fullscreenElement) {
      try {
        await document.exitFullscreen();
      } catch {
        // ignore exit errors
      }
    }
    setFullscreen(false);
    onClose();
  };

  return (
    <section
      ref={panelRef}
      className={
        fullscreen
          ? 'fixed inset-0 z-50 flex flex-col bg-obsidian'
          : 'rpg-frame flex flex-col overflow-hidden rounded-2xl h-[76vh] min-h-[480px]'
      }
      aria-label={`Đang mở ${tool.name}`}
    >
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-gold-deep/30 bg-forge/95 px-4 py-3">
        <div className="flex flex-wrap items-center gap-3 min-w-0">
          <button
            type="button"
            className="rpg-btn-secondary"
            onClick={handleClose}
          >
            Quay lại
          </button>
          <Icon name={tool.icon} size={24} />
          <strong className="font-display text-lg text-gold truncate rpg-label-rune">
            {tool.name}
          </strong>
          <span className="text-xs text-muted">
            · {STATUS_LABELS[tool.status] || tool.status}
          </span>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            className="rpg-btn-secondary"
            onClick={handleToggleFullscreen}
            aria-label={fullscreen ? 'Thu nhỏ' : 'Toàn màn hình'}
          >
            {fullscreen ? <Minimize2 className="h-4 w-4" /> : <Maximize2 className="h-4 w-4" />}
            <span>{fullscreen ? 'Thu nhỏ' : 'Toàn màn hình'}</span>
          </button>
          <a
            href={tool.url}
            target="_blank"
            rel="noopener noreferrer"
            className="rpg-btn-primary"
          >
            <span>Mở tab mới</span>
            <ExternalLink className="h-4 w-4" aria-hidden="true" />
          </a>
        </div>
      </div>

      <div className="relative flex-1 bg-obsidian">
        <iframe
          key={tool.url}
          src={tool.url}
          title={tool.name}
          allow="fullscreen; clipboard-read; clipboard-write"
          allowFullScreen
          className="h-full w-full border-0 block"
          onLoad={() => {
            setLoaded(true);
            setBlocked(false);
          }}
          onError={() => setBlocked(true)}
        />

        {!loaded && blocked && (
          <div
            className="absolute inset-0 flex flex-col items-center justify-center gap-4 bg-obsidian/94 p-6 text-center"
            role="alert"
          >
            <h3 className="m-0 text-xl text-gold rpg-label-rune">
              Không thể nhúng trực tiếp {tool.name}
            </h3>
            <p className="m-0 max-w-md text-sm text-parchment/80 leading-relaxed">
              Trang đích đang bật hạn chế nhúng iframe hoặc phản hồi chậm. Bạn có thể mở công cụ ở tab mới để tiếp tục làm việc.
            </p>
            <div className="flex flex-wrap justify-center gap-3">
              <a
                href={tool.url}
                target="_blank"
                rel="noopener noreferrer"
                className="rpg-btn-primary"
              >
                <span>Mở tab mới</span>
                <ExternalLink className="h-4 w-4" aria-hidden="true" />
              </a>
              <button type="button" className="rpg-btn-secondary" onClick={handleClose}>
                Quay lại
              </button>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}

function Home() {
  const { user } = useAuth();

  const [selectedTool, setSelectedTool] = useState(null);
  const [infoVisible, setInfoVisible] = useState(() =>
    typeof window !== 'undefined' ? window.innerWidth >= 1280 : true
  );
  const [activeGroup, setActiveGroup] = useState('all');
  const [openInHub, setOpenInHub] = useState(() => {
    try {
      return window.localStorage.getItem(OPEN_IN_HUB_KEY) === '1';
    } catch {
      return false;
    }
  });
  const [lastToolId, setLastToolId] = useState(() => {
    try {
      return window.localStorage.getItem(LAST_TOOL_KEY) || '';
    } catch {
      return '';
    }
  });
  const [embedTool, setEmbedTool] = useState(null);
  const [embedFullscreen, setEmbedFullscreen] = useState(false);
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [panelTab, setPanelTab] = useState('portable');
  const [pvzPlaying, setPvzPlaying] = useState(false);
  const [pvzFullscreen, setPvzFullscreen] = useState(false);
  const [heroImgFailed, setHeroImgFailed] = useState(false);

  const searchInputRef = useRef(null);

  const lastTool = useMemo(
    () => TOOLS.find((t) => t.id === lastToolId) || null,
    [lastToolId]
  );

  const continueTool = useMemo(() => {
    if (lastTool && lastTool.status !== 'soon' && lastTool.url) {
      return lastTool;
    }
    return TOOLS.find((t) => t.status !== 'soon' && t.url) || TOOLS[0];
  }, [lastTool]);

  const toggleOpenInHub = useCallback((checked) => {
    setOpenInHub(checked);
    try {
      window.localStorage.setItem(OPEN_IN_HUB_KEY, checked ? '1' : '0');
    } catch {
      // ignore storage errors
    }
  }, []);

  const recordLastTool = useCallback((tool) => {
    if (!tool || tool.status === 'soon' || !tool.url) return;
    setLastToolId(tool.id);
    try {
      window.localStorage.setItem(LAST_TOOL_KEY, tool.id);
    } catch {
      // ignore storage errors
    }
  }, []);

  const launchTool = useCallback(
    (tool, fromAnchor = false) => {
      if (!tool || tool.status === 'soon' || !tool.url) return;
      recordLastTool(tool);
      setSelectedTool(tool);
      setInfoVisible(true);

      if (openInHub) {
        setEmbedTool(tool);
      } else if (!fromAnchor) {
        const anchor = document.createElement('a');
        anchor.href = tool.url;
        anchor.target = '_blank';
        anchor.rel = 'noopener noreferrer';
        anchor.click();
      }
    },
    [openInHub, recordLastTool]
  );

  useEffect(() => {
    const onKeyDown = (e) => {
      const target = e.target;
      const isTyping =
        target instanceof HTMLElement &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT' ||
          target.isContentEditable);

      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setPaletteOpen((prev) => !prev);
        return;
      }

      if (e.key === 'Escape') {
        if (pvzFullscreen) return;
        if (paletteOpen) {
          setPaletteOpen(false);
          return;
        }
        if (embedFullscreen) {
          setEmbedFullscreen(false);
          if (document.fullscreenElement) {
            document.exitFullscreen().catch(() => {});
          }
          return;
        }
        if (embedTool) {
          setEmbedTool(null);
          return;
        }
        if (selectedTool) {
          setSelectedTool(null);
        }
        if (window.innerWidth < 1280 && infoVisible) {
          setInfoVisible(false);
        }
        return;
      }

      if (!isTyping && !paletteOpen && !pvzPlaying && !pvzFullscreen && /^[1-6]$/.test(e.key)) {
        const tool = TOOLS[Number(e.key) - 1];
        if (tool) {
          setSelectedTool(tool);
          setInfoVisible(true);
          if (tool.status !== 'soon' && tool.url) {
            launchTool(tool);
          }
        }
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [paletteOpen, embedTool, embedFullscreen, selectedTool, infoVisible, launchTool, pvzPlaying, pvzFullscreen]);

  useEffect(() => {
    if (paletteOpen) {
      window.setTimeout(() => searchInputRef.current?.focus(), 20);
    } else {
      setSearchQuery('');
    }
  }, [paletteOpen]);

  const visibleGroups = useMemo(() => {
    if (activeGroup === 'all') return TOOL_GROUPS;
    return TOOL_GROUPS.filter((g) => g.id === activeGroup);
  }, [activeGroup]);

  const paletteTools = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return TOOLS;
    return TOOLS.filter(
      (t) =>
        t.name.toLowerCase().includes(q) ||
        t.desc.toLowerCase().includes(q) ||
        t.tags.some((tag) => tag.toLowerCase().includes(q))
    );
  }, [searchQuery]);

  const paletteProjects = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return RECENT_PROJECTS;
    return RECENT_PROJECTS.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        p.genre.toLowerCase().includes(q) ||
        p.engine.toLowerCase().includes(q)
    );
  }, [searchQuery]);

  if (embedTool) {
    return (
      <div className="page-entry-fade">
        <EmbeddedToolPanel
          tool={embedTool}
          fullscreen={embedFullscreen}
          setFullscreen={setEmbedFullscreen}
          onClose={() => {
            setEmbedFullscreen(false);
            setEmbedTool(null);
          }}
        />
      </div>
    );
  }

  return (
    <div className="page-entry-fade flex flex-col gap-10">
      {/* HERO SECTION: Cinematic RPG Frame + Original Split & KPI Strip */}
      <section className="rpg-frame overflow-hidden rounded-2xl">
        <div className="grid grid-cols-1 lg:grid-cols-12 items-stretch">
          {/* Copy Column */}
          <div className="lg:col-span-6 flex flex-col justify-center gap-5 p-6 sm:p-8 lg:p-10">
            <p className="m-0 text-xs sm:text-sm font-bold uppercase rpg-label-shimmer">
              <Sparkles className="h-3.5 w-3.5 text-teal shrink-0" aria-hidden="true" />
              <span>Hội Quán Rèn Game · T-beat Guild</span>
            </p>
            <h1 className="m-0 font-display text-4xl sm:text-5xl font-bold leading-tight rpg-heading-gradient">
              Xưởng Rèn T-beat
            </h1>
            <p className="m-0 max-w-xl text-base text-parchment/85 leading-relaxed">
              Không gian chế tác thế giới game nhập vai: kết nối Bàn Đồ Thế Giới 3D, lò luyện nhân vật, bảng nhiệm vụ và thư viện cốt truyện của Guild.
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              {continueTool && continueTool.status !== 'soon' && continueTool.url ? (
                openInHub ? (
                  <button
                    type="button"
                    className="rpg-btn-primary min-h-[44px]"
                    onClick={() => launchTool(continueTool)}
                  >
                    <span>Mở {continueTool.name}</span>
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </button>
                ) : (
                  <a
                    href={continueTool.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="rpg-btn-primary min-h-[44px]"
                    onClick={() => launchTool(continueTool, true)}
                  >
                    <span>Mở {continueTool.name}</span>
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </a>
                )
              ) : null}

              <Link to="/project" className="rpg-btn-secondary min-h-[44px]">
                Xem bảng nhiệm vụ
              </Link>

              <Link to="/history" className="rpg-btn-secondary min-h-[44px]">
                <BookOpen className="h-4 w-4" aria-hidden="true" />
                <span>Thư viện Lore</span>
              </Link>
            </div>
          </div>

          {/* Showcase Artwork Column */}
          <div className="lg:col-span-6 relative min-h-[240px] sm:min-h-[300px] lg:min-h-full bg-forge overflow-hidden">
            {!heroImgFailed ? (
              <img
                src={heroForgeImg}
                alt="Xưởng Rèn T-beat — Hội quán chế tác game nhập vai"
                referrerPolicy="no-referrer"
                onError={() => setHeroImgFailed(true)}
                className="h-full w-full object-cover object-center lg:absolute lg:inset-0"
              />
            ) : (
              <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-forge via-ironwood to-obsidian p-8">
                <Icon name="broadsword" size={72} />
              </div>
            )}
            <div
              className="pointer-events-none absolute inset-0 bg-gradient-to-t from-ironwood/90 via-ironwood/20 to-transparent lg:bg-gradient-to-r lg:from-ironwood lg:via-ironwood/20 lg:to-transparent"
              aria-hidden="true"
            />
          </div>
        </div>

        {/* Full-Width 3-Column KPI Strip */}
        <div className="grid grid-cols-1 sm:grid-cols-3 divide-y sm:divide-y-0 sm:divide-x divide-gold-deep/20 border-t border-gold-deep/25 bg-obsidian/70">
          <div className="px-6 py-4 flex items-baseline justify-between sm:block">
            <span className="text-xs font-semibold uppercase tracking-wider text-muted block">
              Kho Pháp Khí
            </span>
            <span className="font-display text-lg font-bold text-gold tabular-nums rpg-label-hover inline-block">
              {TOOLS.length} công cụ
            </span>
          </div>
          <div className="px-6 py-4 flex items-baseline justify-between sm:block">
            <span className="text-xs font-semibold uppercase tracking-wider text-muted block">
              Chiến Dịch
            </span>
            <span className="font-display text-lg font-bold text-gold tabular-nums rpg-label-hover inline-block">
              {RECENT_PROJECTS.length} nhiệm vụ
            </span>
          </div>
          <div className="px-6 py-4 flex items-baseline justify-between sm:block min-w-0">
            <span className="text-xs font-semibold uppercase tracking-wider text-muted block">
              Hoạt Động Gần Nhất
            </span>
            <span
              className="font-display text-lg font-bold text-teal truncate block max-w-[220px] sm:max-w-full rpg-label-glow"
              title={lastTool?.name || 'Sẵn sàng khởi tạo'}
            >
              {lastTool?.name || (user ? user.name : 'Sẵn sàng khởi tạo')}
            </span>
          </div>
        </div>
      </section>

      {/* WORKSPACE TOOLBAR */}
      <section
        aria-label="Thanh công cụ xưởng rèn"
        className="flex flex-col gap-3 rounded-xl border border-gold-deep/25 bg-ironwood/85 p-3 sm:p-4 lg:flex-row lg:items-center lg:justify-between"
      >
        <div
          className="flex flex-wrap items-center gap-1.5"
          role="tablist"
          aria-label="Phân loại pháp khí"
        >
          <button
            type="button"
            role="tab"
            aria-selected={activeGroup === 'all'}
            className={`min-h-[38px] rounded-lg px-3.5 py-1.5 text-xs sm:text-sm font-semibold whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
              activeGroup === 'all'
                ? 'bg-gold/16 text-gold border border-gold-deep/55'
                : 'text-parchment/75 border border-transparent hover:bg-white/5 hover:text-gold'
            }`}
            onClick={() => setActiveGroup('all')}
          >
            Toàn Bộ Kho
          </button>
          {TOOL_GROUPS.map((g) => (
            <button
              key={g.id}
              type="button"
              role="tab"
              aria-selected={activeGroup === g.id}
              className={`min-h-[38px] rounded-lg px-3.5 py-1.5 text-xs sm:text-sm font-semibold whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                activeGroup === g.id
                  ? 'bg-gold/16 text-gold border border-gold-deep/55'
                  : 'text-parchment/75 border border-transparent hover:bg-white/5 hover:text-gold'
              }`}
              onClick={() => setActiveGroup(g.id)}
            >
              {g.title}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => setPaletteOpen(true)}
            className="inline-flex min-h-[38px] flex-1 sm:flex-none items-center justify-between gap-3 rounded-lg border border-white/12 bg-obsidian/70 px-3 py-1.5 text-xs sm:text-sm text-parchment/80 hover:border-teal/60 hover:text-white cursor-pointer transition-colors"
            aria-label="Tìm kiếm công cụ và chiến dịch"
          >
            <span className="inline-flex items-center gap-2 whitespace-nowrap">
              <Search className="h-4 w-4 text-muted" aria-hidden="true" />
              <span>Tìm kiếm...</span>
            </span>
            <kbd className="hidden sm:inline rounded border border-white/15 bg-white/5 px-1.5 py-0.5 font-mono text-[11px] text-gold">
              Ctrl+K
            </kbd>
          </button>

          <label className="inline-flex min-h-[38px] items-center gap-2 rounded-lg border border-white/10 bg-obsidian/55 px-3 py-1.5 text-xs sm:text-sm text-parchment/85 cursor-pointer select-none whitespace-nowrap">
            <input
              type="checkbox"
              checked={openInHub}
              onChange={(e) => toggleOpenInHub(e.target.checked)}
              className="sr-only"
            />
            <span
              className={`relative inline-block h-4 w-8 rounded-full border transition-colors ${
                openInHub
                  ? 'border-teal bg-teal/30'
                  : 'border-white/20 bg-white/10'
              }`}
              aria-hidden="true"
            >
              <span
                className={`absolute top-0.5 left-0.5 h-2.5 w-2.5 rounded-full transition-transform ${
                  openInHub ? 'translate-x-4 bg-[#6ff2e6]' : 'bg-parchment/80'
                }`}
              />
            </span>
            <span>Mở tại trang</span>
          </label>

          <button
            type="button"
            onClick={() => setInfoVisible((prev) => !prev)}
            className="rpg-btn-secondary min-h-[38px]"
            aria-label={infoVisible ? 'Ẩn bảng giải trí' : 'Mở PvZ Mini-Game'}
          >
            <Gamepad2 className="h-4 w-4" aria-hidden="true" />
            <span>{infoVisible ? 'Ẩn Bảng Phải' : 'Mở PvZ Game'}</span>
          </button>
        </div>
      </section>

      {/* MAIN WORKSPACE: Tools Grid + Desktop Side Panel / Mobile Drawer */}
      <div
        className={`grid grid-cols-1 gap-8 items-start ${
          infoVisible ? 'xl:grid-cols-[minmax(0,1fr)_420px]' : ''
        }`}
      >
        <div className="flex flex-col gap-10 min-w-0">
          {visibleGroups.map((group) => {
            const groupTools = TOOLS.filter((t) => t.group === group.id);
            return (
              <section key={group.id} aria-label={group.title} className="flex flex-col gap-4">
                <div className="flex flex-col gap-1 sm:flex-row sm:items-baseline sm:justify-between border-b border-gold-deep/20 pb-3">
                  <h2 className="m-0 font-display text-2xl font-bold text-gold rpg-label-rune">
                    {group.title}
                  </h2>
                  <p className="m-0 text-sm text-muted">{group.subtitle}</p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {groupTools.map((tool) => {
                    const isDisabled = tool.status === 'soon' || !tool.url;
                    const isSelected = selectedTool?.id === tool.id;
                    return (
                      <article
                        key={tool.id}
                        tabIndex={0}
                        role="button"
                        aria-label={`Xem chi tiết ${tool.name}`}
                        onClick={() => {
                          setSelectedTool(tool);
                          setInfoVisible(true);
                        }}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter' || e.key === ' ') {
                            e.preventDefault();
                            setSelectedTool(tool);
                            setInfoVisible(true);
                          }
                        }}
                        className={`group flex flex-col justify-between gap-4 rounded-xl border p-5 cursor-pointer transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold ${
                          isSelected
                            ? 'border-teal/70 bg-forge/95 shadow-[0_0_20px_rgba(67,177,177,0.16)]'
                            : 'border-gold-deep/25 bg-ironwood/90 hover:-translate-y-0.5 hover:border-gold/55 hover:bg-forge/80'
                        } ${isDisabled ? 'opacity-85' : ''}`}
                      >
                        <div className="flex flex-col gap-3">
                          <div className="flex items-start gap-3.5">
                            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg border border-gold-deep/30 bg-obsidian/65 transition-transform duration-200 group-hover:scale-105">
                              <Icon name={tool.icon} size={26} />
                            </div>
                            <div className="min-w-0 flex-1">
                              <h3 className="m-0 font-display text-xl font-bold text-gold leading-snug rpg-label-hover">
                                {tool.name}
                              </h3>
                              {/* Clean Zero-Pill Unboxed Metadata */}
                              <div className="mt-1 flex flex-wrap items-center gap-x-1.5 gap-y-0.5 text-xs text-muted">
                                <span
                                  className={
                                    tool.status === 'live'
                                      ? 'text-emerald-400 font-semibold rpg-label-glow'
                                      : 'text-muted'
                                  }
                                >
                                  {STATUS_LABELS[tool.status] || tool.status}
                                </span>
                                {tool.tags.map((tag) => (
                                  <span key={tag}>· {tag}</span>
                                ))}
                              </div>
                            </div>
                          </div>

                          <p className="m-0 text-sm text-parchment/80 leading-relaxed">
                            {tool.desc}
                          </p>
                        </div>

                        <div
                          className="pt-2 border-t border-white/8 flex items-center justify-between gap-3"
                          onClick={(e) => e.stopPropagation()}
                        >
                          <button
                            type="button"
                            onClick={() => {
                              setSelectedTool(tool);
                              setInfoVisible(true);
                            }}
                            className="text-xs font-semibold text-muted hover:text-gold cursor-pointer bg-transparent border-0 p-0 rpg-label-hover"
                          >
                            Xem chi tiết
                          </button>

                          {isDisabled ? (
                            <span className="text-xs font-semibold text-muted">
                              Chưa mở khóa
                            </span>
                          ) : openInHub ? (
                            <button
                              type="button"
                              className="rpg-btn-primary text-xs px-3.5 py-2"
                              onClick={() => launchTool(tool)}
                            >
                              Mở công cụ
                            </button>
                          ) : (
                            <a
                              href={tool.url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="rpg-btn-primary text-xs px-3.5 py-2"
                              onClick={() => launchTool(tool, true)}
                            >
                              <span>Mở công cụ</span>
                              <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                            </a>
                          )}
                        </div>
                      </article>
                    );
                  })}
                </div>
              </section>
            );
          })}
        </div>

        {/* RIGHT INSPECTOR / SECONDARY PVZ MINI-GAME PANEL (Sticky on xl, Drawer Modal on < xl) */}
        {infoVisible && (
          <div
            onClick={() => {
              if (window.innerWidth < 1280) setInfoVisible(false);
            }}
            className="fixed inset-0 z-40 flex items-end sm:items-center justify-end bg-black/70 backdrop-blur-xs p-0 sm:p-4 xl:static xl:inset-auto xl:z-auto xl:block xl:bg-transparent xl:backdrop-blur-none xl:p-0"
          >
            <aside
              onClick={(e) => e.stopPropagation()}
              aria-label="Bảng thông tin và mini-game phụ"
              className="rpg-frame w-full max-h-[88vh] sm:max-w-[460px] xl:max-w-none xl:max-h-none xl:sticky xl:top-20 flex flex-col gap-4 overflow-y-auto rounded-t-2xl sm:rounded-xl p-4 sm:p-5"
            >
              <div className="flex items-center justify-between gap-2 border-b border-white/10 pb-3">
                {selectedTool ? (
                  <h2 className="m-0 font-display text-lg font-bold text-gold rpg-label-rune">
                    Chi Tiết Pháp Khí
                  </h2>
                ) : (
                  <div
                    className="flex items-center gap-1 rounded-lg border border-white/10 bg-obsidian/65 p-1 overflow-x-auto"
                    role="tablist"
                  >
                    <button
                      type="button"
                      role="tab"
                      aria-selected={panelTab === 'portable'}
                      className={`px-2.5 py-1 rounded-md text-xs font-semibold whitespace-nowrap cursor-pointer border-0 transition-colors ${
                        panelTab === 'portable'
                          ? 'bg-gold/18 text-gold'
                          : 'bg-transparent text-muted hover:text-parchment'
                      }`}
                      onClick={() => setPanelTab('portable')}
                    >
                      PvZ Portable
                    </button>
                    <button
                      type="button"
                      role="tab"
                      aria-selected={panelTab === 'pvz'}
                      className={`px-2.5 py-1 rounded-md text-xs font-semibold whitespace-nowrap cursor-pointer border-0 transition-colors ${
                        panelTab === 'pvz'
                          ? 'bg-gold/18 text-gold'
                          : 'bg-transparent text-muted hover:text-parchment'
                      }`}
                      onClick={() => setPanelTab('pvz')}
                    >
                      PvZ Bản Lai
                    </button>
                    <button
                      type="button"
                      role="tab"
                      aria-selected={panelTab === 'guide'}
                      className={`px-2.5 py-1 rounded-md text-xs font-semibold whitespace-nowrap cursor-pointer border-0 transition-colors ${
                        panelTab === 'guide'
                          ? 'bg-gold/18 text-gold'
                          : 'bg-transparent text-muted hover:text-parchment'
                      }`}
                      onClick={() => setPanelTab('guide')}
                    >
                      Hướng dẫn
                    </button>
                  </div>
                )}

                <div className="flex items-center gap-2 shrink-0">
                  {selectedTool && (
                    <button
                      type="button"
                      className="rpg-btn-secondary px-2.5 py-1 text-xs"
                      onClick={() => {
                        setSelectedTool(null);
                        setPanelTab('pvz');
                      }}
                    >
                      Chơi PvZ
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => setInfoVisible(false)}
                    className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-white/12 bg-white/5 text-parchment/80 hover:text-gold cursor-pointer"
                    aria-label="Đóng bảng"
                  >
                    <X className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>
              </div>

              {selectedTool ? (
                <div className="flex flex-col gap-4">
                  <div className="flex items-center gap-3">
                    <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-lg border border-gold-deep/35 bg-obsidian/70">
                      <Icon name={selectedTool.icon} size={28} />
                    </div>
                    <div>
                      <h3 className="m-0 font-display text-xl text-gold rpg-label-hover">
                        {selectedTool.name}
                      </h3>
                      <span className="text-xs text-muted">
                        {STATUS_LABELS[selectedTool.status] || selectedTool.status} ·{' '}
                        {selectedTool.tags.join(' · ')}
                      </span>
                    </div>
                  </div>

                  <p className="m-0 text-sm text-parchment/85 leading-relaxed">
                    {selectedTool.longDesc || selectedTool.desc}
                  </p>

                  <div>
                    <h4 className="m-0 mb-2 font-sans text-xs font-semibold uppercase tracking-wider text-teal rpg-label-glow">
                      Tính năng chính
                    </h4>
                    <ul className="m-0 pl-5 flex flex-col gap-1.5 text-sm text-parchment/85">
                      {selectedTool.features.map((feat) => (
                        <li key={feat}>{feat}</li>
                      ))}
                    </ul>
                  </div>

                  {selectedTool.quickLinks && selectedTool.quickLinks.length > 0 && (
                    <div className="flex flex-col gap-2 pt-2 border-t border-white/10">
                      {selectedTool.quickLinks.map((ql) =>
                        ql.internal ? (
                          <Link key={ql.label} to={ql.url} className="rpg-btn-secondary w-full">
                            {ql.label}
                          </Link>
                        ) : (
                          <a
                            key={ql.label}
                            href={ql.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="rpg-btn-secondary w-full"
                          >
                            <span>{ql.label}</span>
                            <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                          </a>
                        )
                      )}
                    </div>
                  )}

                  {selectedTool.status !== 'soon' && selectedTool.url ? (
                    openInHub ? (
                      <button
                        type="button"
                        className="rpg-btn-primary w-full"
                        onClick={() => launchTool(selectedTool)}
                      >
                        Mở ngay
                      </button>
                    ) : (
                      <a
                        href={selectedTool.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="rpg-btn-primary w-full"
                        onClick={() => launchTool(selectedTool, true)}
                      >
                        <span>Mở công cụ</span>
                        <ExternalLink className="h-4 w-4" aria-hidden="true" />
                      </a>
                    )
                  ) : (
                    <button type="button" disabled className="rpg-btn-primary w-full">
                      Sắp ra mắt
                    </button>
                  )}
                </div>
              ) : panelTab === 'portable' ? (
                <PvzPortableEmbed onFullscreenChange={setPvzFullscreen} />
              ) : panelTab === 'pvz' ? (
                <PvzPixelGame
                  onFullscreenChange={setPvzFullscreen}
                  onPlayingChange={setPvzPlaying}
                />
              ) : (
                <div className="flex flex-col gap-4 text-sm text-parchment/85">
                  <ul className="m-0 pl-5 flex flex-col gap-2 leading-relaxed">
                    <li>Nhấn vào bất kỳ thẻ công cụ nào để xem thông số và mở liên kết nhanh.</li>
                    <li>
                      Bật <strong>Mở tại trang</strong> để chạy công cụ trực tiếp trong khung nhìn hiện tại.
                    </li>
                    <li>
                      Chuyển sang tab <strong>PvZ Portable</strong> hoặc <strong>PvZ Bản Lai</strong> để giải trí phụ ngay trong trình duyệt.
                    </li>
                  </ul>

                  <div className="flex flex-col gap-2 pt-3 border-t border-white/10 text-xs text-muted">
                    <div className="flex justify-between">
                      <span>Tìm kiếm nhanh</span>
                      <kbd className="rounded border border-white/15 bg-white/5 px-1.5 py-0.5 font-mono text-gold">
                        Ctrl + K
                      </kbd>
                    </div>
                    <div className="flex justify-between">
                      <span>Mở nhanh công cụ 1–6</span>
                      <kbd className="rounded border border-white/15 bg-white/5 px-1.5 py-0.5 font-mono text-gold">
                        1 – 6
                      </kbd>
                    </div>
                    <div className="flex justify-between">
                      <span>Đóng cửa sổ</span>
                      <kbd className="rounded border border-white/15 bg-white/5 px-1.5 py-0.5 font-mono text-gold">
                        Esc
                      </kbd>
                    </div>
                  </div>
                </div>
              )}
            </aside>
          </div>
        )}
      </div>

      {/* LORE PREVIEW: BIÊN NIÊN SỬ ĐỒ LONG KÝ */}
      <section aria-label="Biên Niên Sử Đồ Long Ký" className="flex flex-col gap-4">
        <div className="flex flex-wrap items-end justify-between gap-3 border-b border-gold-deep/20 pb-3">
          <div className="flex flex-col gap-1">
            <span className="text-xs font-bold uppercase rpg-label-shimmer">
              Thư Viện Cổ Thư
            </span>
            <h2 className="m-0 font-display text-2xl font-bold text-gold rpg-label-rune">
              {storyData.title}
            </h2>
          </div>

          <Link
            to="/history"
            className="group inline-flex items-center gap-1.5 text-sm font-semibold text-teal hover:text-gold transition-colors"
          >
            <span className="rpg-label-hover">Mở thư viện cốt truyện</span>
            <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" aria-hidden="true" />
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {storyData.chapters.map((chapter) => (
            <Link
              key={chapter.id}
              to="/history"
              className="group flex flex-col overflow-hidden rounded-xl border border-gold-deep/25 bg-ironwood/90 transition-all duration-200 hover:-translate-y-0.5 hover:border-gold/55 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold"
            >
              <div className="relative aspect-video w-full overflow-hidden bg-forge border-b border-white/10">
                <img
                  src={chapter.banner}
                  alt={chapter.title}
                  referrerPolicy="no-referrer"
                  className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                />
                <div
                  className="pointer-events-none absolute inset-0 bg-gradient-to-t from-ironwood/90 via-transparent to-transparent"
                  aria-hidden="true"
                />
                <span className="absolute bottom-2.5 left-3.5 text-xs font-bold uppercase tracking-wider text-teal rpg-label-glow tabular-nums">
                  Chương {chapter.id}
                </span>
              </div>

              <div className="flex flex-1 flex-col justify-between gap-2 p-4">
                <h3 className="m-0 font-display text-lg font-bold text-gold leading-snug rpg-label-hover">
                  {chapter.title}
                </h3>
                <p className="m-0 text-xs sm:text-sm text-parchment/75 line-clamp-2 leading-relaxed">
                  {chapter.content}
                </p>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* RECENT CAMPAIGNS */}
      <section aria-label="Chiến dịch gần đây" className="flex flex-col gap-4">
        <div className="flex flex-wrap items-end justify-between gap-3 border-b border-gold-deep/20 pb-3">
          <div className="flex flex-col gap-1">
            <span className="text-xs font-bold uppercase rpg-label-shimmer">
              Tiến Độ Khai Mở
            </span>
            <h2 className="m-0 font-display text-2xl font-bold text-gold rpg-label-rune">
              Chiến Dịch Gần Đây
            </h2>
          </div>
          <Link
            to="/project"
            className="group inline-flex items-center gap-1.5 text-sm font-semibold text-teal hover:text-gold transition-colors"
          >
            <span className="rpg-label-hover">Xem tất cả nhiệm vụ</span>
            <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" aria-hidden="true" />
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {RECENT_PROJECTS.map((proj) => (
            <article
              key={proj.id}
              className="group flex flex-col justify-between gap-4 rounded-xl border border-gold-deep/25 bg-ironwood/90 p-5 hover:border-teal/55 hover:-translate-y-0.5 transition-all duration-200"
            >
              <div className="flex flex-col gap-1.5">
                <div className="text-xs text-muted">
                  <span className="text-teal font-semibold rpg-label-glow">{proj.status}</span> ·{' '}
                  <span>{proj.engine}</span>
                </div>
                <h3 className="m-0 font-display text-xl font-bold text-gold rpg-label-hover">
                  {proj.name}
                </h3>
                <p className="m-0 text-sm text-parchment/75 leading-relaxed">
                  {proj.genre}
                </p>
              </div>

              <div className="flex flex-col gap-2">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-muted">Tiến độ</span>
                  <span className="font-semibold text-gold tabular-nums">{proj.progress}%</span>
                </div>
                <div
                  className="h-1.5 w-full overflow-hidden rounded-full bg-white/10"
                  aria-label={`Tiến độ ${proj.progress}%`}
                >
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-teal to-gold"
                    style={{ width: `${proj.progress}%` }}
                  />
                </div>
                <Link
                  to={proj.route}
                  className="mt-2 inline-flex items-center justify-between text-xs font-semibold text-gold hover:text-[#fff3cc] transition-colors"
                >
                  <span className="rpg-label-hover">Xem chi tiết</span>
                  <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" aria-hidden="true" />
                </Link>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* COMMAND PALETTE (Ctrl+K) */}
      {paletteOpen && (
        <div
          className="fixed inset-0 z-50 flex items-start justify-center bg-black/75 backdrop-blur-xs px-4 pt-20 sm:pt-24"
          onClick={() => setPaletteOpen(false)}
          role="dialog"
          aria-modal="true"
          aria-label="Tìm kiếm công cụ và chiến dịch"
        >
          <div
            className="rpg-frame w-full max-w-xl overflow-hidden rounded-xl bg-ironwood shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center gap-3 border-b border-white/10 px-4 py-3">
              <Search className="h-4 w-4 text-muted shrink-0" aria-hidden="true" />
              <input
                ref={searchInputRef}
                type="text"
                className="flex-1 bg-transparent text-sm text-white placeholder:text-muted focus:outline-none"
                placeholder="Nhập tên công cụ hoặc dự án..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                aria-label="Từ khóa tìm kiếm"
              />
              <button
                type="button"
                onClick={() => setPaletteOpen(false)}
                className="rounded border border-white/15 bg-white/5 px-2 py-0.5 font-mono text-xs text-muted hover:text-white cursor-pointer"
              >
                Esc
              </button>
            </div>

            <div className="max-h-80 overflow-y-auto p-2 flex flex-col gap-1">
              {paletteTools.length === 0 && paletteProjects.length === 0 ? (
                <p className="p-6 text-center text-sm text-muted">
                  Không tìm thấy kết quả khớp với “{searchQuery}”.
                </p>
              ) : (
                <>
                  {paletteTools.map((tool) => (
                    <button
                      key={tool.id}
                      type="button"
                      className="group flex w-full items-center justify-between gap-3 rounded-lg px-3 py-2.5 text-left hover:bg-teal/12 cursor-pointer transition-colors"
                      onClick={() => {
                        setSelectedTool(tool);
                        setInfoVisible(true);
                        setPaletteOpen(false);
                        if (tool.status !== 'soon' && tool.url) {
                          launchTool(tool);
                        }
                      }}
                    >
                      <span className="flex items-center gap-3 min-w-0">
                        <Icon name={tool.icon} size={22} />
                        <span className="min-w-0">
                          <strong className="block text-sm text-gold truncate rpg-label-hover">
                            {tool.name}
                          </strong>
                          <span className="block text-xs text-muted truncate">{tool.desc}</span>
                        </span>
                      </span>
                      <span className="text-xs text-muted shrink-0">
                        {STATUS_LABELS[tool.status] || tool.status}
                      </span>
                    </button>
                  ))}

                  {paletteProjects.map((proj) => (
                    <Link
                      key={proj.id}
                      to={proj.route}
                      className="group flex w-full items-center justify-between gap-3 rounded-lg px-3 py-2.5 text-left no-underline hover:bg-teal/12 transition-colors"
                      onClick={() => setPaletteOpen(false)}
                    >
                      <span className="flex items-center gap-3 min-w-0">
                        <Icon name="castle" size={22} />
                        <span className="min-w-0">
                          <strong className="block text-sm text-gold truncate rpg-label-hover">
                            {proj.name}
                          </strong>
                          <span className="block text-xs text-muted truncate">
                            {proj.genre} · {proj.engine}
                          </span>
                        </span>
                      </span>
                      <span className="text-xs text-muted shrink-0">{proj.status}</span>
                    </Link>
                  ))}
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default Home;
