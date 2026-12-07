import { Component, inject } from '@angular/core';
import { Router, RouterLink, RouterLinkActive } from '@angular/router';

import { AuthService } from '../core/auth.service';
import { ThemeService } from '../core/theme.service';

@Component({
  selector: 'app-navbar',
  imports: [RouterLink, RouterLinkActive],
  template: `
    <header class="bg-slate-900 text-white sticky top-0 z-40 shadow-lg shadow-slate-950/10">
      <div
        class="mx-auto max-w-6xl px-3 sm:px-4 md:px-6 py-2.5 flex flex-wrap md:flex-nowrap items-center gap-x-3 gap-y-2"
      >
        <a routerLink="/" class="flex items-center gap-2 text-base sm:text-lg font-extrabold shrink-0">
          <span class="w-9 h-9 rounded-2xl bg-brand-500 grid place-items-center text-slate-900">&lt;/&gt;</span>
          <span class="flex flex-col leading-tight">
            <span>المبرمج</span>
            <span class="text-[10px] sm:text-[11px] font-bold tracking-[0.18em] text-brand-300" dir="ltr">Elmobarmeg</span>
          </span>
        </a>

        <div class="ms-auto flex items-center gap-1.5 sm:gap-2 order-2 md:order-3">
          <button
            type="button"
            class="theme-toggle press"
            [attr.aria-label]="theme.theme() === 'dark' ? 'الوضع النهاري' : 'الوضع الليلي'"
            [attr.aria-pressed]="theme.theme() === 'dark'"
            [title]="theme.theme() === 'dark' ? 'الوضع النهاري' : 'الوضع الليلي'"
            (click)="theme.toggle()"
          >
            <span class="text-base leading-none">{{ theme.theme() === 'dark' ? '☀️' : '🌙' }}</span>
          </button>

          @if (auth.isLoggedIn()) {
            <span class="inline text-slate-300 text-sm truncate max-w-[5.5rem] sm:max-w-[9rem]">
              {{ auth.student()?.name }}
            </span>
            <button
              type="button"
              class="text-sm px-3 py-2 rounded-xl bg-white/10 hover:bg-white/20 press"
              (click)="logout()"
            >
              خروج
            </button>
          } @else {
            <a
              routerLink="/login"
              class="text-sm px-3.5 py-2 rounded-xl whitespace-nowrap bg-brand-500 text-slate-900 font-bold press"
            >
              دخول
            </a>
          }
        </div>

        <nav
          class="order-3 md:order-2 w-full md:w-auto flex items-center gap-1 md:gap-2 text-sm md:text-base overflow-x-auto no-scrollbar"
        >
          <a
            routerLink="/courses"
            routerLinkActive="text-brand-300 bg-white/5"
            class="px-3 py-2 rounded-xl whitespace-nowrap hover:bg-white/10 transition-colors"
            >المحتوى</a
          >
          @if (auth.isLoggedIn()) {
            <a
              routerLink="/results"
              routerLinkActive="text-brand-300 bg-white/5"
              class="px-3 py-2 rounded-xl whitespace-nowrap hover:bg-white/10 transition-colors"
              >نتائجي</a
            >
            @if (auth.isTeacher()) {
              <a
                routerLink="/admin"
                routerLinkActive="text-brand-300 bg-white/5"
                class="px-3 py-2 rounded-xl whitespace-nowrap hover:bg-white/10 transition-colors"
                >لوحة التحكم</a
              >
            }
          }
        </nav>
      </div>
    </header>
  `,
})
export class NavbarComponent {
  readonly auth = inject(AuthService);
  readonly theme = inject(ThemeService);
  private readonly router = inject(Router);

  logout(): void {
    this.auth.logout();
    void this.router.navigate(['/login']);
  }
}
