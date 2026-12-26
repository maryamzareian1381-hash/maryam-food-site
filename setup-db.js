const { Pool } = require('pg');

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: { rejectUnauthorized: false }
});

async function setup() {
  try {
    // جدول کاربران
    await pool.query(`
      CREATE TABLE IF NOT EXISTS users (
        userid SERIAL PRIMARY KEY,
        username VARCHAR(50) UNIQUE NOT NULL,
        passwordhash VARCHAR(255) NOT NULL,
        fullname VARCHAR(100),
        role VARCHAR(20) DEFAULT 'customer',
        createdat TIMESTAMP DEFAULT NOW()
      );
    `);

    // جدول دسته‌بندی‌ها
    await pool.query(`
      CREATE TABLE IF NOT EXISTS categories (
        categoryid SERIAL PRIMARY KEY,
        categoryname VARCHAR(100) NOT NULL
      );
    `);

    // جدول غذاها
    await pool.query(`
      CREATE TABLE IF NOT EXISTS foods (
        foodid SERIAL PRIMARY KEY,
        foodname VARCHAR(150) NOT NULL,
        description TEXT,
        price INTEGER NOT NULL,
        imageurl VARCHAR(300),
        categoryid INTEGER REFERENCES categories(categoryid),
        isavailable BOOLEAN DEFAULT TRUE
      );
    `);

    // جدول مشتریان
    await pool.query(`
      CREATE TABLE IF NOT EXISTS customers (
        customerid SERIAL PRIMARY KEY,
        fullname VARCHAR(100) NOT NULL,
        phone VARCHAR(20) NOT NULL,
        address TEXT
      );
    `);

    // جدول سفارش‌ها
    await pool.query(`
      CREATE TABLE IF NOT EXISTS orders (
        orderid SERIAL PRIMARY KEY,
        customerid INTEGER REFERENCES customers(customerid),
        orderdata TIMESTAMP DEFAULT NOW(),
        totalamount NUMERIC(10,2),
        orderstatus VARCHAR(50) DEFAULT 'در انتظار تأیید',
        delieveryaddress TEXT
      );
    `);

    // جدول آیتم‌های سفارش
    await pool.query(`
      CREATE TABLE IF NOT EXISTS orderitems (
        orderitemid SERIAL PRIMARY KEY,
        orderid INTEGER REFERENCES orders(orderid),
        foodid INTEGER REFERENCES foods(foodid),
        quantity INTEGER NOT NULL,
        unitprice NUMERIC(10,2) NOT NULL
      );
    `);

    console.log('✅ همه جدول‌ها ساخته شدن');

    // درج دسته‌بندی‌های پیش‌فرض
    await pool.query(`
      INSERT INTO categories (categoryname) VALUES 
        ('غذای اصلی'), ('پیش‌غذا'), ('نوشیدنی'), ('دسر')
      ON CONFLICT DO NOTHING;
    `);

    // ساخت کاربر admin و staff
    const bcrypt = require('bcryptjs');
    const adminHash = await bcrypt.hash('admin123', 10);
    const staffHash = await bcrypt.hash('staff123', 10);

    await pool.query(`
      INSERT INTO users (username, passwordhash, fullname, role)
      VALUES ('admin', $1, 'مدیر رستوران', 'admin')
      ON CONFLICT (username) DO NOTHING;
    `, [adminHash]);

    await pool.query(`
      INSERT INTO users (username, passwordhash, fullname, role)
      VALUES ('staff1', $1, 'کارمند رستوران', 'staff')
      ON CONFLICT (username) DO NOTHING;
    `, [staffHash]);

    console.log('✅ کاربران admin و staff1 ساخته شدن');
    console.log('👤 admin / admin123');
    console.log('👤 staff1 / staff123');

    process.exit(0);
  } catch (err) {
    console.error('❌ خطا:', err.message);
    process.exit(1);
  }
}

setup();