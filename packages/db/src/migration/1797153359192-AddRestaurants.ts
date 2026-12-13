import { MigrationInterface, QueryRunner } from "typeorm";

export class AddRestaurants1797153359192 implements MigrationInterface {
    name = 'AddRestaurants1797153359192'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`CREATE TABLE "restaurants" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "createdAt" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updatedAt" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "name" character varying NOT NULL, "ownerId" uuid NOT NULL, "address" character varying, "phone" character varying, "currency" character varying NOT NULL DEFAULT 'NPR', "settings" jsonb, CONSTRAINT "PK_e2133a72eb1cc8f588f7b503e68" PRIMARY KEY ("id"))`);
        await queryRunner.query(`CREATE TYPE "public"."restaurant_members_role_enum" AS ENUM('owner', 'manager', 'waiter', 'chef')`);
        await queryRunner.query(`CREATE TABLE "restaurant_members" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "createdAt" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updatedAt" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "restaurantId" uuid NOT NULL, "userId" uuid NOT NULL, "role" "public"."restaurant_members_role_enum" NOT NULL DEFAULT 'waiter', CONSTRAINT "UQ_dd02907cfb63c230209d99036ef" UNIQUE ("restaurantId", "userId"), CONSTRAINT "PK_f89808992317ab1d40d79739fc0" PRIMARY KEY ("id"))`);
        await queryRunner.query(`ALTER TABLE "restaurants" ADD CONSTRAINT "FK_9519e81d388514ec631d23fefca" FOREIGN KEY ("ownerId") REFERENCES "users"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "restaurant_members" ADD CONSTRAINT "FK_3455f6fa703d7ceb6bfd4e34d41" FOREIGN KEY ("restaurantId") REFERENCES "restaurants"("id") ON DELETE CASCADE ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "restaurant_members" ADD CONSTRAINT "FK_867a8b835e840b0b0e52540a29c" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "restaurant_members" DROP CONSTRAINT "FK_867a8b835e840b0b0e52540a29c"`);
        await queryRunner.query(`ALTER TABLE "restaurant_members" DROP CONSTRAINT "FK_3455f6fa703d7ceb6bfd4e34d41"`);
        await queryRunner.query(`ALTER TABLE "restaurants" DROP CONSTRAINT "FK_9519e81d388514ec631d23fefca"`);
        await queryRunner.query(`DROP TABLE "restaurant_members"`);
        await queryRunner.query(`DROP TYPE "public"."restaurant_members_role_enum"`);
        await queryRunner.query(`DROP TABLE "restaurants"`);
    }

}
