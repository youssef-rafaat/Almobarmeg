import { Component, OnInit, inject, signal } from '@angular/core';
import { DatePipe } from '@angular/common';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';

import { ContentService, LessonLocation } from '../../core/content.service';
import { DataService } from '../../core/data.service';
import { Attempt } from '../../core/models';

@Component({
  selector: 'app-lesson',
  imports: [RouterLink, DatePipe],
  templateUrl: './lesson.component.html',
})
export class LessonComponent implements OnInit {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly data = inject(DataService);

  readonly content = inject(ContentService);
  readonly location = signal<LessonLocation | undefined>(undefined);
  readonly attempts = signal<Attempt[]>([]);
  readonly loading = signal(true);

  async ngOnInit(): Promise<void> {
    const id = Number(this.route.snapshot.paramMap.get('id'));
    await this.content.ensureLoaded();
    const location = this.content.locateLesson(id);
    this.location.set(location);
    this.attempts.set((await this.data.myAttempts()).filter((a) => a.lesson_id === id));
    this.loading.set(false);

    // keep the URL tied to the lesson's own term, so links and back-navigation stay in the right term
    const requested = Number(this.route.snapshot.queryParamMap.get('term') ?? 0);
    if (location && requested !== location.chapter.term) {
      void this.router.navigate(['/lesson', id], {
        queryParams: { term: location.chapter.term },
        replaceUrl: true,
      });
    }
  }

  percent(attempt: Attempt): number {
    return attempt.total ? Math.round((attempt.score / attempt.total) * 100) : 0;
  }

  kindLabel(kind: string): string {
    return kind === 'quiz' ? 'اختبار' : 'واجب';
  }
}
