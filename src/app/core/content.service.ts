import { Injectable, inject, signal } from '@angular/core';

import { DataService } from './data.service';
import { Chapter, Course, Lesson, Term } from './models';

export interface LessonLocation {
  course: Course;
  chapter: Chapter;
  lesson: Lesson;
}

@Injectable({ providedIn: 'root' })
export class ContentService {
  private readonly data = inject(DataService);
  private readonly coursesSignal = signal<Course[]>([]);
  private readonly loadingSignal = signal(false);
  private loaded = false;

  readonly courses = this.coursesSignal.asReadonly();
  readonly loading = this.loadingSignal.asReadonly();

  async ensureLoaded(): Promise<void> {
    if (this.loaded || this.loadingSignal()) {
      return;
    }
    this.loadingSignal.set(true);
    try {
      this.coursesSignal.set(await this.data.content());
      this.loaded = true;
    } finally {
      this.loadingSignal.set(false);
    }
  }

  async reload(): Promise<void> {
    this.loaded = false;
    await this.ensureLoaded();
  }

  course(id: number): Course | undefined {
    return this.coursesSignal().find((course) => course.id === id);
  }

  courseForGrade(grade: string): Course | undefined {
    return this.coursesSignal().find((course) => course.grade === grade && course.kind !== 'foundation');
  }

  foundationForGrade(grade: string): Course | undefined {
    return this.coursesSignal().find((course) => course.grade === grade && course.kind === 'foundation');
  }

  termChapters(course: Course, term: Term): Chapter[] {
    return course.chapters.filter((chapter) => chapter.term === term);
  }

  termLessons(course: Course, term: Term): number {
    return this.termChapters(course, term).reduce((sum, chapter) => sum + chapter.lessons.length, 0);
  }

  termLabel(term: Term): string {
    return term === 2 ? 'الترم الثاني' : 'الترم الأول';
  }

  locateLesson(lessonId: number): LessonLocation | undefined {
    for (const course of this.coursesSignal()) {
      for (const chapter of course.chapters) {
        const lesson = chapter.lessons.find((item) => item.id === lessonId);
        if (lesson) {
          return { course, chapter, lesson };
        }
      }
    }
    return undefined;
  }

  totalLessons(course: Course): number {
    return course.chapters.reduce((sum, chapter) => sum + chapter.lessons.length, 0);
  }

  gradeLabel(grade: string): string {
    if (grade === '1st-secondary') {
      return 'الصف الأول الثانوي';
    }
    if (grade === '2nd-secondary') {
      return 'الصف الثاني الثانوي';
    }
    return grade;
  }
}
