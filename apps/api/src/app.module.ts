import { Module } from '@nestjs/common';
import { ShopController } from './shop.controller';
import { StoreService } from './store/store.service';
import { SupportController } from './support.controller';
import { AiSupportService } from './support/ai-support.service';
import { SupportGateway } from './support/support.gateway';

@Module({
  controllers: [ShopController, SupportController],
  providers: [StoreService, AiSupportService, SupportGateway],
})
export class AppModule {}
