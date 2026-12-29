require('module-alias/register');
require('dotenv/config');

const { PrismaClient } = require('@prisma/client');
const app = require('./app');
const connectRedis = require('@/config/redisserver');

const PORT = process.env.PORT || 3002;

const prisma = new PrismaClient();

async function start() {
  try {
    await prisma.$connect();
    await connectRedis();

    console.log('[jp campus] database connected');
    console.log('[jp campus] redis connected');

    app.listen(PORT, () => {
      console.log(`[jp campus] listening on :${PORT}`);
    });
  } catch (error) {
    console.error('[jp campus] startup failed:', error);
    process.exit(1);
  }
}

start();

module.exports = app;
