import { Component, input } from '@angular/core';
import { CommonModule } from '@angular/common';

/**
 * Official Google Developer Groups 4-color capsule chevron mark (< >)
 * + stacked or inline wordmark matching Slide 03, Slide 05 & Slide 47 of the DevFest 2026 Deck.
 */
@Component({
  selector: 'app-gdg-lockup',
  imports: [CommonModule],
  template: `
    <div class="inline-flex items-center" [style.gap.px]="compact() ? 10 : 16">
      <svg
        [attr.width]="iconSize()"
        [attr.height]="Math.round(iconSize() * 0.56)"
        viewBox="0 0 120 68"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        class="shrink-0 block"
      >
        <!-- Top-left Red capsule -->
        <g transform="translate(31 23) rotate(-33)">
          <rect
            x="-24"
            y="-9.5"
            width="48"
            height="19"
            rx="9.5"
            fill="#EA4335"
            stroke="#1E1E1E"
            stroke-width="2.6"
          />
        </g>
        <!-- Bottom-left Blue capsule -->
        <g transform="translate(31 45) rotate(33)">
          <rect
            x="-24"
            y="-9.5"
            width="48"
            height="19"
            rx="9.5"
            fill="#4285F4"
            stroke="#1E1E1E"
            stroke-width="2.6"
          />
        </g>
        <!-- Bottom-right Yellow capsule -->
        <g transform="translate(89 45) rotate(-33)">
          <rect
            x="-24"
            y="-9.5"
            width="48"
            height="19"
            rx="9.5"
            fill="#FBBC04"
            stroke="#1E1E1E"
            stroke-width="2.6"
          />
        </g>
        <!-- Top-right Green capsule -->
        <g transform="translate(89 23) rotate(33)">
          <rect
            x="-24"
            y="-9.5"
            width="48"
            height="19"
            rx="9.5"
            fill="#34A853"
            stroke="#1E1E1E"
            stroke-width="2.6"
          />
        </g>
      </svg>

      @if (showLabel()) {
        @if (stacked()) {
          <div
            class="flex flex-col leading-[1.06] font-medium tracking-[-0.01em]"
            [style.color]="textColor()"
            [style.font-size.px]="fontSize()"
          >
            <span>Google</span>
            <span>Developer</span>
            <span>Groups</span>
          </div>
        } @else {
          <span
            class="font-medium tracking-[-0.01em] whitespace-nowrap"
            [style.color]="textColor()"
            [style.font-size.px]="fontSize()"
          >
            Google Developer Groups
          </span>
        }
      }
    </div>
  `,
})
export class GdgLockup {
  protected readonly Math = Math;
  iconSize = input<number>(84);
  fontSize = input<number>(20);
  textColor = input<string>('#1E1E1E');
  showLabel = input<boolean>(true);
  stacked = input<boolean>(true);
  compact = input<boolean>(false);
}

/**
 * Official DevFest Kivu 2026 Lockup:
 * - On light backgrounds: uses the authentic `assets/Logo - DevFest Kivu 2026.png`
 *   (or custom CMS override if configured).
 * - On dark backgrounds (Obsidienne Kivu / T-shirt edition): renders a razor-sharp vector
 *   recreation matching the official black DevFest Kivu 2026 T-shirt (`{ DevFest }` in white,
 *   golden curly braces, 3 volcanic peaks + golden Lake Kivu zig-zag ridge + rhythm dots, and white `KIVU` capsule).
 */
@Component({
  selector: 'app-kivu-devfest-logo',
  imports: [CommonModule],
  template: `
    @if (customUrl()) {
      <img
        [src]="customUrl()!"
        alt="DevFest Kivu"
        class="object-contain block"
        [style.height.px]="height()"
        style="width: auto"
      />
    } @else {
      <!-- 100% inline vector DevFest Kivu 2026 logo (never blanks in html2canvas exports!) -->
      <svg
        [attr.height]="height()"
        [attr.width]="Math.round(height() * 3.45)"
        viewBox="0 0 552 160"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        role="img"
        aria-label="DevFest Kivu 2026"
        class="block"
      >
        <!-- Left curly brace { -->
        <path
          d="M52 10H36C21 10 14 18 14 33V64L3 64V96H14V127C14 142 21 150 36 150H52V124H41C36 124 34 121 34 116V90C34 83 30 80 24 80C30 80 34 77 34 70V44C34 39 36 36 41 36H52V10Z"
          [attr.fill]="braceColor()"
          [attr.stroke]="dark() ? '#141414' : '#1E1E1E'"
          stroke-width="3"
        />
        <!-- Right curly brace } -->
        <path
          d="M500 10H516C531 10 538 18 538 33V64L549 64V96H538V127C538 142 531 150 516 150H500V124H511C516 124 518 121 518 116V90C518 83 522 80 528 80C522 80 518 77 518 70V44C518 39 516 36 511 36H500V10Z"
          [attr.fill]="braceColor()"
          [attr.stroke]="dark() ? '#141414' : '#1E1E1E'"
          stroke-width="3"
        />

        <!-- DevFest Wordmark -->
        <text
          x="276"
          y="82"
          text-anchor="middle"
          [attr.fill]="dark() ? '#FFFFFF' : '#1E1E1E'"
          font-family="'Google Sans', sans-serif"
          font-weight="700"
          font-size="94"
          letter-spacing="-2"
        >
          DevFest
        </text>

        <!-- Left Kivu Mountain + Golden Wave + Rhythm Dots -->
        <g transform="translate(68 96)">
          <circle cx="10" cy="6" r="4.5" [attr.fill]="dark() ? '#FFFFFF' : '#1E1E1E'" />
          <circle cx="48" cy="9" r="4.5" [attr.fill]="dark() ? '#FFFFFF' : '#1E1E1E'" />
          <circle cx="90" cy="6" r="3.8" [attr.fill]="dark() ? '#FFFFFF' : '#1E1E1E'" />
          <rect x="118" y="4" width="9" height="5" rx="2.5" [attr.fill]="dark() ? '#FFFFFF' : '#1E1E1E'" />
          <path
            d="M4 32L31 14L47 34L73 13L92 34L111 14L127 31"
            [attr.stroke]="braceColor()"
            stroke-width="6"
            stroke-linecap="round"
            stroke-linejoin="round"
          />
          <path
            d="M5 54L29 33L51 54H5ZM49 54L71 33L93 54H49ZM91 54L111 33L131 54H91Z"
            [attr.stroke]="dark() ? '#FFFFFF' : '#1E1E1E'"
            stroke-width="4.5"
            stroke-linejoin="round"
          />
        </g>

        <!-- Center KIVU Capsule -->
        <rect
          x="212"
          y="99"
          width="128"
          height="50"
          rx="25"
          fill="#FFFFFF"
          [attr.stroke]="dark() ? '#FFFFFF' : '#1E1E1E'"
          stroke-width="3.5"
        />
        <text
          x="276"
          y="134"
          text-anchor="middle"
          fill="#141414"
          font-family="'Google Sans', sans-serif"
          font-weight="700"
          font-size="29"
          letter-spacing="1.5"
        >
          KIVU
        </text>

        <!-- Right Kivu Mountain + Golden Wave + Rhythm Dots -->
        <g transform="translate(352 96)">
          <rect x="4" y="4" width="9" height="5" rx="2.5" [attr.fill]="dark() ? '#FFFFFF' : '#1E1E1E'" />
          <circle cx="38" cy="6" r="3.8" [attr.fill]="dark() ? '#FFFFFF' : '#1E1E1E'" />
          <circle cx="80" cy="9" r="4.5" [attr.fill]="dark() ? '#FFFFFF' : '#1E1E1E'" />
          <circle cx="118" cy="6" r="4.5" [attr.fill]="dark() ? '#FFFFFF' : '#1E1E1E'" />
          <path
            d="M4 31L20 14L39 34L58 13L84 34L100 14L127 32"
            [attr.stroke]="braceColor()"
            stroke-width="6"
            stroke-linecap="round"
            stroke-linejoin="round"
          />
          <path
            d="M2 54L22 33L42 54H2ZM40 54L62 33L84 54H40ZM82 54L104 33L128 54H82Z"
            [attr.stroke]="dark() ? '#FFFFFF' : '#1E1E1E'"
            stroke-width="4.5"
            stroke-linejoin="round"
          />
        </g>
      </svg>
    }
  `,
})
export class KivuDevfestLogo {
  protected readonly Math = Math;
  height = input<number>(92);
  dark = input<boolean>(false);
  braceColor = input<string>('#FBBC04');
  customUrl = input<string | null>(null);
}

/**
 * Extracted GDG Kivu Mountain-Wave-Dot Crest (3 volcanic peaks + golden wave + 4 dots)
 * used as an authentic cultural divider and badge crown.
 */
@Component({
  selector: 'app-kivu-crest',
  imports: [CommonModule],
  template: `
    <svg
      [attr.width]="width()"
      [attr.height]="Math.round(width() * 0.36)"
      viewBox="0 0 160 58"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      class="block shrink-0"
    >
      <circle cx="18" cy="8" r="4.5" [attr.fill]="inkColor()" />
      <circle cx="62" cy="11" r="4.8" [attr.fill]="inkColor()" />
      <circle cx="106" cy="8" r="4" [attr.fill]="inkColor()" />
      <rect x="136" y="5" width="11" height="6" rx="3" [attr.fill]="inkColor()" />
      <path
        d="M8 34L39 14L59 36L88 13L110 36L131 14L152 33"
        [attr.stroke]="waveColor()"
        stroke-width="6.5"
        stroke-linecap="round"
        stroke-linejoin="round"
      />
      <path
        d="M10 53L36 31L62 53H10ZM58 53L83 31L108 53H58ZM104 53L128 31L152 53H104Z"
        [attr.stroke]="inkColor()"
        stroke-width="4.5"
        stroke-linejoin="round"
      />
    </svg>
  `,
})
export class KivuCrest {
  protected readonly Math = Math;
  width = input<number>(128);
  inkColor = input<string>('#1E1E1E');
  waveColor = input<string>('#FBBC04');
}

/**
 * Artistic DevFest Kivu 2026 Default Portrait Illustration
 * Shown before the user uploads their own photo so the studio preview always looks like a complete poster.
 */
@Component({
  selector: 'app-kivu-portrait-placeholder',
  imports: [CommonModule],
  template: `
    <div
      class="relative w-full h-full overflow-hidden flex flex-col items-center justify-between p-7 select-none"
      [style.background-color]="dark() ? '#232019' : pastel()"
    >
      <!-- Geometric Kivu Lake & Hills SVG Backdrop -->
      <svg
        class="absolute inset-0 w-full h-full"
        viewBox="0 0 400 560"
        fill="none"
        preserveAspectRatio="xMidYMid slice"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
      >
        <!-- Subtle halftone grid -->
        <defs>
          <pattern [attr.id]="patternId" width="24" height="24" patternUnits="userSpaceOnUse">
            <circle cx="4" cy="4" r="1.6" [attr.fill]="ink()" fill-opacity="0.14" />
          </pattern>
        </defs>
        <rect width="400" height="560" [attr.fill]="'url(#' + patternId + ')'" />

        <!-- Sun / Halftone Halo -->
        <circle
          cx="200"
          cy="218"
          r="116"
          [attr.fill]="halftone()"
          [attr.stroke]="ink()"
          stroke-width="2.5"
        />
        <circle
          cx="200"
          cy="218"
          r="84"
          [attr.fill]="accent()"
          fill-opacity="0.45"
          [attr.stroke]="ink()"
          stroke-width="2"
          stroke-dasharray="6 6"
        />

        <!-- Stylized Developer Silhouette -->
        <circle
          cx="200"
          cy="196"
          r="46"
          [attr.fill]="dark() ? '#F5F5F5' : '#FFFFFF'"
          [attr.stroke]="ink()"
          stroke-width="3"
        />
        <path
          d="M112 356C112 298 148 264 200 264C252 264 288 298 288 356V392H112V356Z"
          [attr.fill]="dark() ? '#F5F5F5' : '#FFFFFF'"
          [attr.stroke]="ink()"
          stroke-width="3"
        />

        <!-- Kivu Volcanic Mountains & Lake Ripples at Base -->
        <path
          d="M-10 470L76 382L152 456L238 366L324 452L414 378V570H-10V470Z"
          [attr.fill]="dark() ? '#141414' : '#1E1E1E'"
        />
        <path
          d="M16 442L76 388L148 452L238 372L322 448L392 390"
          [attr.stroke]="accent()"
          stroke-width="6"
          stroke-linecap="round"
          stroke-linejoin="round"
        />
        <path
          d="M36 502H156M196 502H364M72 528H298"
          stroke="#FBBC04"
          stroke-width="4"
          stroke-linecap="round"
          stroke-opacity="0.85"
        />
      </svg>

      <!-- Top Mono Tag -->
      <div
        class="relative z-10 self-start px-3.5 py-1 rounded-full border-2 text-xs font-bold tracking-wider uppercase font-google-mono"
        [style.background-color]="dark() ? '#141414' : '#FFFFFF'"
        [style.border-color]="ink()"
        [style.color]="ink()"
      >
        PORTRAIT • 2026
      </div>

      <!-- Bottom Callout Pill -->
      <div
        class="relative z-10 px-5 py-2.5 rounded-full border-2 text-sm font-bold tracking-wide shadow-none flex items-center gap-2"
        style="background-color: #ffffff; border-color: #1e1e1e; color: #1e1e1e"
      >
        <span
          class="inline-block w-2.5 h-2.5 rounded-full"
          [style.background-color]="accent()"
        ></span>
        <span>Votre photo apparaîtra ici</span>
      </div>
    </div>
  `,
})
export class KivuPortraitPlaceholder {
  private static nextId = 0;
  readonly patternId = `kivu-ph-dots-${++KivuPortraitPlaceholder.nextId}`;

  accent = input<string>('#FBBC04');
  halftone = input<string>('#FFD427');
  pastel = input<string>('#FFE7A5');
  ink = input<string>('#1E1E1E');
  dark = input<boolean>(false);
}
