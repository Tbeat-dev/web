import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';

function Register() {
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
    const name = formData.get('name');
    const email = formData.get('email');
    const password = formData.get('password');

    try {
      const response = await fetch('/api/auth/register', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ name, email, password })
      });

      const data = await response.json();

      if (!response.ok) {
        setMessage(data.message ?? 'Registration failed');
        setMessageType('error');
        return;
      }

      setMessage('Tạo tài khoản thành công! Đang chuyển về trang đăng nhập...');
      setMessageType('success');
      setTimeout(() => navigate('/login'), 2000);
    } catch {
      setMessage('Cannot connect to the server');
      setMessageType('error');
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <section className="login-page">
      <div className="login-card">
        <div className="login-header">
          <p className="eyebrow">Chiêu Mộ Chiến Binh</p>
          <h1>Ghi Danh Vào T-beat Guild</h1>
          <p>Khởi tạo hồ sơ mạo hiểm giả và bắt đầu hành trình.</p>
        </div>

        <form className="login-form" onSubmit={handleSubmit}>
          <label className="form-field">
            Danh Xưng Nhân Vật
            <input
              type="text"
              name="name"
              placeholder="Tên chiến binh của bạn"
              required
            />
          </label>

          <label className="form-field">
            Hộp Thư Mạo Hiểm Giả (Email)
            <input
              type="email"
              name="email"
              placeholder="demo@example.com"
              autoComplete="email"
              required
            />
          </label>

          <label className="form-field">
            Mật Khẩu Ấn Ký
            <input
              type="password"
              name="password"
              placeholder="Tạo mật khẩu bí mật"
              autoComplete="new-password"
              required
            />
          </label>

          <div className="login-options">
            <Link to="/login">Đã thuộc Guild? Mở cổng ngay</Link>
          </div>

          {message ? (
            <p className={`login-message ${messageType}`}>{message}</p>
          ) : null}

          <button className="login-button" type="submit" disabled={isSubmitting}>
            {isSubmitting ? 'Đang khắc ấn ký...' : 'Ghi Danh Guild'}
          </button>
        </form>

        <p className="signup-text">
          Đã có thẻ Guild? <Link to="/login">Bước vào cổng ngay</Link>
        </p>
      </div>
    </section>
  );
}

export default Register;
