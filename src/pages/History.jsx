import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight, Lock } from 'lucide-react';
import { storyData } from '../data/story.js';
import Icon from '../components/Icon.jsx';

function History() {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [showLoginMsg, setShowLoginMsg] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    const syncAuth = () => {
      const user = window.localStorage.getItem('authUser');
      setIsLoggedIn(!!user);
    };
    syncAuth();
    window.addEventListener('auth-success', syncAuth);
    window.addEventListener('storage', syncAuth);
    return () => {
      window.removeEventListener('auth-success', syncAuth);
      window.removeEventListener('storage', syncAuth);
    };
  }, []);

  const handleChapterClick = (e, path) => {
    if (!isLoggedIn) {
      e.preventDefault();
      setShowLoginMsg(true);
      window.setTimeout(() => setShowLoginMsg(false), 3200);
    } else {
      navigate(path);
    }
  };

  return (
    <div className="page-entry-fade mx-auto flex max-w-5xl flex-col gap-10">
      <header className="flex flex-col gap-3 border-b border-gold-deep/25 pb-8">
        <p className="m-0 text-xs sm:text-sm font-bold uppercase rpg-label-shimmer">
          Thư Viện Cổ Thư · Lore
        </p>
        <h1 className="m-0 font-display text-4xl sm:text-5xl font-bold rpg-heading-gradient">
          {storyData.title}
        </h1>
        <p className="m-0 max-w-2xl text-base text-parchment/80 leading-relaxed">
          Khám phá biên niên sử và truyền thuyết của đại lục T-beat qua từng chương hồi. Thành viên Guild có thể mở đọc toàn bộ cuộn thư.
        </p>
      </header>

      {showLoginMsg && (
        <div
          role="alert"
          className="fixed top-20 left-1/2 -translate-x-1/2 z-50 flex items-center gap-3 rounded-xl border border-red-400/45 bg-ironwood/98 px-5 py-3 text-sm font-semibold text-red-200 shadow-2xl"
        >
          <Icon name="hazard-sign" size={18} />
          <span>Bạn cần đăng nhập Guild để mở đọc chương truyện này.</span>
          <Link to="/login" className="text-gold underline whitespace-nowrap">
            Vào Guild
          </Link>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {storyData.chapters.map((chapter) => {
          const previewImg = chapter.banner || (chapter.images && chapter.images[0]);
          return (
            <article
              key={chapter.id}
              onClick={(e) => handleChapterClick(e, chapter.path)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  handleChapterClick(e, chapter.path);
                }
              }}
              tabIndex={0}
              role="button"
              aria-label={chapter.title}
              className={`group rpg-frame flex flex-col overflow-hidden rounded-2xl cursor-pointer transition-all duration-200 hover:-translate-y-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold ${
                isLoggedIn
                  ? 'border-gold-deep/40 hover:border-gold/75'
                  : 'border-white/15 hover:border-white/30'
              }`}
            >
              <div className="relative aspect-video w-full overflow-hidden bg-forge border-b border-white/10">
                {previewImg ? (
                  <img
                    src={previewImg}
                    alt={chapter.title}
                    referrerPolicy="no-referrer"
                    className={`h-full w-full object-cover transition-transform duration-300 group-hover:scale-105 ${
                      isLoggedIn ? 'opacity-100' : 'opacity-40 grayscale'
                    }`}
                  />
                ) : (
                  <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-forge to-obsidian">
                    <Icon name="book" size={40} />
                  </div>
                )}

                <div
                  className="pointer-events-none absolute inset-0 bg-gradient-to-t from-ironwood/85 via-transparent to-transparent"
                  aria-hidden="true"
                />

                {!isLoggedIn && (
                  <div className="absolute inset-0 flex flex-col items-center justify-center gap-1.5 bg-obsidian/45">
                    <Lock className="h-7 w-7 text-gold" aria-hidden="true" />
                    <span className="text-xs font-semibold text-parchment">
                      Yêu cầu đăng nhập
                    </span>
                  </div>
                )}
              </div>

              <div className="flex flex-1 flex-col justify-between gap-4 p-5">
                <div className="flex flex-col gap-2">
                  <span className="text-xs font-bold uppercase tracking-wider text-teal rpg-label-glow tabular-nums">
                    Chương {chapter.id}
                  </span>
                  <h2 className="m-0 font-display text-xl font-bold text-gold leading-snug rpg-label-hover">
                    {chapter.title}
                  </h2>
                  <p className="m-0 text-sm text-parchment/75 line-clamp-3 leading-relaxed">
                    {chapter.content}
                  </p>
                </div>

                <div className="flex items-center justify-between pt-3 border-t border-white/8 text-xs font-semibold">
                  <span className={`rpg-label-hover ${isLoggedIn ? 'text-gold' : 'text-muted'}`}>
                    {isLoggedIn ? 'Đọc cuộn thư' : 'Đang khóa'}
                  </span>
                  <ArrowRight
                    className={`h-4 w-4 transition-transform group-hover:translate-x-1 ${
                      isLoggedIn ? 'text-gold' : 'text-muted'
                    }`}
                    aria-hidden="true"
                  />
                </div>
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}

export default History;