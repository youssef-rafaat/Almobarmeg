import { Component, inject } from '@angular/core';
import { Router, RouterLink, RouterLinkActive } from '@angular/router';

import { AuthService } from '../core/auth.service';

@Component({
  selector: 'app-navbar',
  imports: [RouterLink, RouterLinkActive],
  template: `
    <header class="bg-slate-900 text-white sticky top-0 z-40">
      <div class="mx-auto max-w-6xl px-4 md:px-6 h-18 py-3 flex items-center justify-between gap-4">
        <a routerLink="/" class="flex items-center gap-2 text-lg font-extrabold">
          <span class="w-9 h-9 rounded-2xl bg-brand-500 grid place-items-center text-slate-900">&lt;/&gt;</span>
          <span>المبرمج</span>
        </a>

        <nav class="flex items-center gap-1 md:gap-2 text-sm md:text-base">
          <a
            routerLink="/courses"
            routerLinkActive="text-brand-300"
            class="px-3 py-2 rounded-xl whitespace-nowrap hover:bg-white/10"
            >المحتوى</a
          >
          @if (auth.isLoggedIn()) {
            <a
              routerLink="/results"
              routerLinkActive="text-brand-300"
              class="px-3 py-2 rounded-xl whitespace-nowrap hover:bg-white/10"
              >نتائجي</a
            >
            @if (auth.isTeacher()) {
              <a
                routerLink="/teacher"
                routerLinkActive="text-brand-300"
                class="px-3 py-2 rounded-xl whitespace-nowrap hover:bg-white/10"
                >لوحة المدرس</a
              >
            }
          }
        </nav>

        <div class="flex items-center gap-2">
          @if (auth.isLoggedIn()) {
            <span class="hidden md:inline text-slate-300 text-sm">
              {{ auth.student()?.name }}
            </span>
            <button type="button" class="text-sm px-3 py-2 rounded-xl bg-white/10 hover:bg-white/20" (click)="logout()">
              خروج
            </button>
          } @else {
            <a routerLink="/login" class="text-sm px-4 py-2 rounded-xl whitespace-nowrap bg-brand-500 text-slate-900 font-bold">
              دخول
            </a>
          }
        </div>
      </div>
    </header>
  `,
})
export class NavbarComponent {
  readonly auth = inject(AuthService);
  private readonly router = inject(Router);

  logout(): void {
    this.auth.logout();
    void this.router.navigate(['/login']);
  }
}
