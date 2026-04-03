import { connectRabbitMQ } from "./config/rabbitmq.js";

const startNotificationsService = async () => {
  const channel = await connectRabbitMQ();
  const exchange = "orders_exchange";

  await channel.assertExchange(exchange, "fanout", { durable: true });

  // Temporary exclusive queue
  const q = await channel.assertQueue("", { exclusive: true });
  await channel.bindQueue(q.queue, exchange, "");

  channel.consume(
    q.queue,
    (msg) => {
      if (msg.content) {
        const event = JSON.parse(msg.content.toString());
        console.log("📣 Notification received:", event);

        // Here you could integrate email / push notifications
        // Example: sendEmail(event.data.user, "New order received", ...)
      }
    },
    { noAck: true }
  );

  console.log("Notifications microservice is listening for order events...");
};

startNotificationsService();