import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';

function Login() {
  const [message, setMessage] = useState('');
  const [messageType, setMessageType] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const navigate = useNavigate();

  async function handleSubmit(event) {
    event.preventDefault();
    setIsSubmitting(true);
    setMessage('');
    setMessageType('');

    const formData = new FormData(event.currentTarget);
    const email = formData.get('email');
    const password = formData.get('password');

    try {
      const response = await fetch('/api/auth/login', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ email, password }),
      });

      const data = await response.json();

      if (!response.ok) {
        setMessage(data.message ?? 'Đăng nhập thất bại');
        setMessageType('error');
        return;
      }

      window.localStorage.setItem('authToken', data.token);
      window.localStorage.setItem('authUser', JSON.stringify(data.user));
      window.dispatchEvent(new Event('auth-success'));

      setMessage(`Chào mừng trở lại, ${data.user.name}`);
      setMessageType('success');

      navigate('/dashboard');
    } catch {
      setMessage('Không thể kết nối tới máy chủ đăng nhập');
      setMessageType('error');
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <section className="page-entry-fade flex min-h-[calc(100vh-14rem)] items-center justify-center py-6">
      <div className="rpg-frame w-full max-w-md rounded-2xl p-6 sm:p-8">
        <header className="mb-7 flex flex-col gap-2">
          <p className="m-0 text-xs font-bold uppercase rpg-label-shimmer">
            Cổng Thành Hội Quán
          </p>
          <h1 className="m-0 font-display text-3xl sm:text-4xl font-bold rpg-heading-gradient">
            Đăng Nhập T-beat Guild
          </h1>
          <p className="m-0 text-sm text-muted leading-relaxed">
            Mở khóa hồ sơ nhân vật, kho thư viện cốt truyện và bảng chiến dịch của bạn.
          </p>
        </header>

        <form className="flex flex-col gap-4" onSubmit={handleSubmit}>
          <label className="flex flex-col gap-1.5 text-sm font-semibold text-parchment">
            <span>Email</span>
            <input
              type="email"
              name="email"
              placeholder="demo@example.com"
              autoComplete="email"
              required
              className="min-h-[44px] w-full rounded-lg border border-gold-deep/30 bg-obsidian/70 px-3.5 py-2.5 text-sm text-white placeholder:text-muted/70 focus:border-gold focus:outline-none focus:ring-2 focus:ring-gold/30"
            />
          </label>

          <label className="flex flex-col gap-1.5 text-sm font-semibold text-parchment">
            <span>Mật khẩu</span>
            <input
              type="password"
              name="password"
              placeholder="demo123456"
              autoComplete="current-password"
              required
              className="min-h-[44px] w-full rounded-lg border border-gold-deep/30 bg-obsidian/70 px-3.5 py-2.5 text-sm text-white placeholder:text-muted/70 focus:border-gold focus:outline-none focus:ring-2 focus:ring-gold/30"
            />
          </label>

          <div className="flex flex-wrap items-center justify-between gap-2 text-xs sm:text-sm text-muted pt-1">
            <label className="inline-flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                name="remember"
                className="h-4 w-4 rounded border-white/20 bg-obsidian accent-teal"
              />
              <span>Ghi nhớ đăng nhập</span>
            </label>
            <Link to="/register" className="font-semibold text-teal hover:text-gold transition-colors">
              Chưa có tài khoản?
            </Link>
          </div>

          {message && (
            <p
              role="status"
              className={`m-0 rounded-lg border px-3.5 py-2.5 text-sm ${
                messageType === 'success'
                  ? 'border-emerald-400/30 bg-emerald-500/10 text-emerald-300'
                  : 'border-red-400/30 bg-red-500/10 text-red-200'
              }`}
            >
              {message}
            </p>
          )}

          <button
            type="submit"
            disabled={isSubmitting}
            className="rpg-btn-primary mt-2 min-h-[44px] w-full text-base"
          >
            {isSubmitting ? 'Đang đăng nhập...' : 'Đăng nhập'}
          </button>
        </form>

        <p className="mt-6 mb-0 border-t border-white/10 pt-4 text-center text-xs sm:text-sm text-muted">
          Tài khoản thử nghiệm: <strong className="text-parchment">demo@example.com</strong> /{' '}
          <strong className="text-parchment">demo123456</strong>
        </p>
      </div>
    </section>
  );
}

export default Login;