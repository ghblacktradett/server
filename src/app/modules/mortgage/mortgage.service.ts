import { Injectable, Inject, Logger } from '@nestjs/common';
import { InjectQueue } from '@nestjs/bull';
import { Queue } from 'bull';
import { CACHE_MANAGER } from '@nestjs/cache-manager';
import { Cache } from 'cache-manager';
import { MySql2Database } from 'drizzle-orm/mysql2';
import { CalculationResult } from './mortgage.worker';
import { MortgageProfileRepository } from './repositories/mortgageProfile.repository';
import { MortgageCalculationRepository } from './repositories/mortgageCalculation.repository';
import { CreateMortgageProfileDto } from './dto/createMortgageProfile.dto';
import {
  AsyncResult,
  err,
  ok,
  SimpleException
} from '../../../common/result.type';
import { ERROR_CODES } from '../../../common/errorCodes.type';
import {
  MortgageProfileResponse,
  MortgageServiceUseCase
} from './interfaces/mortgageService.interface';
import { generateCacheKeyUtil } from './utils/generateCacheKey.util';

@Injectable()
export class MortgageService implements MortgageServiceUseCase {
  private readonly logger = new Logger(MortgageService.name);

  constructor(
    @Inject('DATABASE') private db: MySql2Database<Record<string, never>>,
    private profileRepo: MortgageProfileRepository,
    private calculationRepo: MortgageCalculationRepository,
    @InjectQueue('mortgage') private mortgageQueue: Queue,
    @Inject(CACHE_MANAGER) private cacheManager: Cache
  ) {}

  async createMortgageProfile(
    dto: CreateMortgageProfileDto,
    userId: string
  ): AsyncResult<{ id: number }, SimpleException> {
    const cacheKey = generateCacheKeyUtil(dto);
    let cached: (CalculationResult & { profileId?: number }) | null | undefined;
    try {
      cached = await this.cacheManager.get(cacheKey);
    } catch (err) {
      this.logger.error(ERROR_CODES.CACHE_ERROR, err);
    }

    try {
      const result = await this.db.transaction(async trx => {
        const profileRes = await this.profileRepo.create(dto, userId, trx);

        if (profileRes.isErr()) {
          throw new Error(profileRes.getError().message);
        }

        const profileId = profileRes.getValue().id;

        let calculationData: CalculationResult;
        if (cached && cached.profileId) {
          calculationData = cached;
        } else {
          const job = await this.mortgageQueue.add('calculate', {
            propertyPrice: dto.propertyPrice,
            downPaymentAmount: dto.downPaymentAmount,
            matCapitalAmount: dto.matCapitalAmount,
            matCapitalIncluded: dto.matCapitalIncluded,
            mortgageTermYears: dto.mortgageTermYears,
            interestRate: dto.interestRate
          });
          calculationData = await job.finished();
        }

        const calcRes = await this.calculationRepo.create(
          userId,
          profileId,
          calculationData,
          trx
        );

        if (calcRes.isErr()) {
          throw new Error(calcRes.getError().message);
        }

        if (!cached?.profileId) {
          try {
            await this.cacheManager.set(
              cacheKey,
              { ...calculationData, profileId },
              3600000
            );
          } catch (err) {
            this.logger.debug(ERROR_CODES.CACHE_ERROR, err);
          }
        }
        return { id: profileId };
      });
      return ok(result);
    } catch (error) {
      this.logger.debug(ERROR_CODES.TRANSACTION_ERROR, error);
      return err(ERROR_CODES.TRANSACTION_ERROR);
    }
  }

  async getMortgageProfile(
    profileId: number,
    userId: string
  ): AsyncResult<MortgageProfileResponse, SimpleException> {
    const profileRes = await this.profileRepo.findByIdAndUserId(
      profileId,
      userId
    );

    if (profileRes.isErr()) {
      return err(profileRes.getError());
    }

    const calcRes = await this.calculationRepo.findByProfileId(profileId);

    if (calcRes.isErr()) {
      return err(calcRes.getError());
    }

    const calculation = calcRes.getValue();
    return ok({
      monthlyPayment: calculation.monthlyPayment,
      totalPayment: calculation.totalPayment,
      totalOverpaymentAmount: calculation.totalOverpaymentAmount,
      possibleTaxDeduction: calculation.possibleTaxDeduction,
      savingsDueMotherCapital: calculation.savingsDueMotherCapital,
      recommendedIncome: calculation.recommendedIncome,
      mortgagePaymentSchedule: JSON.parse(calculation.paymentSchedule)
    });
  }
}
