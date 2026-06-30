import { Module } from '@nestjs/common';
import { CqrsModule } from '@nestjs/cqrs';
import { WhatsAppController } from './whatsapp.controller';
import { MessageRouter } from './message-router';
import { MetaWhatsAppAdapter } from './meta-whatsapp.adapter';
import { WHATSAPP_PORT } from './whatsapp.port';

@Module({
  imports: [CqrsModule],
  controllers: [WhatsAppController],
  providers: [
    MessageRouter,
    { provide: WHATSAPP_PORT, useClass: MetaWhatsAppAdapter },
  ],
  exports: [WHATSAPP_PORT],
})
export class WhatsAppModule {}
