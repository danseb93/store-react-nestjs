import { applyDecorators, HttpStatus } from '@nestjs/common';
import { ApiResponse } from '@nestjs/swagger';
import {
  AcceptanceTermsResponseDto,
  CheckoutQuoteResponseDto,
  CreateTransactionResponseDto,
  GetTransactionResponseDto,
  TokenizedCardResponseDto,
  TokenizationKeyResponseDto,
} from './dto/transaction.dto';

export function ApiTransactionResponses(
  type:
    | 'acceptance'
    | 'tokenization-key'
    | 'tokenize-card'
    | 'quote'
    | 'create'
    | 'get',
) {
  const successResponse =
    type === 'acceptance'
      ? ApiResponse({
          status: HttpStatus.OK,
          description: 'Wompi acceptance agreements retrieved',
          type: AcceptanceTermsResponseDto,
        })
      : type === 'tokenization-key'
        ? ApiResponse({
            status: HttpStatus.OK,
            description: 'Wompi tokenization public key retrieved',
            type: TokenizationKeyResponseDto,
          })
        : type === 'tokenize-card'
          ? ApiResponse({
              status: HttpStatus.OK,
              description: 'Encrypted card tokenized by Wompi',
              type: TokenizedCardResponseDto,
            })
          : type === 'quote'
          ? ApiResponse({
              status: HttpStatus.OK,
              description: 'Checkout quote calculated',
              type: CheckoutQuoteResponseDto,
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
      description: 'Product, user or transaction not found',
    }),
    ApiResponse({
      status: HttpStatus.CONFLICT,
      description: 'Insufficient stock or checkout quote changed',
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
