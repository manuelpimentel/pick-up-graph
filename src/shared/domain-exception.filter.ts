import { ArgumentsHost, Catch, ExceptionFilter, HttpException, Logger } from '@nestjs/common';
import { Response } from 'express';

// Maps domain exceptions (plain Errors thrown from aggregates/handlers) to HTTP status codes,
// so invariant violations surface as 4xx instead of a generic 500. Convention-based on the
// exception's name so contexts don't have to import a shared base class.
@Catch()
export class DomainExceptionFilter implements ExceptionFilter {
  private readonly logger = new Logger(DomainExceptionFilter.name);

  catch(exception: unknown, host: ArgumentsHost): void {
    const res = host.switchToHttp().getResponse<Response>();

    // Framework exceptions (validation 400, etc.) keep their own status — check before the
    // name-based domain mapping, since e.g. BadRequestException also ends in "Exception".
    if (exception instanceof HttpException) {
      res.status(exception.getStatus()).json(exception.getResponse());
      return;
    }

    const domainStatus = this.mapDomainStatus(exception);
    if (domainStatus !== null) {
      res.status(domainStatus).json({
        statusCode: domainStatus,
        message: (exception as Error).message,
      });
      return;
    }

    this.logger.error(exception);
    res.status(500).json({ statusCode: 500, message: 'Internal server error' });
  }

  private mapDomainStatus(exception: unknown): number | null {
    if (!(exception instanceof Error)) return null;
    const name = exception.name;
    if (name.endsWith('NotFoundException')) return 404; // missing resource
    if (name.endsWith('TransitionException')) return 409; // illegal state change
    if (name.endsWith('Exception')) return 422; // invalid value/invariant (tier, quantity, geo, ...)
    return null;
  }
}
