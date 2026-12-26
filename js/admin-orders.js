async function loadOrders() {
  const box = document.getElementById('orders-list');
  try {
    const res = await fetch('/api/orders');
    const orders = await res.json();

    if (!orders.length) {
      box.innerHTML = '<p>سفارشی ثبت نشده است.</p>';
      return;
    }

    box.innerHTML = orders.map(o => `
      <div class="admin-card">
        <div class="admin-card__head">
          <strong>سفارش #${o.id}</strong>
          <span class="admin-badge">${o.status}</span>
        </div>
        <p>مشتری: ${o.customer_name} — ${o.customer_phone}</p>
        <p>آدرس: ${o.address || '—'}</p>
        <p>مبلغ: ${Number(o.total).toLocaleString('fa-IR')} تومان</p>
        <div class="admin-actions">
          <select data-order-id="${o.id}" class="status-select">
            <option value="در انتظار تأیید" ${o.status==='در انتظار تأیید'?'selected':''}>در انتظار تأیید</option>
            <option value="در حال آماده‌سازی" ${o.status==='در حال آماده‌سازی'?'selected':''}>در حال آماده‌سازی</option>
            <option value="در حال ارسال" ${o.status==='در حال ارسال'?'selected':''}>در حال ارسال</option>
            <option value="تحویل شده" ${o.status==='تحویل شده'?'selected':''}>تحویل شده</option>
            <option value="لغو شده" ${o.status==='لغو شده'?'selected':''}>لغو شده</option>
          </select>
        </div>
      </div>
    `).join('');

    box.querySelectorAll('.status-select').forEach(sel => {
      sel.addEventListener('change', async () => {
        const id = sel.dataset.orderId;
        await fetch(`/api/orders/${id}/status`, {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ status: sel.value })
        });
        loadOrders();
      });
    });

  } catch (e) {
    box.innerHTML = '<p>خطا در دریافت سفارش‌ها.</p>';
  }
}

document.getElementById('logout-btn').addEventListener('click', async () => {
  await fetch('/api/auth/logout', { method: 'POST' });
  window.location.href = 'admin-login.html';
});

loadOrders();