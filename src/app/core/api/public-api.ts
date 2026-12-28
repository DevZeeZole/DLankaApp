import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { Injectable, InjectionToken, Signal, StateKey, TransferState, WritableSignal, inject, makeStateKey, signal } from '@angular/core';
import { firstValueFrom, timeout } from 'rxjs';

export interface Review {
  reviewId: number;
  reviewerName: string;
  company: string;
  jobTitle: string;
  rating: number;
  comment: string;
  staffReply: string;
  isVerified: boolean;
  isFeatured: boolean;
  hasPhoto: boolean;
  publishedOnUtc: string | null;
}

/** A line in the blog or case study list. */
export interface ArticleCard {
  articleId: number;
  slug: string;
  title: string;
  summary: string;
  authorName: string;
  clientName: string;
  businessType: string;
  hasCover: boolean;
  coverAlt: string;
  publishedOnUtc: string;
  updatedOnUtc: string;
}

export interface Article extends ArticleCard {
  /** Markdown. */
  body: string;
}

export interface ListResult<T> {
  items: T[];
  /** The API did not answer. Not the same as an empty list. */
  failed: boolean;
}

export interface ArticleResult {
  /** null = there is no such published article, or the API did not answer (failed). */
  article: Article | null;
  failed: boolean;
}

export interface ApiAnswer<T = unknown> {
  isSuccessful: boolean;
  message: string;
  errorMessage: string;
  data: T | null;
}

type Env = Record<string, string | undefined>;
const DEFAULT_API = 'http://localhost:1313';
const PATH = '/api/v1/public/';
/** API_URL: where this server reaches the API. */
export const serverApiBase = (env: Env): string => (env['API_URL'] || DEFAULT_API) + PATH;
/** PUBLIC_API_URL: where browsers reach it. "/" = same address as the website, through the reverse proxy. */
export const publicApiBase = (env: Env): string => (env['PUBLIC_API_URL'] || env['API_URL'] || DEFAULT_API).replace(/\/$/, '') + PATH;

export const API_BASE_KEY = makeStateKey<string>('api-base');

export const API_BASE = new InjectionToken<string>('API_BASE', {
  providedIn: 'root',
  factory: () => inject(TransferState).get(API_BASE_KEY, DEFAULT_API + PATH),
});

/** The public endpoints of DWings.Api (PublicController). */
@Injectable({ providedIn: 'root' })
export class PublicApi {
  private readonly http = inject(HttpClient);
  private readonly state = inject(TransferState);
  private readonly base = inject(API_BASE);
  private readonly lists = new Map<string, WritableSignal<ListResult<unknown> | null>>();

  /** Published reviews, featured first. */
  reviews(): Signal<ListResult<Review> | null> {
    return this.list<Review>('get-reviews');
  }

  /** Published blog posts or case studies, newest first. */
  articles(kind: number): Signal<ListResult<ArticleCard> | null> {
    return this.list<ArticleCard>(`get-articles/${kind}`);
  }

  async article(kind: number, slug: string): Promise<ArticleResult> {
    const action = `get-article/${kind}/${encodeURIComponent(slug)}`;
    const key = makeStateKey<ArticleResult>(action);
    const sent = this.state.get(key, null);
    if (sent && !sent.failed) return sent;
    const answer = await this.read<Article>(action);
    const result = { article: answer?.data ?? null, failed: !answer };
    this.state.set(key, result);
    return result;
  }

  // Pictures are loaded by the browser, also when the page is made on the server.
  photoUrl(reviewId: number): string {
    return this.browserBase() + `get-review-photo/${reviewId}`;
  }

  /** The date at the end makes browsers fetch a changed picture. */
  coverUrl(article: ArticleCard): string {
    return this.browserBase() + `get-article-cover/${article.articleId}?v=${Date.parse(article.updatedOnUtc)}`;
  }

  async send<T = unknown>(action: string, body: unknown): Promise<ApiAnswer<T>> {
    try {
      return await firstValueFrom(this.http.post<ApiAnswer<T>>(this.base + action, body).pipe(timeout(20_000)));
    } catch (error) {
      const tooLarge = error instanceof HttpErrorResponse && error.status === 413;
      return {
        isSuccessful: false,
        message: '',
        errorMessage: tooLarge ? 'The photo is too large.' : 'We could not send this. Check your connection and try again.',
        data: null,
      };
    }
  }

  private browserBase(): string {
    return this.state.get(API_BASE_KEY, this.base);
  }

  /** null while loading. Loaded once per visit, on the server when possible, and again after a failure. */
  private list<T>(action: string): Signal<ListResult<T> | null> {
    const key = makeStateKey<ListResult<unknown>>(action);
    let list = this.lists.get(action);
    const isNew = !list;
    if (!list) this.lists.set(action, (list = signal(this.state.get(key, null))));
    const current = list();
    if (current ? current.failed : isNew) void this.load(action, key, list);
    return list.asReadonly() as Signal<ListResult<T> | null>;
  }

  private async load(action: string, key: StateKey<ListResult<unknown>>, list: WritableSignal<ListResult<unknown> | null>): Promise<void> {
    const answer = await this.read<unknown[]>(action);
    const result = { items: answer?.data ?? [], failed: !answer };
    this.state.set(key, result);
    list.set(result);
  }

  /** null when the API did not answer. */
  private async read<T>(action: string): Promise<ApiAnswer<T> | null> {
    try {
      // Short limit: a slow API must not hold up the page.
      const answer = await firstValueFrom(this.http.get<ApiAnswer<T>>(this.base + action).pipe(timeout(3_000)));
      return answer.isSuccessful ? answer : null;
    } catch {
      return null;
    }
  }
}
