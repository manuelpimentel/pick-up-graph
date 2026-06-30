import { MigrationInterface, QueryRunner } from "typeorm";

export class Init1782821135516 implements MigrationInterface {
    name = 'Init1782821135516'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`CREATE TABLE "volunteers" ("id" uuid NOT NULL, "phone" character varying NOT NULL, "status" character varying NOT NULL, "sessionId" character varying, CONSTRAINT "PK_f4e65e37cf47256e3f580ecee62" PRIMARY KEY ("id"))`);
        await queryRunner.query(`CREATE UNIQUE INDEX "IDX_3d3df0a3a90703d7b92644ec5c" ON "volunteers" ("phone") `);
        await queryRunner.query(`CREATE INDEX "IDX_632f9013348f40d1c2c0fb952c" ON "volunteers" ("sessionId") `);
        await queryRunner.query(`CREATE TABLE "needs" ("id" uuid NOT NULL, "institutionLocationId" character varying NOT NULL, "category" character varying NOT NULL, "quantity" integer NOT NULL, "urgency" character varying NOT NULL, "status" character varying NOT NULL, CONSTRAINT "PK_fdb71d393bc390a1a09ac047dd1" PRIMARY KEY ("id"))`);
        await queryRunner.query(`CREATE INDEX "IDX_05d8bc4899ffc3d8d68000847d" ON "needs" ("institutionLocationId") `);
        await queryRunner.query(`CREATE INDEX "IDX_7444e5cedadaa73b50e0c36228" ON "needs" ("status") `);
        await queryRunner.query(`CREATE TABLE "locations" ("id" uuid NOT NULL, "name" character varying NOT NULL, "type" character varying NOT NULL, "lat" double precision NOT NULL, "lng" double precision NOT NULL, CONSTRAINT "PK_7cc1c9e3853b94816c094825e74" PRIMARY KEY ("id"))`);
        await queryRunner.query(`CREATE TABLE "parcels" ("id" uuid NOT NULL, "locator" character varying NOT NULL, "manifest" jsonb NOT NULL, "tier" character varying NOT NULL, "donorId" character varying, "status" character varying NOT NULL, "currentHolderId" character varying, "currentLocationId" character varying, "releasedAt" TIMESTAMP WITH TIME ZONE, "hasUnverifiedCustody" boolean NOT NULL DEFAULT false, "contentChecks" jsonb NOT NULL DEFAULT '[]', CONSTRAINT "PK_47847f79fee8a3926f2b3022a96" PRIMARY KEY ("id"))`);
        await queryRunner.query(`CREATE UNIQUE INDEX "IDX_a0486ef3f18cbd9667304ec6d5" ON "parcels" ("locator") `);
        await queryRunner.query(`CREATE INDEX "IDX_964bff2ba652508b007e419f5b" ON "parcels" ("currentHolderId") `);
        await queryRunner.query(`CREATE INDEX "IDX_f9a79b86dfa3d3eed4a4dd5d74" ON "parcels" ("currentLocationId") `);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`DROP INDEX "public"."IDX_f9a79b86dfa3d3eed4a4dd5d74"`);
        await queryRunner.query(`DROP INDEX "public"."IDX_964bff2ba652508b007e419f5b"`);
        await queryRunner.query(`DROP INDEX "public"."IDX_a0486ef3f18cbd9667304ec6d5"`);
        await queryRunner.query(`DROP TABLE "parcels"`);
        await queryRunner.query(`DROP TABLE "locations"`);
        await queryRunner.query(`DROP INDEX "public"."IDX_7444e5cedadaa73b50e0c36228"`);
        await queryRunner.query(`DROP INDEX "public"."IDX_05d8bc4899ffc3d8d68000847d"`);
        await queryRunner.query(`DROP TABLE "needs"`);
        await queryRunner.query(`DROP INDEX "public"."IDX_632f9013348f40d1c2c0fb952c"`);
        await queryRunner.query(`DROP INDEX "public"."IDX_3d3df0a3a90703d7b92644ec5c"`);
        await queryRunner.query(`DROP TABLE "volunteers"`);
    }

}
