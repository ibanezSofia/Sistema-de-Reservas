export interface Service{
    id:string;
    name:string;
    durationMinutes:number;
    priceCents:number;
    bufferMinutes:number;
    isActive:boolean;
}
export interface Employee{
    id:string;
    displayName:string;
    specialty:string;
    isActive:boolean;
    serviceIds:string[];
}
export type AppointmentStatus = 'PENDING' | 'CONFIRMED' | 'CANCELLED' | 'COMPLETED';
export interface Appointment{
    id:string;
    serviceId:string;
    employeeId:string;
    clientId:string;
    startTime:string;
    endTime:string;
    status:AppointmentStatus;
    cancelReason?:string;
    service?:Service;
    employee?:Employee;
}
export interface Timeslot{
    startTime:string;
    endTime:string;
    employeeId:string;
}
