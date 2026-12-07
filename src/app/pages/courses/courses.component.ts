import { Component, OnInit, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';

import { ContentService } from '../../core/content.service';
import { AuthService } from '../../core/auth.service';
import { Course } from '../../core/models';

@Component({
  selector: 'app-courses',
  imports: [RouterLink],
  templateUrl: './courses.component.html',
})
export class CoursesComponent implements OnInit {
  readonly content = inject(ContentService);
  readonly auth = inject(AuthService);
  readonly error = signal('');

  ngOnInit(): void {
    this.content.ensureLoaded().catch(() => this.error.set('تعذر تحميل الكورسات، حدث الصفحة.'));
  }

  lessonsCount(course: Course): number {
    return this.content.totalLessons(course);
  }
}
