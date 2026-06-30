---
name: ddd-hexa-nestjs
description: DDD & Hexagonal Architecture standards for NestJS/CQRS. Use when creating modules, aggregates, entities, value objects, commands, queries, handlers, domain events, or repository ports.
---

# DDD & Hexagonal Architecture Guidelines

## Agent Execution Rules
- **Rule 1**: Never import `@nestjs/common` or infrastructure libraries inside the `domain/` folder.
- **Rule 2**: Every state change must go through a `Command`. Every data fetch must go through a `Query`.
- **Rule 3**: Use `EventPublisher` from `@nestjs/cqrs` to dispatch events only after repository persistence.

This document outlines the standard conventions and best practices for implementing Domain-Driven Design (DDD), Hexagonal Architecture (Ports and Adapters), and the use of the `nestjs/cqrs` module across our backend services.

While these guidelines are use-case agnostic, examples are provided (drawing from modules like `subscription`) to illustrate the concepts in practice.

## 0. Module Folder Structure

Every module follows this physical structure:

```
src/modules/<module-name>/
├── domain/
│   ├── <aggregate>.aggregate.ts
│   ├── value-objects/
│   │   └── <value-object>.value-object.ts
│   ├── exceptions/
│   │   └── <name>.exception.ts
│   ├── events/
│   │   └── <name>.event.ts
│   └── ports/
│       └── <aggregate>.repository.ts
├── application/
│   ├── commands/
│   │   ├── <action>.command.ts
│   │   └── <action>.handler.ts
│   ├── queries/
│   │   ├── <name>.query.ts
│   │   └── <name>.handler.ts
│   └── listeners/
│       └── <event-name>.listener.ts
└── infrastructure/
    ├── persistence/
    │   ├── <aggregate>.orm-entity.ts
    │   ├── <aggregate>.mapper.ts
    │   └── <aggregate>.repository.adapter.ts
    └── <module-name>.module.ts
```

## 1. Naming Conventions

| Artifact | Suffix | Example |
|---|---|---|
| Aggregate | `.aggregate.ts` | `subscription.aggregate.ts` |
| Value Object | `.value-object.ts` | `conversation-quota.value-object.ts` |
| Domain Exception | `.exception.ts` | `subscription-expired.exception.ts` |
| Domain Event | `.event.ts` | `subscription-started.event.ts` |
| Repository Port | `.repository.ts` | `subscription.repository.ts` |
| Command | `.command.ts` | `start-subscription.command.ts` |
| Command Handler | `.handler.ts` | `start-subscription.handler.ts` |
| Query | `.query.ts` | `get-available-plans.query.ts` |
| Query Handler | `.handler.ts` | `get-available-plans.handler.ts` |
| ORM Entity | `.orm-entity.ts` | `subscription.orm-entity.ts` |
| Mapper | `.mapper.ts` | `subscription.mapper.ts` |
| Repository Adapter | `.repository.adapter.ts` | `subscription.repository.adapter.ts` |

## 2. Hexagonal Architecture (Ports and Adapters)

The primary goal of Hexagonal Architecture is to ensure that the core domain logic remains completely independent of infrastructural concerns, such as databases, external APIs, and presentation frameworks. Every module should be organized into the following strict layers:

- **Domain Layer (`domain/`)**: The core of the application. Contains all business logic, rules, and fundamental data structures. It must NOT import anything from infrastructure layers, databases, or HTTP libraries.
  - Contains: Entities, Value Objects, Domain Exceptions, Domain Events, and Repository/Service Interfaces (Ports).
- **Application Layer (`application/`)**: Defines the use cases of the system. It delegates business logic execution to the domain layer and handles cross-cutting concerns (like transactions or high-level orchestration).
  - Contains: Commands, Queries, Handlers, and Outbound Ports (Interfaces for external communication).
- **Infrastructure Layer (`infrastructure/`)**: Contains the concrete implementations (**Adapters**) of the Outbound Ports defined in the Domain and Application layers. This is where the application interacts with the outside world.
  - Contains: Database repositories (`typeorm`), external service adapters, Mappers, and Inbound Adapters (like HTTP Controllers).

### Database Mappers (Domain ↔ ORM)

In the Infrastructure layer, Mappers are used to translate between rich Domain Aggregates and flat ORM Entities (e.g., TypeORM). This translation is crucial to keep the Domain completely unaware of database decorators or table structures.

- **To Domain (`toDomain`)**: Takes an ORM entity and rebuilds the Aggregate. It must use a specific `reconstruct` static method on the Aggregate and Value Objects. **Do not use the standard factory methods** (like `start` or `create`) because reconstructing an existing record should *not* dispatch new domain events.
- **To ORM (`toOrmEntity`)**: Takes a Domain Aggregate and extracts its primitives (often using getters) to populate a flat ORM entity for persistence.

*Example:*
```typescript
export class SubscriptionMapper {
  static toDomain(ormEntity: SubscriptionOrmEntity): Subscription | null {
    if (!ormEntity) return null;

    // 1. Reconstruct Value Objects from raw DB columns
    const quota = ConversationQuota.reconstruct(ormEntity.quotaLimit, ormEntity.quotaConsumed);
    const period = Period.reconstruct(ormEntity.periodStartDate, ormEntity.periodEndDate);

    // 2. Reconstruct the Aggregate Root without firing domain events
    return Subscription.reconstruct(
      ormEntity.id,
      ormEntity.serviceProviderId,
      // ...
      quota,
      period,
    );
  }

  static toOrmEntity(domainAggregate: Subscription): SubscriptionOrmEntity | null {
    if (!domainAggregate) return null;

    const ormEntity = new SubscriptionOrmEntity();
    ormEntity.id = domainAggregate.id;
    // Map plain fields...

    // Map Value Objects back to flat columns
    ormEntity.quotaLimit = domainAggregate.quota.limit;
    ormEntity.quotaConsumed = domainAggregate.quota.consumed;

    return ormEntity;
  }
}
```

- **Bootstrapping (`[module-name].module.ts`)**: The root of the module that configures Dependency Injection. It uses custom provider tokens to bind concrete Infrastructure adapters to the abstract Application/Domain ports (e.g., `{ provide: 'SubscriptionRepository', useClass: SubscriptionRepositoryAdapter }`).

## 3. Domain-Driven Design (DDD) Conventions

### Aggregates and Entities

- **Aggregate Root**: The main entry point to a cluster of associated domain objects. Every aggregate root must extend the `AggregateRoot` from `@nestjs/cqrs`. It enforces invariants for the entire aggregate.
- **Encapsulation**: State manipulation is done exclusively through the aggregate's methods. Direct property mutation from outside is strictly prohibited. Properties should be declared as `private` or `readonly`, and only getters are exposed.

*Example:*
```typescript
export class Subscription extends AggregateRoot {
  private _status: SubscriptionStatus;
  private _conversationQuota: ConversationQuota;

  public registerConversationUsage(): void {
    if (this._status === SubscriptionStatus.EXPIRED) {
      throw new SubscriptionExpiredException('Subscription is already expired');
    }
    this._conversationQuota = this._conversationQuota.consume(1);
    this.apply(new ConversationQuotaConsumedEvent({ /* ... */ }));
  }
}
```

### Value Objects

- Represents a descriptive aspect of the domain with no conceptual identity (e.g., Money, DateRange, Address, Quota).
- **Immutability**: Value Objects are strictly immutable. Any operation that modifies the value must return a **new instance** of the Value Object instead of altering its internal state.
- **Two static constructors**: `create` for new instances (may include validation), `reconstruct` for rebuilding from persistence (skips domain events and redundant validation).

*Example:*
```typescript
export class ConversationQuota {
  private constructor(
    private readonly _limit: number,
    private readonly _consumed: number,
  ) {}

  // Used when creating a new quota for the first time
  static create(limit: number): ConversationQuota {
    if (limit <= 0) throw new InvalidQuotaException('Limit must be positive');
    return new ConversationQuota(limit, 0);
  }

  // Used when rebuilding from DB — no validation needed
  static reconstruct(limit: number, consumed: number): ConversationQuota {
    return new ConversationQuota(limit, consumed);
  }

  // Returns a NEW instance — never mutates
  consume(amount: number): ConversationQuota {
    return new ConversationQuota(this._limit, this._consumed + amount);
  }

  get limit(): number { return this._limit; }
  get consumed(): number { return this._consumed; }
  get remaining(): number { return this._limit - this._consumed; }
  get isExhausted(): boolean { return this._consumed >= this._limit; }
}
```

### Domain Exceptions

- All business-rule violations must have specific exception classes located in `domain/exceptions/` (e.g., `SubscriptionExpiredException`, `AlreadySubscribedException`). They carry semantic meaning for the domain and keep the application layer free of generic `throw new Error(...)` calls.

### Domain Events

- Important domain lifecycle milestones are captured as Domain Events (e.g., `SubscriptionStartedEvent`).
- The aggregate uses `this.apply(new Event(...))` to register uncommitted events. These events are only dispatched by the application layer after successful persistence.

## 4. NestJS / CQRS Conventions

### Commands (State Mutation)

- A Command represents an intent to mutate the system state.
- **Command Objects**: Immutable data structures (e.g., `StartSubscriptionCommand`) holding all the parameters required to execute an action.
- **Command Handlers**: Responsible for orchestrating the execution of a single command. The standard execution flow is:
  1. **Retrieve**: Fetch necessary data using Repository Ports or other Gateway Ports.
  2. **Validate**: Check business constraints (using Domain Services if necessary).
  3. **Execute**: Invoke domain logic on the Aggregate Root.
  4. **Merge Context**: Associate the aggregate with the CQRS event publisher using `EventPublisher.mergeObjectContext(aggregate)`.
  5. **Persist**: Save the updated aggregate using the Repository port.
  6. **Commit Events**: Dispatch registered domain events via `aggregate.commit()`.

### Queries (Data Retrieval)

- A Query represents an intent to retrieve data without altering system state.
- **Query Objects**: DTOs containing parameters to filter or identify data (e.g., `GetAvailablePlansQuery`).
- **Query Handlers**: Focus solely on reading data optimally. They are permitted to bypass complex Aggregate implementations and hit the database or adapters directly to return flat DTOs (`AvailablePlanDto`), ensuring high read performance.

### Events and Listeners

- **Event Listeners**: Classes in `application/listeners/` decorated with `@EventsHandler()` that react to domain events dispatched during command execution.
- They are used to trigger side-effects asynchronously, such as sending notifications, writing audit logs, or integrating with other bounded contexts, without blocking or affecting the main system transaction.

### Dependency Injection with CQRS

- Inversion of Control is heavily used to maintain Hexagonal Architecture boundaries. Always inject **abstract classes, Interfaces, or Symbol/String tokens** rather than concrete implementations.

*Example:*
```typescript
constructor(
  @Inject('SubscriptionRepository') // Injected via a token
  private readonly repository: SubscriptionRepository, // Abstract Port
  @Inject(SERVICE_PROVIDER_GATEWAY)
  private readonly serviceProviderGateway: ServiceProviderGatewayPort,
) {}
```

### Implementation Pattern for Agents

When asked to create a new feature, follow this generation order:
1. Define the **Domain Entity/Aggregate** (Logic first).
2. Define the **Repository Port** (Interface).
3. Create the **Command** and **Command Handler**.
4. Implement the **Infrastructure Adapter** (TypeORM/Mongoose).
5. Register everything in the **NestJS Module** using `providers`.
