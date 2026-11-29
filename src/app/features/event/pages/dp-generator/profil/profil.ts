import { Component, computed, input } from '@angular/core';
import { CommonModule } from '@angular/common';
import {
  COLORWAY_PALETTE,
  ColorwayPalette,
  DpColorway,
  DpTextureMode,
  ParticipantRole,
  ProfileFrameStyle,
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
  selector: 'app-profil',
  imports: [
    CommonModule,
    GdgLockup,
    KivuDevfestLogo,
    KivuCrest,
    KivuPortraitPlaceholder,
  ],
  templateUrl: './profil.html',
})
export class Profil {
  private static nextId = 0;
  readonly uid = `prof-${++Profil.nextId}`;

  fullName = input<string>('');
  subtitle = input<string>('');
  previewImage = input<string | ArrayBuffer | null>(null);
  uiState = input<'initial' | 'imageVisible' | 'templateVisible'>('templateVisible');
  profileTheme = input<DpColorway>('yellow');
  profileStyle = input<ProfileFrameStyle>('classic');
  textureMode = input<DpTextureMode>('woven');
  role = input<ParticipantRole>('attendee');
  year = input<number>(2026);

  palette = computed<ColorwayPalette>(() => {
    return COLORWAY_PALETTE[resolveColorway(this.profileTheme())];
  });

  accentTextColor = computed<'#1E1E1E' | '#FFFFFF'>(() =>
    getContrastTextColor(this.palette().accent),
  );

  roleTheme = computed(() => ROLE_THEME[this.role()]);

  displayName = computed<string>(() => {
    return this.fullName().trim();
  });

  nameFontSize = computed<number>(() => {
    const len = this.displayName().length;
    if (len <= 16) return 36;
    if (len <= 24) return 30;
    if (len <= 34) return 24;
    return 20;
  });
}
