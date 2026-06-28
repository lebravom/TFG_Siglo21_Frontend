import { Injectable, inject, PLATFORM_ID, effect, NgZone } from '@angular/core';
import { signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { isPlatformBrowser } from '@angular/common';
import { Resultado } from '../models/resultado.model';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class ResultadosServicio {
  // Constantes de validación
  private readonly FORMATOS_PERMITIDOS = ['pdf'];
  private readonly TAMANO_MAXIMO = 25 * 1024 * 1024; // 25 MB en bytes
  private readonly STORAGE_KEY = 'resultados_app_data';
  private readonly API_URL = 'http://localhost:8000/api/v1'; // Endpoint API de FastAPI

  resultados = signal<Resultado[]>([]);
  private platformId = inject(PLATFORM_ID);
  private http = inject(HttpClient);
  private zone = inject(NgZone); // Inyectamos NgZone para detectar cambios fuera de Angular
  private archivosFisicos = new Map<string, File>(); // Cache temporal de archivos para procesamiento

  constructor() {
    if (isPlatformBrowser(this.platformId)) {
      const datosGuardados = localStorage.getItem(this.STORAGE_KEY);
      if (datosGuardados) {
        try {
          this.hidratarDatos(datosGuardados);
        } catch (error) {
          console.error('Error parsing stored resultados:', error);
        }
      }

      // Persistencia automática reactiva
      effect(() => {
        localStorage.setItem(this.STORAGE_KEY, JSON.stringify(this.resultados()));
      });
    }
  }

  /**
   * Valida un archivo antes de cargarlo
   * @param archivo - Archivo a validar
   * @returns Objeto con resultado de validación y mensaje de error si aplica
   */
  validarArchivo(archivo: File): { valido: boolean; mensaje?: string } {
    // Validar extensión
    const extension = archivo.name.split('.').pop()?.toLowerCase();
    if (!extension || !this.FORMATOS_PERMITIDOS.includes(extension)) {
      return {
        valido: false,
        mensaje: `Formato no permitido. Solo se aceptan: ${this.FORMATOS_PERMITIDOS.join(', ').toUpperCase()}`,
      };
    }

    // Validar tamaño
    if (archivo.size > this.TAMANO_MAXIMO) {
      const tamanoMax = this.TAMANO_MAXIMO / (1024 * 1024); // Convertir a MB
      return {
        valido: false,
        mensaje: `El archivo excede el límite permitido de ${tamanoMax} MB`,
      };
    }

    return { valido: true };
  }

  /**
   * Detecta si un archivo duplicado existe (por nombre)
   * @param nombreArchivo - Nombre del archivo a verificar
   * @returns Objeto con información del archivo duplicado si existe
   */
  detectarDuplicado(
    nombreArchivo: string
  ): { duplicado: boolean; archivo?: Resultado } {
    const resultadosActuales = this.resultados();
    const archivoDuplicado = resultadosActuales.find(
      (r) => r.nombreOriginal === nombreArchivo
    );

    if (archivoDuplicado) {
      return { duplicado: true, archivo: archivoDuplicado };
    }

    return { duplicado: false };
  }

  /**
   * Agrega un nuevo resultado al repositorio
   * @param archivo - Archivo a agregar
   * @returns El resultado creado
   */
  agregarResultado(archivo: File): Resultado {
    const nuevoResultado: Resultado = {
      id: this.generarId(),
      nombreArchivo: this.generarNombreSeguro(archivo.name),
      nombreOriginal: archivo.name,
      tamano: archivo.size,
      formato: archivo.name.split('.').pop()?.toLowerCase() || 'desconocido',
      fechaCarga: new Date(),
      estado: 'pendiente de procesar',
      hash: this.generarHash(archivo.name + archivo.size + Date.now()),
    };

    this.resultados.update((valores) => [...valores, nuevoResultado]);
    this.archivosFisicos.set(nuevoResultado.id, archivo);

    return nuevoResultado;
  }

  /**
   * Actualiza el estado de un resultado
   * @param id - ID del resultado
   * @param nuevoEstado - Nuevo estado
   */
  actualizarEstado(
    id: string,
    nuevoEstado: Resultado['estado']
  ): void {
    this.resultados.update((valores) =>
      valores.map((r) => (r.id === id ? { ...r, estado: nuevoEstado } : r))
    );
  }

  /**
   * Obtiene todos los resultados
   */
  obtenerResultados(): Resultado[] {
    return this.resultados();
  }

  /**
   * Elimina un resultado
   * @param id - ID del resultado a eliminar
   */
  eliminarResultado(id: string): void {
    this.resultados.update((valores) => valores.filter((r) => r.id !== id));
    this.archivosFisicos.delete(id);
  }

  /**
   * Envía el archivo y su metadata a FastAPI para procesamiento con Docling
   * @param resultado - El objeto de resultado con la metadata
   */
  enviarAFastApi(resultado: Resultado): Observable<any> {
    return new Observable((observer) => {
      const archivo = this.archivosFisicos.get(resultado.id);

      if (!archivo) {
        observer.error(new Error('Archivo físico no encontrado en la caché.'));
        return;
      }

      const formData = new FormData();
      formData.append('file', archivo);
    //  formData.append('id', resultado.id);
    //  formData.append('nombreOriginal', resultado.nombreOriginal);
    //  formData.append('formato', resultado.formato);

      // Usamos fetch nativo para poder procesar el Server-Sent Event stream a partir de un POST
      fetch(`${this.API_URL}/procesar`, {
        method: 'POST',
        body: formData,
      })
        .then(async (response) => {
          if (!response.ok) {
            throw new Error(`Error HTTP: ${response.status}`);
          }
          if (!response.body) {
            throw new Error('La respuesta del servidor no contiene un stream de datos.');
          }

          // Leemos el stream que devuelve FastAPI
          const reader = response.body.pipeThrough(new TextDecoderStream()).getReader();
          let buffer = '';

          try {
            while (true) {
              const { value, done } = await reader.read();
              if (done) break;

              buffer += value;
              const messages = buffer.split('\n\n'); // SSE separa eventos por doble salto de línea
              buffer = messages.pop() || ''; // El último fragmento puede ser un mensaje incompleto, lo guardamos para el siguiente ciclo
              // SSE envía la data en el formato "data: {json_string}"
              // Dividimos por saltos de línea para procesar múltiples eventos que puedan llegar juntos

              for (const msg of messages) {
                const lines = msg.split('\n');
                for (const line of lines) {
                  if (line.startsWith('data: ')) {
                    const dataStr = line.substring(6).trim();
                    if (dataStr) {
                      try {
                        const data = JSON.parse(dataStr);
                        this.zone.run(() => {
                          this.actualizarEstado(resultado.id, data.status);
                          observer.next(data);
                        });
                      } catch (jsonError) {
                        // Si falla el parseo, no rompemos el stream, solo lo ignoramos y logueamos
                        console.warn('Chunk malformado ignorado:', dataStr);
                      }
                    }
                  }

                }
              }
            }
            // El stream terminó normalmente
            this.zone.run(() => {
              observer.complete();
            });

          } catch (streamError) {
            this.zone.run(() => {
              observer.error(streamError);
            });
          } finally {
            reader.releaseLock();
          }
        })
        .catch((err) => {
          this.zone.run(() => {
            this.actualizarEstado(resultado.id, 'error');
            observer.error(err);
          });
        });
    });
  }

  private generarId(): string {
    return `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
  }

  private generarNombreSeguro(nombreOriginal: string): string {
    const timestamp = Date.now();
    const extension = nombreOriginal.split('.').pop();
    return `resultado-${timestamp}.${extension}`;
  }

  private generarHash(input: string): string {
    let hash = 0;
    for (let i = 0; i < input.length; i++) {
      const char = input.charCodeAt(i);
      hash = (hash << 5) - hash + char;
      hash = hash & hash; // Convertir a int de 32 bits
    }
    return Math.abs(hash).toString(16);
  }

  private hidratarDatos(datos: string): void {
    const parsedData: unknown = JSON.parse(datos);
    if (Array.isArray(parsedData)) {
      const hydratedData = parsedData.map((item) => ({
        ...item,
        fechaCarga: item instanceof Object && 'fechaCarga' in item
          ? new Date((item as Record<string, unknown>)['fechaCarga'] as string | number)
          : new Date(),
      })) as Resultado[];
      this.resultados.set(hydratedData);
    }
  }
}
