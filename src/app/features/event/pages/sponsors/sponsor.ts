import {
  ChangeDetectionStrategy,
  Component,
  OnInit,
  inject,
  signal,
  computed,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { EventConfigService } from '../../services/event-config.service';
import { FirestoreService } from '../../../../core/firestore/firestore.service';
import { EventPartner } from '../../models/partner.model';

interface SponsorData {
  id?: string;
  name: string;
  role: string;
  quote: string;
  image: string;
  link: string;
}

@Component({
  selector: 'app-sponsor',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [CommonModule, RouterLink],
  template: `
    <div class="min-h-screen bg-[#F0F0F0] kivu-subtle-pattern pb-20">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 md:pt-12 space-y-10">
        <!-- Bento Hero Section -->
        <header class="bg-white rounded-[28px] border-2 border-[#1E1E1E] p-6 sm:p-8 md:p-12 flex flex-col lg:flex-row lg:items-end lg:justify-between gap-6">
          <div class="space-y-3">
            <span class="kivu-eyebrow-pill">PARTENAIRES &amp; SPONSORS • {{ eventConfig.year }}</span>
            <h1 class="text-3xl sm:text-4xl md:text-5xl font-bold text-[#1E1E1E] tracking-tight leading-[1.05]">
              Nos <span class="text-[#174EA6]">Partenaires</span><span class="text-[#EA4335]">.</span>
            </h1>
            <p class="text-sm sm:text-base text-[#4E5965] max-w-[38rem] leading-relaxed">
              Les organisations visionnaires qui rendent {{ eventConfig.fullName }} possible et
              propulsent l'écosystème numérique au Kivu.
            </p>
          </div>

          <a routerLink="/contact" class="btn btn-primary shrink-0 self-start lg:self-auto gap-2">
            <span>Devenir Partenaire</span>
            <span class="font-google-mono" aria-hidden="true">↗</span>
          </a>
        </header>

        <!-- Loading State -->
        @if (isLoading()) {
          <div class="bg-white rounded-[28px] border-2 border-[#1E1E1E] p-16 text-center font-google-mono text-sm text-[#4E5965]">
            Chargement des partenaires...
          </div>
        } @else if (sponsors().length === 0) {
          <div class="bg-white rounded-[28px] border-2 border-[#1E1E1E] p-14 text-center space-y-3">
            <p class="text-lg font-bold text-[#1E1E1E]">Les partenaires seront annoncés prochainement.</p>
            <p class="text-sm text-[#4E5965]">Contactez notre équipe pour associer votre organisation à cette édition.</p>
          </div>
        } @else {
          <!-- Main Sponsors Showcase -->
          @if (mainSponsors().length > 0) {
            <section class="space-y-5">
              <div class="flex items-center gap-3">
                <span class="kivu-eyebrow-pill">PARTENAIRES PRINCIPAUX</span>
              </div>

              <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
                @for (sponsor of mainSponsors(); track sponsor.id || sponsor.name) {
                  <article class="bg-white rounded-[28px] border-2 border-[#1E1E1E] overflow-hidden flex flex-col">
                    <div class="bg-[#FFE7A5] border-b-2 border-[#1E1E1E] p-6 flex items-center gap-5">
                      <a
                        [href]="sponsor.link || null"
                        target="_blank"
                        rel="noopener noreferrer"
                        class="w-20 h-20 rounded-2xl bg-white border-2 border-[#1E1E1E] p-2 flex items-center justify-center shrink-0 overflow-hidden"
                      >
                        <img
                          [src]="sponsor.image"
                          [alt]="sponsor.name"
                          class="max-w-full max-h-full object-contain"
                        />
                      </a>

                      <div class="min-w-0">
                        <span class="font-google-mono text-[11px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-white border border-[#1E1E1E] text-[#1E1E1E]">
                          {{ sponsor.role }}
                        </span>
                        <h2 class="text-2xl font-bold text-[#1E1E1E] mt-1.5 truncate">
                          {{ sponsor.name }}
                        </h2>
                      </div>
                    </div>

                    @if (sponsor.quote) {
                      <div class="p-6 flex-1 flex items-center">
                        <p class="text-sm sm:text-base text-[#4E5965] leading-relaxed">
                          “{{ sponsor.quote.trim() }}”
                        </p>
                      </div>
                    }
                  </article>
                }
              </div>
            </section>
          }

          <!-- Other Partners Grid -->
          @if (otherSponsors().length > 0) {
            <section class="space-y-5">
              <div class="flex items-center gap-3">
                <span class="kivu-eyebrow-pill" style="background-color: #c3ecf6">
                  PARTENAIRES MÉDIAS &amp; COMMUNAUTÉ
                </span>
              </div>

              <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                @for (sponsor of otherSponsors(); track sponsor.id || sponsor.name) {
                  <article class="bg-white rounded-[24px] border-2 border-[#1E1E1E] p-6 flex flex-col items-center text-center">
                    <a
                      [href]="sponsor.link || null"
                      target="_blank"
                      rel="noopener noreferrer"
                      class="w-24 h-24 rounded-2xl bg-[#F8F9FA] border-2 border-[#1E1E1E] p-3 flex items-center justify-center mb-4 overflow-hidden"
                    >
                      <img
                        [src]="sponsor.image"
                        [alt]="sponsor.name"
                        class="max-w-full max-h-full object-contain"
                      />
                    </a>

                    <span class="font-google-mono text-[11px] font-bold px-3 py-0.5 rounded-full border border-[#1E1E1E] bg-[#CCF6C5] text-[#1E1E1E] mb-2">
                      {{ sponsor.role }}
                    </span>

                    <h3 class="text-xl font-bold text-[#1E1E1E] mb-2">
                      {{ sponsor.name }}
                    </h3>

                    @if (sponsor.quote) {
                      <p class="text-sm text-[#4E5965] leading-relaxed">
                        {{ sponsor.quote }}
                      </p>
                    }
                  </article>
                }
              </div>
            </section>
          }
        }

        <!-- Obsidienne Kivu CTA Banner -->
        <section class="rounded-[28px] border-2 border-[#1E1E1E] bg-[#141414] text-white p-8 sm:p-12 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div class="space-y-2 max-w-2xl">
            <span class="font-google-mono text-xs font-bold uppercase tracking-widest text-[#FBBC04]">
              COLLABORATION • DEVFEST KIVU {{ eventConfig.year }}
            </span>
            <h2 class="text-2xl sm:text-3xl font-bold">Prêt à soutenir l'innovation au Kivu ?</h2>
            <p class="text-sm sm:text-base text-[#B5BAC1] leading-relaxed">
              Associez votre marque à plus de 900 développeurs, étudiants et bâtisseurs réunis
              autour des technologies Google et de l'IA.
            </p>
          </div>

          <a routerLink="/contact" class="btn btn-primary shrink-0 gap-2">
            <span>Contactez-nous</span>
            <span class="font-google-mono" aria-hidden="true">↗</span>
          </a>
        </section>
      </div>
    </div>
  `,
})
export default class Sponsor implements OnInit {
  eventConfig = inject(EventConfigService);
  private fs = inject(FirestoreService);

  sponsors = signal<SponsorData[]>([]);
  isLoading = signal(true);

  mainSponsors = computed(() => {
    return this.sponsors().filter(
      (sponsor) =>
        sponsor.role.toLowerCase().includes('principal') ||
        sponsor.role.toLowerCase().includes('gold') ||
        sponsor.role.toLowerCase().includes('platinum'),
    );
  });

  otherSponsors = computed(() => {
    return this.sponsors().filter(
      (sponsor) =>
        !sponsor.role.toLowerCase().includes('principal') &&
        !sponsor.role.toLowerCase().includes('gold') &&
        !sponsor.role.toLowerCase().includes('platinum'),
    );
  });

  ngOnInit(): void {
    if (typeof window !== 'undefined') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }

    this.fs.getCurrentEditionId().subscribe((editionId) => {
      this.fs.getPublishedEventCollection<EventPartner>(editionId, 'partners').subscribe({
        next: (items) => {
          if (items && items.length > 0) {
            this.sponsors.set(
              items.map((p) => ({
                id: p.id,
                name: p.name,
                role: p.role,
                quote: p.quote || '',
                image: p.logo,
                link: p.link || '',
              })),
            );
          } else {
            this.sponsors.set(
              (this.eventConfig.supports || []).map((s, idx) => ({
                id: String(idx),
                name: s.name,
                role: s.role,
                quote: s.quote || '',
                image: s.logo,
                link: s.link || '',
              })),
            );
          }
          this.isLoading.set(false);
        },
        error: () => {
          this.sponsors.set(
            (this.eventConfig.supports || []).map((s, idx) => ({
              id: String(idx),
              name: s.name,
              role: s.role,
              quote: s.quote || '',
              image: s.logo,
              link: s.link || '',
            })),
          );
          this.isLoading.set(false);
        },
      });
    });
  }
}
