import 'reflect-metadata';
import { ConflictException } from '@nestjs/common';
import { EventEmitter2 } from '@nestjs/event-emitter';
import { Test, type TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { vi } from 'vitest';
import { AppointmentsService } from './appointments.service';
import { Appointment } from './entities/appointment.entity';
import { Customer } from '../customers/entities/customer.entity';
import { Barber } from '../barbers/entities/barber.entity';
import { Service } from '../services/entities/service.entity';

type QueryBuilderMock = {
  where: ReturnType<typeof vi.fn>;
  andWhere: ReturnType<typeof vi.fn>;
  getOne: ReturnType<typeof vi.fn>;
};

const makeQueryBuilder = (getOneValue: unknown): QueryBuilderMock => {
  const builder = {} as QueryBuilderMock;
  builder.where = vi.fn(() => builder);
  builder.andWhere = vi.fn(() => builder);
  builder.getOne = vi.fn().mockResolvedValue(getOneValue);
  return builder;
};

const activeCustomer = { id: 'customer-1', isActive: true };
const activeBarber = { id: 'barber-1', isActive: true };
const activeService = { id: 'service-1', isActive: true };

describe('AppointmentsService', () => {
  let service: AppointmentsService;
  let queryBuilder: QueryBuilderMock;
  let appointmentsRepository: {
    createQueryBuilder: ReturnType<typeof vi.fn>;
    create: ReturnType<typeof vi.fn>;
    save: ReturnType<typeof vi.fn>;
    findOne: ReturnType<typeof vi.fn>;
  };

  const setup = async (getOneValue: unknown) => {
    queryBuilder = makeQueryBuilder(getOneValue);
    appointmentsRepository = {
      createQueryBuilder: vi.fn(() => queryBuilder),
      create: vi.fn((value: unknown) => value),
      save: vi.fn((value: object) =>
        Promise.resolve({ ...value, id: 'appointment-new' }),
      ),
      findOne: vi.fn().mockResolvedValue(null),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AppointmentsService,
        {
          provide: getRepositoryToken(Appointment),
          useValue: appointmentsRepository,
        },
        {
          provide: getRepositoryToken(Customer),
          useValue: { findOne: vi.fn().mockResolvedValue(activeCustomer) },
        },
        {
          provide: getRepositoryToken(Barber),
          useValue: { findOne: vi.fn().mockResolvedValue(activeBarber) },
        },
        {
          provide: getRepositoryToken(Service),
          useValue: { findOne: vi.fn().mockResolvedValue(activeService) },
        },
        { provide: EventEmitter2, useValue: { emit: vi.fn() } },
      ],
    }).compile();

    service = module.get<AppointmentsService>(AppointmentsService);
  };

  const createInput = {
    customerId: 'customer-1',
    barberId: 'barber-1',
    serviceId: 'service-1',
    appointmentDate: '2026-12-10',
    startTime: '15:00:00',
    endTime: '15:30:00',
  };

  it('should be defined', async () => {
    await setup(null);
    expect(service).toBeDefined();
  });

  describe('overlap protection', () => {
    it('rejects a colliding appointment naming the occupied window', async () => {
      await setup({ startTime: '15:00:00', endTime: '15:30:00' });

      await expect(service.create(createInput)).rejects.toBeInstanceOf(
        ConflictException,
      );
      await expect(service.create(createInput)).rejects.toThrow(
        'The barber already has an appointment from 15:00 to 15:30.',
      );
    });

    it('writes nothing when the appointment is rejected', async () => {
      await setup({ startTime: '15:00:00', endTime: '15:30:00' });

      await expect(service.create(createInput)).rejects.toBeInstanceOf(
        ConflictException,
      );
      expect(appointmentsRepository.save).not.toHaveBeenCalled();
    });

    it('saves when the barber is free', async () => {
      await setup(null);

      const saved = await service.create(createInput);

      expect(appointmentsRepository.save).toHaveBeenCalledTimes(1);
      expect(saved).toMatchObject({
        id: 'appointment-new',
        barberId: 'barber-1',
        startTime: '15:00:00',
      });
    });

    it('never treats a cancelled appointment as a conflict', async () => {
      await setup(null);

      await service.create(createInput);

      expect(queryBuilder.andWhere).toHaveBeenCalledWith(
        'appointment.status != :cancelledStatus',
        { cancelledStatus: 'cancelled' },
      );
    });

    it('excludes the edited appointment from its own conflict query', async () => {
      await setup(null);
      appointmentsRepository.findOne.mockResolvedValue({
        id: 'appointment-1',
        customerId: 'customer-1',
        barberId: 'barber-1',
        serviceId: 'service-1',
        appointmentDate: '2026-12-10',
        startTime: '15:00:00',
        endTime: '15:30:00',
        status: 'scheduled',
      });

      await service.update('appointment-1', {
        startTime: '14:00:00',
        endTime: '14:30:00',
      });

      expect(queryBuilder.andWhere).toHaveBeenCalledWith(
        'appointment.id != :excludeId',
        { excludeId: 'appointment-1' },
      );
    });
  });
});
