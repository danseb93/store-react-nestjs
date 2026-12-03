import {
  ApiProperty,
  ApiPropertyOptional,
  PickType,
} from '@nestjs/swagger';
import { IsIn, IsOptional } from 'class-validator';
import {
  PaginationDto,
  ResponseWrapperDto,
  ResponseWrapperWithPaginationDto,
} from '../../../common';
import { DELIVERY_STATUSES } from '../domain/delivery.entity';
import type { DeliveryStatus } from '../domain/delivery.entity';
import { DELIVERY_EXAMPLES } from './delivery.examples';

export class DeliveryQueryDto extends PickType(PaginationDto, [
  'page',
  'limit',
] as const) {
  @ApiPropertyOptional({ enum: DELIVERY_STATUSES })
  @IsOptional()
  @IsIn(DELIVERY_STATUSES)
  status?: DeliveryStatus;
}

export class UpdateDeliveryStatusDto {
  @ApiProperty({
    description: 'Next delivery lifecycle status',
    enum: ['PREPARING', 'SHIPPED', 'DELIVERED', 'CANCELLED'],
    example: 'PREPARING',
  })
  @IsIn(['PREPARING', 'SHIPPED', 'DELIVERED', 'CANCELLED'])
  status: Exclude<DeliveryStatus, 'READY'>;
}

export class DeliveryDto {
  @ApiProperty({ example: DELIVERY_EXAMPLES.id })
  id: string;

  @ApiProperty({ example: DELIVERY_EXAMPLES.transactionId })
  transactionId: string;

  @ApiProperty({ enum: DELIVERY_STATUSES, example: DELIVERY_EXAMPLES.status })
  status: DeliveryStatus;

  @ApiProperty({ example: DELIVERY_EXAMPLES.customerEmail })
  customerEmail: string;

  @ApiProperty({ example: DELIVERY_EXAMPLES.recipientName })
  recipientName: string;

  @ApiProperty({ example: DELIVERY_EXAMPLES.phoneNumber })
  phoneNumber: string;

  @ApiProperty({ example: DELIVERY_EXAMPLES.addressLine1 })
  addressLine1: string;

  @ApiPropertyOptional({
    example: DELIVERY_EXAMPLES.addressLine2,
    nullable: true,
  })
  addressLine2?: string | null;

  @ApiProperty({ example: DELIVERY_EXAMPLES.country })
  country: string;

  @ApiProperty({ example: DELIVERY_EXAMPLES.region })
  region: string;

  @ApiProperty({ example: DELIVERY_EXAMPLES.city })
  city: string;

  @ApiProperty({ example: DELIVERY_EXAMPLES.postalCode })
  postalCode: string;

  @ApiProperty({ type: String, format: 'date-time' })
  createdAt: Date;
}

export class DeliveryResponseDto extends ResponseWrapperDto<DeliveryDto> {
  @ApiProperty({ type: DeliveryDto })
  declare data: DeliveryDto;
}

export class DeliveriesResponseDto extends ResponseWrapperWithPaginationDto<
  DeliveryDto[]
> {
  @ApiProperty({ type: [DeliveryDto] })
  declare data: DeliveryDto[];
}
