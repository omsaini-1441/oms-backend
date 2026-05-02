import Order from "./order.model.js";
import redisClient from "../../config/redis.js";

//~ CREATE ORDER
export const createOrder = async ({ userId, items }) => {
  const totalAmount = items.reduce(
    (acc, item) => acc + item.price * item.quantity,
    0,
  );

  const order = await Order.create({
    user: userId,
    items,
    totalAmount,
  });

  // Invalidate cached orders on new order
  await redisClient.del("orders:all");
  await redisClient.del(`orders:user:${userId}`);

  return order;
};

/**
 * Retrieves all orders for a specific user with caching.
 *
 * This function implements a caching strategy to optimize database queries:
 * - First checks Redis cache to avoid redundant database calls
 * - If not cached, queries the database and populates user details
 * - Caches the result in Redis for 60 seconds to reduce database load
 *
 * Why caching is used:
 * - Reduces database queries for frequently accessed user orders
 * - Improves API response time for repeated requests
 * - Decreases server load during peak traffic
 * - Provides faster data retrieval for users checking their order history
 *
 * @async
 * @param {string} userId - The unique identifier of the user
 * @returns {Promise<Array>} Array of order objects with populated user details (name, email)
 * @throws {Error} If database query or Redis operations fail
 *
 * @example
 * const orders = await getOrdersByUser('user123');
 *  Returns: [{ _id, items, total, user: { name, email }, ... }]
 */
//~ GET ORDERS BY USER
export const getOrdersByUser = async (userId) => {
  const cacheKey = `orders:user:${userId}`;
  const cached = await redisClient.get(cacheKey);

  if (cached) {
    return JSON.parse(cached);
  }

  const orders = await Order.find({ user: userId }).populate(
    "user",
    "name email",
  );
  await redisClient.set(cacheKey, JSON.stringify(orders), { EX: 60 }); // cache 60s
  return orders;
};

//~ GET ALL ORDERS with pagination
export const getAllOrders = async ({ page = 1, limit = 10 } = {}) => {
  const cacheKey = `orders:all:${page}:${limit}`;
  const cached = await redisClient.get(cacheKey);

  if (cached) {
    return JSON.parse(cached);
  }

  const skip = (page - 1) * limit;
  const orders = await Order.find()
    .populate("user", "name email")
    .skip(skip)
    .limit(limit);
  await redisClient.set(cacheKey, JSON.stringify(orders), { EX: 60 }); // cache 60s
  return orders;
};

/**
 * Update order status.
 */
export const updateOrderStatus = async (orderId, status) => {
  const allowed = ["pending", "processed", "shipped", "delivered", "cancelled"];
  if (!allowed.includes(status)) {
    throw new Error("Invalid order status");
  }
  const order = await Order.findByIdAndUpdate(orderId, { status }, { new: true });
  // Invalidate caches
  await redisClient.del("orders:all");
  if (order && order.user) {
    await redisClient.del(`orders:user:${order.user}`);
  }
  return order;
};

/**
 * Delete an order (admin only).
 */
export const deleteOrder = async (orderId) => {
  const order = await Order.findByIdAndDelete(orderId);
  // Invalidate caches
  await redisClient.del("orders:all");
  if (order && order.user) {
    await redisClient.del(`orders:user:${order.user}`);
  }
  return order;
};
