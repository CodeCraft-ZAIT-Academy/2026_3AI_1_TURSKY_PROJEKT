
import { Component, OnInit, signal, computed } from '@angular/core';
import { StoredSong, SongStorageService } from './song-storage.service';
import { DatePipe } from '@angular/common';
import { MusicPlayerService } from '../music-player/music-player';
import { Layout } from '../layout/layout';
import jsmediatags from 'jsmediatags';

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
  selectedSong = signal<StoredSong | null>(null);
  showPlaylistPicker = signal(false);
  searchQuery = signal('');

  constructor(
    public songStorage: SongStorageService,
    public musicPlayer: MusicPlayerService,
    public layout: Layout
  ) {}

  filteredSongs = computed(() => {
    const query = this.searchQuery().toLowerCase().trim();

    if (!query) return this.songs();

    return this.songs().filter(song =>
      song.title.toLowerCase().includes(query) ||
      song.fileName.toLowerCase().includes(query) ||
      song.artist?.toLowerCase().includes(query)
    );
  });

  async ngOnInit() {
    await this.loadSongs();
  }

  async loadSongs() {
    this.songs.set(await this.songStorage.getSongs());
  }

  private readMetadata(file: File): Promise<{ title: string; artist?: string }> {
    return new Promise(resolve => {
      const fileName = file.name.replace(/\.[^/.]+$/, '');
      const parts = fileName.split(' - ');

      jsmediatags.read(file, {
        onSuccess: tag => {
          resolve({
            title: tag.tags.title || parts[1]?.trim() || fileName,
            artist: tag.tags.artist || parts[0]?.trim() || undefined
          });
        },
        onError: () => {
          resolve({
            title: parts[1]?.trim() || fileName,
            artist: parts[0]?.trim() || undefined
          });
        }
      });
    });
  }

  async importSongs(event: Event) {
    const input = event.target as HTMLInputElement;
    const files = input.files;

    if (!files) return;

    this.isImporting.set(true);
    this.errorMessage.set('');

    try {
      for (const file of Array.from(files)) {
        if (!file.type.startsWith('audio/')) continue;

        const metadata = await this.readMetadata(file);

        const song: StoredSong = {
          id: crypto.randomUUID(),
          title: metadata.title,
          artist: metadata.artist,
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

  openPlaylistPicker(song: StoredSong) {
    this.selectedSong.set(song);
    this.showPlaylistPicker.set(true);
  }

  closePlaylistPicker() {
    this.showPlaylistPicker.set(false);
    this.selectedSong.set(null);
  }

  addToPlaylist(playlistId: string) {
    const song = this.selectedSong();

    if (!song) return;

    this.layout.playlists.update(playlists =>
      playlists.map(playlist =>
        playlist.id === playlistId && !playlist.songIds.includes(song.id)
          ? { ...playlist, songIds: [...playlist.songIds, song.id] }
          : playlist
      )
    );

    this.closePlaylistPicker();
  }
}
