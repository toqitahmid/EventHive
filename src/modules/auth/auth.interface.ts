export interface SingupUser{
    id: number;
    name: string;
    email: string;
    password: string;
    role: 'attendee' | 'orgranizer';
};

export interface loginUser{
    email: string;
    password: string;
}