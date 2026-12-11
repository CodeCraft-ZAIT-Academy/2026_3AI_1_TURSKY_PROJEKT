import { Injectable, signal } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { Inject, PLATFORM_ID } from '@angular/core';

export type Theme = 'dark' | 'light';

@Injectable({
  providedIn: 'root',
})
export class SettingsManager {
  private readonly isBrowser: boolean;

  theme = signal<Theme>('dark');

  constructor(@Inject(PLATFORM_ID) platformId: object) {
    this.isBrowser = isPlatformBrowser(platformId);

    if (this.isBrowser) {
      const savedTheme = localStorage.getItem('mono-theme');

      if (savedTheme === 'dark' || savedTheme === 'light') {
        this.theme.set(savedTheme);
      }

      this.applyTheme();
    }
  }

  setTheme(theme: Theme): void {
    this.theme.set(theme);

    if (this.isBrowser) {
      localStorage.setItem('mono-theme', theme);
      this.applyTheme();
    }
  }

  private applyTheme(): void {
    document.documentElement.dataset['theme'] = this.theme();
  }
}