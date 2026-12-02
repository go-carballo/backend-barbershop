import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
} from 'typeorm';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

@Entity('barbers')
export class Barber {
  @ApiProperty({ example: 'b01d2d61-4eb9-4740-9dfa-e27768e5c84d' })
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @ApiProperty({ example: 'Bruno Cortés' })
  @Column({ type: 'varchar', length: 150 })
  name: string;

  @ApiPropertyOptional({ example: 'bruno@barbershop.com', nullable: true })
  @Column({ type: 'varchar', length: 150, unique: true, nullable: true })
  email: string | null;

  @ApiPropertyOptional({ example: '+54 387 555-1234', nullable: true })
  @Column({ type: 'varchar', length: 30, nullable: true })
  phone: string | null;

  @ApiPropertyOptional({ example: 'Fade', nullable: true })
  @Column({ type: 'varchar', length: 80, nullable: true })
  specialty: string | null;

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
