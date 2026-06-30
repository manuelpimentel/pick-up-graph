import { Module } from '@nestjs/common';
import { CqrsModule } from '@nestjs/cqrs';
import { TypeOrmModule } from '@nestjs/typeorm';
import { WhatsAppModule } from '../../../shared/whatsapp/whatsapp.module';
import { PARCEL_REPOSITORY } from '../domain/ports/parcel.repository';
import { HOLDER_VERIFICATION_PORT } from '../application/ports/holder-verification.port';
import { DeclareParcelHandler } from '../application/commands/declare-parcel.handler';
import { TakeParcelIntoCustodyHandler } from '../application/commands/take-parcel-into-custody.handler';
import { ReleaseParcelHandler } from '../application/commands/release-parcel.handler';
import { AcceptHandoffHandler } from '../application/commands/accept-handoff.handler';
import { ConfirmReceiptHandler } from '../application/commands/confirm-receipt.handler';
import { RecordContentCheckHandler } from '../application/commands/record-content-check.handler';
import { GetSupplyOnHandHandler } from '../application/queries/get-supply-on-hand.handler';
import { NotifyDonorOnReceiptListener } from '../application/listeners/notify-donor-on-receipt.listener';
import { ParcelOrmEntity } from './persistence/parcel.orm-entity';
import { ParcelRepositoryAdapter } from './persistence/parcel.repository.adapter';
import { OnboardingHolderVerificationAdapter } from './onboarding-holder-verification.adapter';
import { ParcelsController } from './parcels.controller';

@Module({
  imports: [CqrsModule, TypeOrmModule.forFeature([ParcelOrmEntity]), WhatsAppModule],
  controllers: [ParcelsController],
  providers: [
    DeclareParcelHandler,
    TakeParcelIntoCustodyHandler,
    ReleaseParcelHandler,
    AcceptHandoffHandler,
    ConfirmReceiptHandler,
    RecordContentCheckHandler,
    GetSupplyOnHandHandler,
    NotifyDonorOnReceiptListener,
    { provide: PARCEL_REPOSITORY, useClass: ParcelRepositoryAdapter },
    // Resolves holder verification via an onboarding query (global QueryBus — no module import).
    { provide: HOLDER_VERIFICATION_PORT, useClass: OnboardingHolderVerificationAdapter },
  ],
})
export class CustodyModule {}
