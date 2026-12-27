const express = require('express');
const router = express.Router();
const { pool } = require('../db');
function requireAdmin(req, res, next) {
    if (!req.session.user || req.session.user.role !== 'admin') {
        return res.status(403).json({ message: 'دسترسی غیرمجاز. فقط مدیر می‌تواند.' });
    }
    next();
}

// 1. دریافت لیست تمام غذاها
router.get('/', async (req, res) => {
    try {
        const result = await pool.query(
            `SELECT foodid AS "FoodID",
                    foodname AS "FoodName",
                    description AS "Description",
                    price AS "Price",
                    imageurl AS "ImageURL",
                    categoryid AS "CategoryID",
                    isavailable AS "IsAvailable"
             FROM foods`
        );

        res.json(result.rows);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'خطا در دریافت غذاها' });
    }
});

// 2. دریافت یک غذای مشخص با شناسه
router.get('/:id', async (req, res) => {
    try {
        const result = await pool.query(
            `SELECT foodid AS "FoodID",
                    foodname AS "FoodName",
                    description AS "Description",
                    price AS "Price",
                    imageurl AS "ImageURL",
                    categoryid AS "CategoryID",
                    isavailable AS "IsAvailable"
             FROM foods
             WHERE foodid = $1`,
            [Number(req.params.id)]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({ message: 'غذا پیدا نشد' });
        }

        res.json(result.rows[0]);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'خطا در دریافت غذا' });
    }
});

// 3. ثبت غذای جدید
router.post('/', requireAdmin, async (req, res) => {
    try {
        const {
            FoodName,
            Description,
            Price,
            ImageURL,
            CategoryID,
            IsAvailable
        } = req.body;

        if (!FoodName || Price == null || CategoryID == null) {
            return res.status(400).json({
                message: 'نام غذا، قیمت و دسته‌بندی الزامی است'
            });
        }

        const result = await pool.query(
            `INSERT INTO foods
                (foodname, description, price, imageurl, categoryid, isavailable)
             VALUES ($1, $2, $3, $4, $5, $6)
             RETURNING
                foodid AS "FoodID",
                foodname AS "FoodName",
                description AS "Description",
                price AS "Price",
                imageurl AS "ImageURL",
                categoryid AS "CategoryID",
                isavailable AS "IsAvailable"`,
            [
                FoodName,
                Description || null,
                Price,
                ImageURL || null,
                CategoryID,
                IsAvailable ?? true
            ]
        );

        res.status(201).json(result.rows[0]);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'خطا در ثبت غذا' });
    }
});

// 4. ویرایش غذا
    router.put('/:id', requireAdmin, async (req, res) => {
    try {
        const {
            FoodName,
            Description,
            Price,
            ImageURL,
            CategoryID,
            IsAvailable
        } = req.body;

        const result = await pool.query(
            `UPDATE foods
             SET foodname = $1,
                 description = $2,
                 price = $3,
                 imageurl = $4,
                 categoryid = $5,
                 isavailable = $6
             WHERE foodid = $7
             RETURNING
                foodid AS "FoodID",
                foodname AS "FoodName",
                description AS "Description",
                price AS "Price",
                imageurl AS "ImageURL",
                categoryid AS "CategoryID",
                isavailable AS "IsAvailable"`,
            [
                FoodName,
                Description || null,
                Price,
                ImageURL || null,
                CategoryID,
                IsAvailable ?? true,
                Number(req.params.id)
            ]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({ message: 'غذا پیدا نشد' });
        }

        res.json(result.rows[0]);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'خطا در ویرایش غذا' });
    }
});

// 5. حذف غذا
    router.delete('/:id', requireAdmin, async (req, res) => {
    try {
        const result = await pool.query(
            `DELETE FROM foods
             WHERE foodid = $1
             RETURNING
                foodid AS "FoodID",
                foodname AS "FoodName",
                description AS "Description",
                price AS "Price",
                imageurl AS "ImageURL",
                categoryid AS "CategoryID",
                isavailable AS "IsAvailable"`,
            [Number(req.params.id)]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({ message: 'غذا پیدا نشد' });
        }

        res.json({
            message: 'غذا با موفقیت حذف شد',
            food: result.rows[0]
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'خطا در حذف غذا' });
    }
});

module.exports = router;
