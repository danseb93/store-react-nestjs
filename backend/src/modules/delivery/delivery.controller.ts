import {
  Body,
  Controller,
  Get,
  HttpStatus,
  Param,
  Patch,
  Query,
} from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { DeliveryService } from './services/delivery.service';
import {
  DeliveriesResponseDto,
  DeliveryQueryDto,
  DeliveryResponseDto,
  UpdateDeliveryStatusDto,
} from './dto/delivery.dto';
import { ApiDeliveryResponses } from './delivery-responses.decorator';

@ApiTags('Deliveries')
@Controller('deliveries')
export class DeliveryController {
  constructor(private readonly deliveryService: DeliveryService) {}

  @Get()
  @ApiOperation({ summary: 'List deliveries with pagination and status filter' })
  @ApiDeliveryResponses('list')
  async findAll(
    @Query() query: DeliveryQueryDto,
  ): Promise<DeliveriesResponseDto> {
    const { deliveries, total } = await this.deliveryService.findAll(query);
    return {
      statusCode: HttpStatus.OK,
      success: true,
      message: 'Deliveries retrieved successfully',
      data: deliveries,
      pagination: {
        page: query.page,
        limit: query.limit,
        total,
        totalPages: Math.ceil(total / query.limit),
      },
    };
  }

  @Get(':transactionId')
  @ApiOperation({ summary: 'Get delivery by originating transaction ID' })
  @ApiDeliveryResponses('get')
  async findByTransactionId(
    @Param('transactionId') transactionId: string,
  ): Promise<DeliveryResponseDto> {
    const data =
      await this.deliveryService.findByTransactionId(transactionId);
    return {
      statusCode: HttpStatus.OK,
      success: true,
      message: 'Delivery retrieved successfully',
      data,
    };
  }

  @Patch(':transactionId/status')
  @ApiOperation({ summary: 'Advance delivery through its status lifecycle' })
  @ApiDeliveryResponses('update')
  async updateStatus(
    @Param('transactionId') transactionId: string,
    @Body() dto: UpdateDeliveryStatusDto,
  ): Promise<DeliveryResponseDto> {
    const data = await this.deliveryService.updateStatus(
      transactionId,
      dto.status,
    );
    return {
      statusCode: HttpStatus.OK,
      success: true,
      message: 'Delivery status updated successfully',
      data,
    };
  }
}
