import {
  mysqlTable,
  varchar,
  decimal,
  int,
  timestamp,
  longtext
} from 'drizzle-orm/mysql-core';
import { users } from '../../user/schemas/users';
import { mortgageProfiles } from './mortgageProfile';

export const mortgageCalculations = mysqlTable('MortgageCalculation', {
  id: int('id').primaryKey().autoincrement(),
  userId: varchar('userId', { length: 255 })
    .notNull()
    .references(() => users.tgId, { onDelete: 'cascade' }),
  mortgageProfileId: int('mortgageProfileId')
    .notNull()
    .references(() => mortgageProfiles.id, { onDelete: 'cascade' }),
  monthlyPayment: decimal('monthlyPayment', { precision: 12, scale: 2 })
    .notNull()
    .$type<number>(),
  totalPayment: decimal('totalPayment', { precision: 12, scale: 2 })
    .notNull()
    .$type<number>(),
  totalOverpaymentAmount: decimal('totalOverpaymentAmount', {
    precision: 12,
    scale: 2
  })
    .notNull()
    .$type<number>(),
  possibleTaxDeduction: decimal('possibleTaxDeduction', {
    precision: 12,
    scale: 2
  })
    .notNull()
    .$type<number>(),
  savingsDueMotherCapital: decimal('savingsDueMotherCapital', {
    precision: 12,
    scale: 2
  })
    .notNull()
    .$type<number>(),
  recommendedIncome: decimal('recommendedIncome', { precision: 12, scale: 2 })
    .notNull()
    .$type<number>(),
  paymentSchedule: longtext('paymentSchedule').notNull(),
  createdAt: timestamp('createdAt').defaultNow().notNull()
});
