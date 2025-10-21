export type Persona = "Juan" | "Maria" | "Pedro";

export type Categoria =
  | "Alimentación"
  | "Transporte"
  | "Entretenimiento"
  | "Vivienda"
  | "Salud"
  | "Educación"
  | "Otros";

export interface Gasto {
  id: string;
  descripcion: string;
  monto: number;
  quienPago: Persona;
  participantes: Persona[];
  reciboUri: string;
  fecha: string; // dd/mm/yyyy
  categoria: Categoria; // Nueva propiedad
}
