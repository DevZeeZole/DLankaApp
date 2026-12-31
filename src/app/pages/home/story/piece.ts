import { DecimalPipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, inject, input, signal } from '@angular/core';
import { FOUND, NOTED, SENT, STOPS, Shelf, WANTED } from './shelf';

/** The small working example of a chapter. Everything runs in this page only. */
@Component({
  selector: 'app-piece',
  imports: [DecimalPipe],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './piece.html',
  styleUrl: './piece.scss',
})
export class Piece {
  /** Chapter, from 0. */
  readonly chapter = input.required<number>();

  protected readonly shop = inject(Shelf);
  protected readonly noted = NOTED;
  protected readonly found = FOUND;
  protected readonly toSend = SENT;
  protected readonly stops = STOPS;
  protected readonly wanted = WANTED;
  protected readonly letter = computed(() => [...this.shop.name()][0].toUpperCase());
  protected readonly letterings = ['Bold', 'Light', 'Tall'];
  protected readonly lettering = signal(0);
  /** Who gave it, and whether its date has come. */
  protected readonly cheques = [['Hill Street Stores', true], ['Lake Road Traders', false], ['Station Corner', true]] as const;
  protected readonly shares = [['Counter', 30], ['Shops you supply', 26], ['Branches', 18], ['Online', 15], ['Own products', 11]] as const;
}
