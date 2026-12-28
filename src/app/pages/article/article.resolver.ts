import { RESPONSE_INIT, inject } from '@angular/core';
import { ResolveFn } from '@angular/router';
import { ArticleSection } from '../../content/catalog';
import { ArticleResult, PublicApi } from '../../core/api/public-api';

/** Loads the article before the page opens, so the server can answer 404 (no such article) or 503 (API down). */
export const articleResolver: ResolveFn<ArticleResult> = async (route) => {
  const response = inject(RESPONSE_INIT, { optional: true }); // only on the server
  const result = await inject(PublicApi).article((route.data['section'] as ArticleSection).kind, route.params['slug']);
  if (response && !result.article) response.status = result.failed ? 503 : 404;
  return result;
};
