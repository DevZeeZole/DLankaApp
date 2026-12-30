import { ActivatedRouteSnapshot, RedirectCommand, Route, Router, Routes } from '@angular/router';
import { inject } from '@angular/core';
import { ARTICLE_SECTIONS, CatalogItem, MODULES, SERVICES, SOLUTIONS } from './content/catalog';
import { articleResolver } from './pages/article/article.resolver';

// One route per catalog entry, so an unknown address falls through to the 404 page. data.item reaches the page as an input.
const pages = (base: string, items: readonly CatalogItem[], loadComponent: Route['loadComponent']): Routes =>
  items.map((item) => ({ path: `${base}/${item.slug}`, data: { item }, loadComponent }));

/** The goals were on the home page once. Their addresses (/?goal=idea) still work. */
const goalMoved = ({ queryParams }: ActivatedRouteSnapshot): boolean | RedirectCommand =>
  !queryParams['goal'] || new RedirectCommand(inject(Router).createUrlTree(['/services'], { queryParams: { goal: queryParams['goal'] }, fragment: 'answer' }), { replaceUrl: true });

export const routes: Routes = [
  { path: '', pathMatch: 'full', canActivate: [goalMoved], loadComponent: () => import('./pages/home/home').then((m) => m.Home) },
  { path: 'biz360', loadComponent: () => import('./pages/product/product').then((m) => m.Product) },
  ...pages('biz360', MODULES, () => import('./pages/module/module').then((m) => m.ModulePage)),
  { path: 'solutions', data: { section: 'solutions' }, loadComponent: () => import('./pages/listing/listing').then((m) => m.Listing) },
  ...pages('solutions', SOLUTIONS, () => import('./pages/solution/solution').then((m) => m.SolutionPage)),
  { path: 'services', data: { section: 'services' }, loadComponent: () => import('./pages/listing/listing').then((m) => m.Listing) },
  ...pages('services', SERVICES, () => import('./pages/service/service').then((m) => m.ServicePage)),
  ...ARTICLE_SECTIONS.flatMap((section): Routes => [
    { path: section.slug, data: { section }, loadComponent: () => import('./pages/articles/articles').then((m) => m.Articles) },
    {
      path: `${section.slug}/:slug`,
      data: { section },
      resolve: { result: articleResolver },
      loadComponent: () => import('./pages/article/article').then((m) => m.ArticlePage),
    },
  ]),
  { path: 'about', loadComponent: () => import('./pages/about/about').then((m) => m.About) },
  { path: 'contact', loadComponent: () => import('./pages/contact/contact').then((m) => m.Contact) },
  { path: 'reviews', loadComponent: () => import('./pages/reviews/reviews').then((m) => m.Reviews) },
  { path: 'write-a-review', loadComponent: () => import('./pages/write-a-review/write-a-review').then((m) => m.WriteAReview) },
  { path: 'plan-a-project', loadComponent: () => import('./pages/plan/plan').then((m) => m.Plan) },
  { path: 'book-a-demo', loadComponent: () => import('./pages/book-a-demo/book-a-demo').then((m) => m.BookADemo) },
  { path: '**', loadComponent: () => import('./pages/not-found/not-found').then((m) => m.NotFound) },
];
