import {z} from 'zod';

export const loginSchema = z.object({
    email: z.string().email({message:'Ingresá un email válido'}),
    password: z.string().min(6,{message:'Mínimo 6 caracteres'})
});
export const registerSchema = z.object({
    fullName: z.string().min(2,{message:'Ingresá tu nombre completo'}),
    email: z.string().email({message:'Ingresá un email válido'}),
    phone: z.string().min(8, 'Teléfono inválido').optional().or(z.literal('')),
    password: z.string().min(8,{message:'Mínimo 8 caracteres'})
});
export type LoginSchema = z.infer<typeof loginSchema>;
export type RegisterSchema = z.infer<typeof registerSchema>;