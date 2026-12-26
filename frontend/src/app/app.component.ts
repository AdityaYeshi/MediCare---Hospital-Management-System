import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { HeaderComponent } from './shared/header/header.component';
import { SidebarComponent } from './shared/sidebar/sidebar.component';
import { AuthService } from './core/auth.service';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [CommonModule, RouterModule, HeaderComponent, SidebarComponent],
  template: `
    <div class="min-vh-100 d-flex flex-column bg-light">
      <app-header *ngIf="isLoggedIn"></app-header>

      <div class="d-flex flex-grow-1 overflow-hidden" *ngIf="isLoggedIn">
        <app-sidebar class="d-none d-md-block"></app-sidebar>
        <main class="flex-grow-1 p-4 overflow-auto">
          <router-outlet></router-outlet>
        </main>
      </div>

      <main *ngIf="!isLoggedIn" class="w-100">
        <router-outlet></router-outlet>
      </main>
    </div>
  `
})
export class AppComponent {
  get isLoggedIn(): boolean {
    return this.authService.isLoggedIn;
  }

  constructor(private authService: AuthService) {}
}
