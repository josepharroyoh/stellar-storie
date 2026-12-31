export interface Station {
  id: string;
  name: string;
  lat: number;
  lon: number;
  value: number;      // valor último
  pred: number | null; // predicción si la hay
  param?: string;
}
