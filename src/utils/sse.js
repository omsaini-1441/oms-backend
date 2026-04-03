const clients = [];

export const addClient = (res) => {
  clients.push(res);
};

export const removeClient = (res) => {
  const index = clients.indexOf(res);
  if (index !== -1) {
    clients.splice(index, 1);
  }
};

export const sendEventToAll = (data) => {
  clients.forEach((client) => {
    client.write(`data: ${JSON.stringify(data)}\n\n`);
  });
};