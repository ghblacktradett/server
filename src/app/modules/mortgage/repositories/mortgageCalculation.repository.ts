import { Inject, Injectable } from '@nestjs/common';
import { MySql2Database } from 'drizzle-orm/mysql2';
import { eq } from 'drizzle-orm';
import { CalculationResult } from '../mortgage.worker';
import {
  AsyncResult,
  err,
  ok,
  SimpleException
} from '../../../../common/result.type';
import { mortgageCalculations } from '../schema/mortgageCalculation';
import { ERROR_CODES } from '../../../../common/errorCodes.type';
import { DrizzleTransaction } from '../../../../common/transaction.types';
import { InsertMortgageCalculation } from '../types/types';

@Injectable()
export class MortgageCalculationRepository {
  constructor(
    @Inject('DATABASE') private db: MySql2Database<Record<string, never>>
  ) {}

  async create(
    userId: string,
    mortgageProfileId: number,
    calculationData: CalculationResult,
    trx?: DrizzleTransaction
  ): AsyncResult<{ id: number }, SimpleException> {
    const executor = trx || this.db;
    try {
      const values: InsertMortgageCalculation = {
        userId,
        mortgageProfileId,
        monthlyPayment: calculationData.monthlyPayment,
        totalPayment: calculationData.totalPayment,
        totalOverpaymentAmount: calculationData.totalOverpaymentAmount,
        possibleTaxDeduction: calculationData.possibleTaxDeduction,
        savingsDueMotherCapital: calculationData.savingsDueMotherCapital,
        recommendedIncome: calculationData.recommendedIncome,
        paymentSchedule: JSON.stringify(calculationData.paymentSchedule)
      };

      const [result] = await executor
        .insert(mortgageCalculations)
        .values(values)
        .$returningId();
      return ok({ id: result.id });
    } catch (error) {
      console.error(ERROR_CODES.DATABASE_ERROR, error);
      return err(ERROR_CODES.DATABASE_ERROR);
    }
  }

  async findByProfileId(profileId: number): AsyncResult<any, SimpleException> {
    try {
      const calculation = await this.db
        .select()
        .from(mortgageCalculations)
        .where(eq(mortgageCalculations.mortgageProfileId, profileId))
        .then(rows => rows[0]);
      if (!calculation) return err(ERROR_CODES.CALCULATION_NOT_READY);
      return ok(calculation);
    } catch (error) {
      console.error(ERROR_CODES.DATABASE_ERROR, error);
      return err(ERROR_CODES.DATABASE_ERROR);
    }
  }
}
