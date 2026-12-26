const express = require('express');
const bcrypt = require('bcryptjs');
const { pool } = require('../db');

const router = express.Router();

// ثبت‌نام
router.post('/register', async (req, res) => {
    try {
        const { username, password, fullName } = req.body;

        if (!username || !password || !fullName) {
            return res.status(400).json({ message: 'لطفاً تمام فیلدها را وارد کنید.' });
        }
        if (password.length < 6) {
            return res.status(400).json({ message: 'رمز عبور باید حداقل ۶ کاراکتر باشد.' });
        }

        const existing = await pool.query(
            'SELECT userid FROM users WHERE username = $1',
            [username]
        );
        if (existing.rows.length > 0) {
            return res.status(409).json({ message: 'این نام کاربری قبلاً ثبت شده است.' });
        }

        const hash = await bcrypt.hash(password, 10);
        await pool.query(
            'INSERT INTO users (username, passwordhash, fullname, role) VALUES ($1, $2, $3, $4)',
            [username, hash, fullName, 'customer']
        );

        res.status(201).json({ success: true, message: 'ثبت‌نام با موفقیت انجام شد.' });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'خطا در ثبت‌نام کاربر.' });
    }
});

// ورود
router.post('/login', async (req, res) => {
    try {
        const { username, password } = req.body;

        if (!username || !password) {
            return res.status(400).json({ message: 'نام کاربری و رمز عبور را وارد کنید.' });
        }

        const result = await pool.query(
            'SELECT userid, username, passwordhash, fullname, role FROM users WHERE username = $1',
            [username]
        );

        if (result.rows.length === 0) {
            return res.status(401).json({ message: 'نام کاربری یا رمز عبور اشتباه است.' });
        }

        const user = result.rows[0];
        const ok = await bcrypt.compare(password, user.passwordhash);
        if (!ok) {
            return res.status(401).json({ message: 'نام کاربری یا رمز عبور اشتباه است.' });
        }

        req.session.user = {
            id: user.userid,
            username: user.username,
            fullName: user.fullname,
            role: user.role || 'customer'
        };

        res.json({
            success: true,
            message: 'ورود موفقیت‌آمیز بود.',
            role: user.role || 'customer'
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'خطا در ورود به حساب کاربری.' });
    }
});

// بررسی وضعیت ورود
router.get('/me', (req, res) => {
    if (!req.session.user) {
        return res.status(401).json({ loggedIn: false, message: 'کاربر وارد حساب نشده است.' });
    }
    res.json({ loggedIn: true, user: req.session.user });
});

// خروج
router.post('/logout', (req, res) => {
    req.session.destroy(() => {
        res.clearCookie('connect.sid');
        res.json({ success: true, message: 'با موفقیت خارج شدید.' });
    });
});

// لیست کاربران (فقط مدیر)
router.get('/users', async (req, res) => {
    try {
        if (!req.session.user || req.session.user.role !== 'admin') {
            return res.status(403).json({ message: 'دسترسی غیرمجاز.' });
        }

        const result = await pool.query(
            'SELECT userid, username, fullname, role FROM users ORDER BY userid'
        );
        res.json(result.rows);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'خطا در دریافت کاربران.' });
    }
});

module.exports = router;