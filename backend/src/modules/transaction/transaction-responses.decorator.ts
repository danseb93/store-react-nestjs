import { applyDecorators, HttpStatus } from '@nestjs/common';
import { ApiResponse } from '@nestjs/swagger';
import {
  AcceptanceTermsResponseDto,
  CreateTransactionResponseDto,
  GetTransactionResponseDto,
} from './dto/transaction.dto';

export function ApiTransactionResponses(
  type: 'acceptance' | 'create' | 'get',
) {
  const successResponse =
    type === 'acceptance'
      ? ApiResponse({
          status: HttpStatus.OK,
          description: 'Wompi acceptance agreements retrieved',
          type: AcceptanceTermsResponseDto,
        })
      : type === 'create'
        ? ApiResponse({
            status: HttpStatus.ACCEPTED,
            description: 'Transaction accepted and pending processing',
            type: CreateTransactionResponseDto,
          })
        : ApiResponse({
            status: HttpStatus.OK,
            description: 'Transaction status retrieved from Wompi',
            type: GetTransactionResponseDto,
          });

  return applyDecorators(
    successResponse,
    ApiResponse({
      status: HttpStatus.BAD_REQUEST,
      description: 'Invalid transaction data or acceptance not confirmed',
    }),
    ApiResponse({
      status: HttpStatus.NOT_FOUND,
      description: 'Product or transaction not found',
    }),
    ApiResponse({
      status: HttpStatus.BAD_GATEWAY,
      description: 'Wompi request failed',
    }),
    ApiResponse({
      status: HttpStatus.GATEWAY_TIMEOUT,
      description: 'Wompi request timed out',
    }),
  );
}
