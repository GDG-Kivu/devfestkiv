import {
  afterNextRender,
  ChangeDetectionStrategy,
  Component,
  inject,
  OnDestroy,
  signal,
} from '@angular/core';
import { CommonModule, DOCUMENT } from '@angular/common';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { EventConfigService } from '../../../features/event/services/event-config.service';

@Component({
  selector: 'app-navbar',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RouterLink, RouterLinkActive, CommonModule],
  host: {
    class: 'sticky top-0 z-50 block w-full',
    '[class.is-scrolled]': 'isScrolled()',
  },
  template: `
    <nav
      class="bg-white border-b-2 border-[#1E1E1E] transition-colors duration-200"
      aria-label="Navigation principale"
    >
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div class="flex justify-between items-center h-[68px]">
          <!-- Official 2026 Kivu Mountain Logo -->
          <div class="flex-shrink-0 flex items-center">
            <a
              routerLink="/"
              class="flex items-center gap-2.5 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#4285F4] rounded-xl py-1"
              aria-label="DevFest Kivu, retour à l'accueil"
            >
              <img
                src="/assets/logo-devfest-kivu-2026.png"
                alt="DevFest Kivu 2026"
                class="h-10 sm:h-11 w-auto object-contain block"
                width="380"
                height="110"
                decoding="async"
              />
            </a>
          </div>

          <!-- Desktop Navigation Pills -->
          <div class="hidden lg:flex items-center gap-1.5">
            @for (item of navItems(); track item.path) {
              <a
                [routerLink]="item.path"
                routerLinkActive="nav-active"
                ariaCurrentWhenActive="page"
                [routerLinkActiveOptions]="item.path === '/' ? { exact: true } : { exact: false }"
                class="nav-link px-3.5 py-2 rounded-xl text-sm font-bold text-[#1E1E1E] border-2 border-transparent hover:bg-[#F0F0F0] transition"
              >
                {{ item.label }}
              </a>
            }
          </div>

          <!-- CTA Button (Desktop) -->
          <div class="hidden lg:flex items-center gap-2.5">
            <a
              routerLink="/dp-generator"
              class="px-4 py-2.5 rounded-xl border-2 border-[#1E1E1E] bg-[#FBBC04] hover:bg-[#FFD427] text-[#1E1E1E] text-sm font-bold inline-flex items-center gap-2 transition"
            >
              <span>Générer votre DP</span>
              <span class="font-google-mono text-xs" aria-hidden="true">✦</span>
            </a>
          </div>

          <!-- Mobile Menu Button -->
          <div class="lg:hidden">
            <button
              type="button"
              (click)="toggleMobileMenu()"
              class="nav-menu-toggle inline-flex items-center justify-center w-10 h-10 rounded-xl border-2 border-[#1E1E1E] bg-white hover:bg-[#FFE7A5] text-[#1E1E1E] transition cursor-pointer"
              [attr.aria-expanded]="isMobileMenuOpen()"
              aria-controls="mobile-menu"
              [attr.aria-label]="
                isMobileMenuOpen() ? 'Fermer le menu de navigation' : 'Ouvrir le menu de navigation'
              "
            >
              <svg class="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.2">
                @if (!isMobileMenuOpen()) {
                  <path stroke-linecap="round" stroke-linejoin="round" d="M4 6h16M4 12h16M4 18h16" />
                } @else {
                  <path stroke-linecap="round" stroke-linejoin="round" d="M6 18L18 6M6 6l12 12" />
                }
              </svg>
            </button>
          </div>
        </div>
      </div>

      <!-- Mobile Navigation Overlay (DevFest Kivu 2026 Bento Style) -->
      @if (isReady() && isMobileMenuOpen()) {
        <div
          id="mobile-menu"
          class="lg:hidden fixed inset-0 z-[100] bg-[#F0F0F0] kivu-subtle-pattern flex flex-col h-[100dvh] w-full"
          role="dialog"
          aria-modal="true"
          aria-label="Menu de navigation"
        >
          <div class="flex items-center justify-between h-[68px] px-4 sm:px-6 border-b-2 border-[#1E1E1E] bg-white shrink-0">
            <a
              routerLink="/"
              (click)="closeMobileMenu()"
              class="flex items-center"
              aria-label="DevFest Kivu, retour à l'accueil"
            >
              <img
                src="/assets/logo-devfest-kivu-2026.png"
                alt="DevFest Kivu 2026"
                class="h-10 w-auto object-contain block"
                width="380"
                height="110"
              />
            </a>
            <button
              type="button"
              (click)="closeMobileMenu()"
              class="inline-flex items-center justify-center w-10 h-10 rounded-xl border-2 border-[#1E1E1E] bg-white hover:bg-[#FFE7A5] text-[#1E1E1E] transition cursor-pointer"
              aria-label="Fermer le menu"
            >
              <svg class="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.2">
                <path stroke-linecap="round" stroke-linejoin="round" d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>

          <nav class="flex-1 overflow-y-auto overscroll-contain p-4 space-y-2.5">
            @for (item of navItems(); track item.path) {
              <a
                [routerLink]="item.path"
                routerLinkActive="nav-active-mobile"
                ariaCurrentWhenActive="page"
                [routerLinkActiveOptions]="item.path === '/' ? { exact: true } : { exact: false }"
                (click)="closeMobileMenu()"
                class="nav-mobile-link flex items-center justify-between px-4 py-3.5 rounded-2xl border-2 border-[#1E1E1E] bg-white text-[#1E1E1E] font-bold text-base transition"
              >
                <span>{{ item.label }}</span>
                <span class="font-google-mono text-sm" aria-hidden="true">↗</span>
              </a>
            }
          </nav>

          <div class="p-4 border-t-2 border-[#1E1E1E] bg-white shrink-0 space-y-3">
            @if (eventConfig.status() !== 'loading' && eventConfig.getFormattedDateBadge()) {
              <span class="kivu-eyebrow-pill w-full justify-center">
                {{ eventConfig.getFormattedDateBadge() }}
              </span>
            }
            <a
              routerLink="/dp-generator"
              (click)="closeMobileMenu()"
              class="w-full py-3.5 px-5 rounded-2xl border-2 border-[#1E1E1E] bg-[#FBBC04] text-[#1E1E1E] text-center font-bold block"
            >
              Générer votre DP ✦
            </a>
          </div>
        </div>
      }
    </nav>
  `,
  styles: `
    .nav-link.nav-active {
      background-color: #ffe7a5;
      border-color: #1e1e1e;
    }
    .nav-mobile-link.nav-active-mobile {
      background-color: #ffe7a5;
    }
  `,
})
export class Navbar implements OnDestroy {
  private readonly document = inject(DOCUMENT);
  readonly eventConfig = inject(EventConfigService);
  isMobileMenuOpen = signal(false);
  isScrolled = signal(false);
  private scrollHandler?: () => void;
  isReady = signal(false);

  navItems = signal([
    { path: '/', label: 'Home' },
    { path: '/agenda', label: 'Agenda' },
    { path: '/speakers', label: 'Speakers' },
    { path: '/sponsor', label: 'Sponsors' },
    { path: '/qa', label: 'Q&A' },
    { path: '/feedback', label: 'Feedback' },
    { path: '/live_q', label: 'Questions live' },
  ]);

  constructor() {
    afterNextRender(() => {
      this.isReady.set(true);
      const view = this.document.defaultView;
      if (view) {
        this.scrollHandler = () => this.isScrolled.set(view.scrollY > 24);
        this.scrollHandler();
        view.addEventListener('scroll', this.scrollHandler, { passive: true });
      }
    });
  }

  toggleMobileMenu() {
    this.isMobileMenuOpen.update((value) => {
      const next = !value;
      this.setScrollLocked(next);
      return next;
    });
  }

  closeMobileMenu() {
    this.isMobileMenuOpen.set(false);
    this.setScrollLocked(false);
  }

  private setScrollLocked(locked: boolean) {
    if (!this.document) return;
    const docEl = this.document.documentElement;
    const body = this.document.body;
    if (locked) {
      docEl.style.overflow = 'hidden';
      body.style.overflow = 'hidden';
    } else {
      docEl.style.overflow = '';
      body.style.overflow = '';
    }
  }

  ngOnDestroy(): void {
    if (this.scrollHandler) {
      this.document.defaultView?.removeEventListener('scroll', this.scrollHandler);
    }
    this.setScrollLocked(false);
  }
}
