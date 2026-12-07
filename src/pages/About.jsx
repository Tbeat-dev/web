import { Mail } from 'lucide-react';
import Icon from '../components/Icon.jsx';

function About() {
  const members = [
    {
      name: 'T-beat Studio',
      role: 'Game Developer & Founder',
      desc: 'Sinh viên đam mê công nghệ, lập trình game và phát triển web. Người sáng lập và đầu não duy nhất đứng sau dự án T-beat Studio.',
      icon: 'console',
    },
  ];

  const techStack = [
    { name: 'Unity', icon: 'joystick', desc: 'Engine phát triển game 2D MMORPG' },
    { name: 'React + Vite', icon: 'atom', desc: 'Frontend của website dự án' },
    { name: 'Express + MySQL', icon: 'database', desc: 'Backend API và cơ sở dữ liệu' },
    { name: 'C#', icon: 'laptop', desc: 'Ngôn ngữ lập trình game' },
  ];

  return (
    <div className="page-entry-fade mx-auto flex max-w-4xl flex-col gap-12">
      {/* Header */}
      <header className="flex flex-col gap-4 border-b border-gold-deep/25 pb-8">
        <p className="m-0 text-xs sm:text-sm font-bold uppercase rpg-label-shimmer">
          Biên Niên Sử Guild
        </p>
        <h1 className="m-0 font-display text-4xl sm:text-5xl font-bold rpg-heading-gradient">
          Hội Quán T-beat
        </h1>
        <p className="m-0 max-w-2xl text-base sm:text-lg text-parchment/85 leading-relaxed">
          T-beat Guild là một xưởng rèn game độc lập được sáng lập bởi một lữ khách đam mê thế giới ảo và nghệ thuật lập trình. Chúng tôi đang chế tác một đại lục MMORPG 2D đầy tham vọng — nơi truyền thuyết sâu sắc, hệ thống chiến đấu kịch tính và bang hội người chơi hòa quyện thành một hành trình bất hủ.
        </p>
      </header>

      {/* Mission / Oath */}
      <section className="rpg-frame rounded-2xl p-6 sm:p-8">
        <div className="flex items-center gap-3 mb-3">
          <Icon name="target" size={24} />
          <h2 className="m-0 font-display text-2xl font-bold text-gold rpg-label-rune">
            Lời Thề Khởi Nguyên
          </h2>
        </div>
        <p className="m-0 text-base text-parchment/85 leading-relaxed">
          Tạo ra một thế giới game nơi mỗi người chơi cảm thấy câu chuyện của mình thực sự quan trọng. Không cần ngân sách triệu đô — chỉ cần đam mê, kỹ năng và sự kiên trì. T-beat Studio chứng minh rằng một cá nhân cũng có thể tạo ra trải nghiệm đáng nhớ.
        </p>
      </section>

      {/* Founding Council */}
      <section className="flex flex-col gap-4">
        <div className="flex items-center gap-2.5 border-b border-white/10 pb-3">
          <Icon name="team-idea" size={22} />
          <h2 className="m-0 font-display text-2xl font-bold text-gold rpg-label-rune">
            Hội Đồng Sáng Lập
          </h2>
        </div>

        <div className="flex flex-col gap-4">
          {members.map((m) => (
            <article
              key={m.name}
              className="group flex flex-col sm:flex-row sm:items-center gap-5 rounded-xl border border-gold-deep/25 bg-ironwood/90 p-6 hover:border-gold/55 transition-colors"
            >
              <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-full border border-teal/35 bg-teal/10 transition-transform duration-200 group-hover:scale-105">
                <Icon name={m.icon} size={36} />
              </div>
              <div className="flex flex-col gap-1">
                <h3 className="m-0 font-display text-xl font-bold text-gold rpg-label-hover">
                  {m.name}
                </h3>
                <p className="m-0 text-xs font-semibold text-teal rpg-label-glow">{m.role}</p>
                <p className="m-0 mt-1 text-sm sm:text-base text-parchment/85 leading-relaxed">
                  {m.desc}
                </p>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* Tech Stack */}
      <section className="flex flex-col gap-4">
        <div className="flex items-center gap-2.5 border-b border-white/10 pb-3">
          <Icon name="maintenance" size={22} />
          <h2 className="m-0 font-display text-2xl font-bold text-gold rpg-label-rune">
            Cổ Thuật & Pháp Khí
          </h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {techStack.map((t) => (
            <article
              key={t.name}
              className="group flex flex-col items-center text-center gap-3 rounded-xl border border-white/10 bg-ironwood/85 p-5 hover:border-teal/50 hover:-translate-y-0.5 transition-all duration-200"
            >
              <Icon name={t.icon} size={42} />
              <div className="flex flex-col gap-1">
                <h3 className="m-0 font-display text-lg font-bold text-white rpg-label-hover">
                  {t.name}
                </h3>
                <p className="m-0 text-xs sm:text-sm text-muted leading-snug">
                  {t.desc}
                </p>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* Contact */}
      <section className="rpg-frame flex flex-col items-center text-center gap-4 rounded-2xl bg-gradient-to-br from-teal/10 via-ironwood/90 to-gold/5 p-6 sm:p-10">
        <div className="flex items-center gap-2 text-teal font-semibold text-sm rpg-label-glow">
          <Icon name="envelope" size={20} />
          <span>Liên Hệ Hội Quán</span>
        </div>
        <h2 className="m-0 font-display text-2xl sm:text-3xl font-bold text-gold rpg-label-rune">
          Đồng Hành Cùng Dự Án
        </h2>
        <p className="m-0 max-w-lg text-sm sm:text-base text-parchment/85 leading-relaxed">
          Có ý tưởng, góp ý hoặc muốn hợp tác phát triển cùng T-beat Studio? Hãy gửi thư cho chúng tôi bất cứ lúc nào.
        </p>
        <a
          href="mailto:tbeat.studio@gmail.com"
          className="rpg-btn-primary min-h-[44px] mt-1"
        >
          <Mail className="h-4 w-4" aria-hidden="true" />
          <span>tbeat.studio@gmail.com</span>
        </a>
      </section>
    </div>
  );
}

export default About;
