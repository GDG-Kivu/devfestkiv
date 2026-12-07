import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  OnDestroy,
  OnInit,
  ViewChild,
  computed,
  inject,
  signal,
} from '@angular/core';
import { CommonModule, DOCUMENT } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import confetti from 'canvas-confetti';
import { Subscription } from 'rxjs';
import { EventConfigService } from '../../services/event-config.service';
import { FirestoreService } from '../../../../core/firestore/firestore.service';
import { ShareService } from '../../services/share.service';
import {
  CONTENT_RATING_AXES,
  FEEDBACK_ROLE_OPTIONS,
  FeedbackRatings,
  FeedbackRole,
  HIGHLIGHT_CHIPS,
  LOGISTICS_RATING_AXES,
  TOPICS_2027_CHIPS,
  VIBE_OPTIONS,
} from '../../models/feedback.model';
import {
  GdgLockup,
  KivuCrest,
  KivuDevfestLogo,
} from '../dp-generator/brand/kivu-brand-marks';

export interface FeedbackStepMeta {
  index: number;
  code: string;
  title: string;
  shortLabel: string;
  prompt: string;
}

const STEPS: FeedbackStepMeta[] = [
  {
    index: 0,
    code: '01',
    title: 'Ambiance & Note globale',
    shortLabel: 'Vibe',
    prompt: 'Comment avez-vous vécu DevFest Kivu 2026 ?',
  },
  {
    index: 1,
    code: '02',
    title: 'Hackathon, Sessions & Speakers',
    shortLabel: 'Contenu',
    prompt: 'Qu’est-ce qui vous a le plus marqué pendant les 2 jours ?',
  },
  {
    index: 2,
    code: '03',
    title: 'Organisation & Lieu',
    shortLabel: 'Lieu',
    prompt: 'Et côté accueil, lieu, Wi-Fi et organisation sur place ?',
  },
  {
    index: 3,
    code: '04',
    title: 'Idées 2027 & Envoi',
    shortLabel: '2027',
    prompt: 'Aidez-nous à imaginer un DevFest Kivu 2027 encore plus fort.',
  },
];

const INTRO_PROMPT = 'Merci d’avoir fait vibrer DevFest Kivu 2026.';
const THANKS_PROMPT = 'Merci ! Vous façonnez déjà DevFest Kivu 2027.';

const NPS_SCALE = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10];
const STAR_SCALE = [1, 2, 3, 4, 5];

@Component({
  selector: 'app-feedback',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    CommonModule,
    FormsModule,
    RouterLink,
    KivuDevfestLogo,
    KivuCrest,
    GdgLockup,
  ],
  templateUrl: './feedback.html',
  styleUrl: './feedback.css',
  host: {
    '(document:keydown)': 'onKeydown($event)',
  },
})
export default class FeedbackPage implements OnInit, OnDestroy {
  readonly eventConfig = inject(EventConfigService);
  private readonly fs = inject(FirestoreService, { optional: true });
  private readonly shareService = inject(ShareService);
  private readonly document = inject(DOCUMENT);

  @ViewChild('scrollStage') scrollStage?: ElementRef<HTMLDivElement>;

  readonly steps = STEPS;
  readonly vibeOptions = VIBE_OPTIONS;
  readonly roleOptions = FEEDBACK_ROLE_OPTIONS;
  readonly highlightChips = HIGHLIGHT_CHIPS;
  readonly topics2027Chips = TOPICS_2027_CHIPS;
  readonly contentAxes = CONTENT_RATING_AXES;
  readonly logisticsAxes = LOGISTICS_RATING_AXES;
  readonly npsScale = NPS_SCALE;
  readonly starScale = STAR_SCALE;

  // Navigation & UI state (-1 = Fullscreen Welcome Intro, 0..3 = Steps)
  currentStep = signal<number>(-1);
  isSubmitting = signal<boolean>(false);
  submitted = signal<boolean>(false);
  errorMessage = signal<string | null>(null);
  copiedLink = signal<boolean>(false);
  alreadySubmittedBefore = signal<boolean>(false);

  // Typewriter animation state
  typedPrompt = signal<string>(INTRO_PROMPT);
  isTyping = signal<boolean>(false);
  private fullTargetPrompt = INTRO_PROMPT;
  private typingTimer?: ReturnType<typeof setInterval>;

  // Dynamic speakers loaded from Firestore
  speakers = signal<string[]>([]);
  private speakersSub?: Subscription;

  // Step 1: Overall vibe, NPS, role & attendance
  overallRating = signal<number>(0);
  npsScore = signal<number | null>(null);
  role = signal<FeedbackRole>('attendee');
  daysAttended = signal<string[]>([]);

  // Step 2: Highlights, favorite speaker, content ratings
  highlights = signal<string[]>([]);
  favoriteSpeaker = signal<string>('');
  customSpeaker = signal<string>('');

  // Step 2 & 3: Tactile 1-5 ratings (0 = N/A or skipped)
  ratings = signal<FeedbackRatings>({
    talks: 0,
    relevance: 0,
    technicalDepth: 0,
    checkin: 0,
    venue: 0,
    avWifi: 0,
    catering: 0,
    swag: 0,
  });

  // Step 4: Qualitative comments, 2027 topics, optional identity
  bestMemory = signal<string>('');
  allowTestimonial = signal<boolean>(true);
  improvements = signal<string>('');
  topics2027 = signal<string[]>([]);
  customTopic = signal<string>('');
  name = signal<string>('');
  email = signal<string>('');

  // Real DevFest Kivu 2026 days (Jour 1 Technical/Hackathon, Jour 2 Conference/Community)
  readonly availableDays = computed<string[]>(() => [
    'Jour 1 — Journée Technique & Hackathon (4 Déc)',
    'Jour 2 — Conférence & Communauté (5 Déc)',
  ]);

  readonly selectedVibe = computed(() =>
    this.vibeOptions.find((v) => v.value === this.overallRating()) ?? null,
  );

  readonly npsCategory = computed<{ label: string; bg: string; text: string } | null>(() => {
    const score = this.npsScore();
    if (score === null) return null;
    if (score >= 9) return { label: 'Promoteur • Ambassadeur Kivu ✦', bg: '#CCF6C5', text: '#1E1E1E' };
    if (score >= 7) return { label: 'Satisfait • Presque parfait', bg: '#FFE7A5', text: '#1E1E1E' };
    return { label: 'À améliorer • Merci pour votre franchise', bg: '#F8D8D8', text: '#1E1E1E' };
  });

  readonly progressPercent = computed<number>(() => {
    if (this.submitted()) return 100;
    if (this.currentStep() < 0) return 0;
    return Math.round(((this.currentStep() + 1) / this.steps.length) * 100);
  });

  readonly canAdvanceFromStep0 = computed<boolean>(
    () => this.overallRating() >= 1 && this.npsScore() !== null,
  );

  readonly emailError = computed<string | null>(() => {
    const val = this.email().trim();
    if (!val) return null;
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val)
      ? null
      : 'Veuillez saisir une adresse e-mail valide (ou laisser vide).';
  });

  readonly canSubmit = computed<boolean>(
    () =>
      !this.isSubmitting() &&
      this.overallRating() >= 1 &&
      this.npsScore() !== null &&
      this.emailError() === null,
  );

  private get submittedStorageKey(): string {
    return `devfest_kivu_feedback_sent_${this.eventConfig.year}`;
  }

  ngOnInit(): void {
    if (typeof window !== 'undefined') {
      this.document.body.style.overflow = 'hidden';
      try {
        if (window.localStorage.getItem(this.submittedStorageKey)) {
          this.alreadySubmittedBefore.set(true);
        }
      } catch {
        // ignore storage restrictions
      }
      this.startTypewriter(INTRO_PROMPT);
    }

    if (this.fs) {
      this.speakersSub = this.fs
        .getEventCollection<any>(this.eventConfig.edition, 'speakers')
        .subscribe({
          next: (list: any[]) => {
            const names = (list || [])
              .map((s) => String(s?.name || s?.fullName || '').trim())
              .filter(Boolean);
            this.speakers.set(Array.from(new Set(names)));
          },
          error: () => {
            // Non-blocking: user can still type a speaker name
          },
        });
    }
  }

  ngOnDestroy(): void {
    this.speakersSub?.unsubscribe();
    clearInterval(this.typingTimer);
    if (typeof window !== 'undefined') {
      this.document.body.style.overflow = '';
    }
  }

  onKeydown(event: KeyboardEvent): void {
    const tag = (event.target as HTMLElement | null)?.tagName?.toLowerCase();
    if (tag === 'textarea' || tag === 'input') return;

    if (event.key === 'Enter' && !this.submitted()) {
      event.preventDefault();
      if (this.currentStep() === -1) {
        this.startExperience();
      } else if (this.currentStep() < this.steps.length - 1) {
        this.nextStep();
      }
    }
  }

  // Typewriter controller
  startTypewriter(text: string): void {
    clearInterval(this.typingTimer);
    this.fullTargetPrompt = text;

    if (
      typeof window === 'undefined' ||
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ) {
      this.typedPrompt.set(text);
      this.isTyping.set(false);
      return;
    }

    this.typedPrompt.set('');
    this.isTyping.set(true);
    let idx = 0;

    this.typingTimer = setInterval(() => {
      idx++;
      this.typedPrompt.set(text.slice(0, idx));
      if (idx >= text.length) {
        clearInterval(this.typingTimer);
        this.isTyping.set(false);
      }
    }, 20);
  }

  completeTypewriterNow(): void {
    if (!this.isTyping()) return;
    clearInterval(this.typingTimer);
    this.typedPrompt.set(this.fullTargetPrompt);
    this.isTyping.set(false);
  }

  startExperience(): void {
    this.goToStep(0);
  }

  // Step 1 interactions
  selectVibe(value: number): void {
    this.overallRating.set(value);
    this.errorMessage.set(null);
  }

  selectNps(score: number): void {
    this.npsScore.set(score);
    this.errorMessage.set(null);
  }

  selectRole(role: FeedbackRole): void {
    this.role.set(role);
  }

  toggleDay(day: string): void {
    this.daysAttended.update((curr) =>
      curr.includes(day) ? curr.filter((d) => d !== day) : [...curr, day].slice(0, 5),
    );
  }

  // Step 2 interactions
  toggleHighlight(chip: string): void {
    this.highlights.update((curr) => {
      if (curr.includes(chip)) return curr.filter((c) => c !== chip);
      if (curr.length >= 10) return curr;
      return [...curr, chip];
    });
  }

  selectSpeaker(name: string): void {
    this.favoriteSpeaker.set(this.favoriteSpeaker() === name ? '' : name);
    if (name !== '__other__') {
      this.customSpeaker.set('');
    }
  }

  // Step 2 & 3 ratings
  setAxisRating(key: keyof FeedbackRatings, value: number): void {
    this.ratings.update((curr) => ({
      ...curr,
      [key]: curr[key] === value ? 0 : value,
    }));
  }

  // Step 4 interactions
  toggleTopic2027(topic: string): void {
    this.topics2027.update((curr) => {
      if (curr.includes(topic)) return curr.filter((t) => t !== topic);
      if (curr.length >= 12) return curr;
      return [...curr, topic];
    });
  }

  addCustomTopic(): void {
    const cleaned = this.customTopic().trim().slice(0, 60);
    if (!cleaned) return;
    this.topics2027.update((curr) => {
      if (curr.includes(cleaned) || curr.length >= 15) return curr;
      return [...curr, cleaned];
    });
    this.customTopic.set('');
  }

  // Stepper navigation
  goToStep(stepIndex: number): void {
    if (stepIndex < 0 || stepIndex >= this.steps.length) return;
    if (stepIndex > 0 && !this.canAdvanceFromStep0()) {
      this.showError(
        'Choisissez d’abord votre note globale (1 à 5) et votre score de recommandation (0 à 10).',
      );
      return;
    }
    this.errorMessage.set(null);
    this.currentStep.set(stepIndex);
    this.startTypewriter(this.steps[stepIndex].prompt);
    this.scrollToTop();
  }

  nextStep(): void {
    if (this.currentStep() === -1) {
      this.goToStep(0);
      return;
    }
    this.goToStep(this.currentStep() + 1);
  }

  prevStep(): void {
    if (this.currentStep() <= 0) {
      this.currentStep.set(-1);
      this.startTypewriter(INTRO_PROMPT);
      this.scrollToTop();
      return;
    }
    this.goToStep(this.currentStep() - 1);
  }

  async submitFeedback(): Promise<void> {
    if (!this.canSubmit()) {
      this.showError(
        this.emailError() ||
          'Veuillez compléter votre note globale et votre score NPS avant d’envoyer.',
      );
      return;
    }

    this.errorMessage.set(null);
    this.isSubmitting.set(true);

    const pendingCustomTopic = this.customTopic().trim().slice(0, 60);
    const mergedTopics =
      pendingCustomTopic && !this.topics2027().includes(pendingCustomTopic)
        ? [...this.topics2027(), pendingCustomTopic].slice(0, 15)
        : this.topics2027().slice(0, 15);

    const resolvedSpeaker =
      this.favoriteSpeaker() === '__other__'
        ? this.customSpeaker().trim().slice(0, 120)
        : this.favoriteSpeaker().trim().slice(0, 120);

    const payload = {
      overallRating: this.overallRating(),
      npsScore: this.npsScore()!,
      role: this.role(),
      daysAttended: this.daysAttended().slice(0, 5),
      highlights: this.highlights().slice(0, 15),
      favoriteSpeaker: resolvedSpeaker,
      ratings: { ...this.ratings() },
      bestMemory: this.bestMemory().trim().slice(0, 1000),
      allowTestimonial: this.allowTestimonial(),
      improvements: this.improvements().trim().slice(0, 1000),
      topics2027: mergedTopics,
      name: this.name().trim().slice(0, 120),
      email: this.email().trim().slice(0, 254),
    };

    try {
      if (!this.fs) {
        throw new Error('Service Firestore indisponible.');
      }
      await this.fs.submitEventFeedback(payload);
      this.submitted.set(true);
      this.alreadySubmittedBefore.set(true);
      this.startTypewriter(THANKS_PROMPT);

      if (typeof window !== 'undefined') {
        try {
          window.localStorage.setItem(this.submittedStorageKey, new Date().toISOString());
        } catch {
          // ignore storage errors
        }
        this.scrollToTop();
        this.triggerCelebration();
      }
    } catch (err) {
      console.error('Erreur lors de l’envoi du feedback :', err);
      this.showError(
        'Impossible d’enregistrer votre avis pour le moment. Vérifiez votre connexion et réessayez.',
      );
    } finally {
      this.isSubmitting.set(false);
    }
  }

  resetForNewSubmission(): void {
    this.submitted.set(false);
    this.currentStep.set(0);
    this.overallRating.set(0);
    this.npsScore.set(null);
    this.role.set('attendee');
    this.daysAttended.set([]);
    this.highlights.set([]);
    this.favoriteSpeaker.set('');
    this.customSpeaker.set('');
    this.ratings.set({
      talks: 0,
      relevance: 0,
      technicalDepth: 0,
      checkin: 0,
      venue: 0,
      avWifi: 0,
      catering: 0,
      swag: 0,
    });
    this.bestMemory.set('');
    this.allowTestimonial.set(true);
    this.improvements.set('');
    this.topics2027.set([]);
    this.customTopic.set('');
    this.name.set('');
    this.email.set('');
    this.errorMessage.set(null);
    this.startTypewriter(this.steps[0].prompt);
    this.scrollToTop();
  }

  async shareFeedbackLink(): Promise<void> {
    const url =
      typeof window !== 'undefined'
        ? `${window.location.origin}/feedback`
        : 'https://www.devfestkivu.site/feedback';
    const text = `Je viens de partager mon avis sur ${this.eventConfig.fullName} ! Donnez aussi votre retour en 90 secondes pour préparer l'édition ${this.eventConfig.year + 1} : ${url}`;

    if (typeof navigator !== 'undefined' && typeof navigator.share === 'function') {
      try {
        await navigator.share({
          title: `Feedback ${this.eventConfig.fullName}`,
          text,
          url,
        });
        return;
      } catch {
        // fallback to clipboard
      }
    }

    const ok = await this.shareService.copyToClipboard(url);
    if (ok) {
      this.copiedLink.set(true);
      setTimeout(() => this.copiedLink.set(false), 2600);
    }
  }

  private showError(message: string): void {
    this.errorMessage.set(message);
    this.scrollToTop();
  }

  private scrollToTop(): void {
    this.scrollStage?.nativeElement?.scrollTo({ top: 0, behavior: 'smooth' });
  }

  private triggerCelebration(): void {
    if (
      typeof window !== 'undefined' &&
      !window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ) {
      try {
        confetti({
          particleCount: 80,
          spread: 80,
          origin: { y: 0.62 },
          colors: ['#4285F4', '#EA4335', '#FBBC04', '#34A853'],
        });
      } catch {
        // ignore confetti error
      }
    }
  }
}
