
import { Component, effect, signal, PLATFORM_ID, inject } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { MusicPlayerService } from '../music-player/music-player';
import { DecimalPipe } from '@angular/common';


interface Playlist {
  id: string;
  name: string;
  songIds: string[];
}

@Component({
  imports: [
    RouterLink,
    RouterLinkActive,
    RouterOutlet,
    FormsModule,
    DecimalPipe,

  ],
  selector: 'app-layout',
  styleUrl: './layout.css',
  templateUrl: './layout.html',
})
export class Layout {
  private platformId = inject(PLATFORM_ID);

  playlists = signal<Playlist[]>([]);
  showLyrics = signal(false);
  contextMenu = signal<{ playlistId: string; x: number; y: number } | null>(null);

  showEditPlaylistForm = signal(false);
  editingPlaylistId = '';
  editingPlaylistName = '';
  showPlaylistForm = signal(false);
  newPlaylistName = '';

  constructor(public musicPlayer: MusicPlayerService) {
    if (isPlatformBrowser(this.platformId)) {
      const saved = localStorage.getItem('mono-playlists');

      if (saved) {
        try {
          this.playlists.set(JSON.parse(saved));
        } catch {
          this.playlists.set([]);
        }
      }

      effect(() => {
        localStorage.setItem(
          'mono-playlists',
          JSON.stringify(this.playlists())
        );
      });
    }
  }

  openContextMenu(event: MouseEvent, playlistId: string) {
    event.preventDefault();

    this.contextMenu.set({
      playlistId,
      x: event.clientX,
      y: event.clientY
    });
  }

  closeContextMenu() {
    this.contextMenu.set(null);
  }

  openEditPlaylist(playlistId: string) {
    const playlist = this.playlists().find(item => item.id === playlistId);

    if (!playlist) return;

    this.editingPlaylistId = playlistId;
    this.editingPlaylistName = playlist.name;
    this.showEditPlaylistForm.set(true);
    this.closeContextMenu();
  }

  savePlaylistName() {
    const name = this.editingPlaylistName.trim();

    if (!name) return;

    this.playlists.update(playlists =>
      playlists.map(playlist =>
        playlist.id === this.editingPlaylistId
          ? { ...playlist, name }
          : playlist
      )
    );

    this.showEditPlaylistForm.set(false);
  }

  openPlaylistForm() {
    this.newPlaylistName = '';
    this.showPlaylistForm.set(true);
  }

  closePlaylistForm() {
    this.showPlaylistForm.set(false);
  }

  createPlaylist() {
    const name = this.newPlaylistName.trim();

    if (!name) return;

    this.playlists.update(current => [
      ...current,
      {
        id: crypto.randomUUID(),
        name,
        songIds: []
      }
    ]);

    this.closePlaylistForm();
  }

  deletePlaylist(id: string) {
    this.playlists.update(current =>
      current.filter(playlist => playlist.id !== id)
    );
  }

  toggleLyrics() {
  this.showLyrics.update(value => !value);
}
}
