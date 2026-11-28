import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { FirestoreService } from '../../../../core/firestore/firestore.service';
import { EventConfigService } from '../../services/event-config.service';
import { FaqItem } from '../../models/faq-item.model';

type QaItem = {
  id: number | string;
  question: string;
  answer: string;
  category?: 'Logistique' | 'Inscription' | 'Speakers' | 'Technique' | 'Autre';
  tags?: string[];
};

@Component({
  selector: 'app-qa',
  imports: [CommonModule, RouterLink],
  templateUrl: './qa.html',
})
export default class QaComponent implements OnInit {
  private fs = inject(FirestoreService);
  eventConfig = inject(EventConfigService);
  openId: number | string | null = null;

  get initialFallbackItems(): QaItem[] {
    return [
      {
        id: 1,
        question: 'Le DevFest Kivu est-il gratuit ?',
        answer:
          'Oui. L’événement est entièrement gratuit et ouvert à tous les amoureux du numérique.',
      },
      {
        id: 2,
        question: 'Dois-je réserver ma place ?',
        answer:
          'Oui. L’accès est gratuit, mais les places sont limitées. Réservez votre place à l’avance pour garantir votre participation.',
      },
      {
        id: 3,
        question: 'Comment m’inscrire ?',
        answer:
          'Il suffit de cliquer sur le bouton RSVP sur la page officielle du DevFest Kivu et de remplir le formulaire d’inscription.',
      },
      {
        id: 4,
        question: 'Je n’ai pas d’ordinateur portable. Puis-je venir ?',
        answer:
          'Oui. Venez comme vous êtes. Ce qui compte, c’est votre envie d’apprendre, de partager et de découvrir.',
      },
      {
        id: 5,
        question: 'Puis-je proposer une session ou un atelier ?',
        answer:
          'Oui. Vous pouvez soumettre votre sujet via le Call for Speakers. Si votre proposition est sélectionnée, vous serez notifié par l’équipe.',
      },
      {
        id: 6,
        question: 'Que vais-je apprendre pendant le DevFest ?',
        answer:
          'Vous explorerez les dernières innovations en web, mobile, IA et cloud à travers des conférences, démos et ateliers animés par des experts locaux et internationaux.',
      },
      {
        id: 7,
        question: 'Qui peut participer ?',
        answer:
          'Tout le monde est le bienvenu : étudiants, développeurs, designers, entrepreneurs et passionnés de technologie.',
      },
      {
        id: 8,
        question: 'Où et quand aura lieu l’événement ?',
        answer: `Le ${this.eventConfig.fullName} se tiendra le ${this.eventConfig.getFormattedDateRange()} à ${this.eventConfig.venue.conferenceCenter} (${this.eventConfig.venue.fullLocation}).`,
      },
      {
        id: 9,
        question: 'J’aimerais devenir sponsor. Comment faire ?',
        answer:
          'Rendez-vous sur notre page Contact et choisissez « Sponsoring & Partenariat ». Notre équipe vous répondra rapidement.',
      },
    ];
  }

  qaItems: QaItem[] = [];

  ngOnInit(): void {
    this.qaItems = [...this.initialFallbackItems];

    if (typeof window !== 'undefined') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }

    this.fs.getCurrentEditionId().subscribe((editionId) => {
      this.fs.getPublishedEventCollection<FaqItem>(editionId, 'faq').subscribe({
        next: (items) => {
          if (items && items.length > 0) {
            this.qaItems = items.map((f, idx) => ({
              id: f.id || idx + 1,
              question: f.question,
              answer: f.answer,
              category: f.category,
            }));
          } else {
            this.qaItems = [...this.initialFallbackItems];
          }
        },
        error: () => {
          this.qaItems = [...this.initialFallbackItems];
        },
      });
    });
  }

  toggle(id: number | string) {
    this.openId = this.openId === id ? null : id;
  }

  isOpen(id: number | string) {
    return this.openId === id;
  }

  onArticleClick(event: MouseEvent, id: number | string) {
    const target = event.target as HTMLElement;
    if (this.isInteractiveElement(target)) return;
    this.toggle(id);
  }

  onArticleKeydown(event: KeyboardEvent, id: number | string) {
    const code = event.key;
    if (code === 'Enter' || code === ' ') {
      event.preventDefault();
      this.toggle(id);
    }
  }

  private isInteractiveElement(el: HTMLElement | null): boolean {
    if (!el) return false;
    const interactive = ['button', 'a', 'input', 'textarea', 'select', 'label'];
    let node: HTMLElement | null = el;
    for (let depth = 0; depth < 6 && node; depth++) {
      if (interactive.includes(node.tagName.toLowerCase())) return true;
      node = node.parentElement;
    }
    return false;
  }

  get filtered() {
    return this.qaItems;
  }
}
