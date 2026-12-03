import { applyDecorators, HttpStatus } from '@nestjs/common';
import { ApiResponse } from '@nestjs/swagger';
import {
  DeliveriesResponseDto,
  DeliveryResponseDto,
} from './dto/delivery.dto';

export function ApiDeliveryResponses(type: 'list' | 'get' | 'update') {
  const success =
    type === 'list'
      ? ApiResponse({
          status: HttpStatus.OK,
          description: 'Deliveries retrieved successfully',
          type: DeliveriesResponseDto,
        })
      : ApiResponse({
          status: HttpStatus.OK,
          description:
            type === 'get'
              ? 'Delivery retrieved successfully'
              : 'Delivery status updated successfully',
          type: DeliveryResponseDto,
        });

  return applyDecorators(
    success,
    ApiResponse({
      status: HttpStatus.BAD_REQUEST,
      description: 'Invalid delivery query or status',
    }),
    ApiResponse({
      status: HttpStatus.NOT_FOUND,
      description: 'Delivery not found; payment may not be approved',
    }),
    ApiResponse({
      status: HttpStatus.CONFLICT,
      description: 'Invalid delivery status transition',
    }),
  );
}
