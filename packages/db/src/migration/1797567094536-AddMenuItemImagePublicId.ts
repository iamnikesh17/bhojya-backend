import { MigrationInterface, QueryRunner } from "typeorm";

export class AddMenuItemImagePublicId1797567094536 implements MigrationInterface {
    name = 'AddMenuItemImagePublicId1797567094536'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "menu_items" ADD "imagePublicId" character varying`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "menu_items" DROP COLUMN "imagePublicId"`);
    }

}
