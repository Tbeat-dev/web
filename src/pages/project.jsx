import Icon from '../components/Icon.jsx';

function Project() {
  const projects = [
    {
      name: 'MMORPG 2D — T-beat World',
      status: 'Đang phát triển',
      icon: '🗡️',
      desc: 'Game MMORPG 2D top-down với hệ thống chiến đấu combo, EXP & lên cấp, chu kỳ ngày đêm và cốt truyện phong phú. Được xây dựng bằng Unity + C#.',
      tags: ['Unity', 'C#', '2D', 'MMORPG', 'Top-down'],
      progress: 35,
    },
    {
      name: 'T-beat Studio Website',
      status: 'Đang phát triển',
      icon: 'globe',
      desc: 'Website giới thiệu dự án game, tích hợp hệ thống đăng nhập, đọc thư viện cốt truyện và tải bản cài đặt. Được xây dựng bằng React + Vite + Express + MySQL.',
      tags: ['React', 'Vite', 'Express', 'MySQL', 'JWT'],
      progress: 60,
    },
  ];

  const features = [
    { icon: '⚔️', title: 'Combat System', desc: 'Hệ thống chiến đấu combo với IDamageable interface, Object Pooling cho damage text' },
    { icon: 'line-chart', title: 'EXP & Level Up', desc: 'Hệ thống EXP, lên cấp với hiệu ứng hologram và level-up effect' },
    { icon: 'moon-symbol', title: 'Day/Night Cycle', desc: 'Chu kỳ ngày đêm tự động với Global Light 2D và Gradient màu sắc' },
    { icon: 'brain', title: 'Enemy AI', desc: 'AI địch với Chase Range, Attack Range và Flip theo hướng di chuyển' },
    { icon: 'backpack', title: 'Equipment System', desc: 'Hệ thống trang bị vũ khí ảnh hưởng đến chiến đấu và animation' },
    { icon: '🔐', title: 'Auth System', desc: 'Đăng nhập / đăng ký bảo mật với bcrypt + JWT + MySQL' },
  ];

  return (
    <div className="page-entry-fade mx-auto flex max-w-4xl flex-col gap-12">
      <header className="flex flex-col gap-4 border-b border-gold-deep/25 pb-8">
        <p className="m-0 text-xs sm:text-sm font-bold uppercase rpg-label-shimmer">
          Bảng Nhiệm Vụ Guild
        </p>
        <h1 className="m-0 font-display text-4xl sm:text-5xl font-bold rpg-heading-gradient">
          Chiến Dịch Đang Rèn
        </h1>
        <p className="m-0 max-w-2xl text-base sm:text-lg text-parchment/85 leading-relaxed">
          Tất cả các chiến dịch đang được rèn đúc tại Xưởng Rèn T-beat. Mỗi nhiệm vụ là một bước tiến trên con đường khai mở đại lục huyền thoại.
        </p>
      </header>

      {/* Active Campaigns */}
      <section aria-label="Danh sách chiến dịch" className="flex flex-col gap-6">
        {projects.map((proj) => (
          <article
            key={proj.name}
            className="group rpg-frame flex flex-col gap-5 rounded-2xl p-6 sm:p-8 hover:border-teal/55 transition-colors"
          >
            <div className="flex flex-col sm:flex-row sm:items-center gap-4">
              <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl border border-gold-deep/35 bg-obsidian/70 transition-transform duration-200 group-hover:scale-105">
                <Icon name={proj.icon} size={36} />
              </div>
              <div className="min-w-0 flex-1">
                <h2 className="m-0 font-display text-2xl font-bold text-gold rpg-label-hover">
                  {proj.name}
                </h2>
                <div className="mt-1 flex flex-wrap items-center gap-x-1.5 gap-y-0.5 text-xs text-muted">
                  <span className="text-teal font-semibold rpg-label-glow">{proj.status}</span>
                  {proj.tags.map((tag) => (
                    <span key={tag}>· {tag}</span>
                  ))}
                </div>
              </div>
            </div>

            <p className="m-0 text-sm sm:text-base text-parchment/85 leading-relaxed">
              {proj.desc}
            </p>

            <div className="flex flex-col gap-2">
              <div className="flex items-center justify-between text-xs sm:text-sm">
                <span className="text-muted">Tiến độ hoàn thiện</span>
                <span className="font-semibold text-teal tabular-nums">{proj.progress}%</span>
              </div>
              <div className="h-2 w-full overflow-hidden rounded-full bg-white/10">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-teal to-gold"
                  style={{ width: `${proj.progress}%` }}
                />
              </div>
            </div>
          </article>
        ))}
      </section>

      {/* Feature Highlights */}
      <section className="flex flex-col gap-5">
        <div className="flex items-center gap-2.5 border-b border-white/10 pb-3">
          <Icon name="sparkles" size={22} />
          <h2 className="m-0 font-display text-2xl font-bold text-gold rpg-label-rune">
            Hệ Thống Kỹ Năng & Cơ Chế
          </h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {features.map((f) => (
            <article
              key={f.title}
              className="group flex flex-col gap-3 rounded-xl border border-white/10 bg-ironwood/85 p-5 hover:border-gold-deep/55 hover:-translate-y-0.5 transition-all duration-200"
            >
              <Icon name={f.icon} size={34} />
              <div className="flex flex-col gap-1">
                <h3 className="m-0 font-display text-lg font-bold text-gold rpg-label-hover">
                  {f.title}
                </h3>
                <p className="m-0 text-sm text-parchment/75 leading-relaxed">
                  {f.desc}
                </p>
              </div>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
}

export default Project;
