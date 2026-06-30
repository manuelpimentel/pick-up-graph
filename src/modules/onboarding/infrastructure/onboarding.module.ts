import { Module } from '@nestjs/common';
import { CqrsModule } from '@nestjs/cqrs';
import { TypeOrmModule } from '@nestjs/typeorm';
import { WhatsAppModule } from '../../../shared/whatsapp/whatsapp.module';
import { VOLUNTEER_REPOSITORY } from '../domain/ports/volunteer.repository';
import { IDENTITY_VERIFICATION_PORT } from '../application/ports/identity-verification.port';
import { RegisterVolunteerHandler } from '../application/commands/register-volunteer.handler';
import { ConfirmVerificationHandler } from '../application/commands/confirm-verification.handler';
import { IsVolunteerVerifiedHandler } from '../application/queries/is-volunteer-verified.handler';
import { RegisterIntentListener } from '../application/listeners/register-intent.listener';
import { VerificationLinkIssuedListener } from '../application/listeners/verification-link-issued.listener';
import { VolunteerOrmEntity } from './persistence/volunteer.orm-entity';
import { VolunteerRepositoryAdapter } from './persistence/volunteer.repository.adapter';
import { DiditIdentityVerificationAdapter } from './didit-identity-verification.adapter';
import { DiditWebhookController } from './didit-webhook.controller';

@Module({
  imports: [CqrsModule, TypeOrmModule.forFeature([VolunteerOrmEntity]), WhatsAppModule],
  controllers: [DiditWebhookController],
  providers: [
    RegisterVolunteerHandler,
    ConfirmVerificationHandler,
    IsVolunteerVerifiedHandler,
    RegisterIntentListener,
    VerificationLinkIssuedListener,
    { provide: VOLUNTEER_REPOSITORY, useClass: VolunteerRepositoryAdapter },
    { provide: IDENTITY_VERIFICATION_PORT, useClass: DiditIdentityVerificationAdapter },
  ],
})
export class OnboardingModule {}
