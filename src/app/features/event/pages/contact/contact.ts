import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { ContactService, ContactFormData } from '../../services/contact.service';
import { EventConfigService } from '../../services/event-config.service';

@Component({
  selector: 'app-contact',
  imports: [CommonModule, FormsModule, RouterLink],
  template: `
    <div class="min-h-screen bg-[#F0F0F0] kivu-subtle-pattern pb-20">
      <div class="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 md:pt-12 space-y-8">
        <!-- Bento Hero Header -->
        <header class="bg-white rounded-[28px] border-2 border-[#1E1E1E] p-6 sm:p-8 md:p-10">
          <span class="kivu-eyebrow-pill mb-3">CONTACT &amp; PARTENARIATS • GDG KIVU</span>
          <h1 class="text-3xl sm:text-4xl md:text-5xl font-bold text-[#1E1E1E] tracking-tight leading-[1.06]">
            Parlons de <span class="text-[#174EA6]">{{ eventConfig.fullName }}</span><span class="text-[#EA4335]">.</span>
          </h1>
          <p class="text-sm sm:text-base text-[#4E5965] max-w-[36rem] mt-3 leading-relaxed">
            Une question sur l'événement, les inscriptions ou le sponsoring ? Notre équipe
            organisatrice à Bukavu est à votre écoute.
          </p>
        </header>

        <div class="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <!-- Left Column: Coordinates Bento Card -->
          <div class="lg:col-span-5 space-y-6">
            <div class="bg-white rounded-[28px] border-2 border-[#1E1E1E] p-6 sm:p-8 space-y-6">
              <h2 class="text-xl font-bold text-[#1E1E1E]">Coordonnées directes</h2>

              <div class="space-y-4">
                <div class="flex items-start gap-3.5">
                  <span class="w-10 h-10 rounded-xl border-2 border-[#1E1E1E] bg-[#FFE7A5] flex items-center justify-center font-google-mono text-sm font-bold shrink-0">
                    &#64;
                  </span>
                  <div>
                    <h3 class="font-google-mono text-[11px] font-bold uppercase tracking-wider text-[#4E5965]">
                      Email officiel
                    </h3>
                    <a
                      href="mailto:{{ eventConfig.contact.email }}"
                      class="text-sm font-bold text-[#1E1E1E] hover:text-[#174EA6] hover:underline"
                    >
                      {{ eventConfig.contact.email }}
                    </a>
                  </div>
                </div>

                <div class="flex items-start gap-3.5">
                  <span class="w-10 h-10 rounded-xl border-2 border-[#1E1E1E] bg-[#C3ECF6] flex items-center justify-center font-google-mono text-sm font-bold shrink-0">
                    ☎
                  </span>
                  <div>
                    <h3 class="font-google-mono text-[11px] font-bold uppercase tracking-wider text-[#4E5965]">
                      Téléphone / WhatsApp
                    </h3>
                    <a
                      href="tel:{{ eventConfig.contact.phone }}"
                      class="text-sm font-bold text-[#1E1E1E] hover:text-[#174EA6] hover:underline"
                    >
                      {{ eventConfig.contact.phone }}
                    </a>
                  </div>
                </div>

                <div class="flex items-start gap-3.5">
                  <span class="w-10 h-10 rounded-xl border-2 border-[#1E1E1E] bg-[#CCF6C5] flex items-center justify-center font-google-mono text-sm font-bold shrink-0">
                    ✳
                  </span>
                  <div>
                    <h3 class="font-google-mono text-[11px] font-bold uppercase tracking-wider text-[#4E5965]">
                      Lieu de l'édition {{ eventConfig.year }}
                    </h3>
                    <p class="text-sm font-bold text-[#1E1E1E]">
                      {{ eventConfig.venue.conferenceCenter }}
                    </p>
                    <p class="font-google-mono text-xs text-[#4E5965]">
                      {{ eventConfig.venue.fullLocation }}
                    </p>
                  </div>
                </div>
              </div>

              <div class="pt-4 border-t border-gray-200">
                <a
                  routerLink="/qa"
                  class="inline-flex items-center gap-2 text-xs font-bold text-[#174EA6] hover:underline"
                >
                  <span>Consulter la foire aux questions (FAQ)</span>
                  <span class="font-google-mono">↗</span>
                </a>
              </div>
            </div>
          </div>

          <!-- Right Column: Contact Form Bento Card -->
          <div class="lg:col-span-7 bg-white rounded-[28px] border-2 border-[#1E1E1E] p-6 sm:p-8">
            <h2 class="text-xl font-bold text-[#1E1E1E] mb-1">Envoyez-nous un message</h2>
            <p class="text-xs text-[#4E5965] mb-6">
              Nous vous répondrons dans les meilleurs délais.
            </p>

            @if (successMessage()) {
              <div class="mb-6 p-4 rounded-2xl bg-[#CCF6C5] border-2 border-[#1E1E1E] text-[#1E1E1E] text-sm font-bold">
                ✓ Votre message a été envoyé avec succès. Nous vous répondrons très vite.
              </div>
            }

            @if (errorMessage()) {
              <div class="mb-6 p-4 rounded-2xl bg-[#F8D8D8] border-2 border-[#1E1E1E] text-[#1E1E1E] text-sm font-bold">
                {{ errorMessage() }}
              </div>
            }

            <form (ngSubmit)="onSubmit()" class="space-y-4">
              <input
                type="text"
                [(ngModel)]="honeypot"
                name="company_check"
                class="hidden"
                tabindex="-1"
                autocomplete="off"
              />

              <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div class="space-y-1.5">
                  <label for="name" class="block text-xs font-bold text-[#1E1E1E]">
                    Nom complet <span class="text-[#EA4335]">*</span>
                  </label>
                  <input
                    id="name"
                    type="text"
                    required
                    [(ngModel)]="formData.name"
                    name="name"
                    placeholder="Votre nom"
                    class="w-full px-4 py-2.5 bg-white border-2 border-gray-300 focus:border-[#1E1E1E] rounded-xl text-sm focus:outline-none transition"
                  />
                </div>

                <div class="space-y-1.5">
                  <label for="email" class="block text-xs font-bold text-[#1E1E1E]">
                    Adresse email <span class="text-[#EA4335]">*</span>
                  </label>
                  <input
                    id="email"
                    type="email"
                    required
                    [(ngModel)]="formData.email"
                    name="email"
                    placeholder="nom@exemple.com"
                    class="w-full px-4 py-2.5 bg-white border-2 border-gray-300 focus:border-[#1E1E1E] rounded-xl text-sm focus:outline-none transition"
                  />
                </div>
              </div>

              <div class="space-y-1.5">
                <label for="subject" class="block text-xs font-bold text-[#1E1E1E]">
                  Sujet <span class="text-[#EA4335]">*</span>
                </label>
                <select
                  id="subject"
                  required
                  [(ngModel)]="formData.subject"
                  name="subject"
                  class="w-full px-4 py-2.5 bg-white border-2 border-gray-300 focus:border-[#1E1E1E] rounded-xl text-sm focus:outline-none cursor-pointer transition"
                >
                  <option value="Question générale">Question générale</option>
                  <option value="Sponsoring & Partenariat">Sponsoring &amp; Partenariat</option>
                  <option value="Intervenant & Talk">Intervenant &amp; Talk</option>
                  <option value="Presse & Média">Presse &amp; Média</option>
                  <option value="Autre demande">Autre demande</option>
                </select>
              </div>

              <div class="space-y-1.5">
                <label for="message" class="block text-xs font-bold text-[#1E1E1E]">
                  Message <span class="text-[#EA4335]">*</span>
                </label>
                <textarea
                  id="message"
                  required
                  rows="4"
                  maxlength="2000"
                  [(ngModel)]="formData.message"
                  name="message"
                  placeholder="Votre message..."
                  class="w-full px-4 py-2.5 bg-white border-2 border-gray-300 focus:border-[#1E1E1E] rounded-xl text-sm focus:outline-none resize-y transition"
                ></textarea>
              </div>

              <button
                type="submit"
                [disabled]="isSubmitting() || !isFormValid()"
                class="btn btn-primary gap-2 disabled:opacity-50"
              >
                <span>{{ isSubmitting() ? 'Envoi en cours...' : 'Envoyer le message' }}</span>
                <span class="font-google-mono" aria-hidden="true">↗</span>
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  `,
})
export default class ContactComponent {
  private contactService = inject(ContactService);
  eventConfig = inject(EventConfigService);

  formData: ContactFormData = {
    name: '',
    email: '',
    subject: 'Question générale',
    message: '',
  };

  honeypot = '';
  isSubmitting = signal(false);
  successMessage = signal(false);
  errorMessage = signal<string | null>(null);

  isFormValid(): boolean {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return (
      this.formData.name.trim().length >= 2 &&
      emailRegex.test(this.formData.email.trim()) &&
      this.formData.message.trim().length >= 5
    );
  }

  async onSubmit(): Promise<void> {
    if (this.honeypot) return;

    if (!this.isFormValid()) {
      this.errorMessage.set('Veuillez remplir tous les champs obligatoires.');
      return;
    }

    this.isSubmitting.set(true);
    this.errorMessage.set(null);
    this.successMessage.set(false);

    try {
      await this.contactService.sendContactMessage(this.formData);
      this.successMessage.set(true);
      this.formData = {
        name: '',
        email: '',
        subject: 'Question générale',
        message: '',
      };
    } catch (err: any) {
      console.error('Erreur EmailJS:', err);
      this.errorMessage.set(
        err?.text || "Une erreur est survenue lors de l'envoi. Veuillez réessayer ultérieurement.",
      );
    } finally {
      this.isSubmitting.set(false);
    }
  }
}
