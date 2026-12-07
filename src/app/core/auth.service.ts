import { Injectable, computed, signal } from '@angular/core';

import { supabase } from './supabase.client';
import { Student } from './models';

const TOKEN_KEY = 'almobarmeg.token';
const STUDENT_KEY = 'almobarmeg.student';

interface LoginResponse {
  ok: boolean;
  error?: string;
  message?: string;
  token?: string;
  student?: Student;
}

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly tokenSignal = signal<string | null>(localStorage.getItem(TOKEN_KEY));
  private readonly studentSignal = signal<Student | null>(this.readStudent());
  private readonly sessionExpiredSignal = signal(false);

  readonly token = this.tokenSignal.asReadonly();
  readonly student = this.studentSignal.asReadonly();
  readonly isLoggedIn = computed(() => !!this.tokenSignal());
  readonly isTeacher = computed(() => this.studentSignal()?.role === 'teacher');
  readonly sessionExpired = this.sessionExpiredSignal.asReadonly();

  async login(phone: string, code: string): Promise<{ ok: boolean; error?: string }> {
    const { data, error } = await supabase.rpc('student_login', {
      p_phone: phone,
      p_code: code,
    });

    if (error) {
      return { ok: false, error: 'تعذر الاتصال بالسيرفر، جرب تاني.' };
    }

    const result = data as LoginResponse | null;

    if (!result?.ok || !result.token || !result.student) {
      if (result?.error === 'inactive' && result.message) {
        return { ok: false, error: result.message };
      }
      return { ok: false, error: 'الرقم أو الكود غلط. راجع بياناتك مع مستر يوسف.' };
    }

    this.sessionExpiredSignal.set(false);
    this.tokenSignal.set(result.token);
    this.studentSignal.set(result.student);
    localStorage.setItem(TOKEN_KEY, result.token);
    localStorage.setItem(STUDENT_KEY, JSON.stringify(result.student));

    return { ok: true };
  }

  expireSession(): void {
    this.logout();
    this.sessionExpiredSignal.set(true);
  }

  clearExpired(): void {
    this.sessionExpiredSignal.set(false);
  }

  logout(): void {
    this.tokenSignal.set(null);
    this.studentSignal.set(null);
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(STUDENT_KEY);
  }

  private readStudent(): Student | null {
    const raw = localStorage.getItem(STUDENT_KEY);
    if (!raw) {
      return null;
    }
    try {
      return JSON.parse(raw) as Student;
    } catch {
      return null;
    }
  }
}
