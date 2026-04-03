import { connectRabbitMQ } from "../../src/config/rabbitmq.js";

const startConsumer = async () => {
  const channel = await connectRabbitMQ();
  const exchange = "orders_exchange";

  await channel.assertExchange(exchange, "fanout", { durable: true });

  const q = await channel.assertQueue("", { exclusive: true });
  channel.bindQueue(q.queue, exchange, "");

  channel.consume(q.queue, (msg) => {
    if (msg.content) {
      const event = JSON.parse(msg.content.toString());
      console.log("Notification received:", event);
    }
  }, { noAck: true });
};

startConsumer();