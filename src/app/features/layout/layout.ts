
import {
  Component,
  effect,
  signal,
  computed,
  PLATFORM_ID,
  inject,
  ElementRef,
  ViewChild,
  ViewChildren,
  QueryList
} from '@angular/core';

import { isPlatformBrowser, DecimalPipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { MusicPlayerService } from '../music-player/music-player';
import { LyricsService } from '../music-player/lyrics.service';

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
    DecimalPipe
  ],
  selector: 'app-layout',
  styleUrl: './layout.css',
  templateUrl: './layout.html',
})
export class Layout {
  private platformId = inject(PLATFORM_ID);

  playlists = signal<Playlist[]>([]);
  showLyrics = signal(false);
  lyricsMinimized = signal(false);

  @ViewChild('lyricsContainer')
  lyricsContainer?: ElementRef<HTMLElement>;

  @ViewChildren('lyricElement')
  lyricElements?: QueryList<ElementRef<HTMLElement>>;

  contextMenu = signal<{ playlistId: string; x: number; y: number } | null>(null);

  showEditPlaylistForm = signal(false);
  editingPlaylistId = '';
  editingPlaylistName = '';
  showPlaylistForm = signal(false);
  newPlaylistName = '';

  constructor(
    public musicPlayer: MusicPlayerService,
    public lyricsService: LyricsService
  ) {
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

      effect(() => {
        const song = this.musicPlayer.currentSong();

        if (song) {
          void this.lyricsService.loadLyrics(song.artist, song.title);
        } else {
          this.lyricsService.lyrics.set('');
          this.lyricsService.syncedLines.set([]);
          this.lyricsService.error.set('');
        }
      });

      // Automatically scroll only inside the lyrics panel
      effect(() => {
        const index = this.activeLyricIndex();
        const minimized = this.lyricsMinimized();

        if (index < 0 || minimized) return;

        requestAnimationFrame(() => {
          const container = this.lyricsContainer?.nativeElement;
          const element = this.lyricElements?.get(index)?.nativeElement;

          if (!container || !element) return;

          const elementPosition =
            element.getBoundingClientRect().top -
            container.getBoundingClientRect().top +
            container.scrollTop;

          container.scrollTo({
            top: elementPosition -
              container.clientHeight / 2 +
              element.clientHeight / 2,
            behavior: 'smooth'
          });
        });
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

  toggleLyricsMinimized() {
    this.lyricsMinimized.update(value => !value);
  }

  activeLyricIndex = computed(() => {
    const lines = this.lyricsService.syncedLines();
    const time = this.musicPlayer.currentTime();

    let activeIndex = -1;

    for (let i = 0; i < lines.length; i++) {
      if (time >= lines[i].time) {
        activeIndex = i;
      } else {
        break;
      }
    }

    return activeIndex;
  });
}
