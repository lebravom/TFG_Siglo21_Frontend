import { CommonModule } from '@angular/common';
import { Component, computed, inject, Input, signal } from '@angular/core';
import { MatIconModule } from '@angular/material/icon';
import { MatListModule } from '@angular/material/list';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { MenuItem } from '../../models/menuItem.model';
import { AppStore } from '../../app.store';
import { isAdministratorRole } from '../guards/auth.guards';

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
    const items = this.rutasBase();
    const user = this.store.user();

    return isAdministratorRole(user?.rol ?? user?.role)
      ? [...items, { label: 'Usuarios', icon: 'manage_accounts', route: 'usuarios' }]
      : items;
  });



  sideNavcollapsed = signal(false);

  @Input() set collapsed(val: boolean){
    this.sideNavcollapsed.set(val);
  }
  profilePicSize = computed(() => this.sideNavcollapsed() ? '32' : '100');

  onAvatarError(event: Event) {
    const img = event.target as HTMLImageElement;
    if (!img.src.endsWith('/default-user.png')) {
      img.src = '/default-user.png';
    }
  }
}
