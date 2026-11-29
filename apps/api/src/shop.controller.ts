import {
  BadRequestException,
  Body,
  Controller,
  Get,
  Inject,
  Param,
  Patch,
  Post,
  Query,
} from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { CreateOrderSchema } from '@pulseshop/shared';
import { StoreService } from './store/store.service';

@ApiTags('Shop')
@Controller('api')
export class ShopController {
  constructor(@Inject(StoreService) private readonly store: StoreService) {}

  @Get('health')
  @ApiOperation({ summary: 'Проверка состояния API' })
  health() {
    return { status: 'ok', timestamp: new Date().toISOString() };
  }

  @Get('products')
  @ApiOperation({ summary: 'Список товаров с фильтрами' })
  getProducts(
    @Query('category') category?: string,
    @Query('search') search?: string,
    @Query('maxPrice') maxPrice?: string,
  ) {
    return this.store.listProducts({
      category,
      search,
      maxPrice: maxPrice ? Number(maxPrice) : undefined,
    });
  }

  @Get('orders')
  @ApiOperation({ summary: 'Список заказов (опционально по customerId)' })
  getOrders(@Query('customerId') customerId?: string) {
    return this.store.listOrders(customerId);
  }

  @Post('orders')
  @ApiOperation({ summary: 'Создание заказа с проверкой остатков' })
  createOrder(@Body() body: unknown) {
    const parsed = CreateOrderSchema.safeParse(body);
    if (!parsed.success) {
      throw new BadRequestException(parsed.error.flatten());
    }
    return this.store.createOrder(parsed.data);
  }

  @Patch('orders/:id/cancel')
  @ApiOperation({ summary: 'Атомарная отмена заказа' })
  cancelOrder(@Param('id') id: string, @Query('customerId') customerId?: string) {
    return this.store.cancelOrder(id, customerId);
  }
}
