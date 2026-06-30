import { ManifestLineInput } from './declare-parcel.command';

export class RecordContentCheckCommand {
  constructor(
    public readonly locator: string,
    public readonly checkerId: string,
    public readonly actualLines: ManifestLineInput[],
  ) {}
}
