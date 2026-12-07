import { Injectable, inject } from '@angular/core';
import { Router } from '@angular/router';

import { supabase } from './supabase.client';
import { AuthService } from './auth.service';
import {
  AdminSaveResult,
  AttemptLookup,
  AdminStudent,
  AdminStudentDetail,
  AssessmentKind,
  Attempt,
  AttemptResult,
  Course,
  LessonPayload,
  TeacherOverview,
} from './models';

@Injectable({ providedIn: 'root' })
export class DataService {
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);

  async content(): Promise<Course[]> {
    const data = await this.rpc<{ courses: Course[] }>('course_content', {});
    return data?.courses ?? [];
  }

  async lesson(id: number, kind: AssessmentKind): Promise<LessonPayload | null> {
    return this.rpc<LessonPayload>('lesson_questions', { p_lesson_id: id, p_kind: kind });
  }

  async submit(
    lessonId: number,
    kind: AssessmentKind,
    answers: number[],
  ): Promise<AttemptResult | null> {
    return this.rpc<AttemptResult>('submit_attempt', {
      p_lesson_id: lessonId,
      p_kind: kind,
      p_answers: answers,
    });
  }

  async attemptForLesson(lessonId: number, kind: AssessmentKind): Promise<AttemptLookup | null> {
    return this.rpc<AttemptLookup>('attempt_for_lesson', {
      p_lesson_id: lessonId,
      p_kind: kind,
    });
  }

  async myAttempts(): Promise<Attempt[]> {
    const data = await this.rpc<Attempt[]>('my_attempts', {});
    return data ?? [];
  }

  async teacherOverview(): Promise<TeacherOverview | null> {
    return this.rpc<TeacherOverview>('teacher_overview', {});
  }

  async adminStudents(): Promise<AdminStudent[]> {
    const data = await this.rpc<{ students: AdminStudent[] }>('admin_students', {});
    return data?.students ?? [];
  }

  async adminStudentDetail(id: number): Promise<AdminStudentDetail | null> {
    return this.rpc<AdminStudentDetail>('admin_student_detail', { p_id: id });
  }

  async adminSaveStudent(payload: {
    id: number | null;
    name: string;
    phone: string;
    grade: string;
    role: string;
    code: string;
  }): Promise<AdminSaveResult> {
    const data = await this.rpc<AdminSaveResult>('admin_save_student', {
      p_id: payload.id,
      p_name: payload.name,
      p_phone: payload.phone,
      p_grade: payload.grade,
      p_role: payload.role,
      p_code: payload.code,
    });
    return data ?? { ok: false, error: 'expired' };
  }

  async adminSetCode(id: number, code: string): Promise<AdminSaveResult> {
    const data = await this.rpc<AdminSaveResult>('admin_set_code', { p_id: id, p_code: code });
    return data ?? { ok: false, error: 'expired' };
  }

  async adminToggleActive(id: number): Promise<AdminSaveResult & { is_active?: boolean }> {
    const data = await this.rpc<AdminSaveResult & { is_active?: boolean }>('admin_toggle_active', {
      p_id: id,
    });
    return data ?? { ok: false, error: 'expired' };
  }

  async adminDeleteStudent(id: number): Promise<AdminSaveResult> {
    const data = await this.rpc<AdminSaveResult>('admin_delete_student', { p_id: id });
    return data ?? { ok: false, error: 'expired' };
  }

  private async rpc<T>(fn: string, params: Record<string, unknown>): Promise<T | null> {
    const token = this.auth.token();

    if (!token) {
      this.expire();
      return null;
    }

    const { data, error } = await supabase.rpc(fn, { p_token: token, ...params });

    if (error) {
      throw new Error(error.message);
    }

    if (data === null) {
      this.expire();
      return null;
    }

    return data as T;
  }

  private expire(): void {
    this.auth.expireSession();
    void this.router.navigate(['/login']);
  }
}
