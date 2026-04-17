export interface MortgagePayment {
  totalPayment: number;
  repaymentOfMortgageBody: number;
  repaymentOfMortgageInterest: number;
  mortgageBalance: number;
}

//по месяцам 1-12
export interface MonthlyMortgagePayments {
  [month: string]: MortgagePayment;
}

// по номеру года
export interface MortgagePaymentSchedule {
  [year: string]: MonthlyMortgagePayments;
}
