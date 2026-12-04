
import { Component, OnInit, signal } from '@angular/core';
import { StoredSong, SongStorageService } from './song-storage.service';
import { DatePipe } from '@angular/common';
import { MusicPlayerService } from '../music-player/music-player';

@Component({
  imports: [DatePipe],
  selector: 'app-library',
  styleUrl: './library.css',
  templateUrl: './library.html',
})
export class Library implements OnInit {
  songs = signal<StoredSong[]>([]);
  isImporting = signal(false);
  errorMessage = signal('');

  constructor(
  private songStorage: SongStorageService,
  public musicPlayer: MusicPlayerService
) {}

  async ngOnInit() {
    await this.loadSongs();
  }

  async loadSongs() {
    this.songs.set(await this.songStorage.getSongs());
  }

  async importSongs(event: Event) {
    const input = event.target as HTMLInputElement;
    const files = input.files;

    if (!files) return;

    this.isImporting.set(true);
    this.errorMessage.set('');

  
    

    try {
      for (const file of Array.from(files)) {
        if (!file.type.startsWith('audio/')) {
          continue;
        }

        const song: StoredSong = {
          id: crypto.randomUUID(),
          title: file.name.replace(/\.[^/.]+$/, ''),
          fileName: file.name,
          dateAdded: new Date().toISOString(),
          duration: 0,
          audio: file
        };

        await this.songStorage.saveSong(song);
      }

      await this.loadSongs();
    } catch {
      this.errorMessage.set('Could not import your music files.');
    } finally {
      this.isImporting.set(false);
      input.value = '';
    }
  }

  async deleteSong(id: string) {
  const confirmed = confirm('Delete this song permanently?');

  if (!confirmed) return;

  try {
    await this.songStorage.deleteSong(id);
    await this.loadSongs();
  } catch {
    this.errorMessage.set('Could not delete this song.');
  }
}

playSong(song: StoredSong) {
  this.musicPlayer.setPlaylist(this.songs(), song);
}
}
