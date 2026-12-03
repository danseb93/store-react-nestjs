import {
  Body,
  Controller,
  Delete,
  Get,
  HttpStatus,
  Param,
  Patch,
  Post,
  Query,
} from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { ApiProductResponses } from './product-responses.decorator';
import { ProductService } from './services/product.service';
import {
  CreateProductDto,
  CreateProductResponseDto,
  GetProductsQueryDto,
  GetProductResponseDto,
  GetProductsResponseDto,
  StockResponseDto,
  UpdateStockDto,
  UpdateProductDto,
  UpdateProductResponseDto,
} from './dto/product.dto';

@ApiTags('Products')
@Controller('products')
export class ProductController {
  constructor(private readonly productService: ProductService) {}

  @Get()
  @ApiOperation({ summary: 'Get all products' })
  @ApiProductResponses('list')
  async findAll(
    @Query() pagination: GetProductsQueryDto,
  ): Promise<GetProductsResponseDto> {
    const { products, total } = await this.productService.findAll(pagination);
    return {
      statusCode: HttpStatus.OK,
      success: true,
      message: 'Products retrieved successfully',
      data: products,
      pagination: {
        page: pagination.page,
        limit: pagination.limit,
        total,
        totalPages: Math.ceil(total / pagination.limit),
      },
    };
  }

  @Get(':id/stock')
  @ApiOperation({ summary: 'Get available stock for a product' })
  @ApiProductResponses('stock')
  async getStock(@Param('id') id: string): Promise<StockResponseDto> {
    const data = await this.productService.getStock(id);
    return {
      statusCode: HttpStatus.OK,
      success: true,
      message: 'Product stock retrieved successfully',
      data,
    };
  }

  @Patch(':id/stock')
  @ApiOperation({ summary: 'Set available stock for a product' })
  @ApiProductResponses('stock')
  async updateStock(
    @Param('id') id: string,
    @Body() dto: UpdateStockDto,
  ): Promise<StockResponseDto> {
    const data = await this.productService.updateStock(id, dto.quantity);
    return {
      statusCode: HttpStatus.OK,
      success: true,
      message: 'Product stock updated successfully',
      data,
    };
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get product by ID' })
  @ApiProductResponses('get')
  async findById(@Param('id') id: string): Promise<GetProductResponseDto> {
    const data = await this.productService.findById(id);
    return {
      statusCode: HttpStatus.OK,
      success: true,
      message: 'Product retrieved successfully',
      data,
    };
  }

  @Post()
  @ApiOperation({ summary: 'Create product' })
  @ApiProductResponses('create')
  async create(
    @Body() dto: CreateProductDto,
  ): Promise<CreateProductResponseDto> {
    const data = await this.productService.create(dto);
    return {
      statusCode: HttpStatus.CREATED,
      success: true,
      message: 'Product created successfully',
      data,
    };
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Update product' })
  @ApiProductResponses('update')
  async update(
    @Param('id') id: string,
    @Body() dto: UpdateProductDto,
  ): Promise<UpdateProductResponseDto> {
    const data = await this.productService.update(id, dto);
    return {
      statusCode: HttpStatus.OK,
      success: true,
      message: 'Product updated successfully',
      data,
    };
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Delete product' })
  @ApiProductResponses('delete')
  async remove(@Param('id') id: string) {
    const { message } = await this.productService.remove(id);
    return {
      statusCode: HttpStatus.OK,
      success: true,
      message,
    };
  }
}
