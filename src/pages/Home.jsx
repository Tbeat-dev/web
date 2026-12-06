import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  HUB_VERSION,
  RECENT_PROJECTS,
  TOOL_GROUPS,
  TOOLS,
} from '../config/tools.config.js';
import { useAuth } from '../hooks/useApp.js';
import Icon from '../components/Icon.jsx';
import PvzPixelGame from '../components/pvz/PvzPixelGame.jsx';
import PvzPortableEmbed from '../components/pvz/PvzPortableEmbed.jsx';

const LAST_TOOL_KEY = 'tbeat_last_tool_id';
const OPEN_IN_HUB_KEY = 'tbeat_open_in_hub';

const STATUS_LABELS = {
  live: 'KÍCH HOẠT',
  beta: 'THỬ NGHIỆM',
  soon: 'PHONG ẤN',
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
        // Fallback to edge-to-edge viewport fullscreen when browser/iframe restricts Fullscreen API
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
      className={`factory-embed-panel ${fullscreen ? 'fullscreen' : ''}`}
      aria-label={`Đang triệu hồi ${tool.name}`}
    >
      <div className="factory-embed-bar">
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
          <button
            type="button"
            className="factory-btn-ghost"
            onClick={handleClose}
            aria-label="Quay về Đại Sảnh"
          >
            ← Về Đại Sảnh
          </button>
          <Icon name={tool.icon} size={24} />
          <strong style={{ color: '#f3e0aa' }}>{tool.name}</strong>
          <span className={`factory-badge ${tool.status}`}>
            {STATUS_LABELS[tool.status] || tool.status}
          </span>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <button
            type="button"
            className="factory-btn-ghost"
            onClick={handleToggleFullscreen}
            aria-label={fullscreen ? 'Thu kết giới' : 'Mở rộng kết giới'}
          >
            {fullscreen ? '⤡ Thu Kết Giới' : '⤢ Mở Rộng Kết Giới'}
          </button>
          <a
            href={tool.url}
            target="_blank"
            rel="noopener noreferrer"
            className="factory-btn-primary"
            aria-label={`Mở ${tool.name} qua cổng mới`}
          >
            ↗ Mở Cổng Mới
          </a>
        </div>
      </div>

      <div className="factory-embed-stage">
        <iframe
          key={tool.url}
          src={tool.url}
          title={tool.name}
          allow="fullscreen; clipboard-read; clipboard-write"
          allowFullScreen
          onLoad={() => {
            setLoaded(true);
            setBlocked(false);
          }}
          onError={() => setBlocked(true)}
        />

        {!loaded && blocked && (
          <div className="factory-embed-fallback" role="alert">
            <h3 style={{ margin: 0, color: '#f3e0aa' }}>
              Kết giới chặn nhúng trực tiếp {tool.name}
            </h3>
            <p style={{ margin: 0, maxWidth: 440, fontSize: '0.92rem' }}>
              Thánh địa đích đang bật phong ấn bảo mật iframe hoặc phản hồi chậm hơn 4 giây. Hãy mở cổng dịch chuyển sang tab mới để tiếp tục rèn.
            </p>
            <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', justifyContent: 'center' }}>
              <a
                href={tool.url}
                target="_blank"
                rel="noopener noreferrer"
                className="factory-btn-primary"
              >
                Mở Cổng Mới ↗
              </a>
              <button type="button" className="factory-btn-ghost" onClick={handleClose}>
                Quay Lại Đại Sảnh
              </button>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}

function getProjectBadge(status) {
  if (status === 'Tinh Luyện') return 'live';
  if (status === 'Đang Rèn') return 'beta';
  return 'soon';
}

function Home() {
  const { user } = useAuth();

  const [selectedTool, setSelectedTool] = useState(null);
  const [infoVisible, setInfoVisible] = useState(() =>
    typeof window !== 'undefined' ? window.innerWidth >= 1100 : true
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
  const [online, setOnline] = useState(
    typeof navigator !== 'undefined' ? navigator.onLine : true
  );
  const [clock, setClock] = useState(() => new Date().toLocaleTimeString('vi-VN'));
  const [fps, setFps] = useState(60);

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
    const on = () => setOnline(true);
    const off = () => setOnline(false);
    window.addEventListener('online', on);
    window.addEventListener('offline', off);

    const clockId = window.setInterval(() => {
      setClock(new Date().toLocaleTimeString('vi-VN'));
    }, 1000);

    let frames = 0;
    let lastTime = performance.now();
    let rafId = 0;
    const tick = (now) => {
      frames += 1;
      const elapsed = now - lastTime;
      if (elapsed >= 1000) {
        setFps(Math.min(240, Math.round((frames * 1000) / elapsed)));
        frames = 0;
        lastTime = now;
      }
      rafId = window.requestAnimationFrame(tick);
    };
    rafId = window.requestAnimationFrame(tick);

    return () => {
      window.removeEventListener('online', on);
      window.removeEventListener('offline', off);
      window.clearInterval(clockId);
      window.cancelAnimationFrame(rafId);
    };
  }, []);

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
        if (pvzFullscreen) {
          return;
        }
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
        if (window.innerWidth < 1100 && infoVisible) {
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
      <div className="factory-hub page-entry-fade">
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

  let cardIndex = 0;

  return (
    <div className="factory-hub page-entry-fade">
      {/* HERO STRIP */}
      <section className="factory-hero" aria-label="Tổng quan Xưởng Rèn T-beat">
        <div className="factory-hero-copy">
          <p className="eyebrow">Hội Quán Rèn Game · T-beat Guild</p>
          <h1>XƯỞNG RÈN T-BEAT.</h1>
          <p>
            Từ ý niệm thành huyền thoại — Đại sảnh kết nối Bàn Đồ Thế Giới 3D, lò luyện nhân vật, bảng chiến dịch và thư khố cổ ngữ của Guild.
          </p>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 14, alignItems: 'flex-start' }}>
          <div className="factory-hero-stats">
            <div className="factory-stat-box">
              <span className="factory-stat-label">Bảo Vật</span>
              <span className="factory-stat-value">{TOOLS.length} Pháp Khí</span>
            </div>
            <div className="factory-stat-box">
              <span className="factory-stat-label">Chiến Dịch</span>
              <span className="factory-stat-value">{RECENT_PROJECTS.length} Nhiệm Vụ</span>
            </div>
            <div className="factory-stat-box">
              <span className="factory-stat-label">Trang Bị Gần Nhất</span>
              <span className="factory-stat-value" title={lastTool?.name || 'Chưa trang bị'}>
                {lastTool?.name || (user ? user.name : 'Chưa Trang Bị')}
              </span>
            </div>
          </div>

          {continueTool && continueTool.status !== 'soon' && continueTool.url ? (
            openInHub ? (
              <button
                type="button"
                className="factory-btn-primary"
                onClick={() => launchTool(continueTool)}
                aria-label={`Tiếp tục hành trình với ${continueTool.name}`}
              >
                Tiếp Tục Hành Trình ({continueTool.name}) →
              </button>
            ) : (
              <a
                href={continueTool.url}
                target="_blank"
                rel="noopener noreferrer"
                className="factory-btn-primary"
                onClick={() => launchTool(continueTool, true)}
                aria-label={`Tiếp tục hành trình với ${continueTool.name}`}
              >
                Tiếp Tục Hành Trình ({continueTool.name}) →
              </a>
            )
          ) : null}
        </div>
      </section>

      {/* TOOLBAR */}
      <section className="factory-toolbar" aria-label="Thanh lệnh Đại Sảnh">
        <div className="factory-tabs" role="tablist" aria-label="Phân loại pháp khí">
          <button
            type="button"
            role="tab"
            aria-selected={activeGroup === 'all'}
            className={`factory-tab ${activeGroup === 'all' ? 'active' : ''}`}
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
              className={`factory-tab ${activeGroup === g.id ? 'active' : ''}`}
              onClick={() => setActiveGroup(g.id)}
            >
              {g.title}
            </button>
          ))}
        </div>

        <div className="factory-toolbar-actions">
          <button
            type="button"
            className="factory-search-btn"
            onClick={() => setPaletteOpen(true)}
            aria-label="Tra cứu cổ vật và chiến dịch (Ctrl+K)"
          >
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}>
              <Icon name="magnifying-glass" size={16} /> Tra cứu cổ vật...
            </span>
            <span className="factory-kbd">Ctrl+K</span>
          </button>

          <label className="factory-switch-wrap">
            <input
              type="checkbox"
              checked={openInHub}
              onChange={(e) => toggleOpenInHub(e.target.checked)}
              style={{ position: 'absolute', opacity: 0, pointerEvents: 'none' }}
            />
            <span className={`factory-switch-pill ${openInHub ? 'on' : ''}`} aria-hidden="true" />
            <span>Mở Tại Đại Sảnh</span>
          </label>

          <button
            type="button"
            className="factory-btn-ghost"
            onClick={() => setInfoVisible((prev) => !prev)}
            aria-label={infoVisible ? 'Ẩn bảng PvZ và cẩm nang' : 'Mở bảng PvZ và cẩm nang'}
          >
            {infoVisible ? 'Ẩn Bảng Phải' : 'Mở PvZ Pixel'}
          </button>
        </div>
      </section>

      {/* MAIN PANELS + INFO SCROLL PANEL */}
      <div className={`factory-workspace ${!infoVisible ? 'info-hidden' : ''}`}>
        <div className="factory-groups-col">
          {visibleGroups.map((group) => {
            const groupTools = TOOLS.filter((t) => t.group === group.id);
            return (
              <section key={group.id} aria-label={group.title}>
                <div className="factory-group-header">
                  <h2 className="factory-group-title">{group.title}</h2>
                  <p className="factory-group-sub">{group.subtitle}</p>
                </div>

                {groupTools.length === 0 ? (
                  <div className="factory-tool-card" style={{ opacity: 1, cursor: 'default' }}>
                    <p className="factory-tool-desc">
                      Tầng “{group.title}” hiện đang trống. Hãy bổ sung 1 object vào{' '}
                      <code>src/config/tools.config.js</code> để triệu hồi pháp khí mới.
                    </p>
                  </div>
                ) : (
                  <div className="factory-tools-grid">
                    {groupTools.map((tool) => {
                      const idx = cardIndex++;
                      const isDisabled = tool.status === 'soon' || !tool.url;
                      const isSelected = selectedTool?.id === tool.id;
                      return (
                        <article
                          key={tool.id}
                          className={`factory-tool-card ${isSelected ? 'selected' : ''} ${
                            isDisabled ? 'is-soon' : ''
                          }`}
                          style={{ animationDelay: `${idx * 40}ms` }}
                          onClick={() => {
                            setSelectedTool(tool);
                            setInfoVisible(true);
                          }}
                          tabIndex={0}
                          role="button"
                          aria-label={`Giám định ${tool.name}`}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter' || e.key === ' ') {
                              e.preventDefault();
                              setSelectedTool(tool);
                              setInfoVisible(true);
                            }
                          }}
                        >
                          <div>
                            <div className="factory-tool-top">
                              <div className="factory-tool-icon" aria-hidden="true">
                                <Icon name={tool.icon} size={28} />
                              </div>
                              <span className={`factory-badge ${tool.status}`}>
                                {STATUS_LABELS[tool.status] || tool.status}
                              </span>
                            </div>

                            <h3 className="factory-tool-name">{tool.name}</h3>
                            <p className="factory-tool-desc">{tool.desc}</p>
                          </div>

                          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                            <div className="factory-tags">
                              {tool.tags.map((tag) => (
                                <span key={tag} className="factory-tag">
                                  {tag}
                                </span>
                              ))}
                            </div>

                            <div onClick={(e) => e.stopPropagation()}>
                              {isDisabled ? (
                                <button
                                  type="button"
                                  disabled
                                  className="factory-btn-primary"
                                  style={{ width: '100%' }}
                                  aria-label={`${tool.name} đang bị phong ấn`}
                                >
                                  Đang Phong Ấn
                                </button>
                              ) : openInHub ? (
                                <button
                                  type="button"
                                  className="factory-btn-primary"
                                  style={{ width: '100%' }}
                                  onClick={() => launchTool(tool)}
                                  aria-label={`Khởi chạy ${tool.name} tại Đại Sảnh`}
                                >
                                  Khởi Chạy Pháp Khí →
                                </button>
                              ) : (
                                <a
                                  href={tool.url}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="factory-btn-primary"
                                  style={{ width: '100%' }}
                                  onClick={() => launchTool(tool, true)}
                                  aria-label={`Khởi chạy ${tool.name}`}
                                >
                                  Khởi Chạy Pháp Khí →
                                </a>
                              )}
                            </div>
                          </div>
                        </article>
                      );
                    })}
                  </div>
                )}
              </section>
            );
          })}
        </div>

        {/* INFO / PVZ MINI-GAME PANEL */}
        {infoVisible && (
          <aside className="factory-info-panel" aria-label="Trò chơi PvZ Pixel và cẩm nang">
            <div className="factory-info-header">
              {selectedTool ? (
                <h2>Giám Định Pháp Khí</h2>
              ) : (
                <div className="pvz-panel-tabs" role="tablist">
                  <button
                    type="button"
                    role="tab"
                    aria-selected={panelTab === 'portable'}
                    className={`pvz-panel-tab ${panelTab === 'portable' ? 'active' : ''}`}
                    onClick={() => setPanelTab('portable')}
                  >
                    PvZ Portable
                  </button>
                  <button
                    type="button"
                    role="tab"
                    aria-selected={panelTab === 'pvz'}
                    className={`pvz-panel-tab ${panelTab === 'pvz' ? 'active' : ''}`}
                    onClick={() => setPanelTab('pvz')}
                  >
                    PvZ Bản Lai
                  </button>
                  <button
                    type="button"
                    role="tab"
                    aria-selected={panelTab === 'guide'}
                    className={`pvz-panel-tab ${panelTab === 'guide' ? 'active' : ''}`}
                    onClick={() => setPanelTab('guide')}
                  >
                    Cẩm Nang
                  </button>
                </div>
              )}

              <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                {selectedTool ? (
                  <button
                    type="button"
                    className="factory-btn-ghost"
                    style={{ padding: '4px 10px', fontSize: '0.76rem' }}
                    onClick={() => {
                      setSelectedTool(null);
                      setPanelTab('pvz');
                    }}
                  >
                    Chơi PvZ
                  </button>
                ) : null}
                <button
                  type="button"
                  className="factory-btn-ghost"
                  style={{ padding: '4px 10px' }}
                  onClick={() => setInfoVisible(false)}
                  aria-label="Đóng bảng bên phải"
                >
                  ✕
                </button>
              </div>
            </div>

            {selectedTool ? (
              <>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                  <div className="factory-tool-icon">
                    <Icon name={selectedTool.icon} size={28} />
                  </div>
                  <span className={`factory-badge ${selectedTool.status}`}>
                    {STATUS_LABELS[selectedTool.status] || selectedTool.status}
                  </span>
                </div>

                <div>
                  <h3 style={{ margin: '0 0 6px', color: '#f3e0aa', fontSize: '1.1rem' }}>
                    {selectedTool.name}
                  </h3>
                  <p style={{ margin: 0, fontSize: '0.88rem', color: '#d6cbb9', lineHeight: 1.6 }}>
                    {selectedTool.longDesc || selectedTool.desc}
                  </p>
                </div>

                <div>
                  <span className="factory-stat-label" style={{ marginBottom: 8 }}>
                    Thuộc Tính & Kỹ Năng
                  </span>
                  <ul className="factory-info-list">
                    {selectedTool.features.map((feat) => (
                      <li key={feat}>{feat}</li>
                    ))}
                  </ul>
                </div>

                {selectedTool.quickLinks && selectedTool.quickLinks.length > 0 && (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                    <span className="factory-stat-label">Cổng Dịch Chuyển</span>
                    {selectedTool.quickLinks.map((ql) =>
                      ql.internal ? (
                        <Link key={ql.label} to={ql.url} className="factory-btn-ghost">
                          {ql.label} →
                        </Link>
                      ) : (
                        <a
                          key={ql.label}
                          href={ql.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="factory-btn-ghost"
                        >
                          {ql.label} ↗
                        </a>
                      )
                    )}
                  </div>
                )}

                {selectedTool.status !== 'soon' && selectedTool.url ? (
                  openInHub ? (
                    <button
                      type="button"
                      className="factory-btn-primary"
                      onClick={() => launchTool(selectedTool)}
                    >
                      Khởi Chạy Tại Đại Sảnh →
                    </button>
                  ) : (
                    <a
                      href={selectedTool.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="factory-btn-primary"
                      onClick={() => launchTool(selectedTool, true)}
                    >
                      Khởi Chạy Pháp Khí ↗
                    </a>
                  )
                ) : (
                  <button type="button" disabled className="factory-btn-primary">
                    Đang Phong Ấn (Chờ Mở Khóa)
                  </button>
                )}
              </>
            ) : panelTab === 'portable' ? (
              <PvzPortableEmbed onFullscreenChange={setPvzFullscreen} />
            ) : panelTab === 'pvz' ? (
              <PvzPixelGame
                onFullscreenChange={setPvzFullscreen}
                onPlayingChange={setPvzPlaying}
              />
            ) : (
              <>
                <ul className="factory-info-list">
                  <li>Chạm vào thân thẻ pháp khí để giám định thuộc tính và cổng dịch chuyển.</li>
                  <li>Bật <strong>Mở Tại Đại Sảnh</strong> để triệu hồi trực tiếp (tự mở cổng dự phòng nếu bị chặn).</li>
                  <li>Rèn thêm pháp khí mới tại <code>src/config/tools.config.js</code>.</li>
                </ul>

                <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginTop: 6 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.84rem', color: '#d6cbb9' }}>
                    <span>Tra cứu cổ vật</span>
                    <span className="factory-kbd">Ctrl + K</span>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.84rem', color: '#d6cbb9' }}>
                    <span>Kích hoạt nhanh 1–6</span>
                    <span className="factory-kbd">1 – 6</span>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.84rem', color: '#d6cbb9' }}>
                    <span>Thu cuộn giấy</span>
                    <span className="factory-kbd">Esc</span>
                  </div>
                </div>
              </>
            )}
          </aside>
        )}
      </div>

      {/* RECENT CAMPAIGNS */}
      <section aria-label="Chiến dịch gần đây">
        <div className="factory-group-header">
          <h2 className="factory-group-title">Chiến Dịch Gần Đây</h2>
          <Link to="/project" className="factory-btn-ghost">
            Xem Bảng Nhiệm Vụ →
          </Link>
        </div>

        <div className="factory-projects-row">
          {RECENT_PROJECTS.map((proj) => (
            <article key={proj.id} className="factory-project-card">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 8 }}>
                <div>
                  <h3 style={{ margin: '0 0 4px', color: '#f3e0aa', fontSize: '1rem' }}>{proj.name}</h3>
                  <p style={{ margin: 0, fontSize: '0.82rem', color: '#b7aa96', textShadow: 'none' }}>
                    {proj.genre}
                  </p>
                </div>
                <span className={`factory-badge ${getProjectBadge(proj.status)}`}>
                  {proj.status}
                </span>
              </div>

              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.78rem', color: '#d6cbb9' }}>
                <span>{proj.engine}</span>
                <span style={{ color: '#f3e0aa', fontWeight: 700 }}>{proj.progress}% EXP</span>
              </div>

              <div className="factory-progress-track" aria-label={`Tiến độ ${proj.progress}%`}>
                <div className="factory-progress-fill" style={{ width: `${proj.progress}%` }} />
              </div>

              <Link to={proj.route} className="factory-btn-ghost" style={{ marginTop: 4 }}>
                Vào Chiến Dịch →
              </Link>
            </article>
          ))}
        </div>
      </section>

      {/* STATUS BAR */}
      <footer className="factory-statusbar">
        <span>
          T-BEAT GUILD HALL {HUB_VERSION} ·{' '}
          <strong style={{ color: online ? '#34d399' : '#f87171' }}>
            {online ? '● Kết Giới Ổn Định' : '● Mất Kết Nối'}
          </strong>
        </span>
        <span>
          {fps} FPS · {clock}
        </span>
      </footer>

      {/* COMMAND PALETTE (Ctrl+K) */}
      {paletteOpen && (
        <div
          className="factory-modal-backdrop"
          onClick={() => setPaletteOpen(false)}
          role="dialog"
          aria-modal="true"
          aria-label="Tra cứu cổ vật và chiến dịch"
        >
          <div className="factory-modal" onClick={(e) => e.stopPropagation()}>
            <div className="factory-palette-input-row">
              <Icon name="magnifying-glass" size={18} />
              <input
                ref={searchInputRef}
                type="text"
                className="factory-palette-input"
                placeholder="Nhập tên pháp khí hoặc chiến dịch..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                aria-label="Từ khóa tra cứu"
              />
              <span className="factory-kbd">Esc</span>
            </div>

            <div className="factory-palette-list">
              {paletteTools.length === 0 && paletteProjects.length === 0 ? (
                <p style={{ padding: 16, margin: 0, textAlign: 'center', fontSize: '0.9rem', color: '#b7aa96' }}>
                  Không tìm thấy cổ vật hay chiến dịch khớp “{searchQuery}”.
                </p>
              ) : (
                <>
                  {paletteTools.map((tool) => (
                    <button
                      key={tool.id}
                      type="button"
                      className="factory-palette-item"
                      onClick={() => {
                        setSelectedTool(tool);
                        setInfoVisible(true);
                        setPaletteOpen(false);
                        if (tool.status !== 'soon' && tool.url) {
                          launchTool(tool);
                        }
                      }}
                    >
                      <span style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                        <Icon name={tool.icon} size={22} />
                        <span>
                          <strong style={{ display: 'block', fontSize: '0.9rem' }}>{tool.name}</strong>
                          <span style={{ fontSize: '0.78rem', color: '#b7aa96' }}>{tool.desc}</span>
                        </span>
                      </span>
                      <span className={`factory-badge ${tool.status}`}>
                        {STATUS_LABELS[tool.status] || tool.status}
                      </span>
                    </button>
                  ))}

                  {paletteProjects.map((proj) => (
                    <Link
                      key={proj.id}
                      to={proj.route}
                      className="factory-palette-item"
                      style={{ textDecoration: 'none' }}
                      onClick={() => setPaletteOpen(false)}
                    >
                      <span style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                        <Icon name="castle" size={22} />
                        <span>
                          <strong style={{ display: 'block', fontSize: '0.9rem' }}>{proj.name}</strong>
                          <span style={{ fontSize: '0.78rem', color: '#b7aa96' }}>
                            {proj.genre} · {proj.engine}
                          </span>
                        </span>
                      </span>
                      <span className={`factory-badge ${getProjectBadge(proj.status)}`}>
                        {proj.status}
                      </span>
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
