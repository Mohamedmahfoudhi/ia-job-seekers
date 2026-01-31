import { MigrationInterface, QueryRunner, Table, TableForeignKey } from 'typeorm';

export class CreateCvTables1706400000000 implements MigrationInterface {
  public async up(queryRunner: QueryRunner): Promise<void> {
    // Create enum type for CV status
    await queryRunner.query(`
      CREATE TYPE cv_status_enum AS ENUM ('pending', 'parsed', 'analyzing', 'analyzed', 'error')
    `);

    // Create CVs table
    await queryRunner.createTable(
      new Table({
        name: 'cvs',
        columns: [
          {
            name: 'id',
            type: 'uuid',
            isPrimary: true,
            generationStrategy: 'uuid',
            default: 'uuid_generate_v4()',
          },
          {
            name: 'userId',
            type: 'uuid',
          },
          {
            name: 'originalFileName',
            type: 'varchar',
          },
          {
            name: 'storedFileName',
            type: 'varchar',
          },
          {
            name: 'filePath',
            type: 'varchar',
          },
          {
            name: 'mimeType',
            type: 'varchar',
          },
          {
            name: 'fileSize',
            type: 'int',
          },
          {
            name: 'parsedContent',
            type: 'text',
            isNullable: true,
          },
          {
            name: 'status',
            type: 'cv_status_enum',
            default: "'pending'",
          },
          {
            name: 'errorMessage',
            type: 'varchar',
            isNullable: true,
          },
          {
            name: 'createdAt',
            type: 'timestamp',
            default: 'now()',
          },
          {
            name: 'updatedAt',
            type: 'timestamp',
            default: 'now()',
          },
        ],
      }),
      true,
    );

    // Add foreign key for userId
    await queryRunner.createForeignKey(
      'cvs',
      new TableForeignKey({
        columnNames: ['userId'],
        referencedColumnNames: ['id'],
        referencedTableName: 'users',
        onDelete: 'CASCADE',
      }),
    );

    // Create CV Analyses table
    await queryRunner.createTable(
      new Table({
        name: 'cv_analyses',
        columns: [
          {
            name: 'id',
            type: 'uuid',
            isPrimary: true,
            generationStrategy: 'uuid',
            default: 'uuid_generate_v4()',
          },
          {
            name: 'cvId',
            type: 'uuid',
            isUnique: true,
          },
          {
            name: 'skills',
            type: 'jsonb',
            isNullable: true,
          },
          {
            name: 'experience',
            type: 'jsonb',
            isNullable: true,
          },
          {
            name: 'education',
            type: 'jsonb',
            isNullable: true,
          },
          {
            name: 'atsScore',
            type: 'int',
            isNullable: true,
          },
          {
            name: 'atsIssues',
            type: 'jsonb',
            isNullable: true,
          },
          {
            name: 'suggestions',
            type: 'jsonb',
            isNullable: true,
          },
          {
            name: 'summary',
            type: 'text',
            isNullable: true,
          },
          {
            name: 'createdAt',
            type: 'timestamp',
            default: 'now()',
          },
          {
            name: 'updatedAt',
            type: 'timestamp',
            default: 'now()',
          },
        ],
      }),
      true,
    );

    // Add foreign key for cvId
    await queryRunner.createForeignKey(
      'cv_analyses',
      new TableForeignKey({
        columnNames: ['cvId'],
        referencedColumnNames: ['id'],
        referencedTableName: 'cvs',
        onDelete: 'CASCADE',
      }),
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    // Drop foreign keys first
    const cvAnalysesTable = await queryRunner.getTable('cv_analyses');
    const cvAnalysesForeignKey = cvAnalysesTable?.foreignKeys.find(
      (fk) => fk.columnNames.indexOf('cvId') !== -1,
    );
    if (cvAnalysesForeignKey) {
      await queryRunner.dropForeignKey('cv_analyses', cvAnalysesForeignKey);
    }

    const cvsTable = await queryRunner.getTable('cvs');
    const cvsForeignKey = cvsTable?.foreignKeys.find(
      (fk) => fk.columnNames.indexOf('userId') !== -1,
    );
    if (cvsForeignKey) {
      await queryRunner.dropForeignKey('cvs', cvsForeignKey);
    }

    // Drop tables
    await queryRunner.dropTable('cv_analyses');
    await queryRunner.dropTable('cvs');

    // Drop enum type
    await queryRunner.query('DROP TYPE cv_status_enum');
  }
}
