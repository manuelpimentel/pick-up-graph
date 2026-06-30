import 'reflect-metadata';
import { DataSource } from 'typeorm';

// Standalone DataSource for the TypeORM CLI (migration generate/run/revert).
// The running app configures its own connection in app.module.ts.
export default new DataSource({
  type: 'postgres',
  url: process.env.DATABASE_URL,
  entities: ['src/**/*.orm-entity.ts'],
  migrations: ['src/migrations/*.ts'],
});
