import { CommonModule } from '@angular/common';
import { Component, computed, inject, Input, signal } from '@angular/core';
import { MatIconModule } from '@angular/material/icon';
import { MatListModule } from '@angular/material/list';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { MenuItem } from '../../models/menuItem.model';
import { AppStore } from '../../app.store';

@Component({
  selector: 'app-custom-sidenav',
  imports: [MatListModule, MatIconModule, CommonModule, RouterLink, RouterLinkActive],
  templateUrl: './custom-sidenav.html',
  styleUrl: './custom-sidenav.scss',
})
export class CustomSidenav {
  store = inject(AppStore);

  rutasBase= signal<MenuItem[]>([
    { label: 'Dashboard', icon: 'dashboard', route: 'dashboard' },
    { label: 'Procesar', icon: 'video_library', route: 'procesar-medicion' },
    { label: 'Analytics', icon: 'analytics', route: 'analytics' },
  ]);

  menuItems = computed(() => {
    const rolActual = this.store.user()?.role;
    
    if (rolActual === 'INVITADO') {
      // Excluimos la ruta 'procesar-medicion'
      return this.rutasBase().filter((item: MenuItem) => item.route !== 'procesar-medicion');
    }
    
    // Si es otro rol (ADMIN, ANALISTA, etc.), devolvemos todas las rutas
    return this.rutasBase();
  });



  sideNavcollapsed = signal(false);

  @Input() set collapsed(val: boolean){
    this.sideNavcollapsed.set(val);
  }
  profilePicSize = computed(() => this.sideNavcollapsed() ? '32' : '100');
}
