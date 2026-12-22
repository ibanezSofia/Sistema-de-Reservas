export type UserRole= 'CLIENT' | 'STAFF' | 'ADMIN';
export interface User {
    id:string;
    email:string;
    fullName:string;
    role:UserRole;
    phone?:string;
}
export interface AuthResponse{
    accessToken:string;
    user:User;
} 
export interface LoginPayload{
    email:string;
    password:string;
}
export interface RegisterPayload{
    fullName:string;
    email:string;
    phone?:string;
    password:string;
}