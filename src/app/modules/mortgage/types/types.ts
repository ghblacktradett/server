import { InferInsertModel } from 'drizzle-orm';
import { mortgageCalculations } from '../schema/mortgageCalculation';

export type InsertMortgageCalculation = InferInsertModel<
  typeof mortgageCalculations
>;
