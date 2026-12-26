document.getElementById('admin-login-form').addEventListener('submit', async function (e) {
  e.preventDefault();

  const username = document.getElementById('username').value.trim();
  const password = document.getElementById('password').value;
  const message = document.getElementById('login-message');

  message.textContent = 'در حال بررسی...';
  message.style.color = '#6B5B6D';

  try {
    const res = await fetch('/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username, password })
    });

    const data = await res.json();

    if (!res.ok) {
      message.textContent = data.error || 'نام کاربری یا رمز عبور اشتباه است.';
      message.style.color = '#b42318';
      return;
    }

    if (data.role !== 'admin') {
      message.textContent = 'این حساب دسترسی مدیر ندارد.';
      message.style.color = '#b42318';
      return;
    }

    message.textContent = 'ورود موفق! در حال انتقال...';
    message.style.color = '#176b36';
    setTimeout(() => {
      window.location.href = 'admin-dashboard.html';
    }, 800);

  } catch (err) {
    message.textContent = 'خطا در ارتباط با سرور.';
    message.style.color = '#b42318';
  }
});