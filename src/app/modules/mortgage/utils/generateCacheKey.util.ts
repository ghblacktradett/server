import { CreateMortgageProfileDto } from '../dto/createMortgageProfile.dto';

export function generateCacheKeyUtil(dto: CreateMortgageProfileDto): string {
  const {
    propertyPrice,
    propertyType,
    downPaymentAmount,
    matCapitalAmount,
    matCapitalIncluded,
    mortgageTermYears,
    interestRate
  } = dto;
  return `mortgage:${propertyPrice}:${propertyType}:${downPaymentAmount}:${matCapitalAmount ?? 'null'}:${matCapitalIncluded}:${mortgageTermYears}:${interestRate}`;
}
