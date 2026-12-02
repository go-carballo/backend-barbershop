import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  ManyToOne,
  JoinColumn,
} from 'typeorm';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Customer } from '../../customers/entities/customer.entity';
import { Barber } from '../../barbers/entities/barber.entity';
import { Service } from '../../services/entities/service.entity';

const dateTransformer = {
  from: (value: string | Date): string => {
    if (value instanceof Date) {
      return value.toISOString().split('T')[0];
    }
    return value;
  },
  to: (value: string | Date): string => {
    if (value instanceof Date) {
      return value.toISOString().split('T')[0];
    }
    return value;
  },
};

@Entity('appointments')
export class Appointment {
  @ApiProperty({ example: '1ee2a576-4a67-4dca-acd8-90001e32ff5d' })
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @ApiProperty({
    example: '5add9022-b935-4e84-b6ab-718f5248960a',
    description: 'UUID of the customer the appointment belongs to.',
  })
  @Column({ name: 'customer_id', type: 'uuid' })
  customerId: string;

  @ApiProperty({
    example: 'b01d2d61-4eb9-4740-9dfa-e27768e5c84d',
    description: 'UUID of the barber assigned to the appointment.',
  })
  @Column({ name: 'barber_id', type: 'uuid' })
  barberId: string;

  @ApiProperty({
    example: '8c7f400b-11c0-4c5d-a0a3-f74e45e12efc',
    description: 'UUID of the scheduled service.',
  })
  @Column({ name: 'service_id', type: 'uuid' })
  serviceId: string;

  @ApiProperty({ example: '2026-11-29' })
  @Column({
    name: 'appointment_date',
    type: 'date',
    transformer: dateTransformer,
  })
  appointmentDate: string;

  @ApiProperty({ example: '17:00:00' })
  @Column({ name: 'start_time', type: 'time' })
  startTime: string;

  @ApiProperty({ example: '17:20:00' })
  @Column({ name: 'end_time', type: 'time' })
  endTime: string;

  @ApiProperty({
    example: 'scheduled',
    enum: ['scheduled', 'confirmed', 'completed', 'cancelled'],
  })
  @Column({ type: 'varchar', length: 50, default: 'scheduled' })
  status: string;

  @ApiPropertyOptional({ example: 'Barba con Ana', nullable: true })
  @Column({ type: 'varchar', length: 500, nullable: true })
  notes: string | null;

  @ApiProperty({ example: '2026-11-26T02:35:43.430Z' })
  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;

  @ApiProperty({ example: '2026-11-26T02:35:43.430Z' })
  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt: Date;

  @ManyToOne(() => Customer, { onDelete: 'RESTRICT', onUpdate: 'CASCADE' })
  @JoinColumn({ name: 'customer_id' })
  customer: Customer;

  @ManyToOne(() => Barber, { onDelete: 'RESTRICT', onUpdate: 'CASCADE' })
  @JoinColumn({ name: 'barber_id' })
  barber: Barber;

  @ManyToOne(() => Service, { onDelete: 'RESTRICT', onUpdate: 'CASCADE' })
  @JoinColumn({ name: 'service_id' })
  service: Service;
}
