import { createOrder, getOrdersByUser, getAllOrders } from "./order.service.js";

export const createOrderController = async (req, res) => {
  try {
    const userId = req.body.userId; // later replace with auth middleware
    const items = req.body.items;

    const order = await createOrder({ userId, items });
    res.status(201).json(order);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
};

export const getOrdersController = async (req, res) => {
  try {
    const userId = req.query.userId;
    let orders;

    if (userId) {
      orders = await getOrdersByUser(userId);
    } else {
      orders = await getAllOrders();
    }

    res.status(200).json(orders);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
};