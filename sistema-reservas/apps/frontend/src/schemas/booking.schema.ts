import {z} from 'zod';
export const createBookingSchema = z.object({
    serviceId: z.string().uuid({message:'Seleccioná un servicio'}),
    employeeId: z.string().uuid({message:'Seleccioná un empleado'}),
    startTime: z.string().datetime({message:'Seleccioná un horario'}),
});
export type CreateBookingSchema = z.infer<typeof createBookingSchema>;