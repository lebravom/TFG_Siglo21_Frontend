export interface Medicion {
  id: number;
  sampleTitle: string;
  sampleDescription: string;
  sampleSize: string;
  sampleType: string;
  sampleGeometry: string;
  sampleTakenOn: string;
  acquisitionStarted: string;
  fecha_validacion?: string | Date | null;
  fecha_aprobacion?: string | Date | null;
}

export interface MedicionUpdate {
  sampleTitle: string;
  sampleDescription: string;
  sampleSize: string;
  sampleType: string;
  sampleGeometry: string;
  sampleTakenOn: string;
  acquisitionStarted: string;
  fecha_validacion?: string | Date | null;
  fecha_aprobacion?: string | Date | null;
}

export interface Variable {
  id: number;
  medicion_id: number;
  nuclideName: string;
  IdConfidence: number;   
  Activity: string;
  ActivityUncertainty: string;
}

// Interfaz para recibir los datos al abrir el modal
export interface MedicionDialogData {
  medicion: Medicion;
  variables: Variable[];
}