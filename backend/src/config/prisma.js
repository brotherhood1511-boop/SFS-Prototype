// ============================================================================
// prisma.js
//
// Exports one shared PrismaClient instance for the whole app to use. Prisma
// itself recommends this pattern (a single client, reused everywhere)
// instead of creating a new PrismaClient() in every file -- each instance
// opens its own pool of database connections, so creating many of them for
// no reason wastes resources and can even exhaust SQLite's connection
// limit under load.
// ============================================================================

const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

module.exports = prisma;
