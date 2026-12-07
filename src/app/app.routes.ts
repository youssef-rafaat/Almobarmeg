import { Routes } from '@angular/router';

import { adminGuard, authGuard, teacherGuard } from './core/auth.guard';

export const routes: Routes = [
  {
    path: '',
    title: 'المبرمج | منصة البرمجة لطلاب الثانوي',
    loadComponent: () => import('./pages/home/home.component').then((m) => m.HomeComponent),
  },
  {
    path: 'login',
    title: 'تسجيل الدخول | المبرمج',
    loadComponent: () => import('./pages/login/login.component').then((m) => m.LoginComponent),
  },
  {
    path: 'courses',
    title: 'الكورسات | المبرمج',
    canActivate: [authGuard],
    loadComponent: () =>
      import('./pages/courses/courses.component').then((m) => m.CoursesComponent),
  },
  {
    path: 'course/:id',
    title: 'الكورس | المبرمج',
    canActivate: [authGuard],
    loadComponent: () => import('./pages/course/course.component').then((m) => m.CourseComponent),
  },
  {
    path: 'lesson/:id',
    title: 'الدرس | المبرمج',
    canActivate: [authGuard],
    loadComponent: () => import('./pages/lesson/lesson.component').then((m) => m.LessonComponent),
  },
  {
    path: 'quiz/:id',
    title: 'الاختبار | المبرمج',
    canActivate: [authGuard],
    data: { kind: 'quiz' },
    loadComponent: () =>
      import('./pages/assessment/assessment.component').then((m) => m.AssessmentComponent),
  },
  {
    path: 'homework/:id',
    title: 'الواجب | المبرمج',
    canActivate: [authGuard],
    data: { kind: 'homework' },
    loadComponent: () =>
      import('./pages/assessment/assessment.component').then((m) => m.AssessmentComponent),
  },
  {
    path: 'results',
    title: 'نتائجي | المبرمج',
    canActivate: [authGuard],
    loadComponent: () => import('./pages/results/results.component').then((m) => m.ResultsComponent),
  },
  {
    path: 'admin',
    title: 'لوحة التحكم | المبرمج',
    canActivate: [authGuard, adminGuard],
    loadComponent: () => import('./pages/admin/admin.component').then((m) => m.AdminComponent),
  },
  {
    path: 'teacher',
    title: 'لوحة المدرس | المبرمج',
    canActivate: [authGuard, teacherGuard],
    loadComponent: () => import('./pages/teacher/teacher.component').then((m) => m.TeacherComponent),
  },
  { path: '**', redirectTo: '' },
];
