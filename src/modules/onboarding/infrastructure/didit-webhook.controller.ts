import {
  Controller,
  ForbiddenException,
  Headers,
  HttpCode,
  Post,
  Req,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { CommandBus } from '@nestjs/cqrs';
import { Request } from 'express';
import { ConfirmVerificationCommand } from '../application/commands/confirm-verification.command';
import { verifyDiditSignatureV2 } from './didit-signature';

@Controller('webhooks/didit')
export class DiditWebhookController {
  constructor(
    private readonly config: ConfigService,
    private readonly commandBus: CommandBus,
  ) {}

  @Post()
  @HttpCode(200)
  async receive(
    @Req() req: Request,
    @Headers('x-signature-v2') signature?: string,
    @Headers('x-timestamp') timestamp?: string,
  ): Promise<void> {
    const secret = this.config.get<string>('DIDIT_WEBHOOK_SECRET');
    if (!secret || !verifyDiditSignatureV2(secret, req.body, signature, timestamp)) {
      throw new ForbiddenException('bad signature');
    }

    const body = req.body as { session_id: string; status: string };
    // ConfirmVerification only acts on IN_PROGRESS volunteers, so retried deliveries are idempotent.
    await this.commandBus.execute(
      new ConfirmVerificationCommand(body.session_id, body.status),
    );
  }
}
