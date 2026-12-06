import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';

export default function PvzPortableEmbed({ onFullscreenChange }) {
  const [isFullscreen, setIsFullscreen] = useState(false);

  useEffect(() => {
    onFullscreenChange?.(isFullscreen);
  }, [isFullscreen, onFullscreenChange]);

  useEffect(() => {
    if (!isFullscreen) return undefined;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') {
        e.stopPropagation();
        setIsFullscreen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown, true);
    return () => window.removeEventListener('keydown', onKeyDown, true);
  }, [isFullscreen]);

  const view = (
    <div className={`pvz-shell ${isFullscreen ? 'pvz-fullscreen' : ''}`}>
      <div className="pvz-topbar">
        <div className="pvz-title-group">
          <strong className="pvz-title">PvZ Portable · WebAssembly</strong>
          <span className="pvz-stage-label">
            Nguồn: wszqkzqk/PvZ-Portable (v0.3.0)
          </span>
        </div>

        <div className="pvz-controls">
          <a
            href="/pvz-portable/pvz-portable.html"
            target="_blank"
            rel="noopener noreferrer"
            className="pvz-btn"
            style={{ textDecoration: 'none' }}
          >
            Mở Tab Mới ↗
          </a>
          <button
            type="button"
            className="pvz-btn pvz-btn-accent"
            onClick={() => setIsFullscreen((prev) => !prev)}
          >
            {isFullscreen ? 'Thu Nhỏ' : 'Toàn Màn Hình'}
          </button>
        </div>
      </div>

      <p className="pvz-portable-note">
        Engine C++20/WebAssembly chạy trực tiếp trên trình duyệt. Hãy kéo thả hoặc chọn <code>main.pak</code> và thư mục <code>properties/</code> (hoặc file <code>.zip</code>) từ bản PvZ GOTY của bạn để bắt đầu.
      </p>

      <div className="pvz-portable-stage">
        <iframe
          src="/pvz-portable/pvz-portable.html"
          title="PvZ Portable WebAssembly"
          allow="fullscreen; autoplay"
          allowFullScreen
        />
      </div>
    </div>
  );

  if (isFullscreen && typeof document !== 'undefined') {
    return createPortal(view, document.body);
  }

  return view;
}
