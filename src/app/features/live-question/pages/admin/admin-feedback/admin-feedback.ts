import {
  ChangeDetectionStrategy,
  Component,
  OnDestroy,
  OnInit,
  computed,
  inject,
  signal,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Subscription } from 'rxjs';
import { FirestoreService } from '../../../../../core/firestore/firestore.service';
import { RoleService } from '../../../../../core/auth/services/role.service';
import { EventConfigService } from '../../../../event/services/event-config.service';
import {
  CONTENT_RATING_AXES,
  EventFeedback,
  FeedbackRole,
  LOGISTICS_RATING_AXES,
} from '../../../../event/models/feedback.model';

@Component({
  selector: 'app-admin-feedback',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [CommonModule, FormsModule],
  templateUrl: './admin-feedback.html',
})
export class AdminFeedback implements OnInit, OnDestroy {
  private readonly fs = inject(FirestoreService);
  readonly roles = inject(RoleService);
  readonly eventConfig = inject(EventConfigService);

  readonly allAxes = [...CONTENT_RATING_AXES, ...LOGISTICS_RATING_AXES];

  feedbacks = signal<EventFeedback[]>([]);
  loading = signal<boolean>(true);
  exporting = signal<boolean>(false);
  roleFilter = signal<FeedbackRole | 'all'>('all');
  testimonialsOnly = signal<boolean>(false);
  searchQuery = signal<string>('');

  private sub?: Subscription;

  readonly filteredFeedbacks = computed<EventFeedback[]>(() => {
    const role = this.roleFilter();
    const onlyT = this.testimonialsOnly();
    const q = this.searchQuery().trim().toLowerCase();

    return this.feedbacks().filter((item) => {
      if (role !== 'all' && item.role !== role) return false;
      if (onlyT && (!item.allowTestimonial || !item.bestMemory?.trim())) return false;
      if (q) {
        const hay = [
          item.name,
          item.email,
          item.favoriteSpeaker,
          item.bestMemory,
          item.improvements,
          ...(item.highlights || []),
          ...(item.topics2027 || []),
        ]
          .filter(Boolean)
          .join(' ')
          .toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  });

  readonly totalCount = computed(() => this.feedbacks().length);

  readonly averageRating = computed<number>(() => {
    const list = this.feedbacks();
    if (!list.length) return 0;
    const sum = list.reduce((acc, f) => acc + (Number(f.overallRating) || 0), 0);
    return Math.round((sum / list.length) * 10) / 10;
  });

  readonly npsScore = computed<number>(() => {
    const list = this.feedbacks();
    if (!list.length) return 0;
    let promoters = 0;
    let detractors = 0;
    for (const f of list) {
      const s = Number(f.npsScore);
      if (s >= 9) promoters++;
      else if (s <= 6) detractors++;
    }
    return Math.round(((promoters - detractors) / list.length) * 100);
  });

  readonly testimonialsCount = computed<number>(
    () => this.feedbacks().filter((f) => f.allowTestimonial && f.bestMemory?.trim()).length,
  );

  readonly axisAverages = computed(() => {
    const list = this.feedbacks();
    return this.allAxes.map((axis) => {
      const valid = list
        .map((f) => Number(f.ratings?.[axis.key] || 0))
        .filter((v) => v >= 1 && v <= 5);
      const avg = valid.length
        ? Math.round((valid.reduce((a, b) => a + b, 0) / valid.length) * 10) / 10
        : 0;
      return { ...axis, avg, count: valid.length, pct: Math.round((avg / 5) * 100) };
    });
  });

  readonly topHighlights = computed(() => this.rankArrayField((f) => f.highlights || [], 6));
  readonly topTopics2027 = computed(() => this.rankArrayField((f) => f.topics2027 || [], 6));

  ngOnInit(): void {
    this.loading.set(true);
    this.sub = this.fs.getEventFeedbacks().subscribe({
      next: (list) => {
        const sorted = [...(list || [])].sort(
          (a, b) => this.toMs(b.createdAt) - this.toMs(a.createdAt),
        );
        this.feedbacks.set(sorted);
        this.loading.set(false);
      },
      error: () => {
        this.loading.set(false);
      },
    });
  }

  ngOnDestroy(): void {
    this.sub?.unsubscribe();
  }

  async deleteItem(item: EventFeedback): Promise<void> {
    if (!item.id || !this.roles.isAdmin()) return;
    if (typeof window !== 'undefined' && !window.confirm('Supprimer définitivement ce feedback ?')) {
      return;
    }
    await this.fs.deleteEventFeedback(item.id, item.editionId);
  }

  async exportToExcel(): Promise<void> {
    if (this.exporting() || !this.feedbacks().length) return;
    this.exporting.set(true);
    try {
      const ExcelJS = await import('exceljs');
      const workbook = new ExcelJS.Workbook();
      const sheet = workbook.addWorksheet(`Feedbacks ${this.eventConfig.year}`);

      sheet.columns = [
        { header: 'Date', key: 'date', width: 18 },
        { header: 'Rôle', key: 'role', width: 14 },
        { header: 'Note /5', key: 'overallRating', width: 10 },
        { header: 'NPS /10', key: 'npsScore', width: 10 },
        { header: 'Jours', key: 'days', width: 22 },
        { header: 'Moments forts', key: 'highlights', width: 32 },
        { header: 'Speaker favori', key: 'favoriteSpeaker', width: 22 },
        { header: 'Talks /5', key: 'talks', width: 10 },
        { header: 'Pertinence /5', key: 'relevance', width: 13 },
        { header: 'Technique /5', key: 'technicalDepth', width: 13 },
        { header: 'Accueil /5', key: 'checkin', width: 11 },
        { header: 'Lieu /5', key: 'venue', width: 10 },
        { header: 'Son/Wi-Fi /5', key: 'avWifi', width: 13 },
        { header: 'Pause-café /5', key: 'catering', width: 13 },
        { header: 'Swag /5', key: 'swag', width: 10 },
        { header: 'Meilleur souvenir', key: 'bestMemory', width: 40 },
        { header: 'Témoignage OK', key: 'allowTestimonial', width: 14 },
        { header: 'Améliorations', key: 'improvements', width: 40 },
        { header: 'Sujets 2027', key: 'topics2027', width: 32 },
        { header: 'Nom', key: 'name', width: 20 },
        { header: 'Email', key: 'email', width: 26 },
      ];

      for (const f of this.feedbacks()) {
        sheet.addRow({
          date: this.formatDate(f.createdAt),
          role: f.role,
          overallRating: f.overallRating,
          npsScore: f.npsScore,
          days: (f.daysAttended || []).join(', '),
          highlights: (f.highlights || []).join(', '),
          favoriteSpeaker: f.favoriteSpeaker || '',
          talks: f.ratings?.talks || '',
          relevance: f.ratings?.relevance || '',
          technicalDepth: f.ratings?.technicalDepth || '',
          checkin: f.ratings?.checkin || '',
          venue: f.ratings?.venue || '',
          avWifi: f.ratings?.avWifi || '',
          catering: f.ratings?.catering || '',
          swag: f.ratings?.swag || '',
          bestMemory: f.bestMemory || '',
          allowTestimonial: f.allowTestimonial ? 'Oui' : 'Non',
          improvements: f.improvements || '',
          topics2027: (f.topics2027 || []).join(', '),
          name: f.name || '',
          email: f.email || '',
        });
      }

      const buffer = await workbook.xlsx.writeBuffer();
      const blob = new Blob([buffer], {
        type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `devfest-kivu-${this.eventConfig.year}-feedbacks.xlsx`;
      a.click();
      setTimeout(() => URL.revokeObjectURL(url), 10000);
    } finally {
      this.exporting.set(false);
    }
  }

  formatDate(raw: any): string {
    const ms = this.toMs(raw);
    if (!ms) return '—';
    return new Date(ms).toLocaleDateString('fr-FR', {
      day: '2-digit',
      month: 'short',
      hour: '2-digit',
      minute: '2-digit',
    });
  }

  private toMs(raw: any): number {
    if (!raw) return 0;
    if (typeof raw.toDate === 'function') return raw.toDate().getTime();
    if (typeof raw.seconds === 'number') return raw.seconds * 1000;
    const d = new Date(raw);
    return isNaN(d.getTime()) ? 0 : d.getTime();
  }

  private rankArrayField(
    selector: (f: EventFeedback) => string[],
    limit: number,
  ): { label: string; count: number }[] {
    const counts = new Map<string, number>();
    for (const f of this.feedbacks()) {
      for (const entry of selector(f)) {
        const key = String(entry || '').trim();
        if (!key) continue;
        counts.set(key, (counts.get(key) || 0) + 1);
      }
    }
    return Array.from(counts.entries())
      .map(([label, count]) => ({ label, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, limit);
  }
}
