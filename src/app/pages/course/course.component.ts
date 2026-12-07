import { Component, OnInit, inject, signal } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';

import { ContentService } from '../../core/content.service';
import { DataService } from '../../core/data.service';
import { Attempt, Course } from '../../core/models';

@Component({
  selector: 'app-course',
  imports: [RouterLink],
  templateUrl: './course.component.html',
})
export class CourseComponent implements OnInit {
  private readonly route = inject(ActivatedRoute);
  private readonly data = inject(DataService);

  readonly content = inject(ContentService);
  readonly course = signal<Course | undefined>(undefined);
  readonly attempts = signal<Attempt[]>([]);
  readonly openChapter = signal<number | null>(null);

  async ngOnInit(): Promise<void> {
    const id = Number(this.route.snapshot.paramMap.get('id'));
    await this.content.ensureLoaded();
    const course = this.content.course(id);
    this.course.set(course);
    this.openChapter.set(course?.chapters[0]?.id ?? null);
    this.attempts.set(await this.data.myAttempts());
  }

  toggle(chapterId: number): void {
    this.openChapter.set(this.openChapter() === chapterId ? null : chapterId);
  }

  bestScore(lessonId: number, kind: 'quiz' | 'homework'): number | null {
    const list = this.attempts().filter((a) => a.lesson_id === lessonId && a.kind === kind);
    if (list.length === 0) {
      return null;
    }
    const best = Math.max(...list.map((a) => (a.total ? Math.round((a.score / a.total) * 100) : 0)));
    return best;
  }
}
