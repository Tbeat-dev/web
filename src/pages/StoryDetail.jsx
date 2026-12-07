import { useParams, Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { storyData } from '../data/story.js';

function StoryDetail() {
  const { id } = useParams();
  const chapter = storyData.chapters.find((c) => c.id === parseInt(id, 10));

  if (!chapter) {
    return (
      <section className="page-entry-fade mx-auto flex max-w-2xl flex-col items-center gap-4 py-16 text-center">
        <h1 className="m-0 font-display text-3xl sm:text-4xl font-bold text-gold">
          Không Tìm Thấy Cuộn Thư Này
        </h1>
        <p className="m-0 text-base text-muted">
          Chương truyện bạn đang tìm chưa được khai mở hoặc không tồn tại.
        </p>
        <Link to="/history" className="rpg-btn-secondary">
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          <span>Quay lại Thư Viện Lore</span>
        </Link>
      </section>
    );
  }

  return (
    <article className="page-entry-fade mx-auto flex max-w-4xl flex-col gap-8">
      <div className="flex items-center justify-between">
        <Link
          to="/history"
          className="group inline-flex items-center gap-2 text-sm font-semibold text-gold hover:text-[#fff3cc] transition-colors"
        >
          <ArrowLeft className="h-4 w-4 transition-transform group-hover:-translate-x-1" aria-hidden="true" />
          <span className="rpg-label-hover">Thư Viện Lore</span>
        </Link>
        <span className="text-xs font-bold uppercase tracking-wider text-teal rpg-label-glow tabular-nums">
          Chương {chapter.id}
        </span>
      </div>

      <header className="flex flex-col gap-3 border-b border-gold-deep/25 pb-6">
        <p className="m-0 text-xs sm:text-sm font-bold uppercase rpg-label-shimmer">
          Biên Niên Ký Cổ Đại
        </p>
        <h1 className="m-0 font-display text-3xl sm:text-5xl font-bold rpg-heading-gradient">
          {chapter.title}
        </h1>
      </header>

      {chapter.banner && (
        <div className="rpg-frame overflow-hidden rounded-2xl">
          <img
            src={chapter.banner}
            alt={chapter.title}
            referrerPolicy="no-referrer"
            className="w-full h-auto block object-cover"
          />
        </div>
      )}

      {chapter.images && chapter.images.length > 0 && (
        <div className="flex flex-col gap-6">
          {chapter.images.map((imgUrl, index) => (
            <figure
              key={index}
              className="m-0 overflow-hidden rounded-xl border border-gold-deep/25 bg-ironwood/75"
            >
              <img
                src={imgUrl}
                alt={`${chapter.title} — Trang ${index + 1}`}
                referrerPolicy="no-referrer"
                className="w-full h-auto block"
              />
            </figure>
          ))}
        </div>
      )}

      <div className="rpg-frame mx-auto w-full max-w-[68ch] rounded-2xl p-6 sm:p-8">
        <p className="m-0 text-base sm:text-lg text-parchment/90 leading-relaxed">
          {chapter.content}
        </p>
      </div>

      <div className="flex justify-center pt-4">
        <Link to="/history" className="rpg-btn-secondary">
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          <span>Quay lại Thư Viện Lore</span>
        </Link>
      </div>
    </article>
  );
}

export default StoryDetail;
