import { ChangeDetectionStrategy, Component, DOCUMENT, inject } from '@angular/core';

/** Light / dark switch. Follows the device until the visitor chooses; the choice is kept in localStorage. */
@Component({
  selector: 'app-theme-toggle',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <button type="button" aria-label="Switch between light and dark" (click)="toggle()">
      <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true">
        <circle cx="12" cy="12" r="8.5" fill="none" stroke="currentColor" stroke-width="1.8" />
        <path d="M12 3.5a8.5 8.5 0 0 1 0 17z" fill="currentColor" />
      </svg>
    </button>
  `,
  styles: `
    button {
      display: grid; place-items: center; width: 2.75rem; height: 2.75rem; padding: 0;
      border: 0; border-radius: 4px 12px 4px 12px; background: none; color: var(--ink); cursor: pointer;
    }
    button:hover { background: color-mix(in oklab, var(--ink) 9%, transparent); }
  `,
})
export class ThemeToggle {
  private readonly document = inject(DOCUMENT);

  protected toggle(): void {
    const root = this.document.documentElement;
    const isDark = root.dataset['theme']
      ? root.dataset['theme'] === 'dark'
      : matchMedia('(prefers-color-scheme: dark)').matches;
    const next = isDark ? 'light' : 'dark';
    root.dataset['theme'] = next;
    try {
      localStorage.setItem('dl-theme', next);
    } catch {
      // Storage can be blocked; the choice then lasts for this page only.
    }
  }
}
