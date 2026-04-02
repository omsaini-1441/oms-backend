import Order from "./order.model.js";

export const createOrder = async ({ userId, items }) => {
  const totalAmount = items.reduce((acc, item) => acc + item.price * item.quantity, 0);

  const order = await Order.create({
    user: userId,
    items,
    totalAmount,
  });

  return order;
};

export const getOrdersByUser = async (userId) => {
  return await Order.find({ user: userId }).populate("user", "name email");
};

export const getAllOrders = async () => {
  return await Order.find().populate("user", "name email");
};