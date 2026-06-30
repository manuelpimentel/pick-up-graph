import { Body, Controller, HttpCode, Param, Post } from '@nestjs/common';
import { CommandBus } from '@nestjs/cqrs';
import { DeclareParcelCommand } from '../application/commands/declare-parcel.command';
import { DeclareParcelResult } from '../application/commands/declare-parcel.handler';
import { TakeParcelIntoCustodyCommand } from '../application/commands/take-parcel-into-custody.command';
import { ReleaseParcelCommand } from '../application/commands/release-parcel.command';
import { AcceptHandoffCommand } from '../application/commands/accept-handoff.command';
import { ConfirmReceiptCommand } from '../application/commands/confirm-receipt.command';
import { RecordContentCheckCommand } from '../application/commands/record-content-check.command';
import { ContentCheckDto, DeclareParcelDto, IntakeDto } from './parcel.dto';

@Controller('parcels')
export class ParcelsController {
  constructor(private readonly commandBus: CommandBus) {}

  // Donor self-manifest or volunteer fallback — declare contents, get a Locator back.
  @Post()
  declare(@Body() dto: DeclareParcelDto): Promise<DeclareParcelResult> {
    return this.commandBus.execute(
      new DeclareParcelCommand(dto.lines, dto.tier, dto.donorId ?? null),
    );
  }

  // Volunteer scans the Locator on arrival — first custody event.
  @Post(':locator/intake')
  @HttpCode(200)
  async intake(@Param('locator') locator: string, @Body() dto: IntakeDto): Promise<void> {
    await this.commandBus.execute(
      new TakeParcelIntoCustodyCommand(locator, dto.holderId, dto.locationId),
    );
  }

  // Giver side of a dual-confirmation handoff.
  @Post(':locator/release')
  @HttpCode(200)
  async release(@Param('locator') locator: string): Promise<void> {
    await this.commandBus.execute(new ReleaseParcelCommand(locator));
  }

  // Receiver side — completes the handoff.
  @Post(':locator/accept')
  @HttpCode(200)
  async accept(@Param('locator') locator: string, @Body() dto: IntakeDto): Promise<void> {
    await this.commandBus.execute(
      new AcceptHandoffCommand(locator, dto.holderId, dto.locationId),
    );
  }

  // Terminal leg — destination institution confirms receipt (holderId carries the receiver/staff id).
  @Post(':locator/receive')
  @HttpCode(200)
  async receive(@Param('locator') locator: string, @Body() dto: IntakeDto): Promise<void> {
    await this.commandBus.execute(
      new ConfirmReceiptCommand(locator, dto.holderId, dto.locationId),
    );
  }

  // Volunteer inspects real contents at a center — declared-vs-actual capture.
  @Post(':locator/content-check')
  @HttpCode(200)
  async contentCheck(
    @Param('locator') locator: string,
    @Body() dto: ContentCheckDto,
  ): Promise<void> {
    await this.commandBus.execute(
      new RecordContentCheckCommand(locator, dto.checkerId, dto.actualLines),
    );
  }
}
