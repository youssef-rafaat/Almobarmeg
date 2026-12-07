export interface Student {
  id: number;
  name: string;
  grade: string;
  role: 'student' | 'teacher';
}

export interface Lesson {
  id: number;
  title: string;
  description: string;
  sort: number;
  content?: string | null;
}

export type Term = 1 | 2;

export interface Chapter {
  id: number;
  title: string;
  description: string;
  term: Term;
  lessons: Lesson[];
}

export interface Course {
  id: number;
  title: string;
  grade: string;
  kind?: string;
  description: string;
  chapters: Chapter[];
}

export interface Question {
  id: number;
  question: string;
  options: string[];
}

export interface LessonPayload {
  lesson: {
    id: number;
    title: string;
    description: string;
    chapter_id: number;
    course_id: number;
    video_url: string;
    pdf_url: string;
  };
  questions: Question[];
}

export type AssessmentKind = 'quiz' | 'homework';

export interface Attempt {
  id: number;
  lesson_id: number;
  lesson_title: string;
  kind: AssessmentKind;
  score: number;
  total: number;
  created_at: string;
}

export interface ReviewItem {
  id: number;
  question: string;
  options: string[];
  correct: number;
  chosen: number | null;
  is_correct: boolean;
}

export interface AttemptLessonInfo {
  id: number;
  title: string;
  sort: number;
  chapter_id: number;
  chapter_title: string;
  chapter_sort: number;
  chapter_term: Term;
  course_id: number;
  course_title: string;
}

export interface AttemptResult {
  score: number;
  total: number;
  results: boolean[];
  attempt_id: number;
  review: ReviewItem[];
  lesson: AttemptLessonInfo;
  student: { name: string; phone: string };
}

export interface AttemptLookup extends AttemptResult {
  exists: boolean;
}

export interface TeacherStudent {
  id: number;
  name: string;
  phone: string;
  grade: string;
  role: string;
  attempts: number;
  last_activity: string | null;
  avg_percent: number | null;
  avg_score: number | null;
  avg_total: number | null;
}

export interface TeacherRecent {
  student: string;
  lesson: string;
  kind: AssessmentKind;
  score: number;
  total: number;
  created_at: string;
}

export interface TeacherOverview {
  students: TeacherStudent[];
  recent: TeacherRecent[];
}

export interface AdminStudent {
  id: number;
  name: string;
  phone: string;
  grade: string;
  role: string;
  is_active: boolean;
  access_code: string;
  attempts: number;
  last_activity: string | null;
  avg_percent: number | null;
  created_at?: string | null;
}

export interface AdminSaveResult {
  ok: boolean;
  error?: string;
  id?: number;
  access_code?: string;
}

export interface AdminAttemptRow {
  lesson: string;
  kind: AssessmentKind;
  score: number;
  total: number;
  created_at: string;
}

export interface AdminStudentDetail {
  student: AdminStudent;
  attempts: AdminAttemptRow[];
  lessons_done: number;
}
