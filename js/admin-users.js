async function loadUsers() {
  const box = document.getElementById('users-list');
  try {
    const res = await fetch('/api/auth/users');

    if (!res.ok) {
      box.innerHTML = '<p>دسترسی غیرمجاز یا خطا در دریافت کاربران.</p>';
      return;
    }

    const users = await res.json();

    if (!users.length) {
      box.innerHTML = '<p>کاربری ثبت نشده است.</p>';
      return;
    }

    box.innerHTML = users.map(u => `
      <div class="admin-card">
        <div class="admin-card__head">
          <strong>${u.FullName || u.Username}</strong>
          <span class="admin-badge">${u.Role || 'customer'}</span>
        </div>
        <p>نام کاربری: ${u.Username}</p>
      </div>
    `).join('');

  } catch (e) {
    box.innerHTML = '<p>خطا در دریافت کاربران.</p>';
  }
}

document.getElementById('logout-btn').addEventListener('click', async () => {
  await fetch('/api/auth/logout', { method: 'POST' });
  window.location.href = 'admin-login.html';
});

loadUsers();