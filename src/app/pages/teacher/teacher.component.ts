import { Component, OnInit, inject, signal } from '@angular/core';
import { DatePipe } from '@angular/common';

import { DataService } from '../../core/data.service';
import { ContentService } from '../../core/content.service';
import { TeacherOverview } from '../../core/models';

@Component({
  selector: 'app-teacher',
  imports: [DatePipe],
  templateUrl: './teacher.component.html',
})
export class TeacherComponent implements OnInit {
  private readonly data = inject(DataService);
  readonly content = inject(ContentService);
  readonly overview = signal<TeacherOverview | null>(null);
  readonly loading = signal(true);

  async ngOnInit(): Promise<void> {
    try {
      this.overview.set(await this.data.teacherOverview());
    } finally {
      this.loading.set(false);
    }
  }

  gradeLabel(grade: string): string {
    return this.content.gradeLabel(grade);
  }

  activeStudents(): number {
    return (this.overview()?.students ?? []).filter((student) => student.attempts > 0).length;
  }
}
