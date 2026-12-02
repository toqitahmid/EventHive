export interface EventData {
  title: string;
  description: string;
  category: string;
  date: string;
  location: string;
  total_seats: number;
  available_seats: number;
  price: number;
}

export interface UpdateEventInput {
  title?: string;
  description?: string;
  category?: string;
  date?: string;
  location?: string;
  total_seats?: number;
  price?: number;
}