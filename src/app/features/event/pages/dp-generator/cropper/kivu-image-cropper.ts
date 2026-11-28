import {
  AfterViewInit,
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  OnDestroy,
  ViewChild,
  computed,
  effect,
  input,
  output,
  signal,
} from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-kivu-image-cropper',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [CommonModule],
  template: `
    <div class="flex flex-col w-full select-none">
      <!-- Interactive Pan & Zoom Stage -->
      <div
        #stageEl
        class="relative w-full h-[300px] sm:h-[380px] bg-[#141414] overflow-hidden touch-none cursor-grab active:cursor-grabbing flex items-center justify-center"
        (pointerdown)="onPointerDown($event)"
        (pointermove)="onPointerMove($event)"
        (pointerup)="onPointerUp($event)"
        (pointercancel)="onPointerUp($event)"
        (wheel)="onWheel($event)"
      >
        @if (imageLoaded()) {
          <!-- Transformable Image Layer -->
          <img
            [src]="imageSrc()"
            alt="Image à recadrer"
            draggable="false"
            class="pointer-events-none max-w-none block will-change-transform"
            [style.width.px]="imgNaturalW() * currentScale()"
            [style.height.px]="imgNaturalH() * currentScale()"
            [style.transform]="imageTransform()"
          />

          <!-- Dark Scrim + Crisp DevFest Kivu Crop Frame -->
          <div
            class="pointer-events-none absolute inset-0 flex items-center justify-center"
            aria-hidden="true"
          >
            <div
              class="relative border-[2.5px] border-[#FBBC04]"
              [class.rounded-full]="roundGuide()"
              [class.rounded-2xl]="!roundGuide()"
              [style.width.px]="frameW()"
              [style.height.px]="frameH()"
              style="box-shadow: 0 0 0 9999px rgba(14, 14, 14, 0.68)"
            >
              <!-- Subtle Rule-of-Thirds Grid -->
              @if (!roundGuide()) {
                <div class="absolute inset-0 grid grid-cols-3 grid-rows-3 opacity-30">
                  <div class="border-r border-b border-white"></div>
                  <div class="border-r border-b border-white"></div>
                  <div class="border-b border-white"></div>
                  <div class="border-r border-b border-white"></div>
                  <div class="border-r border-b border-white"></div>
                  <div class="border-b border-white"></div>
                  <div class="border-r border-white"></div>
                  <div class="border-r border-white"></div>
                  <div></div>
                </div>
              }
            </div>
          </div>

          <!-- Gesture Hint Pill -->
          <div
            class="pointer-events-none absolute bottom-3 left-1/2 -translate-x-1/2 px-3 py-1 rounded-full bg-black/75 border border-white/20 text-white font-google-mono text-[10px] sm:text-[11px] whitespace-nowrap"
          >
            Glissez pour déplacer • Zoom {{ zoom().toFixed(1) }}×
          </div>
        } @else {
          <p class="font-google-mono text-xs font-bold text-white/80">Chargement de l’image…</p>
        }
      </div>

      <!-- Zoom, Rotate & Reset Controls -->
      <div class="px-4 sm:px-6 py-3.5 bg-[#F8F9FA] border-t-2 border-[#1E1E1E] space-y-3">
        <div class="flex items-center gap-3">
          <button
            type="button"
            (click)="nudgeZoom(-0.2)"
            [disabled]="zoom() <= 1"
            class="w-9 h-9 rounded-xl border-2 border-[#1E1E1E] bg-white hover:bg-[#FFE7A5] font-bold text-base flex items-center justify-center cursor-pointer disabled:opacity-40 shrink-0"
            aria-label="Dézoomer"
          >
            −
          </button>

          <input
            type="range"
            min="1"
            max="3"
            step="0.02"
            [value]="zoom()"
            (input)="onZoomSlider($event)"
            aria-label="Niveau de zoom"
            class="flex-1 accent-[#1E1E1E] h-2 cursor-pointer"
          />

          <button
            type="button"
            (click)="nudgeZoom(0.2)"
            [disabled]="zoom() >= 3"
            class="w-9 h-9 rounded-xl border-2 border-[#1E1E1E] bg-white hover:bg-[#FFE7A5] font-bold text-base flex items-center justify-center cursor-pointer disabled:opacity-40 shrink-0"
            aria-label="Zoomer"
          >
            +
          </button>
        </div>

        <div class="flex flex-wrap items-center justify-between gap-2 pt-1">
          <div class="flex items-center gap-2">
            <button
              type="button"
              (click)="rotate90()"
              class="px-3 py-1.5 rounded-xl border-2 border-[#1E1E1E] bg-white hover:bg-[#FFE7A5] font-google-mono text-xs font-bold text-[#1E1E1E] cursor-pointer"
            >
              ↻ Pivoter 90°
            </button>
            <button
              type="button"
              (click)="resetView()"
              class="px-3 py-1.5 rounded-xl border-2 border-gray-300 hover:border-[#1E1E1E] bg-white font-google-mono text-xs font-bold text-[#4E5965] hover:text-[#1E1E1E] cursor-pointer"
            >
              Réinitialiser
            </button>
          </div>

          <div class="flex items-center gap-2 ml-auto">
            <button
              type="button"
              (click)="cancelled.emit()"
              class="px-4 py-2 rounded-xl border-2 border-[#1E1E1E] bg-white hover:bg-gray-100 font-bold text-xs sm:text-sm cursor-pointer"
            >
              Annuler
            </button>
            <button
              type="button"
              [disabled]="!imageLoaded()"
              (click)="applyCrop()"
              class="px-5 py-2 rounded-xl border-2 border-[#1E1E1E] bg-[#FBBC04] hover:bg-[#FFD427] text-[#1E1E1E] font-bold text-xs sm:text-sm cursor-pointer disabled:opacity-50"
            >
              Appliquer au badge
            </button>
          </div>
        </div>
      </div>
    </div>
  `,
})
export class KivuImageCropper implements AfterViewInit, OnDestroy {
  imageSrc = input.required<string>();
  aspectRatio = input<number>(0.74);
  roundGuide = input<boolean>(false);
  outputWidth = input<number>(1080);

  cropped = output<string>();
  cancelled = output<void>();
  loadFailed = output<void>();

  @ViewChild('stageEl') stageEl?: ElementRef<HTMLDivElement>;

  stageW = signal(340);
  stageH = signal(340);

  imgNaturalW = signal(0);
  imgNaturalH = signal(0);
  imageLoaded = signal(false);

  zoom = signal(1);
  rotation = signal(0); // 0, 90, 180, 270
  offsetX = signal(0);
  offsetY = signal(0);

  private loadedImage: HTMLImageElement | null = null;
  private resizeObserver?: ResizeObserver;

  // Pointer & pinch tracking
  private activePointers = new Map<number, { x: number; y: number }>();
  private dragStartX = 0;
  private dragStartY = 0;
  private startOffsetX = 0;
  private startOffsetY = 0;
  private pinchStartDist = 0;
  private pinchStartZoom = 1;

  frameH = computed(() => {
    const pad = 28;
    const availW = Math.max(120, this.stageW() - pad);
    const availH = Math.max(120, this.stageH() - pad);
    const ratio = this.aspectRatio();
    return Math.min(availH, availW / ratio);
  });

  frameW = computed(() => this.frameH() * this.aspectRatio());

  effectiveImgW = computed(() =>
    this.rotation() % 180 === 0 ? this.imgNaturalW() : this.imgNaturalH(),
  );

  effectiveImgH = computed(() =>
    this.rotation() % 180 === 0 ? this.imgNaturalH() : this.imgNaturalW(),
  );

  baseScale = computed(() => {
    const ew = this.effectiveImgW();
    const eh = this.effectiveImgH();
    if (!ew || !eh) return 1;
    return Math.max(this.frameW() / ew, this.frameH() / eh);
  });

  currentScale = computed(() => this.baseScale() * this.zoom());

  imageTransform = computed(
    () =>
      `translate3d(${this.offsetX()}px, ${this.offsetY()}px, 0) rotate(${this.rotation()}deg)`,
  );

  constructor() {
    effect(() => {
      const src = this.imageSrc();
      if (!src || typeof Image === 'undefined') return;
      this.imageLoaded.set(false);
      const img = new Image();
      img.onload = () => {
        this.loadedImage = img;
        this.imgNaturalW.set(img.naturalWidth || 1);
        this.imgNaturalH.set(img.naturalHeight || 1);
        this.zoom.set(1);
        this.rotation.set(0);
        this.offsetX.set(0);
        this.offsetY.set(0);
        this.imageLoaded.set(true);
      };
      img.onerror = () => {
        this.imageLoaded.set(false);
        this.loadFailed.emit();
      };
      img.src = src;
    });
  }

  ngAfterViewInit(): void {
    const el = this.stageEl?.nativeElement;
    if (!el || typeof ResizeObserver === 'undefined') return;

    const measure = () => {
      if (el.clientWidth > 0 && el.clientHeight > 0) {
        this.stageW.set(el.clientWidth);
        this.stageH.set(el.clientHeight);
        this.clampOffsets();
      }
    };

    measure();
    this.resizeObserver = new ResizeObserver(() => measure());
    this.resizeObserver.observe(el);
  }

  ngOnDestroy(): void {
    this.resizeObserver?.disconnect();
  }

  private clampOffsets(): void {
    const dispW = this.effectiveImgW() * this.currentScale();
    const dispH = this.effectiveImgH() * this.currentScale();
    const maxX = Math.max(0, (dispW - this.frameW()) / 2);
    const maxY = Math.max(0, (dispH - this.frameH()) / 2);

    this.offsetX.set(Math.min(maxX, Math.max(-maxX, this.offsetX())));
    this.offsetY.set(Math.min(maxY, Math.max(-maxY, this.offsetY())));
  }

  onPointerDown(event: PointerEvent): void {
    if (!this.imageLoaded()) return;
    const el = this.stageEl?.nativeElement;
    el?.setPointerCapture(event.pointerId);
    this.activePointers.set(event.pointerId, { x: event.clientX, y: event.clientY });

    if (this.activePointers.size === 1) {
      this.dragStartX = event.clientX;
      this.dragStartY = event.clientY;
      this.startOffsetX = this.offsetX();
      this.startOffsetY = this.offsetY();
    } else if (this.activePointers.size === 2) {
      const pts = Array.from(this.activePointers.values());
      this.pinchStartDist = Math.hypot(pts[1].x - pts[0].x, pts[1].y - pts[0].y) || 1;
      this.pinchStartZoom = this.zoom();
    }
  }

  onPointerMove(event: PointerEvent): void {
    if (!this.activePointers.has(event.pointerId)) return;
    this.activePointers.set(event.pointerId, { x: event.clientX, y: event.clientY });

    if (this.activePointers.size === 1) {
      const dx = event.clientX - this.dragStartX;
      const dy = event.clientY - this.dragStartY;
      this.offsetX.set(this.startOffsetX + dx);
      this.offsetY.set(this.startOffsetY + dy);
      this.clampOffsets();
    } else if (this.activePointers.size === 2) {
      const pts = Array.from(this.activePointers.values());
      const dist = Math.hypot(pts[1].x - pts[0].x, pts[1].y - pts[0].y);
      const nextZoom = Math.min(3, Math.max(1, this.pinchStartZoom * (dist / this.pinchStartDist)));
      this.zoom.set(nextZoom);
      this.clampOffsets();
    }
  }

  onPointerUp(event: PointerEvent): void {
    this.activePointers.delete(event.pointerId);
    if (this.activePointers.size === 1) {
      const [remaining] = Array.from(this.activePointers.values());
      this.dragStartX = remaining.x;
      this.dragStartY = remaining.y;
      this.startOffsetX = this.offsetX();
      this.startOffsetY = this.offsetY();
    }
  }

  onWheel(event: WheelEvent): void {
    if (!this.imageLoaded()) return;
    event.preventDefault();
    const delta = event.deltaY < 0 ? 0.12 : -0.12;
    this.nudgeZoom(delta);
  }

  onZoomSlider(event: Event): void {
    const val = parseFloat((event.target as HTMLInputElement).value);
    if (!isNaN(val)) {
      this.zoom.set(Math.min(3, Math.max(1, val)));
      this.clampOffsets();
    }
  }

  nudgeZoom(delta: number): void {
    const next = Math.min(3, Math.max(1, +(this.zoom() + delta).toFixed(2)));
    this.zoom.set(next);
    this.clampOffsets();
  }

  rotate90(): void {
    this.rotation.update((r) => (r + 90) % 360);
    this.clampOffsets();
  }

  resetView(): void {
    this.zoom.set(1);
    this.rotation.set(0);
    this.offsetX.set(0);
    this.offsetY.set(0);
  }

  applyCrop(): void {
    const img = this.loadedImage;
    if (!img || !this.imageLoaded()) return;

    const outW = this.outputWidth();
    const outH = Math.round(outW / this.aspectRatio());
    const canvas = document.createElement('canvas');
    canvas.width = outW;
    canvas.height = outH;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const k = outW / this.frameW();
    const scale = this.currentScale();
    const drawW = img.naturalWidth * scale * k;
    const drawH = img.naturalHeight * scale * k;

    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, outW, outH);

    ctx.save();
    ctx.translate(outW / 2 + this.offsetX() * k, outH / 2 + this.offsetY() * k);
    ctx.rotate((this.rotation() * Math.PI) / 180);
    ctx.drawImage(img, -drawW / 2, -drawH / 2, drawW, drawH);
    ctx.restore();

    const dataUrl = canvas.toDataURL('image/png');
    canvas.width = 0;
    canvas.height = 0;
    this.cropped.emit(dataUrl);
  }
}
