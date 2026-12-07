import { Component, OnInit, inject, signal } from '@angular/core';
import { DatePipe } from '@angular/common';
import { RouterLink } from '@angular/router';

import { DataService } from '../../core/data.service';
import { Attempt } from '../../core/models';

@Component({
  selector: 'app-results',
  imports: [DatePipe, RouterLink],
  templateUrl: './results.component.html',
})
export class ResultsComponent implements OnInit {
  private readonly data = inject(DataService);
  readonly attempts = signal<Attempt[]>([]);
  readonly loading = signal(true);

  async ngOnInit(): Promise<void> {
    try {
      this.attempts.set(await this.data.myAttempts());
    } finally {
      this.loading.set(false);
    }
  }

  percent(attempt: Attempt): number {
    return attempt.total ? Math.round((attempt.score / attempt.total) * 100) : 0;
  }

  averageScore(): { score: number; total: number } {
    const list = this.attempts();
    return {
      score: list.reduce((sum, a) => sum + a.score, 0),
      total: list.reduce((sum, a) => sum + a.total, 0),
    };
  }

  kindLabel(kind: string): string {
    return kind === 'quiz' ? 'اختبار' : 'واجب';
  }
}
