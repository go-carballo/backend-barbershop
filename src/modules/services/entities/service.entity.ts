import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
} from 'typeorm';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

@Entity('services')
export class Service {
  @ApiProperty({ example: '8c7f400b-11c0-4c5d-a0a3-f74e45e12efc' })
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @ApiProperty({ example: 'Corte de cabello' })
  @Column({ type: 'varchar', length: 150 })
  name: string;

  @ApiPropertyOptional({
    example: 'Corte con máquinas y tijeras',
    nullable: true,
    description: 'Optional details about what the service includes.',
  })
  @Column({ type: 'varchar', length: 500, nullable: true })
  description: string | null;

  @ApiProperty({ example: 30 })
  @Column({ name: 'duration_minutes', type: 'int' })
  durationMinutes: number;

  @ApiProperty({ example: 4500 })
  @Column({
    type: 'decimal',
    precision: 10,
    scale: 2,
    transformer: {
      to: (value: number) => value,
      from: (value: string) => Number(value),
    },
  })
  price: number;

  @ApiProperty({ example: true })
  @Column({ name: 'is_active', type: 'boolean', default: true })
  isActive: boolean;

  @ApiProperty({ example: '2026-11-26T02:35:43.430Z' })
  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;

  @ApiProperty({ example: '2026-11-26T02:35:43.430Z' })
  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt: Date;
}
