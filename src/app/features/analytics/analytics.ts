import { HttpClient } from '@angular/common/http';
import { Component, CUSTOM_ELEMENTS_SCHEMA, DestroyRef, inject, OnInit, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { from, map, switchMap } from 'rxjs';

interface MetabaseTokenResponse {
  token: string;
  instance_url: string;
}

interface MetabaseConfig {
  theme: { preset: 'light' };
  isGuest: boolean;
  instanceUrl: string;
}

declare global {
  interface Window {
    metabaseConfig?: MetabaseConfig;
  }
}

const API_URL = 'http://localhost:8000/api/v1';
let embedScriptPromise: Promise<void> | undefined;

function cargarScriptMetabase(instanceUrl: string): Promise<void> {
  if (customElements.get('metabase-dashboard')) {
    return Promise.resolve();
  }

  if (!embedScriptPromise) {
    embedScriptPromise = new Promise<void>((resolve, reject) => {
      const script = document.createElement('script');
      script.src = `${instanceUrl.replace(/\/+$/, '')}/app/embed.js`;
      script.async = true;
      script.onload = () => {
        if (customElements.get('metabase-dashboard')) {
          resolve();
          return;
        }
        reject(new Error('Metabase embed script did not register metabase-dashboard.'));
      };
      script.onerror = () => {
        script.remove();
        reject(new Error('Could not load the Metabase embed script.'));
      };
      document.head.appendChild(script);
    }).catch(error => {
      embedScriptPromise = undefined;
      throw error;
    });
  }

  return embedScriptPromise;
}

@Component({
  selector: 'app-analytics',
  imports: [],
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  templateUrl: './analytics.html',
  styleUrl: './analytics.scss'
})
export class Analytics implements OnInit {
  private readonly http = inject(HttpClient);
  private readonly destroyRef = inject(DestroyRef);

  readonly token = signal<string | null>(null);
  readonly cargando = signal(true);
  readonly error = signal<string | null>(null);

  ngOnInit(): void {
    this.http.get<MetabaseTokenResponse>(`${API_URL}/analytics/metabase-token`).pipe(
      switchMap(response => {
        if (!response.token?.trim() || !response.instance_url?.trim()) {
          throw new Error('The backend returned an incomplete Metabase configuration.');
        }

        const metabaseConfig: MetabaseConfig = {
          theme: { preset: 'light' },
          isGuest: true,
          instanceUrl: response.instance_url.replace(/\/+$/, '')
        };
        window.metabaseConfig = metabaseConfig;

        return from(cargarScriptMetabase(metabaseConfig.instanceUrl)).pipe(
          map(() => response.token)
        );
      }),
      takeUntilDestroyed(this.destroyRef)
    ).subscribe({
      next: token => {
        this.token.set(token);
        this.cargando.set(false);
      },
      error: error => {
        console.error('No se pudo cargar el dashboard de Metabase:', error);
        this.error.set('No se pudo cargar el dashboard. Verifica la conexión e inténtalo nuevamente.');
        this.cargando.set(false);
      }
    });
  }
}
