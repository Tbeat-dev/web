import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Check, Lock, LogOut } from 'lucide-react';
import { useAuth } from '../hooks/useApp.js';
import Icon from '../components/Icon.jsx';

const PLANS = [
  {
    id: 'free',
    name: 'Tân Thủ (Free)',
    audience: 'Dành cho người mới gia nhập Guild',
    icon: 'leaf',
    price: 'Miễn phí',
    accentBorder: 'border-white/15',
    accentText: 'text-emerald-300',
    perks: [
      { label: 'Xem Biên Niên Sử Guild', granted: true },
      { label: 'Xem danh mục Thư Viện Lore', granted: true },
      { label: 'Đọc cuộn thư Lore (khi đăng nhập)', granted: true },
      { label: 'Nhận bản Alpha trong Kho Tải', granted: false },
      { label: 'Tham gia kênh Discord VIP', granted: false },
      { label: 'Nhận vật phẩm độc quyền trong game', granted: false },
      { label: 'Khắc danh hiệu nhân vật độc quyền', granted: false },
    ],
  },
  {
    id: 'premium',
    name: 'Kỵ Sĩ (Premium)',
    audience: 'Dành cho người chơi trải nghiệm sớm',
    icon: 'star',
    price: '49.000đ / tháng',
    recommended: true,
    accentBorder: 'border-teal/50',
    accentText: 'text-teal',
    perks: [
      { label: 'Xem Biên Niên Sử Guild', granted: true },
      { label: 'Xem danh mục Thư Viện Lore', granted: true },
      { label: 'Đọc cuộn thư Lore (khi đăng nhập)', granted: true },
      { label: 'Nhận bản Alpha trong Kho Tải', granted: true },
      { label: 'Tham gia kênh Discord VIP', granted: true },
      { label: 'Nhận vật phẩm độc quyền trong game', granted: false },
      { label: 'Khắc danh hiệu nhân vật độc quyền', granted: false },
    ],
  },
  {
    id: 'vip',
    name: 'Huyền Thoại (VIP)',
    audience: 'Dành cho người ủng hộ toàn diện',
    icon: 'crown',
    price: '129.000đ / tháng',
    accentBorder: 'border-gold-deep/60',
    accentText: 'text-gold',
    perks: [
      { label: 'Xem Biên Niên Sử Guild', granted: true },
      { label: 'Xem danh mục Thư Viện Lore', granted: true },
      { label: 'Đọc cuộn thư Lore (khi đăng nhập)', granted: true },
      { label: 'Nhận bản Alpha trong Kho Tải', granted: true },
      { label: 'Tham gia kênh Discord VIP', granted: true },
      { label: 'Nhận vật phẩm độc quyền trong game', granted: true },
      { label: 'Khắc danh hiệu nhân vật độc quyền', granted: true },
    ],
  },
];

function getPlanFromRole(role) {
  if (role === 'vip') return 'vip';
  if (role === 'premium') return 'premium';
  return 'free';
}

function Dashboard() {
  const { user, logout } = useAuth();
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [upgradeMsg, setUpgradeMsg] = useState('');

  useEffect(() => {
    const token = window.localStorage.getItem('authToken');
    if (!token) {
      setLoading(false);
      return;
    }

    fetch('/api/user/me', {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then((r) => r.json())
      .then((data) => {
        if (data.ok) setProfile(data.user);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const currentPlanId = getPlanFromRole(profile?.role);
  const currentPlan = PLANS.find((p) => p.id === currentPlanId) || PLANS[0];

  const handleUpgrade = (planId) => {
    setUpgradeMsg(
      `Tính năng nâng cấp gói "${planId.toUpperCase()}" đang được hoàn thiện. Vui lòng liên hệ quản trị viên Guild.`
    );
    window.setTimeout(() => setUpgradeMsg(''), 4000);
  };

  const quickStats = [
    {
      label: 'Ngày gia nhập',
      value: profile?.created_at
        ? new Date(profile.created_at).toLocaleDateString('vi-VN')
        : '—',
    },
    {
      label: 'Tước hiệu hiện tại',
      value: currentPlan.name,
    },
    {
      label: 'Quyền lợi mở khóa',
      value: `${currentPlan.perks.filter((p) => p.granted).length} / ${PLANS[2].perks.length}`,
    },
    {
      label: 'Email liên kết',
      value: profile?.email || user?.email || '—',
    },
  ];

  if (loading) {
    return (
      <section className="mx-auto flex max-w-4xl flex-col gap-6 py-12">
        <div className="h-10 w-64 rounded-lg bg-white/8 animate-pulse" />
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {[0, 1, 2, 3].map((i) => (
            <div key={i} className="h-24 rounded-xl bg-white/6 animate-pulse" />
          ))}
        </div>
      </section>
    );
  }

  return (
    <div className="page-entry-fade mx-auto flex max-w-5xl flex-col gap-10">
      {/* Header */}
      <header className="flex flex-col gap-2 border-b border-gold-deep/25 pb-6">
        <p className="m-0 text-xs sm:text-sm font-bold uppercase rpg-label-shimmer">
          Hồ Sơ Thành Viên
        </p>
        <h1 className="m-0 font-display text-3xl sm:text-5xl font-bold rpg-heading-gradient">
          Xin chào, {profile?.name || user?.name}
        </h1>
      </header>

      {/* Upgrade Notice Toast */}
      {upgradeMsg && (
        <div
          role="status"
          className="fixed top-20 left-1/2 -translate-x-1/2 z-50 flex items-center gap-3 rounded-xl border border-teal/55 bg-ironwood/98 px-5 py-3 text-sm font-semibold text-[#9ff0e8] shadow-2xl"
        >
          <Icon name="info" size={18} />
          <span>{upgradeMsg}</span>
        </div>
      )}

      {/* 4-Column Stat Strip */}
      <section
        aria-label="Thông số tài khoản"
        className="rpg-frame grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x divide-white/10 rounded-2xl"
      >
        {quickStats.map((stat) => (
          <div key={stat.label} className="p-5 flex flex-col gap-1 min-w-0">
            <span className="text-xs font-medium text-muted">{stat.label}</span>
            <span className="font-display text-base sm:text-lg font-bold text-gold tabular-nums truncate">
              {stat.value}
            </span>
          </div>
        ))}
      </section>

      {/* Current Plan Summary */}
      <section className="rpg-frame flex flex-col sm:flex-row sm:items-center justify-between gap-6 rounded-2xl bg-gradient-to-br from-ironwood via-forge/80 to-obsidian p-6 sm:p-8">
        <div className="flex items-start sm:items-center gap-4">
          <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl border border-gold-deep/35 bg-obsidian/70">
            <Icon name={currentPlan.icon} size={36} />
          </div>
          <div className="flex flex-col gap-1">
            <span className="text-xs font-semibold text-muted">Tước hiệu hiện tại</span>
            <h2 className={`m-0 font-display text-2xl font-bold rpg-label-rune ${currentPlan.accentText}`}>
              {currentPlan.name}
            </h2>
            <p className="m-0 text-sm text-parchment/80">
              {currentPlanId === 'free'
                ? 'Nâng cấp hạng thành viên để mở khóa quyền truy cập Alpha và vật phẩm Guild.'
                : `Gói hiện tại: ${currentPlan.price}`}
            </p>
          </div>
        </div>

        {currentPlanId === 'free' && (
          <button
            type="button"
            onClick={() => handleUpgrade('premium')}
            className="rpg-btn-primary min-h-[44px] shrink-0"
          >
            Nâng cấp Kỵ Sĩ
          </button>
        )}
      </section>

      {/* Unlocked Perks */}
      <section className="flex flex-col gap-4">
        <h2 className="m-0 font-display text-2xl font-bold text-gold border-b border-white/10 pb-3 rpg-label-rune">
          Đặc Quyền Hiện Có
        </h2>
        <div className="divide-y divide-white/8 rounded-2xl border border-white/10 bg-ironwood/85 overflow-hidden">
          {currentPlan.perks.map((perk) => (
            <div
              key={perk.label}
              className="flex items-center justify-between gap-4 px-5 py-3.5 text-sm"
            >
              <div className="flex items-center gap-3 min-w-0">
                {perk.granted ? (
                  <Check className="h-4 w-4 text-emerald-400 shrink-0" aria-hidden="true" />
                ) : (
                  <Lock className="h-4 w-4 text-muted shrink-0" aria-hidden="true" />
                )}
                <span className={perk.granted ? 'text-parchment' : 'text-muted'}>
                  {perk.label}
                </span>
              </div>
              <span
                className={`text-xs font-semibold whitespace-nowrap ${
                  perk.granted ? 'text-emerald-400' : 'text-muted'
                }`}
              >
                {perk.granted ? 'Đã mở' : 'Cần nâng cấp'}
              </span>
            </div>
          ))}
        </div>
      </section>

      {/* Plan Comparison */}
      <section className="flex flex-col gap-5">
        <h2 className="m-0 font-display text-2xl font-bold text-gold border-b border-white/10 pb-3 rpg-label-rune">
          Bảng Tước Hiệu Guild
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {PLANS.map((plan) => {
            const isActive = plan.id === currentPlanId;
            return (
              <article
                key={plan.id}
                className={`group flex flex-col justify-between gap-6 rounded-2xl border p-6 transition-colors ${
                  isActive
                    ? `rpg-frame ${plan.accentBorder}`
                    : `${plan.accentBorder} bg-ironwood/85 hover:border-gold-deep/55`
                }`}
              >
                <div className="flex flex-col gap-4">
                  <div className="flex items-center justify-between gap-2">
                    <Icon name={plan.icon} size={36} />
                    <span className={`text-xs font-semibold ${isActive || plan.recommended ? 'text-teal rpg-label-glow' : 'text-muted'}`}>
                      {isActive
                        ? 'Gói hiện tại'
                        : plan.recommended
                        ? 'Đề xuất'
                        : 'Cấp bậc'}
                    </span>
                  </div>

                  <div>
                    <h3 className={`m-0 font-display text-2xl font-bold rpg-label-hover ${plan.accentText}`}>
                      {plan.name}
                    </h3>
                    <p className="m-0 mt-1 text-xs text-muted">{plan.audience}</p>
                    <p className="m-0 mt-3 font-display text-xl font-bold text-white tabular-nums">
                      {plan.price}
                    </p>
                  </div>

                  <ul className="m-0 list-none p-0 flex flex-col gap-2.5 border-t border-white/10 pt-4 text-xs sm:text-sm">
                    {plan.perks.map((perk) => (
                      <li
                        key={perk.label}
                        className={`flex items-start gap-2.5 ${
                          perk.granted ? 'text-parchment/90' : 'text-muted/70'
                        }`}
                      >
                        {perk.granted ? (
                          <Check
                            className="h-4 w-4 text-emerald-400 shrink-0 mt-0.5"
                            aria-hidden="true"
                          />
                        ) : (
                          <Lock
                            className="h-4 w-4 text-muted/60 shrink-0 mt-0.5"
                            aria-hidden="true"
                          />
                        )}
                        <span>{perk.label}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <button
                  type="button"
                  onClick={() => !isActive && handleUpgrade(plan.id)}
                  disabled={isActive}
                  className={`w-full min-h-[44px] ${
                    isActive
                      ? 'rpg-btn-secondary'
                      : plan.id === 'free'
                      ? 'rpg-btn-secondary'
                      : 'rpg-btn-primary'
                  }`}
                >
                  {isActive
                    ? 'Đang sở hữu'
                    : plan.id === 'free'
                    ? 'Gói cơ bản'
                    : `Nâng cấp ${plan.name}`}
                </button>
              </article>
            );
          })}
        </div>
      </section>

      {/* Quick Navigation & Logout */}
      <section className="flex flex-col gap-6 border-t border-white/10 pt-6">
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {[
            { icon: 'book', label: 'Thư Viện Lore', to: '/history' },
            { icon: 'download', label: 'Kho Tải Game', to: '/download' },
            { icon: 'sword', label: 'Bảng Nhiệm Vụ', to: '/project' },
            { icon: 'info', label: 'Biên Niên Sử', to: '/about' },
          ].map((link) => (
            <Link
              key={link.to}
              to={link.to}
              className="group flex flex-col items-center justify-center gap-2 rounded-xl border border-white/10 bg-ironwood/85 p-4 text-center text-xs sm:text-sm font-semibold text-parchment hover:border-teal/55 hover:text-gold transition-colors"
            >
              <Icon name={link.icon} size={28} />
              <span className="rpg-label-hover">{link.label}</span>
            </Link>
          ))}
        </div>

        <div className="flex justify-center">
          <button
            type="button"
            onClick={logout}
            className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-lg border border-red-400/35 bg-red-500/10 px-6 text-sm font-semibold text-red-300 hover:bg-red-500/20 cursor-pointer transition-colors"
          >
            <LogOut className="h-4 w-4" aria-hidden="true" />
            <span>Đăng xuất khỏi Guild</span>
          </button>
        </div>
      </section>
    </div>
  );
}

export default Dashboard;
