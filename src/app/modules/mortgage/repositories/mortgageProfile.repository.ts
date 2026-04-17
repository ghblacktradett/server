import { Inject, Injectable } from '@nestjs/common';
import { MySql2Database } from 'drizzle-orm/mysql2';
import { eq, and, InferInsertModel } from 'drizzle-orm';
import { CreateMortgageProfileDto } from '../dto/createMortgageProfile.dto';
import {
  AsyncResult,
  err,
  ok,
  SimpleException
} from '../../../../common/result.type';
import { mortgageProfiles } from '../schema/mortgageProfile';
import { ERROR_CODES } from '../../../../common/errorCodes.type';
import { DrizzleTransaction } from '../../../../common/transaction.types';

@Injectable()
export class MortgageProfileRepository {
  constructor(
    @Inject('DATABASE') private db: MySql2Database<Record<string, never>>
  ) {}

  async create(
    dto: CreateMortgageProfileDto,
    userId: string,
    trx?: DrizzleTransaction
  ): AsyncResult<{ id: number }, SimpleException> {
    const executor = trx || this.db;
    try {
      const values: InferInsertModel<typeof mortgageProfiles> = {
        userId: userId,
        propertyPrice: dto.propertyPrice,
        propertyType: dto.propertyType,
        downPaymentAmount: dto.downPaymentAmount,
        matCapitalAmount: dto.matCapitalAmount ?? null,
        matCapitalIncluded: dto.matCapitalIncluded,
        mortgageTermYears: dto.mortgageTermYears,
        interestRate: dto.interestRate
      };

      const [result] = await executor
        .insert(mortgageProfiles)
        .values(values)
        .$returningId();
      return ok({ id: result.id });
    } catch (error) {
      console.error(ERROR_CODES.DATABASE_ERROR, error);
      return err(ERROR_CODES.DATABASE_ERROR);
    }
  }

  async findByIdAndUserId(
    profileId: number,
    userId: string
  ): AsyncResult<any, SimpleException> {
    try {
      const profile = await this.db
        .select()
        .from(mortgageProfiles)
        .where(
          and(
            eq(mortgageProfiles.id, profileId),
            eq(mortgageProfiles.userId, userId)
          )
        )
        .then(rows => rows[0]);
      if (!profile) return err(ERROR_CODES.PROFILE_NOT_FOUND);
      return ok(profile);
    } catch (error) {
      console.error(ERROR_CODES.DATABASE_ERROR, error);
      return err(ERROR_CODES.DATABASE_ERROR);
    }
  }
}
