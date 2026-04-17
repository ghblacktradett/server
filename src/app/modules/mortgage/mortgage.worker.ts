import { Processor, Process } from '@nestjs/bull';
import { Job } from 'bull';
import { Injectable, Logger } from '@nestjs/common';
import { MortgagePaymentSchedule } from './interfaces/mortgagePayment.interface';
import Decimal from 'decimal.js';

Decimal.set({ precision: 20, rounding: Decimal.ROUND_HALF_UP });

export interface CalculationJobData {
  propertyPrice: number;
  downPaymentAmount: number;
  matCapitalAmount: number | null;
  matCapitalIncluded: boolean;
  mortgageTermYears: number;
  interestRate: number;
}

export interface CalculationResult {
  monthlyPayment: number;
  totalPayment: number;
  totalOverpaymentAmount: number;
  possibleTaxDeduction: number;
  savingsDueMotherCapital: number;
  recommendedIncome: number;
  paymentSchedule: MortgagePaymentSchedule;
}

@Injectable()
@Processor('mortgage')
export class MortgageWorker {
  private readonly logger = new Logger(MortgageWorker.name);

  @Process('calculate')
  public async process(
    job: Job<CalculationJobData>
  ): Promise<CalculationResult> {
    this.logger.debug(`Processing mortgage calculation job ${job.id}`);
    return this.calculate(job.data);
  }

  private calculate(data: CalculationJobData): CalculationResult {
    const {
      propertyPrice,
      downPaymentAmount,
      matCapitalAmount,
      matCapitalIncluded,
      mortgageTermYears,
      interestRate
    } = data;

    const matCap =
      matCapitalIncluded && matCapitalAmount ? matCapitalAmount : 0;

    const price = new Decimal(propertyPrice);
    const down = new Decimal(downPaymentAmount);
    const mat = new Decimal(matCap);
    const loanAmount = price.minus(down).minus(mat);

    const months = mortgageTermYears * 12;
    const monthlyRate = new Decimal(interestRate).div(12).div(100);

    let monthlyPayment: Decimal;

    if (monthlyRate.eq(0)) {
      monthlyPayment = loanAmount.div(months);
    } else {
      const factor = Decimal.pow(
        Decimal.add(new Decimal(1), monthlyRate),
        months
      );
      monthlyPayment = loanAmount
        .times(monthlyRate)
        .times(factor)
        .div(factor.minus(1));
    }

    const totalPayment = monthlyPayment.times(months);
    const overpayment = totalPayment.minus(loanAmount);

    const deductionProperty = Decimal.min(price, 2_000_000).times(0.13);
    const deductionInterest = Decimal.min(overpayment, 3_000_000).times(0.13);
    const taxDeduction = Decimal.min(deductionProperty, 260_000).plus(
      Decimal.min(deductionInterest, 390_000)
    );

    let savingsMC = new Decimal(0);

    if (matCapitalIncluded && matCapitalAmount) {
      const loanWithoutMC = price.minus(down);
      let monthlyPaymentWithoutMC: Decimal;

      if (monthlyRate.eq(0)) {
        monthlyPaymentWithoutMC = loanWithoutMC.div(months);
      } else {
        const factor = Decimal.pow(
          Decimal.add(new Decimal(1), monthlyRate),
          months
        );
        monthlyPaymentWithoutMC = loanWithoutMC
          .times(monthlyRate)
          .times(factor)
          .div(factor.minus(1));
      }

      const overpaymentWithoutMC = monthlyPaymentWithoutMC
        .times(months)
        .minus(loanWithoutMC);
      savingsMC = overpaymentWithoutMC.minus(overpayment);
    }

    const recommendedIncome = monthlyPayment.times(3);
    const schedule = this.generatePaymentSchedule(
      loanAmount,
      monthlyPayment,
      monthlyRate,
      months
    );

    const toNumber = (dec: Decimal) => parseFloat(dec.toFixed(2));

    return {
      monthlyPayment: toNumber(monthlyPayment),
      totalPayment: toNumber(totalPayment),
      totalOverpaymentAmount: toNumber(overpayment),
      possibleTaxDeduction: toNumber(taxDeduction),
      savingsDueMotherCapital: toNumber(savingsMC),
      recommendedIncome: toNumber(recommendedIncome),
      paymentSchedule: schedule
    };
  }

  private generatePaymentSchedule(
    loanAmount: Decimal,
    monthlyPayment: Decimal,
    monthlyRate: Decimal,
    months: number
  ): MortgagePaymentSchedule {
    let balance = loanAmount;
    const schedule: MortgagePaymentSchedule = {};

    for (let i = 1; i <= months; i++) {
      const interestPayment = balance.times(monthlyRate);
      const principalPayment = monthlyPayment.minus(interestPayment);
      balance = balance.minus(principalPayment);

      const year = Math.floor((i - 1) / 12) + 1;
      const monthInYear = ((i - 1) % 12) + 1;

      if (!schedule[year]) {
        schedule[year] = {};
      }

      schedule[year][monthInYear] = {
        totalPayment: parseFloat(monthlyPayment.toFixed(2)),
        repaymentOfMortgageBody: parseFloat(principalPayment.toFixed(2)),
        repaymentOfMortgageInterest: parseFloat(interestPayment.toFixed(2)),
        mortgageBalance: balance.gt(0) ? parseFloat(balance.toFixed(2)) : 0
      };
    }
    return schedule;
  }
}
