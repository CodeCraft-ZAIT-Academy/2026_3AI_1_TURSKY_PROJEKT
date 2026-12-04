
import { Component, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { MusicPlayerService } from '../music-player/music-player';
import  { DecimalPipe } from '@angular/common';

interface Playlist {
  id: string;
  name: string;
}

@Component({
  imports: [
    RouterLink,
    RouterLinkActive,
    RouterOutlet,
    FormsModule,
    DecimalPipe
  ],
  selector: 'app-layout',
  styleUrl: './layout.css',
  templateUrl: './layout.html',
})
export class Layout {
  playlists = signal<Playlist[]>([]);

  showPlaylistForm = signal(false);
  newPlaylistName = '';

  constructor(public musicPlayer: MusicPlayerService) {}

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
        name
      }
    ]);

    this.closePlaylistForm();
  }

  deletePlaylist(id: string) {
    this.playlists.update(current =>
      current.filter(playlist => playlist.id !== id)
    );
  }
}
