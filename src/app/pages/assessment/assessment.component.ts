import { Component, OnInit, inject, signal } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';

import { ContentService } from '../../core/content.service';
import { DataService } from '../../core/data.service';
import { AssessmentKind, AttemptResult, LessonPayload } from '../../core/models';

@Component({
  selector: 'app-assessment',
  imports: [RouterLink],
  templateUrl: './assessment.component.html',
})
export class AssessmentComponent implements OnInit {
  private readonly route = inject(ActivatedRoute);
  private readonly data = inject(DataService);
  private readonly content = inject(ContentService);

  readonly kind = signal<AssessmentKind>('quiz');
  readonly payload = signal<LessonPayload | null>(null);
  readonly answers = signal<number[]>([]);
  readonly index = signal(0);
  readonly result = signal<AttemptResult | null>(null);
  readonly loading = signal(true);
  readonly saving = signal(false);
  readonly error = signal('');
  readonly term = signal<number>(0);

  async ngOnInit(): Promise<void> {
    const rawTerm = Number(this.route.snapshot.queryParamMap.get('term') ?? 0);
    this.term.set(rawTerm === 1 || rawTerm === 2 ? rawTerm : 0);
    const kind = (this.route.snapshot.data['kind'] ?? 'quiz') as AssessmentKind;
    this.kind.set(kind);
    const lessonId = Number(this.route.snapshot.paramMap.get('id'));
    await this.content.ensureLoaded();

    try {
      const payload = await this.data.lesson(lessonId, kind);
      this.payload.set(payload);
      this.answers.set(new Array(payload?.questions.length ?? 0).fill(-1));
    } catch {
      this.error.set('تعذر تحميل الأسئلة، جرب تحدث الصفحة.');
    } finally {
      this.loading.set(false);
    }
  }

  get questions() {
    return this.payload()?.questions ?? [];
  }

  current() {
    return this.questions[this.index()];
  }

  select(optionIndex: number): void {
    if (this.result()) {
      return;
    }
    const next = [...this.answers()];
    next[this.index()] = optionIndex;
    this.answers.set(next);
  }

  next(): void {
    if (this.index() < this.questions.length - 1) {
      this.index.set(this.index() + 1);
    }
  }

  previous(): void {
    if (this.index() > 0) {
      this.index.set(this.index() - 1);
    }
  }

  answeredCount(): number {
    return this.answers().filter((a) => a >= 0).length;
  }

  async submit(): Promise<void> {
    if (this.saving() || this.result()) {
      return;
    }

    const missing = this.answers().filter((a) => a < 0).length;
    if (missing > 0) {
      const ok = confirm(`فيه ${missing} سؤال من غير إجابة. تسلم كده؟`);
      if (!ok) {
        return;
      }
    }

    const payload = this.payload();
    if (!payload) {
      return;
    }

    this.saving.set(true);
    this.error.set('');

    try {
      const result = await this.data.submit(payload.lesson.id, this.kind(), this.answers());
      if (result) {
        this.result.set(result);
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    } catch {
      this.error.set('تعذر تسليم الإجابات، جرب تاني.');
    } finally {
      this.saving.set(false);
    }
  }

  retry(): void {
    this.result.set(null);
    this.index.set(0);
    this.answers.set(new Array(this.questions.length).fill(-1));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  percent(): number {
    const result = this.result();
    if (!result || result.total === 0) {
      return 0;
    }
    return Math.round((result.score / result.total) * 100);
  }

  progress(): number {
    return this.questions.length ? Math.round((this.answeredCount() / this.questions.length) * 100) : 0;
  }

  title(): string {
    return this.kind() === 'quiz' ? 'اختبار الدرس' : 'واجب الدرس';
  }
}
