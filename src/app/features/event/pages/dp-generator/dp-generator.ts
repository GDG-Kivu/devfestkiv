import {
  AfterViewInit,
  ChangeDetectorRef,
  Component,
  ElementRef,
  OnDestroy,
  OnInit,
  ViewChild,
  computed,
  effect,
  inject,
  signal,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Profil } from './profil/profil';
import { Generator } from './generator/generator';
import { GdgLockup, KivuCrest, KivuDevfestLogo } from './brand/kivu-brand-marks';
import { KivuImageCropper } from './cropper/kivu-image-cropper';
import html2canvas from 'html2canvas-pro';
import confetti from 'canvas-confetti';
import { EventConfigService } from '../../services/event-config.service';
import { RoleService } from '../../../../core/auth/services/role.service';
import {
  COLORWAY_LIST,
  COLORWAY_PALETTE,
  DpColorway,
  DpTemplate,
  DpTextureMode,
  ParticipantRole,
  ProfileFrameStyle,
  ROLE_LIST,
  ROLE_META,
  ROLE_THEME,
  resolveColorway,
} from '../../models/participant-role.model';
import { DpTemplateConfig } from '../../models/event.model';
import { ShareService } from '../../services/share.service';

@Component({
  selector: 'app-dp-generator',
  imports: [
    CommonModule,
    FormsModule,
    Profil,
    Generator,
    GdgLockup,
    KivuCrest,
    KivuDevfestLogo,
    KivuImageCropper,
  ],
  templateUrl: './dp-generator.html',
})
export default class DpGenerator implements OnInit, AfterViewInit, OnDestroy {
  eventConfig = inject(EventConfigService);
  roleService = inject(RoleService);
  private shareService = inject(ShareService);
  private cdr = inject(ChangeDetectorRef);

  readonly roles = ROLE_LIST;
  readonly roleTheme = ROLE_THEME;
  readonly roleMeta = ROLE_META;
  readonly colorways = COLORWAY_LIST;
  readonly colorwayPalette = COLORWAY_PALETTE;

  readonly maxNameLength = 50;
  readonly maxSubtitleLength = 42;
  readonly maxQuoteLength = 72;

  isSharing = signal(false);
  isExporting = signal(false);
  isPreparingImage = signal(false);
  isCropperOpen = signal(false);
  imageBase64 = signal<string | undefined>(undefined);
  tempCroppedImage = signal<string | null>(null);
  toast = signal<{ text: string; kind: 'success' | 'error' } | null>(null);
  private toastTimer?: ReturnType<typeof setTimeout>;

  sharePanel = signal<{ file: File; canNative: boolean } | null>(null);

  private readonly roleIntro: Record<ParticipantRole, string> = {
    attendee: 'Je serai au',
    speaker: 'Je serai speaker au',
    organizer: "Je fais partie de l'équipe organisatrice du",
    Facilitator: 'Je serai facilitateur au',
  };

  get shareLink(): string {
    return typeof window !== 'undefined' ? `${window.location.origin}/dp-generator` : '';
  }

  shareMessage = computed(() => {
    const hashtag =
      this.dpConfig()?.hashtag || `#DevFestKivu${this.eventConfig.year} #GDGKivu`;
    return (
      `${this.roleIntro[this.effectiveRole()]} ${this.eventConfig.fullName} !\n` +
      `${this.eventConfig.getFormattedDateBadge()}\n` +
      `Crée ton badge officiel : ${this.shareLink}\n${hashtag}`
    );
  });

  selectedRole = signal<ParticipantRole>('attendee');
  selectedTemplate = signal<DpTemplate>('classic');
  colorway = signal<DpColorway>('offwhite');
  textureMode = signal<DpTextureMode>('woven');
  profileStyle = signal<ProfileFrameStyle>('classic');
  previewCircleMask = signal<boolean>(false);

  private cmsSynced = false;

  // Config DP lue depuis le document de l'édition (events/{editionId}.dpTemplate)
  dpConfig = computed<DpTemplateConfig | null>(
    () => this.eventConfig.eventDocument()?.dpTemplate ?? null,
  );

  effectiveRole = computed<ParticipantRole>(() =>
    this.roleService.isAdmin() ? this.selectedRole() : 'attendee',
  );

  activePalette = computed(() => COLORWAY_PALETTE[this.colorway()]);

  constructor() {
    effect(() => {
      if (!this.roleService.isAdmin()) {
        this.selectedRole.set('attendee');
      }
    });

    // Synchronise les valeurs par défaut configurées par l'admin une seule fois au chargement
    effect(() => {
      const cfg = this.dpConfig();
      if (cfg && !this.cmsSynced) {
        this.cmsSynced = true;
        if (cfg.theme) {
          this.colorway.set(resolveColorway(cfg.theme));
        }
        if (cfg.badgeLayout === 'bold' || cfg.badgeLayout === 'classic') {
          this.selectedTemplate.set(cfg.badgeLayout);
        }
        if (
          cfg.textureMode === 'woven' ||
          cfg.textureMode === 'subtle' ||
          cfg.textureMode === 'clean'
        ) {
          this.textureMode.set(cfg.textureMode);
        }
      }
    });
  }

  @ViewChild('previewStageWrapper') previewStageWrapper!: ElementRef<HTMLDivElement>;
  @ViewChild('fileInput') fileInput!: ElementRef<HTMLInputElement>;
  @ViewChild('cropperDialog') cropperDialog?: ElementRef<HTMLDialogElement>;

  previewScale = 0.5;
  private resizeObserver?: ResizeObserver;

  activeTab: 'profile' | 'dp' = 'dp';
  uiState: 'initial' | 'imageVisible' | 'templateVisible' = 'templateVisible';

  fullName = '';
  subtitle = '';
  quote = '';
  previewImage: string | ArrayBuffer | null = null;
  isDraggingOver = false;

  suggestedQuotes = [
    'Ship fast. Build bold. Meet me at DevFest Kivu.',
    'From Kivu to production.',
    'Less hype, more shipped code.',
    'Building in the Agentic Era — live from Bukavu.',
    "Commit. Push. Connect. DevFest Kivu '26.",
    'Code, coffee & community at Lake Kivu.',
    "L'ère de l'IA se construit aussi à Bukavu.",
    'Je viens pour coder, apprendre et connecter.',
  ];
  private quoteIndex = 0;

  availableQuotes = computed<string[]>(() => {
    const fromCms = this.dpConfig()?.suggestedQuotes;
    return fromCms?.length ? fromCms : this.suggestedQuotes;
  });

  ngOnInit() {
    if (typeof window !== 'undefined') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
      this.preloadAssets(['/assets/logo-devfest-kivu-2026.png', '/assets/back.png']);
    }
  }

  ngAfterViewInit() {
    if (typeof window !== 'undefined' && this.previewStageWrapper) {
      this.setupStageObserver();
    }
  }

  ngOnDestroy() {
    this.resizeObserver?.disconnect();
    clearTimeout(this.toastTimer);
  }

  private setupStageObserver() {
    const updateScale = (width: number) => {
      if (width > 0) {
        this.previewScale = Math.min(1, width / 1080);
        this.cdr.detectChanges();
      }
    };

    updateScale(this.previewStageWrapper.nativeElement.clientWidth);

    this.resizeObserver = new ResizeObserver((entries) => {
      const entry = entries[0];
      if (entry) {
        updateScale(entry.contentRect.width);
      }
    });
    this.resizeObserver.observe(this.previewStageWrapper.nativeElement);
  }

  setActiveTab(tab: 'profile' | 'dp') {
    this.activeTab = tab;
    this.sharePanel.set(null);
  }

  setColorway(c: DpColorway) {
    this.colorway.set(c);
  }

  setTextureMode(mode: DpTextureMode) {
    this.textureMode.set(mode);
  }

  setProfileStyle(style: ProfileFrameStyle) {
    this.profileStyle.set(style);
  }

  toggleCircleMask() {
    this.previewCircleMask.update((v) => !v);
  }

  selectRole(role: ParticipantRole) {
    if (ROLE_META[role].adminOnly && !this.roleService.isAdmin()) {
      return;
    }
    this.selectedRole.set(role);
  }

  setTemplate(t: DpTemplate) {
    this.selectedTemplate.set(t);
  }

  suggestQuote() {
    const list = this.availableQuotes();
    this.quote = list[this.quoteIndex % list.length];
    this.quoteIndex = (this.quoteIndex + 1) % list.length;
  }

  applyQuoteChip(q: string) {
    this.quote = q;
  }

  clearPhoto(event?: Event) {
    event?.stopPropagation();
    this.previewImage = null;
    this.sharePanel.set(null);
  }

  // === Drag & Drop & Upload (toujours débloqué !) ===
  openFileInput() {
    this.fileInput.nativeElement.click();
  }

  onDragOver(event: DragEvent) {
    event.preventDefault();
    this.isDraggingOver = true;
  }

  onDragLeave(event: DragEvent) {
    event.preventDefault();
    this.isDraggingOver = false;
  }

  onDrop(event: DragEvent) {
    event.preventDefault();
    this.isDraggingOver = false;
    const file = event.dataTransfer?.files?.[0];
    if (file) {
      void this.openCropper(file);
    }
  }

  onFileSelected(event: Event) {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];
    input.value = '';
    if (file) {
      void this.openCropper(file);
    }
  }

  onCustomCropApplied(croppedBase64: string) {
    this.previewImage = croppedBase64;
    this.closeCropperModal();
    this.imageBase64.set(undefined);
    this.tempCroppedImage.set(null);
    this.cdr.detectChanges();
    this.showToast('Photo appliquée à votre badge !', 'success', 2400);

    if (typeof window !== 'undefined' && window.matchMedia('(max-width: 1023px)').matches) {
      setTimeout(() => {
        this.previewStageWrapper?.nativeElement?.scrollIntoView({
          behavior: 'smooth',
          block: 'center',
        });
      }, 120);
    }
  }

  private openCropperModal(preparedBase64: string) {
    this.isCropperOpen.set(true);
    this.cdr.detectChanges();

    const dialog = this.cropperDialog?.nativeElement;
    if (dialog && !dialog.open) {
      try {
        dialog.showModal();
      } catch {
        dialog.setAttribute('open', '');
      }
    }

    // Wait one animation frame after <dialog> enters the top layer so ngx-image-cropper
    // measures real non-zero container dimensions on mobile browsers & simulators.
    if (typeof requestAnimationFrame === 'function') {
      requestAnimationFrame(() => {
        this.imageBase64.set(preparedBase64);
        this.cdr.detectChanges();
      });
    } else {
      this.imageBase64.set(preparedBase64);
    }
  }

  private closeCropperModal() {
    this.isCropperOpen.set(false);
    const dialog = this.cropperDialog?.nativeElement;
    if (dialog?.open) {
      dialog.close();
    }
  }

  onCropperDialogClose() {
    if (this.cropperDialog?.nativeElement) {
      this.cropperDialog.nativeElement.returnValue = '';
    }
    this.isCropperOpen.set(false);
    this.imageBase64.set(undefined);
    this.tempCroppedImage.set(null);
  }

  imageCropperCancelled() {
    this.closeCropperModal();
    this.imageBase64.set(undefined);
    this.tempCroppedImage.set(null);
  }

  onCropperLoadFailed() {
    this.imageCropperCancelled();
    this.showToast(
      'Impossible de lire cette image. Essayez un fichier JPG, PNG ou WEBP.',
      'error',
      5000,
    );
  }

  confirmCrop() {
    const cropped = this.tempCroppedImage();
    if (!cropped || this.isPreparingImage()) return;
    this.previewImage = cropped;
    this.closeCropperModal();
    this.imageBase64.set(undefined);
    this.tempCroppedImage.set(null);
    this.cdr.detectChanges();
    this.showToast('Photo appliquée à votre badge !', 'success', 2400);

    // Sur mobile, l'aperçu est placé en bas : on y scrolle en douceur après validation
    if (typeof window !== 'undefined' && window.matchMedia('(max-width: 1023px)').matches) {
      setTimeout(() => {
        this.previewStageWrapper?.nativeElement?.scrollIntoView({
          behavior: 'smooth',
          block: 'center',
        });
      }, 120);
    }
  }

  // === Capture HD 1080x1080 / 2160x2160 & Partage ===
  private rewriteCloneSvgIds(clone: HTMLElement) {
    const suffix = `-exp-${Date.now()}`;
    const idMap = new Map<string, string>();

    clone.querySelectorAll('svg [id]').forEach((node) => {
      const oldId = node.getAttribute('id');
      if (oldId) {
        const newId = `${oldId}${suffix}`;
        idMap.set(oldId, newId);
        node.setAttribute('id', newId);
      }
    });

    if (!idMap.size) return;

    clone.querySelectorAll('svg *').forEach((node) => {
      for (const attr of ['fill', 'stroke', 'mask', 'clip-path', 'filter']) {
        const val = node.getAttribute(attr);
        if (val && val.includes('url(#')) {
          let updated = val;
          idMap.forEach((newId, oldId) => {
            updated = updated.replace(`url(#${oldId})`, `url(#${newId})`);
          });
          node.setAttribute(attr, updated);
        }
      }
    });
  }

  private async renderToBlob(elementId: string): Promise<Blob | null> {
    if (typeof document !== 'undefined' && document.fonts?.ready) {
      try {
        await document.fonts.ready;
      } catch {
        // ignore font loading timeout
      }
    }

    const el = document.getElementById(elementId);
    if (!el) {
      this.showToast('Impossible de trouver la zone à capturer.', 'error', 5000);
      return null;
    }

    const clone = el.cloneNode(true) as HTMLElement;
    clone.style.position = 'fixed';
    clone.style.top = '0';
    clone.style.left = '-9999px';
    clone.style.width = '1080px';
    clone.style.height = '1080px';
    clone.style.transform = 'none';
    clone.style.borderRadius = '0';
    clone.style.zIndex = '-10';

    this.rewriteCloneSvgIds(clone);

    [clone, ...Array.from(clone.querySelectorAll<HTMLElement>('*'))].forEach((node) =>
      node.style?.setProperty('box-shadow', 'none', 'important'),
    );

    clone.querySelectorAll('img').forEach((img) => {
      if (
        img.src &&
        img.src.startsWith('http') &&
        typeof window !== 'undefined' &&
        !img.src.startsWith(window.location.origin)
      ) {
        img.crossOrigin = 'anonymous';
      }
    });

    document.body.appendChild(clone);
    this.isExporting.set(true);

    const render = async (scale: number): Promise<Blob | null> => {
      const canvas = await html2canvas(clone, {
        backgroundColor: null,
        useCORS: true,
        width: 1080,
        height: 1080,
        scale,
      });
      return new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, 'image/png'));
    };

    try {
      let blob: Blob | null = null;
      try {
        blob = await render(2); // 2160x2160 Ultra-HD Retina
      } catch (e) {
        console.warn('Export Retina x2 indisponible, repli en 1080p x1', e);
      }
      return blob ?? (await render(1));
    } catch (e) {
      console.error('Erreur lors de la capture PNG :', e);
      this.showToast('Export impossible sur cet appareil. Réessayez.', 'error', 5000);
      return null;
    } finally {
      this.isExporting.set(false);
      if (clone.parentNode) document.body.removeChild(clone);
    }
  }

  private toSafeName(baseName: string): string {
    return `${baseName.trim().replace(/\s+/g, '_')}.png`;
  }

  private celebrateDownload() {
    if (
      typeof window !== 'undefined' &&
      !window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ) {
      try {
        confetti({
          particleCount: 55,
          spread: 68,
          origin: { y: 0.72 },
          colors: ['#4285F4', '#EA4335', '#FBBC04', '#34A853'],
        });
      } catch {
        // ignore confetti error
      }
    }
  }

  private downloadBlob(blob: Blob, safeName: string) {
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = safeName;
    a.style.display = 'none';
    document.body.appendChild(a);

    try {
      if ('download' in HTMLAnchorElement.prototype) {
        a.click();
        this.celebrateDownload();
        this.showToast('Badge HD téléchargé avec succès !', 'success', 3200);
      } else {
        const opened = window.open(url, '_blank');
        if (!opened) {
          this.showToast(
            'Téléchargement non pris en charge. Ouvrez l’image et enregistrez-la manuellement.',
            'error',
            6000,
          );
        }
      }
    } catch (error) {
      console.error('Erreur de téléchargement :', error);
      this.showToast('Impossible de télécharger cette image sur ce navigateur.', 'error', 5000);
    } finally {
      setTimeout(() => {
        a.remove();
        URL.revokeObjectURL(url);
      }, 60000);
    }
  }

  async captureCurrentVisual() {
    if (this.isExporting()) return;
    const isProfile = this.activeTab === 'profile';
    const elementId = isProfile ? 'dp-capture-zone-profile' : 'dp-capture-zone-generator';
    const baseName = isProfile
      ? `${this.fullName || 'avatar'}-devfest-kivu-2026`
      : `${this.fullName || 'badge'}-devfest-kivu-2026`;

    const blob = await this.renderToBlob(elementId);
    if (blob) {
      this.downloadBlob(blob, this.toSafeName(baseName));
    }
  }

  async shareCurrentDP() {
    if (this.isSharing() || this.isExporting()) return;
    this.isSharing.set(true);
    this.sharePanel.set(null);
    try {
      const isProfile = this.activeTab === 'profile';
      const elementId = isProfile ? 'dp-capture-zone-profile' : 'dp-capture-zone-generator';
      const baseName = isProfile
        ? `${this.fullName || 'avatar'}-devfest-kivu-2026`
        : `${this.fullName || 'badge'}-devfest-kivu-2026`;

      const blob = await this.renderToBlob(elementId);
      if (!blob) return;

      const file = new File([blob], this.toSafeName(baseName), { type: 'image/png' });

      if (this.shareService.canShareFiles(file)) {
        const done = await this.shareService.shareFile(
          file,
          this.eventConfig.fullName,
          this.shareMessage(),
        );
        if (!done) this.sharePanel.set({ file, canNative: true });
        return;
      }

      this.downloadBlob(blob, file.name);
      this.sharePanel.set({ file, canNative: false });
    } finally {
      this.isSharing.set(false);
    }
  }

  async shareFromPanel() {
    const panel = this.sharePanel();
    if (!panel) return;
    const done = await this.shareService.shareFile(
      panel.file,
      this.eventConfig.fullName,
      this.shareMessage(),
    );
    if (done) this.sharePanel.set(null);
  }

  async copyShareMessage() {
    const ok = await this.shareService.copyToClipboard(this.shareMessage());
    this.showToast(
      ok
        ? 'Message copié dans le presse-papier !'
        : 'Copie impossible : sélectionnez le texte et copiez-le.',
      ok ? 'success' : 'error',
    );
  }

  closeSharePanel() {
    this.sharePanel.set(null);
  }

  private showToast(text: string, kind: 'success' | 'error' = 'success', duration = 3000) {
    clearTimeout(this.toastTimer);
    this.toast.set({ text, kind });
    this.toastTimer = setTimeout(() => this.toast.set(null), duration);
  }

  private preloadAssets(paths: string[]) {
    paths.forEach((p) => {
      try {
        const img = new Image();
        img.src = p;
        img.decoding = 'async';
      } catch {
        // ignore
      }
    });
  }

  private async prepareImageForCropper(file: File): Promise<string> {
    const MAX_DIM = 1800;
    const canvas = document.createElement('canvas');
    let bitmap: ImageBitmap | null = null;
    let objectUrl: string | null = null;
    let source: CanvasImageSource | null = null;
    let sourceWidth = 0;
    let sourceHeight = 0;

    try {
      if (typeof createImageBitmap === 'function') {
        try {
          bitmap = await createImageBitmap(file);
          source = bitmap;
          sourceWidth = bitmap.width;
          sourceHeight = bitmap.height;
        } catch {
          bitmap = null;
        }
      }

      if (!source) {
        objectUrl = URL.createObjectURL(file);
        const image = await new Promise<HTMLImageElement>((resolve, reject) => {
          const img = new Image();
          img.onload = () => resolve(img);
          img.onerror = () => reject(new Error('Image illisible'));
          img.src = objectUrl!;
        });
        source = image;
        sourceWidth = image.naturalWidth;
        sourceHeight = image.naturalHeight;
      }

      if (!sourceWidth || !sourceHeight) {
        throw new Error('Dimensions de l’image invalides');
      }

      const ratio = Math.min(1, MAX_DIM / Math.max(sourceWidth, sourceHeight));
      const width = Math.max(1, Math.round(sourceWidth * ratio));
      const height = Math.max(1, Math.round(sourceHeight * ratio));

      canvas.width = width;
      canvas.height = height;

      const ctx = canvas.getContext('2d', { alpha: false });
      if (!ctx) {
        throw new Error('Canvas 2D indisponible');
      }

      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, width, height);
      ctx.drawImage(source, 0, 0, width, height);

      const blob = await new Promise<Blob>((resolve, reject) => {
        canvas.toBlob(
          (result) => (result ? resolve(result) : reject(new Error('Conversion JPEG impossible'))),
          'image/jpeg',
          0.88,
        );
      });

      return await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () =>
          typeof reader.result === 'string'
            ? resolve(reader.result)
            : reject(new Error('Lecture de l’image impossible'));
        reader.onerror = () => reject(new Error('Erreur FileReader'));
        reader.readAsDataURL(blob);
      });
    } finally {
      bitmap?.close();
      if (objectUrl) URL.revokeObjectURL(objectUrl);
      canvas.width = 0;
      canvas.height = 0;
    }
  }

  async openCropper(file: File) {
    if (this.isPreparingImage()) return;

    const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];
    const allowedExtensions = /\.(jpe?g|png|webp)$/i;
    const type = file.type.toLowerCase();
    const validType =
      allowedTypes.includes(type) ||
      ((!type || type === 'application/octet-stream') && allowedExtensions.test(file.name));

    if (!validType) {
      this.showToast('Format non supporté. Utilisez JPG, JPEG, PNG ou WEBP.', 'error', 5000);
      return;
    }

    const MAX_MB = 25;
    if (!file.size) {
      this.showToast('Ce fichier est vide ou illisible.', 'error');
      return;
    }

    if (file.size > MAX_MB * 1024 * 1024) {
      this.showToast(
        `Image trop lourde (${(file.size / (1024 * 1024)).toFixed(1)} Mo). Limite : ${MAX_MB} Mo.`,
        'error',
        5000,
      );
      return;
    }

    this.isPreparingImage.set(true);
    this.tempCroppedImage.set(null);
    this.imageBase64.set(undefined);

    try {
      const prepared = await this.prepareImageForCropper(file);
      this.isPreparingImage.set(false);
      this.openCropperModal(prepared);
    } catch (error) {
      console.error('Erreur de préparation de l’image :', error);
      this.isPreparingImage.set(false);
      this.imageBase64.set(undefined);
      this.showToast(
        'Cette image ne peut pas être ouverte sur cet appareil. Essayez une autre photo JPG, PNG ou WEBP.',
        'error',
        6000,
      );
    } finally {
      this.cdr.detectChanges();
    }
  }
}
