import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { DatePipe } from '@angular/common';
import { FormsModule } from '@angular/forms';

import { ContentService } from '../../core/content.service';
import { DataService } from '../../core/data.service';
import { AdminStudent } from '../../core/models';

interface AdminForm {
  name: string;
  phone: string;
  grade: string;
  role: string;
  code: string;
}

@Component({
  selector: 'app-admin',
  imports: [DatePipe, FormsModule],
  templateUrl: './admin.component.html',
})
export class AdminComponent implements OnInit {
  private readonly data = inject(DataService);
  readonly content = inject(ContentService);

  readonly students = signal<AdminStudent[]>([]);
  readonly loading = signal(true);
  readonly busy = signal(false);
  readonly message = signal<{ kind: 'ok' | 'err'; text: string } | null>(null);
  readonly search = signal('');
  readonly gradeFilter = signal<'all' | '1st-secondary' | '2nd-secondary' | 'foundation'>('all');
  readonly sortKey = signal<'name' | 'avg' | 'attempts' | 'created'>('name');
  readonly sortDir = signal<'asc' | 'desc'>('asc');
  readonly page = signal(1);
  readonly pageSize = 15;
  readonly formOpen = signal(false);
  readonly editingId = signal<number | null>(null);
  readonly form = signal<AdminForm>({
    name: '',
    phone: '',
    grade: '1st-secondary',
    role: 'student',
    code: '',
  });

  readonly filtered = computed(() => {
    const q = this.search().trim().toLowerCase();
    const grade = this.gradeFilter();
    let rows = this.students();
    if (grade !== 'all') {
      rows = rows.filter((student) => student.grade === grade);
    }
    if (q) {
      rows = rows.filter(
        (student) => student.name.toLowerCase().includes(q) || student.phone.includes(q),
      );
    }
    const key = this.sortKey();
    const dir = this.sortDir() === 'asc' ? 1 : -1;
    return [...rows].sort((a, b) => {
      let diff = 0;
      if (key === 'name') {
        diff = a.name.localeCompare(b.name, 'ar');
      } else if (key === 'avg') {
        diff = (a.avg_percent ?? -1) - (b.avg_percent ?? -1);
      } else if (key === 'attempts') {
        diff = a.attempts - b.attempts;
      } else {
        diff = (a.created_at ?? '').localeCompare(b.created_at ?? '');
      }
      if (diff === 0) {
        diff = a.name.localeCompare(b.name, 'ar');
      }
      return diff * dir;
    });
  });

  readonly pageCount = computed(() => Math.max(1, Math.ceil(this.filtered().length / this.pageSize)));

  readonly paged = computed(() => {
    const current = Math.min(this.page(), this.pageCount());
    const start = (current - 1) * this.pageSize;
    return this.filtered().slice(start, start + this.pageSize);
  });

  readonly currentPage = computed(() => Math.min(this.page(), this.pageCount()));

  readonly range = computed(() => {
    const total = this.filtered().length;
    if (!total) {
      return { from: 0, to: 0, total: 0 };
    }
    const current = this.currentPage();
    const from = (current - 1) * this.pageSize + 1;
    const to = Math.min(current * this.pageSize, total);
    return { from, to, total };
  });

  readonly hasFoundation = computed(() =>
    this.students().some((student) => student.grade === 'foundation'),
  );

  setSearch(value: string): void {
    this.search.set(value);
    this.page.set(1);
  }

  setGrade(value: 'all' | '1st-secondary' | '2nd-secondary' | 'foundation'): void {
    this.gradeFilter.set(value);
    this.page.set(1);
  }

  setSortKey(value: 'name' | 'avg' | 'attempts' | 'created'): void {
    this.sortKey.set(value);
    this.page.set(1);
  }

  toggleSortDir(): void {
    this.sortDir.set(this.sortDir() === 'asc' ? 'desc' : 'asc');
    this.page.set(1);
  }

  prevPage(): void {
    this.page.set(Math.max(1, this.currentPage() - 1));
  }

  nextPage(): void {
    this.page.set(Math.min(this.pageCount(), this.currentPage() + 1));
  }

  sortLabel(): string {
    const labels: Record<string, string> = {
      name: 'الاسم',
      avg: 'المتوسط',
      attempts: 'عدد المحاولات',
      created: 'تاريخ الإضافة',
    };
    return labels[this.sortKey()] ?? 'الاسم';
  }

  readonly totals = computed(() => {
    const rows = this.students();
    return {
      all: rows.length,
      active: rows.filter((row) => row.is_active).length,
      students: rows.filter((row) => row.role === 'student').length,
      attempts: rows.reduce((sum, row) => sum + row.attempts, 0),
    };
  });

  async ngOnInit(): Promise<void> {
    await this.reload();
  }

  async reload(): Promise<void> {
    try {
      this.students.set(await this.data.adminStudents());
    } catch {
      this.flash('err', 'مش قادر أجيب قائمة الطلبة.');
    } finally {
      this.loading.set(false);
    }
  }

  gradeLabel(grade: string): string {
    return this.content.gradeLabel(grade);
  }

  openAdd(): void {
    this.editingId.set(null);
    this.form.set({ name: '', phone: '', grade: '1st-secondary', role: 'student', code: '' });
    this.formOpen.set(true);
  }

  openEdit(student: AdminStudent): void {
    this.editingId.set(student.id);
    this.form.set({
      name: student.name,
      phone: student.phone,
      grade: student.grade,
      role: student.role,
      code: student.access_code,
    });
    this.formOpen.set(true);
  }

  closeForm(): void {
    this.formOpen.set(false);
  }

  update(key: keyof AdminForm, value: string): void {
    this.form.set({ ...this.form(), [key]: value });
  }

  async save(): Promise<void> {
    if (this.busy()) {
      return;
    }
    const payload = this.form();
    if (payload.name.trim().length < 2) {
      this.flash('err', 'اكتب اسم الطالب.');
      return;
    }
    if (payload.phone.replace(/\D/g, '').length !== 11) {
      this.flash('err', 'رقم الموبايل لازم 11 رقم.');
      return;
    }
    if (payload.code.trim() && payload.code.trim().length !== 6) {
      this.flash('err', 'كود الدخول 6 حروف/أرقام.');
      return;
    }

    this.busy.set(true);
    try {
      const result = await this.data.adminSaveStudent({
        id: this.editingId(),
        name: payload.name,
        phone: payload.phone,
        grade: payload.grade,
        role: payload.role,
        code: payload.code,
      });
      if (!result.ok) {
        this.flash('err', this.errorText(result.error));
        return;
      }
      this.formOpen.set(false);
      this.flash(
        'ok',
        this.editingId() === null
          ? `تمت الإضافة. كود الدخول: ${result.access_code ?? payload.code}`
          : 'تم تعديل بيانات الطالب.',
      );
      await this.reload();
    } catch {
      this.flash('err', 'حصل خطأ، جرب تاني.');
    } finally {
      this.busy.set(false);
    }
  }

  async toggleActive(student: AdminStudent): Promise<void> {
    if (this.busy()) {
      return;
    }
    const question = student.is_active
      ? `تأكيد إلغاء تنشيط ${student.name}؟ مش هيقدر يدخل المنصة.`
      : `تأكيد تنشيط ${student.name}؟`;
    if (!window.confirm(question)) {
      return;
    }
    this.busy.set(true);
    try {
      const result = await this.data.adminToggleActive(student.id);
      if (!result.ok) {
        this.flash('err', this.errorText(result.error));
        return;
      }
      this.flash(
        'ok',
        result.is_active ? `تم تنشيط ${student.name}.` : `تم إلغاء تنشيط ${student.name}.`,
      );
      await this.reload();
    } catch {
      this.flash('err', 'حصل خطأ، جرب تاني.');
    } finally {
      this.busy.set(false);
    }
  }

  async resetCode(student: AdminStudent): Promise<void> {
    if (this.busy()) {
      return;
    }
    if (!window.confirm(`توليد كود جديد لـ ${student.name}؟ الكود القديم هيتوقف.`)) {
      return;
    }
    this.busy.set(true);
    try {
      const result = await this.data.adminSetCode(student.id, '');
      if (!result.ok) {
        this.flash('err', this.errorText(result.error));
        return;
      }
      this.flash('ok', `كود ${student.name} الجديد: ${result.access_code}`);
      await this.reload();
    } catch {
      this.flash('err', 'حصل خطأ، جرب تاني.');
    } finally {
      this.busy.set(false);
    }
  }

  async remove(student: AdminStudent): Promise<void> {
    if (this.busy()) {
      return;
    }
    if (!window.confirm(`حذف ${student.name} نهائي؟ كل درجاته ومحاولاته هتتشال.`)) {
      return;
    }
    this.busy.set(true);
    try {
      const result = await this.data.adminDeleteStudent(student.id);
      if (!result.ok) {
        this.flash('err', this.errorText(result.error));
        return;
      }
      this.flash('ok', `تم حذف ${student.name}.`);
      await this.reload();
    } catch {
      this.flash('err', 'حصل خطأ، جرب تاني.');
    } finally {
      this.busy.set(false);
    }
  }

  waLink(student: AdminStudent): string {
    return `https://wa.me/${this.intlPhone(student.phone)}?text=${encodeURIComponent(this.waMessage(student))}`;
  }

  waMessage(student: AdminStudent): string {
    return [
      `ازيك يا ${this.firstName(student.name)} 💚`,
      'دي بيانات دخولك علي منصة المبرمج الخاصة بمادة البرمجة مع مستر يوسف رافت',
      '',
      'رقم التليفون',
      student.phone,
      'كود الدخول',
      student.access_code,
      '',
      'حافظ عليهم علشان دول دليلك الوحيد انك مسجل علي المنصة',
      'بالتوفيق 💚',
    ].join('\n');
  }

  firstName(name: string): string {
    return (name ?? '').trim().split(/\s+/)[0] ?? '';
  }

  sendWhatsApp(student: AdminStudent): void {
    window.open(this.waLink(student), '_blank');
    this.flash('ok', `فتحنا واتساب برسالة ${student.name}. لو مفتحش، اضغط «انسخ الرسالة».`);
  }

  async copyMessage(student: AdminStudent): Promise<void> {
    const text = this.waMessage(student);
    try {
      await navigator.clipboard.writeText(text);
      this.flash('ok', `اتنسخت رسالة ${student.name}. الصقها في واتساب.`);
    } catch {
      const area = document.createElement('textarea');
      area.value = text;
      document.body.appendChild(area);
      area.select();
      document.execCommand('copy');
      document.body.removeChild(area);
      this.flash('ok', `اتنسخت رسالة ${student.name}. الصقها في واتساب.`);
    }
  }

  intlPhone(phone: string): string {
    const digits = phone.replace(/\D/g, '');
    if (digits.startsWith('20')) {
      return digits;
    }
    if (digits.startsWith('0')) {
      return '20' + digits.slice(1);
    }
    return digits;
  }

  private errorText(code?: string): string {
    switch (code) {
      case 'phone_exists':
        return 'الرقم ده مسجل لطالب تاني.';
      case 'phone':
        return 'رقم الموبايل لازم 11 رقم.';
      case 'name':
        return 'اكتب اسم الطالب.';
      case 'protected':
        return 'الحساب ده مش طالب عادي، مش مسموح تغييره من هنا.';
      case 'not_found':
        return 'الطالب مش موجود.';
      default:
        return 'حصل خطأ، جرب تاني.';
    }
  }

  private flash(kind: 'ok' | 'err', text: string): void {
    this.message.set({ kind, text });
  }
}
