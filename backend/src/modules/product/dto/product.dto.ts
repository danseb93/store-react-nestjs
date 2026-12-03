import {
  ApiProperty,
  ApiPropertyOptional,
  PartialType,
  PickType,
} from '@nestjs/swagger';
import {
  IsString,
  IsNotEmpty,
  IsInt,
  IsNumber,
  IsPositive,
  IsOptional,
  Min,
  MaxLength,
  IsArray,
  ArrayMaxSize,
  IsUrl,
} from 'class-validator';
import { Type } from 'class-transformer';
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

  @ApiPropertyOptional({
    description: 'Public image URLs for the product (up to two)',
    type: [String],
    example: ['https://cdn.example.com/product/image-1.jpg'],
    maxItems: 2,
  })
  @IsOptional()
  @IsArray({ message: 'Images must be an array' })
  @ArrayMaxSize(2, { message: 'A product can have at most two images' })
  @IsString({ each: true, message: 'Each image reference must be a string' })
  @IsUrl(
    { protocols: ['http', 'https'], require_protocol: true },
    { each: true, message: 'Each image reference must be a valid HTTP URL' },
  )
  @MaxLength(2048, {
    each: true,
    message: 'Each image reference must be shorter than 2048 characters',
  })
  readonly images?: string[];
}

export class UpdateProductDto extends PartialType(CreateProductDto) {}

export class UpdateStockDto {
  @ApiProperty({
    description: 'New available quantity; existing unpaid reservations are excluded',
    example: 12,
    minimum: 0,
  })
  @IsInt({ message: 'Quantity must be an integer' })
  @Min(0, { message: 'Quantity cannot be negative' })
  quantity: number;
}

export class StockDto {
  @ApiProperty({ example: PRODUCT_EXAMPLES.id })
  productId: string;

  @ApiProperty({ example: PRODUCT_EXAMPLES.quantity, minimum: 0 })
  quantity: number;

  @ApiProperty({ type: String, format: 'date-time' })
  updatedAt: Date;
}

export class GetProductsQueryDto extends PickType(PaginationDto, [
  'page',
  'limit',
] as const) {
  @ApiPropertyOptional({
    description: 'Filter products by name (case-insensitive partial match)',
    type: String,
    maxLength: 200,
  })
  @IsOptional()
  @IsString({ message: 'Name must be a string' })
  @MaxLength(200, { message: 'Name must be shorter than 200 characters' })
  readonly name?: string;

  @ApiPropertyOptional({
    description: 'Minimum product price',
    type: Number,
    minimum: 0,
  })
  @IsOptional()
  @Type(() => Number)
  @IsNumber({}, { message: 'Minimum price must be a valid number' })
  @Min(0, { message: 'Minimum price cannot be negative' })
  readonly minPrice?: number;

  @ApiPropertyOptional({
    description: 'Maximum product price',
    type: Number,
    minimum: 0,
  })
  @IsOptional()
  @Type(() => Number)
  @IsNumber({}, { message: 'Maximum price must be a valid number' })
  @Min(0, { message: 'Maximum price cannot be negative' })
  readonly maxPrice?: number;
}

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
    description: 'Public image URLs for the product',
    type: [String],
    example: ['https://cdn.example.com/product/image-1.jpg'],
  })
  @IsArray({ message: 'Images must be an array' })
  @ArrayMaxSize(2, { message: 'A product can have at most two images' })
  @IsString({ each: true, message: 'Each image reference must be a string' })
  @IsUrl(
    { protocols: ['http', 'https'], require_protocol: true },
    { each: true, message: 'Each image reference must be a valid HTTP URL' },
  )
  @MaxLength(2048, {
    each: true,
    message: 'Each image reference must be shorter than 2048 characters',
  })
  readonly images: string[];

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

export class StockResponseDto extends ResponseWrapperDto<StockDto> {
  @ApiProperty({ type: StockDto })
  declare data: StockDto;
}
