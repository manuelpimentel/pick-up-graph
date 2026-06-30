import {
  Controller,
  ForbiddenException,
  Get,
  Headers,
  HttpCode,
  Post,
  Query,
  Req,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { RawBodyRequest } from '@nestjs/common';
import { Request } from 'express';
import { parseInbound } from './inbound-message';
import { MessageRouter } from './message-router';
import { verifySignature } from './signature';

@Controller('webhooks/whatsapp')
export class WhatsAppController {
  constructor(
    private readonly config: ConfigService,
    private readonly router: MessageRouter,
  ) {}

  // Meta's one-time verification handshake (GET with hub.* query params).
  @Get()
  verify(@Query() q: Record<string, string>): string {
    const mode = q['hub.mode'];
    const token = q['hub.verify_token'];
    if (mode === 'subscribe' && token === this.config.get('WHATSAPP_VERIFY_TOKEN')) {
      return q['hub.challenge'];
    }
    throw new ForbiddenException();
  }

  @Post()
  @HttpCode(200)
  async receive(
    @Req() req: RawBodyRequest<Request>,
    @Headers('x-hub-signature-256') sig?: string,
  ): Promise<void> {
    const secret = this.config.get<string>('WHATSAPP_APP_SECRET');
    if (!secret || !req.rawBody || !verifySignature(secret, req.rawBody, sig)) {
      throw new ForbiddenException('bad signature');
    }

    // ponytail: route synchronously; move to a queue if webhook volume grows.
    await Promise.all(parseInbound(req.body).map((m) => this.router.route(m)));
  }
}
