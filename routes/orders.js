const express = require('express');
const router = express.Router();
const { pool } = require('../db');

// ثبت سفارش جدید
router.post('/', async (req, res) => {
    const client = await pool.connect();

    try {
        const { FullName, Phone, Address, FoodID, Quantity } = req.body;

        if (
            !FullName ||
            !Phone ||
            !Address ||
            !FoodID ||
            !Quantity ||
            Number(Quantity) < 1 ||
            !Number.isInteger(Number(Quantity))
        ) {
            client.release();
            return res.status(400).json({
                success: false,
                message: 'اطلاعات سفارش کامل نیست.'
            });
        }

        await client.query('BEGIN');

        const foodResult = await client.query(
            `SELECT foodid, foodname, price
             FROM foods
             WHERE foodid = $1 AND isavailable = TRUE`,
            [Number(FoodID)]
        );

        if (foodResult.rows.length === 0) {
            await client.query('ROLLBACK');
            client.release();
            return res.status(400).json({
                success: false,
                message: 'غذای انتخاب شده موجود نیست.'
            });
        }

        const food = foodResult.rows[0];
        const total = Number(food.price) * Number(Quantity);

        const customerResult = await client.query(
            `INSERT INTO customers (fullname, phone, address)
             VALUES ($1, $2, $3)
             RETURNING customerid`,
            [FullName, Phone, Address]
        );

        const customerID = customerResult.rows[0].customerid;

        const orderResult = await client.query(
            `INSERT INTO orders
                (customerid, orderdata, totalamount, orderstatus, delieveryaddress)
             VALUES ($1, NOW(), $2, $3, $4)
             RETURNING orderid`,
            [customerID, total, 'در انتظار تأیید', Address]
        );

        const orderID = orderResult.rows[0].orderid;

        await client.query(
            `INSERT INTO orderitems (orderid, foodid, quantity, unitprice)
             VALUES ($1, $2, $3, $4)`,
            [orderID, Number(FoodID), Number(Quantity), food.price]
        );

        await client.query('COMMIT');
        client.release();

        res.status(201).json({
            success: true,
            message: 'سفارش شما با موفقیت ثبت شد.',
            OrderID: orderID,
            TotalAmount: total
        });

    } catch (error) {
        try {
            await client.query('ROLLBACK');
        } catch (rollbackError) {
            console.error(rollbackError);
        }
        client.release();
        console.error(error);

        res.status(500).json({
            success: false,
            message: 'ثبت سفارش با خطا مواجه شد.'
        });
    }
});

// لیست همه سفارش‌ها (برای مدیر و کارمند)
router.get('/', async (req, res) => {
    try {
        const result = await pool.query(`
            SELECT
                o.orderid AS id,
                c.fullname AS customer_name,
                c.phone AS customer_phone,
                o.delieveryaddress AS address,
                o.totalamount AS total,
                o.orderstatus AS status,
                o.orderdata AS order_date
            FROM orders o
            INNER JOIN customers c ON o.customerid = c.customerid
            ORDER BY o.orderid DESC
        `);

        res.json(result.rows);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'خطا در دریافت سفارش‌ها.' });
    }
});

// تغییر وضعیت سفارش (برای کارمند)
router.patch('/:id/status', async (req, res) => {
    try {
        const id = Number(req.params.id);
        const status = req.body.status;

        if (!id || !status) {
            return res.status(400).json({ message: 'اطلاعات ناقص است.' });
        }

        await pool.query(
            'UPDATE orders SET orderstatus = $1 WHERE orderid = $2',
            [status, id]
        );

        res.json({ success: true });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'خطا در تغییر وضعیت سفارش.' });
    }
});

// پیگیری سفارش
router.post('/track', async (req, res) => {
    try {
        const OrderID = Number(req.body.OrderID);
        const Phone = req.body.Phone;

        if (OrderID < 1) {
            return res.status(400).json({
                success: false,
                message: 'Invalid order ID'
            });
        }

        if (!Phone) {
            return res.status(400).json({
                success: false,
                message: 'Phone is required'
            });
        }

        const result = await pool.query(
            `SELECT
                o.orderid AS "OrderID",
                o.orderstatus AS "OrderStatus",
                o.orderdata AS "OrderData",
                o.totalamount AS "TotalAmount",
                f.foodname AS "FoodName",
                oi.quantity AS "Quantity"
             FROM orders o
             INNER JOIN customers c ON o.customerid = c.customerid
             INNER JOIN orderitems oi ON o.orderid = oi.orderid
             INNER JOIN foods f ON oi.foodid = f.foodid
             WHERE o.orderid = $1 AND c.phone = $2`,
            [OrderID, Phone]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({
                success: false,
                message: 'Order not found'
            });
        }

        res.json({
            success: true,
            order: result.rows[0]
        });

    } catch (error) {
        console.error(error);
        res.status(500).json({
            success: false,
            message: 'Tracking failed'
        });
    }
});

module.exports = router;