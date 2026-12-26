const bcrypt = require('bcryptjs');
const { poolPromise } = require('./db');

(async () => {
  try {
    const pool = await poolPromise;
    const hash = await bcrypt.hash('admin123', 10);

    await pool.request()
      .input('hash', hash)
      .query("UPDATE Users SET PasswordHash = @hash WHERE Username = 'admin'");

    console.log('✅ رمز admin به admin123 تغییر کرد');
    process.exit(0);
  } catch (e) {
    console.error('خطا:', e.message);
    process.exit(1);
  }
})();