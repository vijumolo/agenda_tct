
export enum EventType {
  ROAD_CYCLING = 'Ciclismo de Ruta',
  MTB = 'MTB',
  RUNNING = 'Running',
  OTHER = 'Otro',
}

export interface Event {
  id: string;
  name: string;
  type: EventType;
  organizer: string;
  phone: string;
  date: Date;
  location: string;
  participants: number;
  cost: number;
  advancePayment: number;
  isConfirmed: boolean;
}
