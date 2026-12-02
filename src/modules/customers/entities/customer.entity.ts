import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
} from 'typeorm';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

@Entity('customers')
export class Customer {
  @ApiProperty({ example: '5add9022-b935-4e84-b6ab-718f5248960a' })
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @ApiProperty({ example: 'Ana Pérez' })
  @Column({ type: 'varchar', length: 150 })
  name: string;

  @ApiPropertyOptional({ example: 'ana@example.com', nullable: true })
  @Column({ type: 'varchar', length: 150, unique: true, nullable: true })
  email: string | null;

  @ApiPropertyOptional({ example: '555-0101', nullable: true })
  @Column({ type: 'varchar', length: 30, nullable: true })
  phone: string | null;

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
