const { createClient } = require('redis');

const client = createClient({
  url: process.env.REDIS_URL,
  disableOfflineQueue: true,
  socket: {
    reconnectStrategy: (retries) => Math.min(retries * 100, 3000)
  }
});

client.on('error', (error) => console.error('[placement-service] Redis error:', error.message));
client.connect().catch((error) => console.error('[placement-service] Redis connection failed:', error.message));

module.exports = client;
