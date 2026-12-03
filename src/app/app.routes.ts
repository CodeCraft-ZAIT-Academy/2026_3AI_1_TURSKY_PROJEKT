
import { Routes } from '@angular/router';
import { Layout } from './features/layout/layout';
import { Home } from './features/home/home';
import { Library } from './features/library/library';
import { RecentlyPlayed } from './features/recently-played/recently-played';
import { Liked } from './features/liked/liked';
import { Playlist } from './features/playlist/playlist';

export const routes: Routes = [
  {
    path: '',
    component: Layout,
    children: [
      {
        path: '',
        component: Home,
        title: 'MONO — Home'
      },
      {
        path: 'library',
        component: Library,
        title: 'MONO — Library'
      },
      {
        path: 'recently-played',
        component: RecentlyPlayed,
        title: 'MONO — Recently Played'
      },
      {
        path: 'liked',
        component: Liked,
        title: 'MONO — Liked Songs'
      },
      {
        path: 'playlist/:id',
        component: Playlist,
        title: 'MONO — Playlist'
      }
    ]
  },
  {
    path: '**',
    redirectTo: ''
  }
];
