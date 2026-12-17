import 'dotenv/config';
import { PrismaClient } from '@prisma/client';
import { PrismaPg } from '@prisma/adapter-pg';

const databaseUrl = process.env.DATABASE_URL?.trim();

if (!databaseUrl) {
  throw new Error('DATABASE_URL is required to connect to PostgreSQL.');
}

const adapter = new PrismaPg({
  connectionString: databaseUrl,
});

const globalPrisma = new PrismaClient({ adapter });

export default globalPrisma;