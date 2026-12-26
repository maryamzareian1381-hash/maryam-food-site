const express = require('express');
const session = require('express-session');
const cookieParser = require('cookie-parser');
const { pool } = require('./db');

const foodsRouter = require('./routes/foods');
const ordersRouter = require('./routes/orders');
const authRouter = require('./routes/auth');

const app = express();
const PORT = process.env.PORT || 3000;

// برای Render (پشت پروکسی)
app.set('trust proxy', 1);

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());

// Session
app.use(session({
    secret: process.env.SESSION_SECRET || 'luna-noir-class-project-secret-2026',
    resave: false,
    saveUninitialized: false,
    cookie: {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'lax',
        maxAge: 24 * 60 * 60 * 1000
    }
}));

// مسیرهای API
app.use('/api/foods', foodsRouter);
app.use('/api/orders', ordersRouter);
app.use('/api/auth', authRouter);

// فایل‌های استاتیک
app.use(express.static(__dirname));

// تست اتصال دیتابیس
app.get('/api/test', async function (req, res) {
    try {
        const result = await pool.query('SELECT current_database() AS db');
        res.json({
            success: true,
            database: result.rows[0].db
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({ success: false });
    }
});

app.listen(PORT, '0.0.0.0', function () {
    console.log(`Server started on port ${PORT}`);
});