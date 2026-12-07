import { FieldValue, Timestamp } from '@angular/fire/firestore';

export type FeedbackRole = 'attendee' | 'speaker' | 'volunteer' | 'sponsor' | 'organizer';

export interface FeedbackRatings {
  talks: number;          // 0 (N/A) or 1..5
  relevance: number;      // 0 (N/A) or 1..5
  technicalDepth: number; // 0 (N/A) or 1..5
  checkin: number;        // 0 (N/A) or 1..5
  venue: number;          // 0 (N/A) or 1..5
  avWifi: number;         // 0 (N/A) or 1..5
  catering: number;       // 0 (N/A) or 1..5
  swag: number;           // 0 (N/A) or 1..5
}

export interface EventFeedbackPayload {
  editionId: string;
  overallRating: number;        // 1..5
  npsScore: number;             // 0..10
  role: FeedbackRole;
  daysAttended: string[];       // e.g. ['Jour 1', 'Jour 2']
  highlights: string[];         // multi-select highlight chips
  favoriteSpeaker: string;      // speaker name or free text (<= 120 chars)
  ratings: FeedbackRatings;
  bestMemory: string;           // <= 1000 chars
  allowTestimonial: boolean;
  improvements: string;         // <= 1000 chars
  topics2027: string[];         // multi-select + custom
  name: string;                 // optional (<= 120 chars)
  email: string;                // optional (<= 254 chars)
  createdAt: FieldValue;
}

export interface EventFeedback extends Omit<EventFeedbackPayload, 'createdAt'> {
  id?: string;
  createdAt?: Timestamp | Date | any;
}

export interface VibeOption {
  value: number;
  emoji: string;
  label: string;
  caption: string;
  pastel: string;
  accent: string;
}

export const VIBE_OPTIONS: VibeOption[] = [
  {
    value: 1,
    emoji: '😕',
    label: 'À revoir',
    caption: 'On peut faire beaucoup mieux',
    pastel: '#F8D8D8',
    accent: '#EA4335',
  },
  {
    value: 2,
    emoji: '😐',
    label: 'Moyen',
    caption: 'Des bons moments mais des manques',
    pastel: '#FFE7A5',
    accent: '#FBBC04',
  },
  {
    value: 3,
    emoji: '🙂',
    label: 'Bien',
    caption: 'Belle expérience globale',
    pastel: '#C3ECF6',
    accent: '#4285F4',
  },
  {
    value: 4,
    emoji: '🤩',
    label: 'Génial',
    caption: 'Super contenu et super énergie',
    pastel: '#CCF6C5',
    accent: '#34A853',
  },
  {
    value: 5,
    emoji: '🔥',
    label: 'Légendaire',
    caption: 'Inoubliable, vivement 2027 !',
    pastel: '#FFE7A5',
    accent: '#FBBC04',
  },
];

export const FEEDBACK_ROLE_OPTIONS: { id: FeedbackRole; label: string; icon: string; pastel: string }[] = [
  { id: 'attendee', label: 'Participant', icon: '✦', pastel: '#FFE7A5' },
  { id: 'speaker', label: 'Speaker', icon: '◈', pastel: '#C3ECF6' },
  { id: 'volunteer', label: 'Volontaire', icon: '✳', pastel: '#CCF6C5' },
  { id: 'sponsor', label: 'Partenaire', icon: '❖', pastel: '#F8D8D8' },
  { id: 'organizer', label: 'Organisateur', icon: '★', pastel: '#FFE7A5' },
];

export const HIGHLIGHT_CHIPS: string[] = [
  'Hackathon & Défis Builders',
  'IA & Agents (Ère Agentique)',
  'Keynotes Build • Secure • Scale',
  'Ateliers pratiques & Démos live',
  'Sécurité, Privacy & Cloud',
  'Panels & Q&A en direct',
  'Exposition Projets & Startups locales',
  'Networking & Rencontres',
  'Ambiance & Communauté Kivu',
  'Swag & T-Shirts',
];

export const TOPICS_2027_CHIPS: string[] = [
  'Agents IA & Gemini',
  'Plus de Hackathons & Challenges',
  'Sécurité & SecOps',
  'Cloud & Scalabilité',
  'Mobile (Android & Flutter)',
  'Web Moderne',
  'Data Science & ML',
  'Startups & Produits locaux',
  'Open Source & Carrière Tech',
  'Hardware & IoT',
];

export const CONTENT_RATING_AXES: { key: keyof FeedbackRatings; label: string; hint: string }[] = [
  { key: 'talks', label: 'Qualité des présentations', hint: 'Clarté, rythme et maîtrise des intervenants' },
  { key: 'relevance', label: 'Pertinence des sujets', hint: 'Utilité pour vos projets et votre carrière' },
  { key: 'technicalDepth', label: 'Niveau technique', hint: 'Équilibre entre théorie, démos et code' },
];

export const LOGISTICS_RATING_AXES: { key: keyof FeedbackRatings; label: string; hint: string }[] = [
  { key: 'checkin', label: 'Accueil & Check-in', hint: 'Fluidité de l’entrée et badges' },
  { key: 'venue', label: 'Lieu & Confort', hint: 'Salles, assises et signalétique' },
  { key: 'avWifi', label: 'Son, Projection & Wi-Fi', hint: 'Qualité audio/vidéo et connectivité' },
  { key: 'catering', label: 'Pause-café & Restauration', hint: 'Organisation et rafraîchissements' },
  { key: 'swag', label: 'Swag & T-Shirts', hint: 'Design et distribution des goodies' },
];
