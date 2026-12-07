import { Injectable, inject } from '@angular/core';
import { Router } from '@angular/router';

import { supabase } from './supabase.client';
import { AuthService } from './auth.service';
import {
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

  async myAttempts(): Promise<Attempt[]> {
    const data = await this.rpc<Attempt[]>('my_attempts', {});
    return data ?? [];
  }

  async teacherOverview(): Promise<TeacherOverview | null> {
    return this.rpc<TeacherOverview>('teacher_overview', {});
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
    this.auth.logout();
    void this.router.navigate(['/login']);
  }
}
