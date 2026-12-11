import { Component, inject } from '@angular/core';
import { SettingsManager, Theme } from './settings-manager';

@Component({
  imports: [],
  selector: 'app-settings',
  styleUrl: './settings.css',
  templateUrl: './settings.html',
})
export class Settings {
  settings = inject(SettingsManager);

  changeTheme(event: Event): void {
    const select = event.target as HTMLSelectElement;
    this.settings.setTheme(select.value as Theme);
  }
}