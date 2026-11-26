import { Routes } from '@angular/router';
import { testRoute } from './areas/test/services/test-route';

export const routes: Routes = [
    {
        path: '',
        redirectTo: 'review',
        pathMatch: 'full',
    },
    {
        path: 'review',
        loadComponent: () => import('./areas/review/layout/review-layout').then(m => m.ReviewLayout),
        children: [
            { path: '', loadComponent: () => import('./areas/review/pages/review/review').then(m => m.Review) },
        ],
    },
    {
        path: 'test',
        loadComponent: () => import('./areas/test/layout/test-layout').then(m => m.TestLayout),
        children: [
            { path: '', loadComponent: () => import('./areas/test/pages/dashboard/dashboard').then(m => m.Dashboard) },
            { path: ':id', canActivate: [testRoute], loadComponent: () => import('./areas/test/pages/home/home').then(m => m.Home) },
            { path: ':id/play', canActivate: [testRoute], loadComponent: () => import('./areas/test/pages/quiz/quiz').then(m => m.Quiz) },
        ],
    },
    {
        path: 'page-not-found',
        loadComponent: () => import('./pages/errors/page-not-found/page-not-found').then(m => m.PageNotFound),
    },
    {
        path: '**',
        redirectTo: 'page-not-found',
        pathMatch: 'full'
    }
];
