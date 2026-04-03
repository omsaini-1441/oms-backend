import { createOrder, getOrdersByUser, getAllOrders } from "./order.service.js";
import { addClient, removeClient } from "../../utils/sse.js";
import { redisClient } from "../../config/redis.js";
import { getChannel } from "../../config/rabbitmq.js";

export const createOrderController = async (req, res) => {
  try {
    const userId = req.body.userId;
    const items = req.body.items;

    const order = await createOrder({ userId, items });

    // Publish to RabbitMQ
    const channel = getChannel();
    const exchange = "orders_exchange";
    await channel.assertExchange(exchange, "fanout", { durable: true });
    channel.publish(exchange, "", Buffer.from(JSON.stringify({ type: "NEW_ORDER", data: order })));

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

export const streamOrders = (req, res) => {
  res.setHeader("Content-Type", "text/event-stream");
  res.setHeader("Cache-Control", "no-cache");
  res.setHeader("Connection", "keep-alive");

  res.flushHeaders();

  addClient(res);

  req.on("close", () => {
    removeClient(res);
  });
};