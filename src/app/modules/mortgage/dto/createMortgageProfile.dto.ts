import {
  IsNumber,
  IsBoolean,
  IsOptional,
  IsString,
  Min,
  Max,
  IsIn
} from 'class-validator';
import { PROPERTY_TYPE_VALUES } from '../schema/mortgageProfile';

export class CreateMortgageProfileDto {
  @IsNumber()
  @Min(0)
  propertyPrice: number;

  @IsString()
  @IsIn(PROPERTY_TYPE_VALUES)
  propertyType: string;

  @IsNumber()
  @Min(0)
  downPaymentAmount: number;

  @IsNumber()
  @IsOptional()
  matCapitalAmount: number | null;

  @IsBoolean()
  matCapitalIncluded: boolean;

  @IsNumber()
  @Min(1)
  @Max(50)
  mortgageTermYears: number;

  @IsNumber()
  @Min(0)
  @Max(50)
  interestRate: number;
}
