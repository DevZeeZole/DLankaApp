import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { SolutionSlug } from '../content/catalog';

/** Drawn picture of a kind of business. Decoration only; the text beside it says the same. */
@Component({
  selector: 'app-scene',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @switch (name()) {
      @case ('retail') {
        <svg viewBox="0 0 400 300" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
          <defs>
            <linearGradient id="rt-sky" x2="0" y2="1"><stop stop-color="#2b1f7a" /><stop offset="1" stop-color="#ff8f7a" /></linearGradient>
            <linearGradient id="rt-glow" x2="0" y2="1"><stop stop-color="#fff0c2" /><stop offset="1" stop-color="#ffc061" /></linearGradient>
          </defs>
          <path fill="url(#rt-sky)" d="M0 0h400v300H0z" />
          <circle cx="322" cy="78" r="26" fill="#ffd9b8" />
          <path fill="#4a2f8f" d="M0 130h46v-34h52v52h30v120H0zM300 268V118h40v-26h60v176z" />
          <path fill="#ffce85" d="M14 146h10v14H14zM36 146h10v14H36zM62 116h10v14H62zM62 146h10v14H62zM352 112h12v14h-12zM374 112h12v14h-12zM352 142h12v14h-12zM318 140h10v14h-10z" />
          <path fill="#1c1a5e" d="M80 74h240v194H80z" />
          <path fill="#2a2880" d="M80 74h240v14H80z" />
          <rect x="130" y="88" width="140" height="28" rx="6" fill="#11103f" />
          <path stroke="#ffd58a" stroke-width="5" stroke-linecap="round" d="M150 102h58M220 102h30" />
          <path fill="url(#rt-glow)" d="M98 150h124v88H98zM240 150h62v118h-62z" />
          <path fill="#b4602f" d="M98 190h124v5H98zM98 226h124v12H98z" />
          <path fill="#2456f5" d="M106 166h16v24h-16zM162 172h14v18h-14z" /><path fill="#e0503c" d="M126 160h12v30h-12zM184 166h18v24h-18z" /><path fill="#13806f" d="M142 170h14v20h-14zM108 206h22v20h-22z" />
          <circle cx="150" cy="215" r="11" fill="#e0503c" /><circle cx="176" cy="215" r="11" fill="#fff" /><path fill="#2b1f7a" d="M194 202h18v24h-18z" />
          <path fill="#1c1a5e" d="M268 150h5v118h-5z" /><circle cx="262" cy="212" r="3.500" fill="#1c1a5e" />
          <path fill="#fff" d="M70 122h260l14 34H56z" />
          <path fill="#ff5d5d" d="M70 122h32l-9 34H56zM135 122h33l-4 34h-36zM200 122h32l4 34h-36zM265 122h33l9 34h-35z" />
          <path fill="#d9433f" d="M56 156h37a18 14 0 0 1-37 0zM128 156h36a18 14 0 0 1-36 0zM200 156h36a18 14 0 0 1-36 0zM272 156h35a18 14 0 0 1-35 0z" />
          <path fill="#e9e6ff" d="M93 156h35a18 14 0 0 1-35 0zM164 156h36a18 14 0 0 1-36 0zM236 156h36a18 14 0 0 1-36 0zM307 156h37a18 14 0 0 1-37 0z" />
          <path fill="#14123f" d="M0 266h400v34H0z" /><path fill="#ffc061" opacity=".45" d="M98 266h124l22 34H76zM240 266h62l22 34h-76z" />
          <path fill="#0d6b5c" d="M42 244c-16-18-10-38 4-48 14 10 20 30 6 48zM352 246c-14-16-9-34 4-43 12 9 17 27 5 43z" /><path fill="#ff8f7a" d="M34 244h26l-4 24H38zM344 246h24l-4 22h-16z" />
        </svg>
      }
      @case ('manufacturing') {
        <svg viewBox="0 0 400 300" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
          <defs>
            <linearGradient id="mf-sky" x2="0" y2="1"><stop stop-color="#1746d1" /><stop offset="1" stop-color="#8fe0ff" /></linearGradient>
            <linearGradient id="mf-wall" x2="1" y2="0"><stop stop-color="#f4f8ff" /><stop offset="1" stop-color="#c4d5fb" /></linearGradient>
          </defs>
          <path fill="url(#mf-sky)" d="M0 0h400v300H0z" />
          <path fill="#fff" opacity=".9" d="M262 58c0-14 12-22 24-19 5-14 30-15 35 2 17-3 26 20 9 27h-58c-7 0-10-5-10-10z" />
          <path fill="#5b93f2" d="M0 212c60-46 110-40 160-12s150 4 240-34v134H0z" />
          <path fill="#0f2f93" d="M66 40h26l5 130H61z" /><path fill="#ffb347" d="M65 60h28l1 13H64z" />
          <path fill="#1c44b8" d="M108 64h22l4 106h-30z" /><path fill="#ffb347" d="M107 82h24v11h-24z" />
          <path fill="#0f2f93" d="M44 170l72-44v44l72-44v44l72-44v44l72-44v44H44z" />
          <path fill="#a9e6ff" d="M116 134v30H68zM188 134v30h-48zM260 134v30h-48zM332 134v30h-48z" />
          <path fill="url(#mf-wall)" d="M44 170h300v88H44z" /><path fill="#0f2f93" d="M44 170h300v8H44z" />
          <path fill="#17308a" d="M62 190h146v68H62z" /><path fill="#ffd58a" d="M70 198h130v60H70z" />
          <path fill="#c4591d" d="M92 198h8v24h-8zM150 198h8v18h-8z" /><path fill="#7c2f0c" d="M84 222h24v8H84zM142 216h24v8h-24z" />
          <path fill="#1746d1" d="M228 194h26v22h-26zM264 194h26v22h-26zM300 194h26v22h-26z" /><path fill="#8fe0ff" d="M231 197h20v8h-20zM267 197h20v8h-20zM303 197h20v8h-20z" />
          <path fill="#0b1f66" d="M0 256h400v44H0z" />
          <rect x="24" y="246" width="352" height="18" rx="9" fill="#31457f" /><path stroke="#8ba0dc" stroke-width="5" stroke-linecap="round" stroke-dasharray="0 22" d="M34 255h336" />
          @for (x of [48, 112, 176, 240, 304]; track x) {
            <g [attr.transform]="'translate(' + x + ' 214)'">
              <path fill="none" stroke="#e8623a" stroke-width="6" d="M27 9h5a7 7 0 0 1 0 15h-5" /><path fill="#ff7d4d" d="M0 0h29v26a6 6 0 0 1-6 6H6a6 6 0 0 1-6-6z" /><path fill="#ffb08c" d="M4 4h5v22H4z" />
            </g>
          }
        </svg>
      }
      @case ('distribution') {
        <svg viewBox="0 0 400 300" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
          <defs>
            <linearGradient id="ds-sky" x2="0" y2="1"><stop stop-color="#0c7f8c" /><stop offset="1" stop-color="#ffe3a8" /></linearGradient>
            <linearGradient id="ds-van" x2="0" y2="1"><stop stop-color="#fff" /><stop offset="1" stop-color="#d5e0fb" /></linearGradient>
          </defs>
          <path fill="url(#ds-sky)" d="M0 0h400v300H0z" />
          <circle cx="96" cy="128" r="34" fill="#fff6d8" />
          <path fill="#4fb3a5" d="M0 176c50-54 92-52 132-14 44-60 94-66 140-8 40-34 82-34 128 6v80H0z" />
          <path fill="#1c8a7c" d="M0 206c70-40 130-30 190-6s140 0 210-26v80H0z" />
          <path fill="#0d5f5c" d="M0 226c90-22 180-12 400-18v60H0z" />
          <path fill="none" stroke="#7a4a21" stroke-width="7" stroke-linecap="round" d="M352 226c2-44-2-74-14-98" />
          <path fill="#0b6e55" d="M338 128c-26-18-46-8-54 10 20-8 38-8 54-10zM338 128c-10-26-32-32-48-22 20 4 34 10 48 22zM338 128c4-28 24-36 42-26-18 6-30 14-42 26zM338 128c24-12 46-2 50 18-16-12-32-16-50-18z" />
          <path fill="#1b2147" d="M0 246h400v54H0z" /><path stroke="#ffe3a8" stroke-width="5" stroke-dasharray="34 24" d="M0 276h400" />
          <path fill="url(#ds-van)" d="M70 122a10 10 0 0 1 10-10h142v134H70z" />
          <path fill="#2456f5" d="M70 178h152v22H70z" /><path fill="#1a3fc0" d="M222 142h48c8 0 13 4 17 11l20 37 16 6c5 2 8 7 8 12v38H222z" />
          <path fill="#bdeaff" d="M236 154h30c5 0 8 2 11 7l15 29h-56z" /><path fill="#fff" opacity=".6" d="M244 154h12l-10 36h-10v-14z" />
          <path fill="#ffd45e" d="M318 206h13v12h-13z" /><path fill="#10183d" d="M66 240h270v10H66z" /><path fill="#10183d" d="M236 200h16v4h-16z" />
          <path fill="none" stroke="#2456f5" stroke-width="6" stroke-linejoin="round" d="M128 134l18-9 18 9v20l-18 9-18-9zM128 134l18 9 18-9M146 143v20" />
          @for (x of [116, 284]; track x) { <circle [attr.cx]="x" cy="248" r="22" fill="#0b1030" /><circle [attr.cx]="x" cy="248" r="10" fill="#aab8e6" /> }
        </svg>
      }
      @case ('online-stores') {
        <svg viewBox="0 0 400 300" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
          <defs>
            <linearGradient id="on-bg" x2="1" y2="1"><stop stop-color="#6a3df0" /><stop offset="1" stop-color="#ff7eb0" /></linearGradient>
            <linearGradient id="on-box" x2="0" y2="1"><stop stop-color="#f3b06a" /><stop offset="1" stop-color="#d98841" /></linearGradient>
          </defs>
          <path fill="url(#on-bg)" d="M0 0h400v300H0z" />
          <circle cx="330" cy="60" r="96" fill="#fff" opacity=".12" /><circle cx="40" cy="250" r="120" fill="#fff" opacity=".1" />
          <path fill="#3c1c9c" opacity=".45" d="M0 262h400v38H0z" />
          <rect x="66" y="50" width="244" height="180" rx="14" fill="#1c1250" /><rect x="74" y="58" width="228" height="164" rx="8" fill="#fff" />
          <path fill="#e9e3ff" d="M74 66a8 8 0 0 1 8-8h212a8 8 0 0 1 8 8v16H74z" /><circle cx="87" cy="70" r="4" fill="#ff7eb0" /><circle cx="100" cy="70" r="4" fill="#ffc061" /><rect x="116" y="65" width="120" height="10" rx="5" fill="#fff" />
          <rect x="86" y="94" width="60" height="58" rx="8" fill="#ffe2cf" /><rect x="156" y="94" width="60" height="58" rx="8" fill="#d8f2ea" /><rect x="226" y="94" width="60" height="58" rx="8" fill="#dde6ff" />
          <path fill="none" stroke="#e8623a" stroke-width="5" d="M127 114h4a6 6 0 0 1 0 12h-4" /><path fill="#ff7d4d" d="M103 108h25v22a5 5 0 0 1-5 5h-15a5 5 0 0 1-5-5z" />
          <path fill="#13806f" d="M172 104h28v38h-28z" /><path fill="#fff" d="M176 116h20v14h-20z" />
          <path fill="none" stroke="#1a3fc0" stroke-width="4" d="M242 122c0-22 28-22 28 0" /><path fill="#2456f5" d="M236 120h40l-6 22h-28z" />
          @for (x of [86, 156, 226]; track x) { <g [attr.transform]="'translate(' + x + ' 0)'"><path stroke="#1c1250" stroke-width="5" stroke-linecap="round" d="M3 164h36" /><path stroke="#b9aede" stroke-width="4" stroke-linecap="round" d="M3 175h22" /><rect y="186" width="60" height="20" rx="6" fill="#6a3df0" /><path stroke="#fff" stroke-width="4" stroke-linecap="round" d="M18 196h24" /></g> }
          <path fill="#1c1250" d="M166 230h44l8 32h-60z" /><rect x="136" y="258" width="104" height="8" rx="4" fill="#1c1250" />
          <path fill="url(#on-box)" d="M262 190h98v78h-98z" /><path fill="#f9cd97" d="M262 190h98l-10-16h-78z" /><path fill="#fff1dc" d="M302 174h18l2 16v22h-22v-22z" /><path fill="#8a4d1c" opacity=".3" d="M262 190h98v5h-98z" />
        </svg>
      }
    }
  `,
  styles: `
    :host { display: block; overflow: hidden; }
    svg { display: block; width: 100%; height: 100%; }
  `,
})
export class Scene {
  readonly name = input.required<SolutionSlug>();
}
