export interface Herramienta {
  id: number;
  nombre: string;
  categoria: string;
  precioDiario: number;
  stock: number;
  imagen: string;
}

export interface Prestamo {
  id?: number;
  cliente: string;
  documento: string;
  herramientaId: number;
  herramientaNombre: string;
  cantidad: number;
  fechaInicio: string;
  fechaFin: string;
  total: number;
  estado: 'Activo' | 'Devuelto';
}