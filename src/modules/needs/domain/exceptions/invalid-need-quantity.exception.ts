export class InvalidNeedQuantityException extends Error {
  constructor(quantity: number) {
    super(`Need quantity must be a positive integer, got ${quantity}`);
    this.name = 'InvalidNeedQuantityException';
  }
}
