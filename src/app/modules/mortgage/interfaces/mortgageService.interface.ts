import { CreateMortgageProfileDto } from '../dto/createMortgageProfile.dto';
import { AsyncResult, SimpleException } from '../../../../common/result.type';
import { MortgagePaymentSchedule } from './mortgagePayment.interface';

export interface MortgageProfileResponse {
  monthlyPayment: string;
  totalPayment: string;
  totalOverpaymentAmount: string;
  possibleTaxDeduction: string;
  savingsDueMotherCapital: string;
  recommendedIncome: string;
  mortgagePaymentSchedule: MortgagePaymentSchedule;
}

export interface MortgageServiceUseCase {
  createMortgageProfile(
    dto: CreateMortgageProfileDto,
    userId: string
  ): AsyncResult<{ id: number }, SimpleException>;

  getMortgageProfile(
    profileId: number,
    userId: string
  ): AsyncResult<MortgageProfileResponse, SimpleException>;
}

export const MortgageServiceUseCase = Symbol.for('MortgageServiceUseCase');
