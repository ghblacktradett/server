import {
  mysqlTable,
  varchar,
  decimal,
  boolean,
  int,
  mysqlEnum,
  timestamp
} from 'drizzle-orm/mysql-core';
import { users } from '../../user/schemas/users';

export const PROPERTY_TYPE_VALUES = [
  'apartment_in_new_building',
  'apartment_in_secondary_building',
  'house',
  'house_with_land_plot',
  'land_plot',
  'other'
];

export const propertyTypeEnum = mysqlEnum(
  'propertyType',
  PROPERTY_TYPE_VALUES as [string, ...string[]]
);

export const mortgageProfiles = mysqlTable('MortgageProfile', {
  id: int('id').primaryKey().autoincrement(),
  userId: varchar('userId', { length: 255 })
    .notNull()
    .references(() => users.tgId, { onDelete: 'cascade' }),
  propertyPrice: decimal('propertyPrice', { precision: 12, scale: 2 })
    .notNull()
    .$type<number>(),
  propertyType: propertyTypeEnum.notNull(),
  downPaymentAmount: decimal('downPaymentAmount', { precision: 12, scale: 2 })
    .notNull()
    .$type<number>(),
  matCapitalAmount: decimal('matCapitalAmount', {
    precision: 12,
    scale: 2
  }).$type<number | null>(),
  matCapitalIncluded: boolean('matCapitalIncluded').notNull().default(false),
  mortgageTermYears: int('mortgageTermYears').notNull(),
  interestRate: decimal('interestRate', { precision: 5, scale: 2 })
    .notNull()
    .$type<number>(),
  createdAt: timestamp('createdAt').defaultNow().notNull(),
  updatedAt: timestamp('updatedAt').defaultNow().onUpdateNow().notNull()
});
