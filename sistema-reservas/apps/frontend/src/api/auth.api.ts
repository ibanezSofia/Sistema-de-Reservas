import { http } from './http';
import type {AuthResponse, LoginPayload, RegisterPayload, User} from '../types/auth';

export const authApi = {
    async login(payload: LoginPayload): Promise<AuthResponse> {
        cont { data } = await http.post('/auth/login', payload);
        return data;
    },
    async register(payload: RegisterPayload): Promise<AuthResponse> {
        const { data } = await http.post<AuthResponse>('/auth/register', payload);
        return data;
    },
    async me(): Promise<User> {
        const { data } = await http.get<User>('/auth/me');
        return data;
    },
};