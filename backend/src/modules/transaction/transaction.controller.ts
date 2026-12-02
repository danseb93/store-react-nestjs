import {
  Body,
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  Post,
} from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { ApiTransactionResponses } from './transaction-responses.decorator';
import {
  AcceptanceTermsResponseDto,
  CreateTransactionDto,
  CreateTransactionResponseDto,
  GetTransactionResponseDto,
  TransactionDto,
} from './dto/transaction.dto';
import { TransactionService } from './services/transaction.service';

@ApiTags('Transactions')
@Controller('transactions')
export class TransactionController {
  constructor(private readonly transactionService: TransactionService) {}

  @Get('acceptance')
  @ApiOperation({
    summary: 'Get current Wompi contracts and acceptance tokens',
  })
  @ApiTransactionResponses('acceptance')
  async getAcceptanceTerms(): Promise<AcceptanceTermsResponseDto> {
    const data = await this.transactionService.getAcceptanceTerms();
    return {
      statusCode: HttpStatus.OK,
      success: true,
      message: 'Wompi acceptance agreements retrieved successfully',
      data,
    };
  }

  @Post()
  @HttpCode(HttpStatus.ACCEPTED)
  @ApiOperation({ summary: 'Create a card transaction with Wompi' })
  @ApiTransactionResponses('create')
  async create(
    @Body() dto: CreateTransactionDto,
  ): Promise<CreateTransactionResponseDto> {
    const transaction = await this.transactionService.create(dto);
    return {
      statusCode: HttpStatus.ACCEPTED,
      success: true,
      message: 'Transaction is pending processing',
      data: TransactionDto.fromEntity(transaction),
    };
  }

  @Get(':id')
  @ApiOperation({
    summary: 'Get the latest transaction status from Wompi',
  })
  @ApiTransactionResponses('get')
  async findById(
    @Param('id') id: string,
  ): Promise<GetTransactionResponseDto> {
    const transaction = await this.transactionService.findById(id);
    return {
      statusCode: HttpStatus.OK,
      success: true,
      message: 'Transaction status retrieved successfully',
      data: TransactionDto.fromEntity(transaction),
    };
  }
}
