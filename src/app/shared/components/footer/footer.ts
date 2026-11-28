import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { ContactService } from '../../../features/event/services/contact.service';
import { EventConfigService } from '../../../features/event/services/event-config.service';
import { ShareService } from '../../../features/event/services/share.service';

@Component({
  selector: 'app-footer',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [CommonModule, FormsModule, RouterLink],
  template: `
    <footer class="bg-[#141414] text-[#F5F5F5] border-t-2 border-[#1E1E1E] relative overflow-hidden">
      <!-- Top Google 4-Color Ribbon -->
      <div class="h-1.5 w-full grid grid-cols-4" aria-hidden="true">
        <div class="bg-[#4285F4]"></div>
        <div class="bg-[#EA4335]"></div>
        <div class="bg-[#FBBC04]"></div>
        <div class="bg-[#34A853]"></div>
      </div>

      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 md:py-20">
        <!-- Main Bento Footer Grid -->
        <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-8 lg:gap-10">
          <!-- Brand Column -->
          <div class="lg:col-span-4 space-y-4">
            <div class="inline-flex items-center px-4 py-2.5 rounded-2xl bg-white border-2 border-[#FBBC04]">
              <img
                src="/assets/logo-devfest-kivu-2026.png"
                alt="DevFest Kivu Logo"
                class="h-10 w-auto object-contain block"
                width="380"
                height="110"
                loading="lazy"
              />
            </div>

            <p class="text-sm text-[#B5BAC1] leading-relaxed max-w-[22rem]">
              GDG Kivu rassemble les passionnés du numérique de Bukavu, Goma et Uvira pour apprendre,
              partager et bâtir des solutions utiles.
            </p>

            <p class="font-google-mono text-xs font-bold tracking-wider text-[#FBBC04]">
              [🌐] &lt;&gt; // GOOGLE DEVELOPER GROUPS KIVU
            </p>
          </div>

          <!-- Liens rapides -->
          <div class="lg:col-span-2 space-y-3.5">
            <h3 class="font-google-mono text-xs font-bold text-[#FBBC04] uppercase tracking-[0.16em]">
              Navigation
            </h3>
            <nav class="space-y-2.5" aria-label="Liens rapides">
              <a routerLink="/" class="block text-sm text-[#E5E7EB] hover:text-[#FBBC04] font-medium transition">
                Accueil
              </a>
              <a routerLink="/agenda" class="block text-sm text-[#E5E7EB] hover:text-[#FBBC04] font-medium transition">
                Programme
              </a>
              <a routerLink="/speakers" class="block text-sm text-[#E5E7EB] hover:text-[#FBBC04] font-medium transition">
                Intervenants
              </a>
              <a routerLink="/sponsor" class="block text-sm text-[#E5E7EB] hover:text-[#FBBC04] font-medium transition">
                Partenaires
              </a>
            </nav>
          </div>

          <!-- Ressources -->
          <div class="lg:col-span-2 space-y-3.5">
            <h3 class="font-google-mono text-xs font-bold text-[#FBBC04] uppercase tracking-[0.16em]">
              Ressources
            </h3>
            <nav class="space-y-2.5" aria-label="Ressources">
              <a routerLink="/qa" class="block text-sm text-[#E5E7EB] hover:text-[#FBBC04] font-medium transition">
                Questions fréquentes
              </a>
              <a routerLink="/dp-generator" class="block text-sm text-[#E5E7EB] hover:text-[#FBBC04] font-medium transition">
                Studio Badge DP
              </a>
              <a routerLink="/tshirt-order" class="block text-sm text-[#E5E7EB] hover:text-[#FBBC04] font-medium transition">
                T-shirt Officiel
              </a>
              <a
                href="https://developers.google.com/community-guidelines"
                target="_blank"
                rel="noopener noreferrer"
                class="block text-sm text-[#E5E7EB] hover:text-[#FBBC04] font-medium transition"
              >
                Code de conduite <span class="sr-only">(nouvel onglet)</span>
              </a>
              <a routerLink="/contact" class="block text-sm text-[#E5E7EB] hover:text-[#FBBC04] font-medium transition">
                Contact &amp; Support
              </a>
            </nav>
          </div>

          <!-- Suivez-nous + Newsletter Card -->
          <div class="lg:col-span-4 rounded-[24px] border-2 border-white/15 bg-[#1E1E1E] p-5 sm:p-6 space-y-4">
            <div class="flex items-center justify-between gap-2">
              <h3 class="font-google-mono text-xs font-bold text-[#FBBC04] uppercase tracking-[0.16em]">
                Communauté
              </h3>
              <button
                type="button"
                (click)="shareEvent()"
                class="font-google-mono text-[11px] font-bold px-3 py-1 rounded-full border border-[#FBBC04] text-[#FBBC04] hover:bg-[#FBBC04] hover:text-[#141414] transition cursor-pointer"
              >
                Partager ↗
              </button>
            </div>

            <div class="flex gap-2.5" role="group" aria-label="Réseaux sociaux">
              <a
                href="https://x.com/GdgKivu"
                target="_blank"
                rel="noopener noreferrer"
                class="w-10 h-10 rounded-xl border-2 border-white/20 bg-[#141414] text-white hover:bg-[#FBBC04] hover:text-[#141414] hover:border-[#FBBC04] flex items-center justify-center transition"
                aria-label="Devfest Kivu sur X (Twitter), s'ouvre dans un nouvel onglet"
              >
                <svg class="w-4 h-4" fill="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                  <path
                    d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"
                  />
                </svg>
              </a>
              <a
                href="https://www.youtube.com/@gdgKivu"
                target="_blank"
                rel="noopener noreferrer"
                class="w-10 h-10 rounded-xl border-2 border-white/20 bg-[#141414] text-white hover:bg-[#EA4335] hover:text-white hover:border-[#EA4335] flex items-center justify-center transition"
                aria-label="Devfest Kivu sur YouTube, s'ouvre dans un nouvel onglet"
              >
                <svg class="w-4 h-4" fill="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                  <path
                    d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z"
                  />
                </svg>
              </a>
              <a
                href="https://www.linkedin.com/company/gdg-kivu/"
                target="_blank"
                rel="noopener noreferrer"
                class="w-10 h-10 rounded-xl border-2 border-white/20 bg-[#141414] text-white hover:bg-[#4285F4] hover:text-white hover:border-[#4285F4] flex items-center justify-center transition"
                aria-label="Devfest Kivu sur LinkedIn, s'ouvre dans un nouvel onglet"
              >
                <svg class="w-4 h-4" fill="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                  <path
                    d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z"
                  />
                </svg>
              </a>
            </div>

            <!-- Newsletter -->
            <div class="space-y-2 pt-1">
              <p class="text-xs font-bold text-[#E5E7EB]">Recevoir les annonces DevFest Kivu :</p>
              <form
                (ngSubmit)="subscribeNewsletter()"
                class="flex gap-2"
                aria-label="Inscription à la newsletter"
              >
                <input
                  type="email"
                  required
                  autocomplete="email"
                  aria-label="Votre adresse email pour la newsletter"
                  [(ngModel)]="newsletterEmail"
                  name="newsletterEmail"
                  placeholder="nom@exemple.com"
                  class="flex-1 px-3.5 py-2.5 text-xs text-[#1E1E1E] placeholder:text-gray-500 bg-white rounded-xl border-2 border-[#1E1E1E] focus:outline-none min-w-0"
                />
                <button
                  type="submit"
                  [disabled]="isSubscribing() || !newsletterEmail.trim()"
                  [attr.aria-busy]="isSubscribing()"
                  class="px-4 py-2.5 bg-[#FBBC04] hover:bg-[#FFD427] text-[#141414] text-xs font-bold rounded-xl border-2 border-[#1E1E1E] cursor-pointer disabled:opacity-50 whitespace-nowrap transition shrink-0"
                >
                  {{ isSubscribing() ? '...' : "S'abonner" }}
                </button>
              </form>
              @if (newsletterFeedback()) {
                <p
                  class="text-xs pt-0.5"
                  role="status"
                  aria-live="polite"
                  [class.text-[#5CDB6D]]="feedbackType() === 'success'"
                  [class.text-[#FF7DAF]]="feedbackType() === 'error'"
                >
                  {{ newsletterFeedback() }}
                </p>
              }
            </div>
          </div>
        </div>

        <!-- Bottom Bar -->
        <div class="border-t border-white/15 mt-12 pt-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-[#9CA3AF]">
          <p>© {{ currentYear }} GDG Kivu • DevFest Kivu. Tous droits réservés.</p>
          <p class="font-google-mono text-[11px] text-[#B5BAC1]">BUKAVU • GOMA • UVIRA — RD CONGO</p>
        </div>
      </div>
    </footer>

    @if (toast(); as t) {
      <div
        role="status"
        aria-live="polite"
        class="fixed bottom-6 left-1/2 -translate-x-1/2 z-[70] px-5 py-3 rounded-2xl border-2 border-[#1E1E1E] text-sm font-bold flex items-center gap-2"
        [class.bg-[#FBBC04]]="t.kind === 'success'"
        [class.text-[#141414]]="t.kind === 'success'"
        [class.bg-[#EA4335]]="t.kind === 'error'"
        [class.text-white]="t.kind === 'error'"
      >
        <span aria-hidden="true">{{ t.kind === 'success' ? '✓' : '⚠' }}</span>
        {{ t.text }}
      </div>
    }
  `,
})
export class Footer {
  private contactService = inject(ContactService);
  private shareService = inject(ShareService);
  private eventConfig = inject(EventConfigService);
  currentYear = new Date().getFullYear();

  newsletterEmail = '';
  isSubscribing = signal(false);
  newsletterFeedback = signal<string | null>(null);
  feedbackType = signal<'success' | 'error'>('success');

  toast = signal<{ text: string; kind: 'success' | 'error' } | null>(null);
  private toastTimer?: ReturnType<typeof setTimeout>;

  async shareEvent(): Promise<void> {
    const url = window.location.origin;
    const title = this.eventConfig.fullName;
    const text = `Rejoins-moi au ${title} ! 📅 ${this.eventConfig.getFormattedDateBadge()}`;

    if (await this.shareService.shareUrl(title, text, url)) return;

    const copied = await this.shareService.copyToClipboard(`${text}\n${url}`);
    this.showToast(
      copied
        ? 'Lien copié dans le presse-papier !'
        : 'Copie impossible : copiez le lien depuis la barre d’adresse.',
      copied ? 'success' : 'error',
    );
  }

  private showToast(text: string, kind: 'success' | 'error') {
    clearTimeout(this.toastTimer);
    this.toast.set({ text, kind });
    this.toastTimer = setTimeout(() => this.toast.set(null), 3000);
  }

  async subscribeNewsletter(): Promise<void> {
    const email = this.newsletterEmail.trim();
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!email || !emailRegex.test(email)) {
      this.feedbackType.set('error');
      this.newsletterFeedback.set('Veuillez saisir une adresse email valide.');
      return;
    }

    this.isSubscribing.set(true);
    this.newsletterFeedback.set(null);

    try {
      await this.contactService.subscribeNewsletter(email);
      this.feedbackType.set('success');
      this.newsletterFeedback.set('Merci ! Votre inscription a bien été prise en compte.');
      this.newsletterEmail = '';
    } catch (err: any) {
      console.error('Erreur inscription newsletter:', err);
      this.feedbackType.set('error');
      this.newsletterFeedback.set('Une erreur est survenue. Veuillez réessayer.');
    } finally {
      this.isSubscribing.set(false);
    }
  }
}
