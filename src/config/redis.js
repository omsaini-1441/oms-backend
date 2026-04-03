import { createClient } from "redis";

export const redisClient = createClient({
  url: process.env.REDIS_URL,
});

export const redisSubscriber = createClient({
  url: process.env.REDIS_URL,
});

redisClient.on("error", (err) => console.log("Redis Client Error", err));
redisClient.on("connect", () => console.log("Redis connected"));

redisSubscriber.on("error", (err) =>
  console.log("Redis Subscriber Error", err),
);
redisSubscriber.on("connect", () => console.log("Redis Subscriber connected"));

await redisClient.connect();
await redisSubscriber.connect();

export default redisClient;