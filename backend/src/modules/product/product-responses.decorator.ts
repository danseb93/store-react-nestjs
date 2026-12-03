import { applyDecorators, HttpStatus } from '@nestjs/common';
import { ApiResponse } from '@nestjs/swagger';
import {
  CreateProductResponseDto,
  GetProductResponseDto,
  GetProductsResponseDto,
  StockResponseDto,
  UpdateProductResponseDto,
} from './dto/product.dto';

export function ApiProductResponses(
  type: 'create' | 'get' | 'list' | 'update' | 'delete' | 'stock',
) {
  const successResponse =
    type === 'stock'
      ? ApiResponse({
          status: HttpStatus.OK,
          description: 'Product stock retrieved or updated successfully',
          type: StockResponseDto,
        })
      : type === 'create'
      ? ApiResponse({
          status: HttpStatus.CREATED,
          description: 'Product created successfully',
          type: CreateProductResponseDto,
        })
      : type === 'list'
        ? ApiResponse({
            status: HttpStatus.OK,
            description: 'Products retrieved successfully',
            type: GetProductsResponseDto,
          })
        : type === 'get'
          ? ApiResponse({
              status: HttpStatus.OK,
              description: 'Product retrieved successfully',
              type: GetProductResponseDto,
            })
          : type === 'update'
            ? ApiResponse({
                status: HttpStatus.OK,
                description: 'Product updated successfully',
                type: UpdateProductResponseDto,
              })
            : ApiResponse({
                status: HttpStatus.OK,
                description: 'Product deleted successfully',
                schema: {
                  type: 'object',
                  properties: {
                    statusCode: { type: 'number', example: 200 },
                    success: { type: 'boolean', example: true },
                    message: {
                      type: 'string',
                      example: 'Product deleted successfully',
                    },
                  },
                },
              });

  const errors = [
    ApiResponse({
      status: HttpStatus.NOT_FOUND,
      description: 'Product not found',
    }),
    ApiResponse({
      status: HttpStatus.BAD_REQUEST,
      description: 'Invalid product data provided',
    }),
    ApiResponse({
      status: HttpStatus.INTERNAL_SERVER_ERROR,
      description: 'Internal server error',
    }),
  ];

  return applyDecorators(successResponse, ...errors);
}
