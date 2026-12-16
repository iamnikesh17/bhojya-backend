import { MigrationInterface, QueryRunner } from "typeorm";

export class AddMenuItemModifiers1797434037898 implements MigrationInterface {
    name = 'AddMenuItemModifiers1797434037898'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "menu_items" ADD "modifierGroups" jsonb`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "menu_items" DROP COLUMN "modifierGroups"`);
    }

}
