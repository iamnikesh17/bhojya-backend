import { MigrationInterface, QueryRunner } from "typeorm";

export class AddMenuCategories1797305596018 implements MigrationInterface {
    name = 'AddMenuCategories1797305596018'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`CREATE TABLE "menu_categories" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "createdAt" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updatedAt" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "name" character varying NOT NULL, "restaurantId" uuid NOT NULL, "sortOrder" integer NOT NULL DEFAULT '0', "isActive" boolean NOT NULL DEFAULT true, CONSTRAINT "PK_124ae987900336f983881cb04e6" PRIMARY KEY ("id"))`);
        await queryRunner.query(`ALTER TABLE "menu_categories" ADD CONSTRAINT "FK_99fac3bd8f4554721f954244df0" FOREIGN KEY ("restaurantId") REFERENCES "restaurants"("id") ON DELETE CASCADE ON UPDATE NO ACTION`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "menu_categories" DROP CONSTRAINT "FK_99fac3bd8f4554721f954244df0"`);
        await queryRunner.query(`DROP TABLE "menu_categories"`);
    }

}
