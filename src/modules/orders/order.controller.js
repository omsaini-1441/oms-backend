import {
  createOrder,
  getOrdersByUser,
  getAllOrders,
  updateOrderStatus,
  deleteOrder,
} from "./order.service.js";
import { protect } from "../../middleware/authMiddleware.js";

export const createOrderController = async (req, res) => {
  try {
    const userId = req.user._id;
    const items = req.body.items;

    const order = await createOrder({ userId, items });
    res.status(201).json(order);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
};

export const getOrdersController = async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    let orders;

    if (req.user.role === "admin" && req.query.userId) {
      // Admin can filter by any userId
      orders = await getOrdersByUser(req.query.userId);
    } else if (req.user.role === "admin") {
      // Admin can list all orders with pagination
      orders = await getAllOrders({ page, limit });
    } else {
      // Regular user gets own orders
      orders = await getOrdersByUser(req.user._id);
    }

    res.status(200).json(orders);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
};

export const updateOrderController = async (req, res) => {
  try {
    const { status } = req.body;
    const { id } = req.params;
    const order = await updateOrderStatus(id, status);
    res.status(200).json(order);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
};

export const deleteOrderController = async (req, res) => {
  try {
    const { id } = req.params;
    await deleteOrder(id);
    res.status(204).send();
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
};