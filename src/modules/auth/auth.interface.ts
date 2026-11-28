export interface SingupUser{
    id: number;
    name: string;
    email: string;
    password: string;
    role: 'attendee' | 'orgranizer';
}