import { ApiProperty, PartialType, PickType } from '@nestjs/swagger';
import {
  IsString,
  IsNotEmpty,
  IsInt,
  IsNumber,
  IsPositive,
  Min,
  MaxLength,
} from 'class-validator';
import { PRODUCT_EXAMPLES } from '../product.examples';
import {
  PaginationDto,
  ResponseWrapperDto,
  ResponseWrapperWithPaginationDto,
} from '../../../common';

export class CreateProductDto {
  @ApiProperty({
    description: 'Product name',
    type: String,
    example: PRODUCT_EXAMPLES.name,
    maxLength: 200,
  })
  @IsString({ message: 'Name must be a string' })
  @IsNotEmpty({ message: 'Name is required' })
  @MaxLength(200, { message: 'Name must be shorter than 200 characters' })
  readonly name: string;

  @ApiProperty({
    description: 'Product description',
    type: String,
    example: PRODUCT_EXAMPLES.description,
    maxLength: 500,
  })
  @IsString({ message: 'Description must be a string' })
  @IsNotEmpty({ message: 'Description is required' })
  @MaxLength(500, {
    message: 'Description must be shorter than 500 characters',
  })
  readonly description: string;

  @ApiProperty({
    description: 'Available stock quantity',
    type: Number,
    example: PRODUCT_EXAMPLES.quantity,
    minimum: 0,
  })
  @IsInt({ message: 'Quantity must be an integer' })
  @Min(0, { message: 'Quantity cannot be negative' })
  readonly quantity: number;

  @ApiProperty({
    description: 'Product unit price',
    type: Number,
    example: PRODUCT_EXAMPLES.price,
    minimum: 0.01,
  })
  @IsNumber({}, { message: 'Price must be a valid number' })
  @IsPositive({ message: 'Price must be greater than 0' })
  readonly price: number;
}

export class UpdateProductDto extends PartialType(CreateProductDto) {}

export class GetProductsQueryDto extends PickType(PaginationDto, [
  'page',
  'limit',
] as const) {}

export class ProductDto {
  @ApiProperty({
    description: 'Product unique identifier',
    type: String,
    example: PRODUCT_EXAMPLES.id,
  })
  @IsString({ message: 'ID must be a string' })
  @IsNotEmpty({ message: 'ID is required' })
  readonly id: string;

  @ApiProperty({
    description: 'Product name',
    type: String,
    example: PRODUCT_EXAMPLES.name,
    maxLength: 200,
  })
  @IsString({ message: 'Name must be a string' })
  @IsNotEmpty({ message: 'Name is required' })
  @MaxLength(200, { message: 'Name must be shorter than 200 characters' })
  readonly name: string;

  @ApiProperty({
    description: 'Product description',
    type: String,
    example: PRODUCT_EXAMPLES.description,
    maxLength: 500,
  })
  @IsString({ message: 'Description must be a string' })
  @IsNotEmpty({ message: 'Description is required' })
  @MaxLength(500, {
    message: 'Description must be shorter than 500 characters',
  })
  readonly description: string;

  @ApiProperty({
    description: 'Available stock quantity',
    type: Number,
    example: PRODUCT_EXAMPLES.quantity,
    minimum: 0,
  })
  @IsInt({ message: 'Quantity must be an integer' })
  @Min(0, { message: 'Quantity cannot be negative' })
  readonly quantity: number;

  @ApiProperty({
    description: 'Product unit price',
    type: Number,
    example: PRODUCT_EXAMPLES.price,
    minimum: 0.01,
  })
  @IsNumber({}, { message: 'Price must be a valid number' })
  @IsPositive({ message: 'Price must be greater than 0' })
  readonly price: number;

  @ApiProperty({
    description: 'Creation timestamp in ISO 8601 format',
    type: String,
    format: 'date-time',
    example: PRODUCT_EXAMPLES.createdAt,
  })
  readonly createdAt: Date;

  @ApiProperty({
    description: 'Last update timestamp in ISO 8601 format',
    type: String,
    format: 'date-time',
    example: PRODUCT_EXAMPLES.updatedAt,
  })
  readonly updatedAt: Date;
}

export class GetProductResponseDto extends ResponseWrapperDto<ProductDto> {
  @ApiProperty({
    description: 'Response data payload',
    type: ProductDto,
  })
  declare data: ProductDto;
}

export class GetProductsResponseDto extends ResponseWrapperWithPaginationDto<
  ProductDto[]
> {
  @ApiProperty({
    description: 'Response data payload',
    type: [ProductDto],
  })
  declare data: ProductDto[];
}

export class CreateProductResponseDto extends ResponseWrapperDto<ProductDto> {
  @ApiProperty({
    description: 'Response data payload',
    type: ProductDto,
  })
  declare data: ProductDto;
}

export class UpdateProductResponseDto extends ResponseWrapperDto<ProductDto> {
  @ApiProperty({
    description: 'Response data payload',
    type: ProductDto,
  })
  declare data: ProductDto;
}
