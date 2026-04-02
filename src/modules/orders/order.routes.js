import express from "express";
import { createOrderController, getOrdersController } from "./order.controller.js";

/**
 * @swagger
 * tags:
 *   name: Orders
 *   description: Orders management endpoints
 */

/**
 * @swagger
 * /api/orders:
 *   post:
 *     summary: Create a new order
 *     tags: [Orders]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - userId
 *               - items
 *             properties:
 *               userId:
 *                 type: string
 *                 example: 63f8d8f0c8c8b5a5b7f1a2e3
 *               items:
 *                 type: array
 *                 items:
 *                   type: object
 *                   properties:
 *                     productName:
 *                       type: string
 *                       example: "Laptop"
 *                     quantity:
 *                       type: number
 *                       example: 2
 *                     price:
 *                       type: number
 *                       example: 1200
 *     responses:
 *       201:
 *         description: Order created successfully
 */

/**
 * @swagger
 * /api/orders:
 *   get:
 *     summary: Get all orders or orders by user
 *     tags: [Orders]
 *     parameters:
 *       - in: query
 *         name: userId
 *         schema:
 *           type: string
 *         required: false
 *         description: Filter orders by user ID
 *     responses:
 *       200:
 *         description: List of orders
 */

const router = express.Router();

router.post("/", createOrderController);
router.get("/", getOrdersController);

export default router;