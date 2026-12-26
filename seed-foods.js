const { Pool } = require('pg');

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: { rejectUnauthorized: false }
});

async function seed() {
  try {
    // بررسی اینکه آیا غذا از قبل هست یا نه
    const existing = await pool.query('SELECT COUNT(*) FROM foods');
    const count = Number(existing.rows[0].count);

    if (count > 0) {
      console.log(`ℹ️  ${count} غذا از قبل وجود داره. چیزی اضافه نشد.`);
      process.exit(0);
    }

    // اضافه کردن غذاهای نمونه
    const foods = [
      ['جوجه کباب زعفرانی', 'جوجه کباب زعفرانی مخصوص رستوران مریم', 320000, 'images/chiken-kebab.jpg', 1, true],
      ['کباب کوبیده', 'کباب کوبیده گوشت گوساله با برنج ایرانی', 380000, 'images/kebab.jpg', 1, true],
      ['چلو گوشت', 'برنج ایرانی با خورش قیمه', 280000, 'images/gheyme.jpg', 1, true],
      ['سالاد فصل', 'سالاد تازه با سس مخصوص', 80000, 'images/salad.jpg', 2, true],
      ['نوشابه قوطی', 'نوشابه خنک', 30000, 'images/soda.jpg', 3, true]
    ];

    for (const food of foods) {
      await pool.query(
        `INSERT INTO foods (foodname, description, price, imageurl, categoryid, isavailable)
         VALUES ($1, $2, $3, $4, $5, $6)`,
        food
      );
    }

    console.log('✅ ۵ غذای نمونه اضافه شد');
    process.exit(0);
  } catch (err) {
    console.error('❌ خطا:', err.message);
    process.exit(1);
  }
}

seed();