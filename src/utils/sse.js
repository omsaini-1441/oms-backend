import { redisSubscriber } from "../config/redis.js";

const clients = [];

export const addClient = (res) => {
  clients.push(res);
};

export const removeClient = (res) => {
  const index = clients.indexOf(res);
  if (index !== -1) clients.splice(index, 1);
};

export const sendEventToAll = (data) => {
  clients.forEach((client) => {
    client.write(`data: ${JSON.stringify(data)}\n\n`);
  });
};

// Subscribe to Redis channel
const CHANNEL = "orders";

redisSubscriber.subscribe(CHANNEL, (message) => {
  const event = JSON.parse(message);
  sendEventToAll(event);
});
