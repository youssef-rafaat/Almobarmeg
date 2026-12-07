import { Component, OnInit, inject, signal } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';

import { ContentService } from '../../core/content.service';
import { DataService } from '../../core/data.service';
import { Attempt, Chapter, Course, Term } from '../../core/models';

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
  readonly chapters = signal<Chapter[]>([]);
  readonly term = signal<Term | 0>(0);
  readonly attempts = signal<Attempt[]>([]);
  readonly openChapter = signal<number | null>(null);

  async ngOnInit(): Promise<void> {
    const id = Number(this.route.snapshot.paramMap.get('id'));
    const rawTerm = Number(this.route.snapshot.queryParamMap.get('term') ?? 0);
    const term: Term | 0 = rawTerm === 1 || rawTerm === 2 ? (rawTerm as Term) : 0;

    await this.content.ensureLoaded();
    const course = this.content.course(id);
    this.course.set(course);
    this.term.set(term);

    const chapters = course ? (term ? this.content.termChapters(course, term) : course.chapters) : [];
    this.chapters.set(chapters);
    this.openChapter.set(chapters[0]?.id ?? null);
    this.attempts.set(await this.data.myAttempts());
  }

  termText(): string {
    const term = this.term();
    return term ? this.content.termLabel(term) : '';
  }

  toggle(chapterId: number): void {
    this.openChapter.set(this.openChapter() === chapterId ? null : chapterId);
  }

  bestScore(lessonId: number, kind: 'quiz' | 'homework'): string | null {
    const list = this.attempts().filter((a) => a.lesson_id === lessonId && a.kind === kind);
    if (list.length === 0) {
      return null;
    }
    const best = list.reduce((top, a) =>
      a.total && (!top.total || a.score / a.total > top.score / top.total) ? a : top,
    );
    return `${best.score} من ${best.total}`;
  }
}
