const { PrismaClient } = require('@prisma/client');
let prisma = new PrismaClient();
const MPIN_HISTORY_LIMIT = 3;

function setPrismaClient(client) {
  prisma = client;
}

function getPrisma() {
  return prisma;
}


/**
 * Generic findFirst — one function for any Prisma model, so you don't
 * need userService.findUserByX / findInstitutionByY duplicated per model.
 *
 * @param {string} table   - Prisma model name, e.g. "user", "institution"
 * @param {object} where   - Prisma where-clause object, e.g. { mobileNumber }
 * @param {object} [options] - any other findFirst options: select, include, orderBy
 */

async function findFirst(table, where, options = {}, client = prisma) {
  const model = client[table];
  if (!model || typeof model.findFirst !== 'function') {
    throw new Error(`findFirst: unknown table ${table}`);
  }
  return await model.findFirst({ where, ...options });
}

async function findAll(table, where, options = {}, client = prisma) {
  const model = client[table];
  if (!model || typeof model.findFirst !== 'function') {
    throw new Error(`findFirst: unknown table ${table}`);
  }
  return await model.findMany({ where, ...options });
}

async function create(table, data, options = {}, client = prisma) {
  const model = client[table];
  if (!model || typeof model.create !== 'function') {
    throw new Error(`create: unknown table ${table}`);
  }
  return await model.create({ data: data, ...options });
}
async function createMany(table, data, options = {}, client = prisma) {
  const model = client[table];
  if (!model || typeof model.createMany !== 'function') {
    throw new Error(`createMany: unknown table ${table}`);
  }
  return await model.createMany({ data, ...options });
}
 

async function update(table, where, data, options = {}, client = prisma) {
  const model = client[table];
  if (!model || typeof model.update !== 'function') {
    throw new Error(`update: unknown table ${table}`);
  }
  return await model.update({ where, data: data, ...options });
}

async function updateMany(table, where, data, options = {}, client = prisma) {
  const model = client[table];
  if (!model || typeof model.updateMany !== 'function') {
    throw new Error(`updateMany: unknown table ${table}`);
  }
  return model.updateMany({ where, data, ...options });
} 

async function count(table, where, options = {}, client = prisma) {
  const model = client[table];
  if (!model || typeof model.count !== 'function') {
    throw new Error(`count: unknown table ${table}`);
  }
  return model.count({ where, ...options });
}
async function remove(table, where, client = prisma) {
  const model = client[table];

  if (!model || typeof model.delete !== 'function') {
    throw new Error(`delete: unknown table ${table}`);
  }

  return await model.delete({
    where,
  });
}
module.exports = {
  findFirst,
  findAll,
  create,
  createMany,
  update,
  updateMany,
  count,
  setPrismaClient,
  getPrisma,
  remove
};