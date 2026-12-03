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
  CheckoutQuoteResponseDto,
  CreateTransactionDto,
  CreateTransactionResponseDto,
  GetTransactionResponseDto,
  QuoteTransactionDto,
  TokenizeCardDto,
  TokenizedCardResponseDto,
  TokenizationKeyResponseDto,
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

  @Get('tokenization-key')
  @ApiOperation({
    summary: 'Fetch Wompi tokenization public key from the backend',
  })
  @ApiTransactionResponses('tokenization-key')
  async getTokenizationKey(): Promise<TokenizationKeyResponseDto> {
    const publicKey = await this.transactionService.getTokenizationPublicKey();
    return {
      statusCode: HttpStatus.OK,
      success: true,
      message: 'Wompi tokenization public key retrieved successfully',
      data: { publicKey },
    };
  }

  @Post('tokenize-card')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary: 'Forward a browser-encrypted card JWE to Wompi for tokenization',
  })
  @ApiTransactionResponses('tokenize-card')
  async tokenizeCard(
    @Body() dto: TokenizeCardDto,
  ): Promise<TokenizedCardResponseDto> {
    const token = await this.transactionService.tokenizeEncryptedCard(
      dto.payload,
    );
    return {
      statusCode: HttpStatus.OK,
      success: true,
      message: 'Card tokenized successfully',
      data: { token },
    };
  }

  @Post('quote')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary: 'Quote product prices, 19% VAT and nationwide delivery',
  })
  @ApiTransactionResponses('quote')
  async quote(
    @Body() dto: QuoteTransactionDto,
  ): Promise<CheckoutQuoteResponseDto> {
    const data = await this.transactionService.quote(dto);
    return {
      statusCode: HttpStatus.OK,
      success: true,
      message: 'Checkout quote calculated successfully',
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
  async findById(@Param('id') id: string): Promise<GetTransactionResponseDto> {
    const transaction = await this.transactionService.findById(id);
    return {
      statusCode: HttpStatus.OK,
      success: true,
      message: 'Transaction status retrieved successfully',
      data: TransactionDto.fromEntity(transaction),
    };
  }
}
