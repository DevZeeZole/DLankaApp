import { Injectable, signal } from '@angular/core';

/** What the visitor calls their business. On its own, so that the footer does not load the whole brief. */
@Injectable({ providedIn: 'root' })
export class Visitor {
  readonly business = signal('');
}
