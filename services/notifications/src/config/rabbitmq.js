import amqplib from "amqplib";

let channel;

export const connectRabbitMQ = async () => {
  try {
    const connection = await amqplib.connect(process.env.RABBITMQ_URL || "amqp://localhost");
    channel = await connection.createChannel();
    console.log("Notifications RabbitMQ connected");
    return channel;
  } catch (err) {
    console.error("RabbitMQ connection error:", err);
    process.exit(1);
  }
};

export const getChannel = () => {
  if (!channel) throw new Error("RabbitMQ channel not initialized");
  return channel;
};