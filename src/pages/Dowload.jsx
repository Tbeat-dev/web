import { Lock } from 'lucide-react';
import Icon from '../components/Icon.jsx';

function Download() {
  const platforms = [
    {
      name: 'Windows',
      icon: 'windows-10',
      version: 'v0.1.0 Alpha',
      size: 'Sắp ra mắt',
      available: false,
    },
    {
      name: 'Android',
      icon: '📱',
      version: 'v0.1.0 Alpha',
      size: 'Sắp ra mắt',
      available: false,
    },
  ];

  const patches = [
    {
      version: 'v0.1.0',
      date: '2025 Q4',
      note: 'Alpha release đầu tiên — hệ thống chiến đấu, di chuyển và cốt truyện chương 1.',
    },
    {
      version: 'v0.0.9',
      date: '2025 Q3',
      note: 'Internal build — Object Pooling, chu kỳ Ngày/Đêm, hệ thống EXP.',
    },
  ];

  const requirements = [
    {
      label: 'Cấu Hình Tối Thiểu (Tập Sự)',
      recommended: false,
      specs: [
        'OS: Windows 10 64-bit',
        'CPU: Intel Core i3',
        'RAM: 4 GB',
        'GPU: Integrated Graphics',
        'Storage: 2 GB',
      ],
    },
    {
      label: 'Cấu Hình Khuyến Nghị (Huyền Thoại)',
      recommended: true,
      specs: [
        'OS: Windows 10/11 64-bit',
        'CPU: Intel Core i5 / Ryzen 5',
        'RAM: 8 GB',
        'GPU: GTX 1050 / RX 570',
        'Storage: 4 GB SSD',
      ],
    },
  ];

  return (
    <div className="page-entry-fade mx-auto flex max-w-4xl flex-col gap-12">
      <header className="flex flex-col gap-4 border-b border-gold-deep/25 pb-8">
        <p className="m-0 text-xs sm:text-sm font-bold uppercase rpg-label-shimmer">
          Kho Trang Bị & Bản Cài
        </p>
        <h1 className="m-0 font-display text-4xl sm:text-5xl font-bold rpg-heading-gradient">
          Tải Khí Giới Nhập Cuộc
        </h1>
        <p className="m-0 max-w-2xl text-base sm:text-lg text-parchment/85 leading-relaxed">
          Thế giới đang được hoàn thiện trong lò rèn. Phiên bản thử nghiệm Alpha sẽ sớm mở cổng cho các mạo hiểm giả tiên phong. Đăng ký Guild để nhận thông báo sớm nhất.
        </p>
      </header>

      {/* Platform Cards */}
      <section className="grid grid-cols-1 sm:grid-cols-2 gap-6">
        {platforms.map((p) => (
          <article
            key={p.name}
            className="group rpg-frame flex flex-col items-center text-center gap-4 rounded-2xl p-6 sm:p-8 hover:border-gold/55 transition-colors"
          >
            <div className="flex h-16 w-16 items-center justify-center rounded-xl border border-gold-deep/35 bg-obsidian/70 transition-transform duration-200 group-hover:scale-105">
              <Icon name={p.icon} size={40} />
            </div>
            <div className="flex flex-col gap-1">
              <h2 className="m-0 font-display text-2xl font-bold text-gold rpg-label-hover">
                {p.name}
              </h2>
              <p className="m-0 text-xs font-semibold text-teal rpg-label-glow tabular-nums">
                {p.version} · {p.size}
              </p>
            </div>
            <button
              type="button"
              disabled={!p.available}
              className={`w-full min-h-[44px] ${
                p.available ? 'rpg-btn-primary' : 'rpg-btn-secondary'
              }`}
            >
              {p.available ? (
                <>
                  <Icon name="download" size={18} />
                  <span>Tải bản {p.name}</span>
                </>
              ) : (
                <>
                  <Lock className="h-4 w-4" aria-hidden="true" />
                  <span>Đang chuẩn bị</span>
                </>
              )}
            </button>
          </article>
        ))}
      </section>

      {/* Alpha Notice */}
      <section className="rpg-frame flex flex-col items-center text-center gap-3 rounded-2xl bg-gradient-to-br from-gold/8 via-ironwood/90 to-teal/8 p-6 sm:p-8">
        <Icon name="hourglass" size={38} />
        <h2 className="m-0 font-display text-2xl font-bold text-gold rpg-label-rune">
          Cổng Alpha Sắp Khai Mở
        </h2>
        <p className="m-0 max-w-lg text-sm sm:text-base text-parchment/85 leading-relaxed">
          Ghi danh tại Hội Quán để nhận thông báo ngay khi đại lục mở cửa. Những thành viên tiên phong sẽ nhận được vật phẩm kỷ niệm độc quyền trong game.
        </p>
      </section>

      {/* Patch Notes */}
      <section className="flex flex-col gap-4">
        <div className="flex items-center gap-2.5 border-b border-white/10 pb-3">
          <Icon name="clipboard" size={22} />
          <h2 className="m-0 font-display text-2xl font-bold text-gold rpg-label-rune">
            Nhật Ký Cập Nhật
          </h2>
        </div>

        <div className="flex flex-col gap-3">
          {patches.map((patch) => (
            <article
              key={patch.version}
              className="group flex flex-col sm:flex-row sm:items-center gap-3 sm:gap-6 rounded-xl border border-white/10 bg-ironwood/85 p-5 hover:border-teal/45 transition-colors"
            >
              <div className="flex items-baseline gap-3 sm:w-36 shrink-0">
                <span className="font-mono text-sm font-bold text-teal rpg-label-glow tabular-nums">
                  {patch.version}
                </span>
                <span className="text-xs text-muted tabular-nums">{patch.date}</span>
              </div>
              <p className="m-0 text-sm sm:text-base text-parchment/85 leading-relaxed rpg-label-hover">
                {patch.note}
              </p>
            </article>
          ))}
        </div>
      </section>

      {/* System Requirements */}
      <section className="flex flex-col gap-4">
        <div className="flex items-center gap-2.5 border-b border-white/10 pb-3">
          <Icon name="laptop" size={22} />
          <h2 className="m-0 font-display text-2xl font-bold text-gold rpg-label-rune">
            Cấu Hình Yêu Cầu
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {requirements.map((req) => (
            <article
              key={req.label}
              className={`group rounded-xl border p-6 transition-colors ${
                req.recommended
                  ? 'border-teal/45 bg-ironwood/95 hover:border-teal/75'
                  : 'border-white/10 bg-ironwood/85 hover:border-gold-deep/45'
              }`}
            >
              <h3
                className={`m-0 mb-4 font-display text-xl font-bold rpg-label-hover ${
                  req.recommended ? 'text-teal' : 'text-gold'
                }`}
              >
                {req.label}
              </h3>
              <ul className="m-0 pl-5 flex flex-col gap-2 text-sm text-parchment/85">
                {req.specs.map((s) => (
                  <li key={s}>{s}</li>
                ))}
              </ul>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
}

export default Download;