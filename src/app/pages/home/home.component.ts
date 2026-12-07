import { Component, OnInit, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';

import { AuthService } from '../../core/auth.service';
import { ContentService } from '../../core/content.service';

@Component({
  selector: 'app-home',
  imports: [RouterLink],
  templateUrl: './home.component.html',
})
export class HomeComponent implements OnInit {
  readonly auth = inject(AuthService);
  readonly content = inject(ContentService);
  readonly year = new Date().getFullYear();
  readonly lessons = signal(0);
  readonly chapters = signal(0);
  readonly courses = signal(0);

  async ngOnInit(): Promise<void> {
    try {
      await this.content.ensureLoaded();
    } catch {
      return;
    }
    const main = this.content.courses().filter((course) => course.kind !== 'foundation');
    this.courses.set(main.length);
    this.lessons.set(main.reduce((sum, course) => sum + this.content.totalLessons(course), 0));
    this.chapters.set(main.reduce((sum, course) => sum + course.chapters.length, 0));
  }
}
