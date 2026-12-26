const bcrypt = require('bcryptjs');
const { poolPromise } = require('./db');

(async () => {
  try {
    const pool = await poolPromise;
    const hash = await bcrypt.hash('staff123', 10);

    await pool.request()
      .input('hash', hash)
      .query("UPDATE Users SET PasswordHash = @hash WHERE Username = 'staff1'");

    console.log('✅ رمز staff1 به staff123 تغییر کرد');
    process.exit(0);
  } catch (e) {
    console.error('خطا:', e.message);
    process.exit(1);
  }
})();