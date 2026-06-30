import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { WhatsAppModule } from './shared/whatsapp/whatsapp.module';
import { OnboardingModule } from './modules/onboarding/infrastructure/onboarding.module';
import { LocationsModule } from './modules/locations/infrastructure/locations.module';
import { CustodyModule } from './modules/custody/infrastructure/custody.module';
import { NeedsModule } from './modules/needs/infrastructure/needs.module';
import { DistributionModule } from './modules/distribution/infrastructure/distribution.module';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    TypeOrmModule.forRoot({
      type: 'postgres',
      url: process.env.DATABASE_URL,
      autoLoadEntities: true,
      synchronize: false,
      migrations: [__dirname + '/migrations/*.js'],
      migrationsRun: true, // apply pending migrations on boot
    }),
    WhatsAppModule,
    OnboardingModule,
    LocationsModule,
    CustodyModule,
    NeedsModule,
    DistributionModule,
    // Bounded-context modules get registered here as we define them.
  ],
})
export class AppModule {}
