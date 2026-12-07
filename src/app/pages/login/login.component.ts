import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';

import { AuthService } from '../../core/auth.service';

@Component({
  selector: 'app-login',
  imports: [FormsModule, RouterLink],
  templateUrl: './login.component.html',
})
export class LoginComponent {
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);

  readonly phone = signal('');
  readonly code = signal('');
  readonly error = signal('');
  readonly loading = signal(false);

  async submit(): Promise<void> {
    if (this.loading()) {
      return;
    }

    this.error.set('');
    const phone = this.phone().replace(/\D/g, '');
    const code = this.code().trim();

    if (phone.length < 11) {
      this.error.set('اكتب رقم الموبايل كامل (11 رقم).');
      return;
    }

    if (code.length !== 6) {
      this.error.set('كود الدخول 6 حروف/أرقام.');
      return;
    }

    this.loading.set(true);
    const result = await this.auth.login(phone, code);
    this.loading.set(false);

    if (!result.ok) {
      this.error.set(result.error ?? 'حصل خطأ، جرب تاني.');
      return;
    }

    await this.router.navigate([this.auth.isTeacher() ? '/teacher' : '/courses']);
  }
}
