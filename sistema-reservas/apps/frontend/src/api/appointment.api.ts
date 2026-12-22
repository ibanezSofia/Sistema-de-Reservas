import { http } from './http';
import type { Appointment, TimeSlot } from '../types/entities';

export const appointmentsApi = {
  async getAvailability(params: { serviceId: string; date: string; employeeId?: string }): Promise<TimeSlot[]> {
    const { data } = await http.get<TimeSlot[]>('/availability', { params });
    return data;
  },
  async getMine(): Promise<Appointment[]> {
    const { data } = await http.get<Appointment[]>('/appointments');
    return data;
  },
  async create(payload: { serviceId: string; employeeId: string; startsAt: string }): Promise<Appointment> {
    const { data } = await http.post<Appointment>('/appointments', payload);
    return data;
  },
  async cancel(id: string, cancelReason?: string): Promise<Appointment> {
    const { data } = await http.patch<Appointment>(`/appointments/${id}/cancel`, { cancelReason });
    return data;
  },
};