import {
  Controller,
  Post,
  Body,
  Get,
  Param,
  ParseIntPipe,
  Request,
  Inject
} from '@nestjs/common';
import { MortgageServiceUseCase } from './interfaces/mortgageService.interface';
import { CreateMortgageProfileDto } from './dto/createMortgageProfile.dto';
import { SimpleException } from '../../../common/result.type';
import { MortgagePaymentSchedule } from './interfaces/mortgagePayment.interface';

export interface MortgageProfileResponse {
  monthlyPayment: string;
  totalPayment: string;
  totalOverpaymentAmount: string;
  possibleTaxDeduction: string;
  savingsDueMotherCapital: string;
  recommendedIncome: string;
  mortgagePaymentSchedule: MortgagePaymentSchedule;
}

interface AuthenticatedRequest extends Request {
  user: { id?: string };
}

@Controller('mortgage-profiles')
export class MortgageController {
  constructor(
    @Inject(MortgageServiceUseCase)
    private readonly mortgageService: MortgageServiceUseCase
  ) {}

  @Post()
  async create(
    @Body() dto: CreateMortgageProfileDto,
    @Request() req: AuthenticatedRequest
  ): Promise<{ id: number } | SimpleException> {
    const userId = req?.user?.id || 'arsen';
    const result = await this.mortgageService.createMortgageProfile(
      dto,
      userId
    );

    if (result.isErr()) {
      return result.getError();
    }

    return { id: result.getValue().id };
  }

  @Get(':id')
  async get(
    @Param('id', ParseIntPipe) id: number,
    @Request() req: AuthenticatedRequest
  ): Promise<MortgageProfileResponse | SimpleException> {
    const userId = req?.user?.id || 'arsen';
    const result = await this.mortgageService.getMortgageProfile(id, userId);

    if (result.isErr()) {
      return result.getError();
    }

    return result.getValue();
  }
}
