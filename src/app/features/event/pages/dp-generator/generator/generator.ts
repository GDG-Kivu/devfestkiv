import { Component, computed, input } from '@angular/core';
import { CommonModule } from '@angular/common';

import { DpTemplateConfig, EventConfig } from '../../../models/event.model';
import { EventConfigService } from '../../../services/event-config.service';
import {
  COLORWAY_PALETTE,
  ColorwayPalette,
  DpColorway,
  DpTemplate,
  DpTextureMode,
  ParticipantRole,
  ROLE_META,
  ROLE_THEME,
  getContrastTextColor,
  resolveColorway,
} from '../../../models/participant-role.model';
import {
  GdgLockup,
  KivuCrest,
  KivuDevfestLogo,
  KivuPortraitPlaceholder,
} from '../brand/kivu-brand-marks';

@Component({
  selector: 'app-generator',
  imports: [
    CommonModule,
    GdgLockup,
    KivuDevfestLogo,
    KivuCrest,
    KivuPortraitPlaceholder,
  ],
  templateUrl: './generator.html',
})
export class Generator {
  private static nextId = 0;
  readonly uid = `gen-${++Generator.nextId}`;

  fullName = input<string>('');
  subtitle = input<string>('');
  previewImage = input<string | ArrayBuffer | null>(null);
  quote = input<string>('');
  uiState = input<'initial' | 'imageVisible' | 'templateVisible'>('templateVisible');
  generatorTheme = input<DpColorway | 'default' | 'white'>('offwhite');
  textureMode = input<DpTextureMode>('woven');
  eventConfig = input.required<EventConfig | EventConfigService>();

  role = input<ParticipantRole>('attendee');
  template = input<DpTemplate>('classic');
  dpConfig = input<DpTemplateConfig | null>(null);

  meta = computed(() => ROLE_META[this.role()]);
  roleTheme = computed(() => ROLE_THEME[this.role()]);

  palette = computed<ColorwayPalette>(() => {
    const resolved = resolveColorway(this.generatorTheme());
    return COLORWAY_PALETTE[resolved];
  });

  /** Respect CMS custom accent/primary/secondary overrides when set by an admin */
  effectiveAccent = computed<string>(() => {
    const cmsAccent = this.dpConfig()?.accentColor?.trim();
    if (cmsAccent) return cmsAccent;
    if (this.role() !== 'attendee') return this.roleTheme().main;
    return this.palette().accent;
  });

  effectiveAccentText = computed<'#1E1E1E' | '#FFFFFF'>(() =>
    getContrastTextColor(this.effectiveAccent()),
  );

  effectiveHalftone = computed<string>(() => {
    if (this.role() !== 'attendee') return this.roleTheme().halftone;
    return this.palette().halftone;
  });

  effectiveHalftoneText = computed<'#1E1E1E' | '#FFFFFF'>(() =>
    getContrastTextColor(this.effectiveHalftone()),
  );

  effectiveQuoteBg = computed<string>(() => {
    const cmsPrimary = this.dpConfig()?.primaryColor?.trim();
    if (cmsPrimary) return cmsPrimary;
    return this.palette().cardAlt;
  });

  effectivePillBg = computed<string>(() => {
    const cmsSecondary = this.dpConfig()?.secondaryColor?.trim();
    if (cmsSecondary) return cmsSecondary;
    if (this.role() === 'attendee' && this.palette().isDark) {
      return '#FBBC04';
    }
    return this.roleTheme().pill;
  });

  effectivePillText = computed<string>(() => {
    const cmsSecondary = this.dpConfig()?.secondaryColor?.trim();
    if (cmsSecondary) return '#FFFFFF';
    if (this.role() === 'attendee' && this.palette().isDark) {
      return '#141414';
    }
    return this.roleTheme().pillText;
  });

  /** Custom logo URL from CMS (ignores legacy default logo-1.png/logo.png so 2026 Kivu logo shines) */
  customLogoUrl = computed<string | null>(() => {
    const url = this.dpConfig()?.logoUrl?.trim();
    if (!url || url === 'assets/logo-1.png' || url === 'assets/logo.png') {
      return null;
    }
    return url;
  });

  /** Optional custom background image from CMS (ignores legacy dp-layout.png) */
  customBackgroundUrl = computed<string | null>(() => {
    const url = (this.dpConfig()?.backgroundUrl || this.dpConfig()?.frameUrl || '').trim();
    if (!url || url === 'assets/dp-layout.png') {
      return null;
    }
    return url;
  });

  displayName = computed<string>(() => {
    const trimmed = this.fullName().trim();
    return trimmed || 'Votre Nom';
  });

  displaySubtitle = computed<string>(() => {
    const trimmed = this.subtitle().trim();
    if (trimmed) return trimmed;
    return `GDG Kivu • ${this.locationShort()}`;
  });

  displayQuote = computed<string>(() => {
    const trimmed = this.quote().trim();
    if (trimmed) return trimmed;
    return (
      this.dpConfig()?.defaultQuote?.trim() ||
      'Ship fast. Build bold. Meet me at DevFest Kivu.'
    );
  });

  editionYear = computed<number>(() => {
    return this.dpConfig()?.year || this.eventConfig().year || 2026;
  });

  hashtag = computed<string>(() => {
    return this.dpConfig()?.hashtag?.trim() || `#DevFestKivu${this.editionYear()} #GDGKivu`;
  });

  dateText = computed<string>(() => {
    const configuredDate = this.dpConfig()?.date?.trim();
    if (configuredDate) return configuredDate;

    const cfg = this.eventConfig() as EventConfigService;
    if (typeof cfg.getFormattedDateRange === 'function') {
      return cfg.getFormattedDateRange();
    }

    const disp = this.eventConfig().date.display;
    if (disp.start !== disp.end) {
      return `${disp.start} - ${disp.end} ${disp.month} ${disp.year}`;
    }
    return `${disp.start} ${disp.month} ${disp.year}`;
  });

  startTimeText = computed<string>(() => {
    const firstDay = this.eventConfig().agenda?.days?.[0];
    const start = firstDay?.startsAt || '09:00';
    const end = firstDay?.endsAt || '18:00';
    return `${start} – ${end}`;
  });

  venueText = computed<string>(() => {
    const raw = this.eventConfig().venue?.conferenceCenter || 'DevFest Kivu';
    // Shorten overly verbose university string cleanly without mid-word truncation
    return raw.replace(/Université Catholique de Bukavu/i, 'UCB');
  });

  locationText = computed<string>(() => {
    return (
      this.dpConfig()?.location?.trim() ||
      this.eventConfig().venue?.fullLocation ||
      'Bukavu, RD Congo'
    );
  });

  locationShort = computed<string>(() => {
    return this.eventConfig().venue?.city || 'Bukavu';
  });

  /** Dynamic typography scale for participant name */
  nameFontSizeClassic = computed<number>(() => {
    const len = this.displayName().length;
    if (len <= 14) return 46;
    if (len <= 20) return 38;
    if (len <= 28) return 32;
    if (len <= 38) return 26;
    return 22;
  });

  nameFontSizeBold = computed<number>(() => {
    const len = this.displayName().length;
    if (len <= 14) return 42;
    if (len <= 20) return 35;
    if (len <= 28) return 29;
    if (len <= 38) return 24;
    return 20;
  });

  /** Dynamic typography scale for quote / punchline */
  quoteFontSize = computed<number>(() => {
    const len = this.displayQuote().length;
    if (len <= 24) return 36;
    if (len <= 36) return 31;
    if (len <= 52) return 26;
    return 22;
  });
}
