import { NgOptimizedImage } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
  OnInit,
  signal,
} from '@angular/core';
import { EventConfigService } from '../../services/event-config.service';
import { FirestoreService } from '../../../../core/firestore/firestore.service';
import { Speaker } from '../../models/speaker.model';

@Component({
  selector: 'app-speakers',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [NgOptimizedImage],
  template: `
    <div class="min-h-screen bg-[#F0F0F0] kivu-subtle-pattern pb-20">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 md:pt-12 space-y-8">
        <!-- Bento Hero Header -->
        <header class="bg-white rounded-[28px] border-2 border-[#1E1E1E] p-6 sm:p-8 md:p-10 flex flex-col md:flex-row md:items-end md:justify-between gap-6">
          <div class="space-y-3">
            <span class="kivu-eyebrow-pill">INTERVENANTS • ÉDITION {{ eventConfig.year }}</span>
            <h1 class="text-3xl sm:text-4xl md:text-5xl font-bold text-[#1E1E1E] tracking-tight leading-[1.06]">
              Speakers <span class="text-[#174EA6]">{{ eventConfig.year }}</span><span class="text-[#EA4335]">.</span>
            </h1>
            <p class="text-sm sm:text-base text-[#4E5965] max-w-[36rem] leading-relaxed">
              Découvrez les experts en IA, Web, Mobile et Cloud qui façonneront le DevFest Kivu
              {{ eventConfig.year }}.
            </p>
          </div>

          @if (eventConfig.cfpUrl) {
            <a
              [href]="eventConfig.cfpUrl"
              target="_blank"
              rel="noopener noreferrer"
              class="btn btn-primary shrink-0 self-start md:self-auto gap-2"
            >
              <span>Proposer un talk</span>
              <span class="font-google-mono" aria-hidden="true">↗</span>
            </a>
          }
        </header>

        @if (isLoading()) {
          <div class="bg-white rounded-[28px] border-2 border-[#1E1E1E] p-16 text-center font-google-mono text-sm text-[#4E5965]">
            Chargement des intervenants...
          </div>
        } @else if (speakers().length > 0) {
          <!-- Filter Chips -->
          <div
            class="flex flex-wrap gap-2 bg-white rounded-2xl border-2 border-[#1E1E1E] p-3 sm:p-4"
            role="group"
            aria-label="Filtrer les intervenants par thématique"
          >
            @for (c of chips; track c.value) {
              <button
                type="button"
                class="px-4 py-2 rounded-xl text-xs sm:text-sm font-bold border-2 cursor-pointer transition"
                [class.bg-[#1E1E1E]]="selectedTopic() === c.value"
                [class.text-white]="selectedTopic() === c.value"
                [class.border-[#1E1E1E]]="selectedTopic() === c.value"
                [class.bg-[#F8F9FA]]="selectedTopic() !== c.value"
                [class.text-[#1E1E1E]]="selectedTopic() !== c.value"
                [class.border-gray-300]="selectedTopic() !== c.value"
                [attr.aria-pressed]="selectedTopic() === c.value"
                (click)="selectedTopic.set(c.value)"
              >
                {{ c.label }}
              </button>
            }
          </div>

          @if (filteredSpeakers().length === 0) {
            <div class="bg-white rounded-[28px] border-2 border-[#1E1E1E] p-14 text-center">
              <p class="text-base font-bold text-[#1E1E1E]">
                Aucun intervenant dans cette catégorie pour l'instant.
              </p>
            </div>
          } @else {
            <!-- Speakers Bento Grid -->
            <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              @for (s of filteredSpeakers(); track s.id || $index) {
                <article
                  class="group bg-white rounded-[28px] border-2 border-[#1E1E1E] p-6 flex flex-col items-center text-center transition hover:-translate-y-1 animate-fade-in-up"
                  [style.animationDelay]="$index * 60 + 'ms'"
                >
                  <div class="relative mb-5">
                    <div class="absolute top-1.5 left-1.5 w-28 h-28 rounded-full bg-[#FFE7A5] border-2 border-[#1E1E1E]"></div>
                    @if (s.photo) {
                      <img
                        [ngSrc]="s.photo"
                        width="112"
                        height="112"
                        [alt]="s.name"
                        class="relative w-28 h-28 rounded-full object-cover border-2 border-[#1E1E1E] bg-white"
                      />
                    } @else {
                      <div
                        class="relative w-28 h-28 rounded-full border-2 border-[#1E1E1E] bg-[#C3ECF6] flex items-center justify-center text-2xl font-bold text-[#1E1E1E]"
                        role="img"
                        [attr.aria-label]="s.name"
                      >
                        {{ initials(s.name) }}
                      </div>
                    }
                  </div>

                  <h3 class="text-lg font-bold text-[#1E1E1E] mb-1">
                    {{ s.name }}
                  </h3>

                  <p class="text-sm text-[#4E5965] mb-4 line-clamp-2 px-1">
                    {{ s.title }}
                  </p>

                  @if (s.topics?.length) {
                    <div class="flex flex-wrap justify-center gap-1.5 mb-4">
                      @for (t of s.topics; track t) {
                        <span class="font-google-mono text-[11px] font-bold px-2.5 py-0.5 rounded-full border border-[#1E1E1E] bg-[#F0F0F0] text-[#1E1E1E]">
                          {{ t }}
                        </span>
                      }
                    </div>
                  }

                  <div class="mt-auto pt-2">
                    @if (s.socials.linkedin) {
                      <a
                        [href]="s.socials.linkedin"
                        target="_blank"
                        rel="noopener noreferrer"
                        class="inline-flex items-center justify-center w-10 h-10 rounded-xl border-2 border-[#1E1E1E] bg-[#F8F9FA] text-[#1E1E1E] hover:bg-[#4285F4] hover:text-white transition"
                        aria-label="LinkedIn Profile"
                      >
                        <svg class="w-4 h-4" fill="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                          <path
                            d="M19 0h-14c-2.761 0-5 2.239-5 5v14c0 2.761 2.239 5 5 5h14c2.762 0 5-2.239 5-5v-14c0-2.761-2.238-5-5-5zm-11 19h-3v-11h3v11zm-1.5-12.268c-.966 0-1.75-.79-1.75-1.764s.784-1.764 1.75-1.764 1.75.79 1.75 1.764-.783 1.764-1.75 1.764zm13.5 12.268h-3v-5.604c0-3.368-4-3.113-4 0v5.604h-3v-11h3v1.765c1.396-2.586 7-2.777 7 2.476v6.759z"
                          />
                        </svg>
                      </a>
                    }
                  </div>
                </article>
              }
            </div>
          }
        } @else {
          <div class="bg-white rounded-[28px] border-2 border-[#1E1E1E] p-12 sm:p-16 text-center space-y-5">
            <span class="kivu-eyebrow-pill">CALL FOR SPEAKERS</span>
            <h2 class="text-2xl sm:text-3xl font-bold text-[#1E1E1E]">
              Les intervenants seront annoncés prochainement.
            </h2>
            <p class="text-sm sm:text-base text-[#4E5965] max-w-[30rem] mx-auto">
              Vous souhaitez partager votre expertise avec la communauté tech du Kivu ? Soumettez
              votre session dès maintenant.
            </p>
            <div>
              <a
                [href]="eventConfig.cfpUrl"
                target="_blank"
                rel="noopener noreferrer"
                class="btn btn-primary gap-2"
              >
                <span>Proposer un talk</span>
                <span aria-hidden="true">↗</span>
              </a>
            </div>
          </div>
        }

        <!-- Bottom Event Info Bento Strip -->
        <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div class="bg-white rounded-[24px] border-2 border-[#1E1E1E] p-6 flex items-center gap-4">
            <div class="w-12 h-12 bg-[#FFE7A5] rounded-2xl border-2 border-[#1E1E1E] flex items-center justify-center text-[#1E1E1E] shrink-0">
              <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
              </svg>
            </div>
            <div>
              <span class="font-google-mono text-[11px] font-bold uppercase tracking-wider text-[#4E5965]">DATE &amp; HORAIRES</span>
              <h3 class="text-base font-bold text-[#1E1E1E]">{{ eventConfig.getFormattedDateRange() }}</h3>
              <p class="font-google-mono text-xs text-[#4E5965]">09:00 – 18:00</p>
            </div>
          </div>

          <div class="bg-white rounded-[24px] border-2 border-[#1E1E1E] p-6 flex items-center gap-4">
            <div class="w-12 h-12 bg-[#C3ECF6] rounded-2xl border-2 border-[#1E1E1E] flex items-center justify-center text-[#1E1E1E] shrink-0">
              <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
              </svg>
            </div>
            <div>
              <span class="font-google-mono text-[11px] font-bold uppercase tracking-wider text-[#4E5965]">LIEU</span>
              <h3 class="text-base font-bold text-[#1E1E1E]">{{ eventConfig.venue.conferenceCenter }}</h3>
              <p class="font-google-mono text-xs text-[#4E5965]">{{ eventConfig.venue.fullLocation }}</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: `
    @keyframes fadeInUp {
      from { opacity: 0; transform: translateY(10px); }
      to { opacity: 1; transform: translateY(0); }
    }
    .animate-fade-in-up {
      animation: fadeInUp 0.35s ease-out forwards;
      opacity: 0;
    }
  `,
})
export default class Speakers implements OnInit {
  eventConfig = inject(EventConfigService);
  private fs = inject(FirestoreService);

  speakers = signal<Speaker[]>([]);
  isLoading = signal(true);

  readonly chips = [
    { value: 'all', label: 'Tous' },
    { value: 'AI/ML', label: 'AI/ML' },
    { value: 'Mobile', label: 'Mobile' },
    { value: 'Web', label: 'Web' },
    { value: 'Cloud', label: 'Cloud' },
    { value: 'Design/Autre', label: 'Design/Autre' },
  ];

  selectedTopic = signal<string>('all');

  filteredSpeakers = computed(() => {
    const topic = this.selectedTopic();
    const list = this.speakers();
    return topic === 'all' ? list : list.filter((s) => s.topics?.includes(topic));
  });

  initials(name: string): string {
    return (name ?? '')
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part[0].toUpperCase())
      .join('');
  }

  ngOnInit(): void {
    if (typeof window !== 'undefined') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }

    this.fs.getCurrentEditionId().subscribe((editionId) => {
      this.fs
        .getPublishedEventCollection<Speaker>(editionId, 'speakers', {
          field: 'status',
          value: 'published',
        })
        .subscribe({
          next: (fsSpeakers) => {
            this.speakers.set(fsSpeakers || []);
            this.isLoading.set(false);
          },
          error: () => {
            this.speakers.set([]);
            this.isLoading.set(false);
          },
        });
    });
  }
}
