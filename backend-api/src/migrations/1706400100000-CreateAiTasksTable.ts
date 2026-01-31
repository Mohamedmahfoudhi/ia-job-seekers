import { MigrationInterface, QueryRunner, Table, TableForeignKey } from 'typeorm';

export class CreateAiTasksTable1706400100000 implements MigrationInterface {
  public async up(queryRunner: QueryRunner): Promise<void> {
    // Create enum types
    await queryRunner.query(`
      CREATE TYPE task_type_enum AS ENUM ('cv_analysis', 'job_parsing', 'job_matching', 'cover_letter')
    `);

    await queryRunner.query(`
      CREATE TYPE task_status_enum AS ENUM ('pending', 'processing', 'completed', 'failed')
    `);

    // Create ai_tasks table
    await queryRunner.createTable(
      new Table({
        name: 'ai_tasks',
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
            name: 'type',
            type: 'task_type_enum',
          },
          {
            name: 'status',
            type: 'task_status_enum',
            default: "'pending'",
          },
          {
            name: 'payload',
            type: 'jsonb',
            isNullable: true,
          },
          {
            name: 'result',
            type: 'jsonb',
            isNullable: true,
          },
          {
            name: 'errorMessage',
            type: 'varchar',
            isNullable: true,
          },
          {
            name: 'relatedEntityId',
            type: 'uuid',
            isNullable: true,
          },
          {
            name: 'relatedEntityType',
            type: 'varchar',
            isNullable: true,
          },
          {
            name: 'startedAt',
            type: 'timestamp',
            isNullable: true,
          },
          {
            name: 'completedAt',
            type: 'timestamp',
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
      'ai_tasks',
      new TableForeignKey({
        columnNames: ['userId'],
        referencedColumnNames: ['id'],
        referencedTableName: 'users',
        onDelete: 'CASCADE',
      }),
    );

    // Create index on status for efficient queries
    await queryRunner.query(`
      CREATE INDEX idx_ai_tasks_status ON ai_tasks(status)
    `);

    // Create index on userId for efficient queries
    await queryRunner.query(`
      CREATE INDEX idx_ai_tasks_user ON ai_tasks("userId")
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    // Drop indexes
    await queryRunner.query('DROP INDEX idx_ai_tasks_status');
    await queryRunner.query('DROP INDEX idx_ai_tasks_user');

    // Drop foreign key
    const table = await queryRunner.getTable('ai_tasks');
    const foreignKey = table?.foreignKeys.find((fk) => fk.columnNames.indexOf('userId') !== -1);
    if (foreignKey) {
      await queryRunner.dropForeignKey('ai_tasks', foreignKey);
    }

    // Drop table
    await queryRunner.dropTable('ai_tasks');

    // Drop enum types
    await queryRunner.query('DROP TYPE task_status_enum');
    await queryRunner.query('DROP TYPE task_type_enum');
  }
}
