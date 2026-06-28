export interface Resultado {
  id: string;
  nombreArchivo: string;
  nombreOriginal: string;
  tamano: number;
  formato: string;
  fechaCarga: Date;
  estado: 'pendiente de procesar' | 'procesando' | 'procesado' | 'error';
  hash?: string;
}
