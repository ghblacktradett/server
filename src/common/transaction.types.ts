import { MySql2Database } from 'drizzle-orm/mysql2';

type YourDatabase = MySql2Database<Record<string, never>>;

export type DrizzleTransaction = Parameters<
  Parameters<YourDatabase['transaction']>[0]
>[0];
