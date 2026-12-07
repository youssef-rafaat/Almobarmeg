import { Component, OnInit, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';

import { ContentService } from '../../core/content.service';
import { AuthService } from '../../core/auth.service';
import { Course, Term } from '../../core/models';

@Component({
  selector: 'app-courses',
  imports: [RouterLink],
  templateUrl: './courses.component.html',
})
export class CoursesComponent implements OnInit {
  readonly content = inject(ContentService);
  readonly auth = inject(AuthService);
  readonly error = signal('');
  readonly course = signal<Course | undefined>(undefined);
  readonly foundation = signal<Course | undefined>(undefined);
  readonly terms: Term[] = [1, 2];

  async ngOnInit(): Promise<void> {
    try {
      await this.content.ensureLoaded();
    } catch {
      this.error.set('تعذر تحميل المحتوى، حدث الصفحة.');
      return;
    }
    const grade = this.auth.student()?.grade ?? '';
    this.course.set(this.content.courseForGrade(grade));
    this.foundation.set(this.content.foundationForGrade(grade));
  }

  lessonsCount(course: Course): number {
    return this.content.totalLessons(course);
  }

  termLessons(term: Term): number {
    const course = this.course();
    return course ? this.content.termLessons(course, term) : 0;
  }

  termChapters(term: Term): number {
    const course = this.course();
    return course ? this.content.termChapters(course, term).length : 0;
  }
}
