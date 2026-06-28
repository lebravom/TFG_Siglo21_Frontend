import { Component, computed, inject, model } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatSidenavModule } from '@angular/material/sidenav';
import { MatToolbarModule } from '@angular/material/toolbar';
import { RouterOutlet } from '@angular/router';
import { CustomSidenav } from '../custom-sidenav/custom-sidenav';
import { AppStore } from '../../app.store';
import { MatMenuModule } from '@angular/material/menu';

@Component({
  selector: 'app-layout',
  imports: [RouterOutlet, MatToolbarModule, MatMenuModule, MatButtonModule, MatIconModule, MatSidenavModule, CustomSidenav],
  templateUrl: './layout.html',
  styleUrl: './layout.scss',
})
export class Layout {
 appStore = inject(AppStore);
 collapsed = model<boolean>(false);

 sidenavWidth = computed(()=> this.collapsed() ? '65px' : '250px'

 )
}
