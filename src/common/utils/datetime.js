// lib/datetime.js
const dayjs = require('dayjs');
const utc = require('dayjs/plugin/utc');
const timezone = require('dayjs/plugin/timezone');
dayjs.extend(utc);
dayjs.extend(timezone);

const IST_TZ = 'Asia/Kolkata';

// Use when your app needs "now" as an IST-labeled Date object to pass
// into Prisma explicitly (e.g. bulk inserts where @default(now()) is
// bypassed, such as createMany).
function nowIST() {
  return dayjs().tz(IST_TZ).toDate();
}

// Parses a client-supplied value with no offset (e.g. "2026-09-15 14:30")
// as IST wall-clock and returns a Date safe to hand to Prisma.
function parseAsIST(input) {
  return dayjs.tz(input, IST_TZ).toDate();
}

// Formats a value read back from the DB for display/logging.
function formatIST(dbValue, fmt = 'YYYY-MM-DD HH:mm:ss') {
  return dayjs(dbValue).tz(IST_TZ).format(fmt);
}

module.exports = { IST_TZ, nowIST, parseAsIST, formatIST };