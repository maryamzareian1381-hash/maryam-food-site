async function loadStats() {
  try {
    const foodsRes = await fetch('/api/foods');
    const foods = await foodsRes.json();
    document.getElementById('stat-foods').textContent =
      foods.length.toLocaleString('fa-IR');

    const ordersRes = await fetch('/api/orders');
    const orders = await ordersRes.json();
    document.getElementById('stat-orders').textContent =
      orders.length.toLocaleString('fa-IR');

    const usersRes = await fetch('/api/auth/users');
    const users = await usersRes.json();
    document.getElementById('stat-users').textContent =
      users.length.toLocaleString('fa-IR');
  } catch (e) {
    console.error('خطا در بارگذاری آمار:', e);
  }
}

document.getElementById('logout-btn').addEventListener('click', async () => {
  await fetch('/api/auth/logout', { method: 'POST' });
  window.location.href = 'admin-login.html';
});

loadStats();