
import { Component, inject, signal, effect, PLATFORM_ID } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { ActivatedRoute } from '@angular/router';
import { Layout } from '../layout/layout';
import { SongStorageService, StoredSong } from '../library/song-storage.service';
import { MusicPlayerService } from '../music-player/music-player';
import { DatePipe } from '@angular/common';
import { toSignal } from '@angular/core/rxjs-interop';
import { map } from 'rxjs';

@Component({
  imports: [DatePipe],
  selector: 'app-playlist',
  styleUrl: './playlist.css',
  templateUrl: './playlist.html',
})
export class Playlist {
  private route = inject(ActivatedRoute);
  private layout = inject(Layout);
  private songStorage = inject(SongStorageService);
  private platformId = inject(PLATFORM_ID);

  public musicPlayer = inject(MusicPlayerService);

  songs = signal<StoredSong[]>([]);
  playlistName = signal('');

  constructor() {
  effect(() => {
    const id = this.playlistId();
    const playlist = this.layout.playlists().find(item => item.id === id);

    this.playlistName.set(playlist?.name ?? 'Playlist not found');

    if (isPlatformBrowser(this.platformId) && playlist) {
      this.loadSongs(playlist.songIds);
    } else {
      this.songs.set([]);
    }
  });
}

  private playlistId = toSignal(
    this.route.paramMap.pipe(
      map(params => params.get('id'))
    ),
    { initialValue: this.route.snapshot.paramMap.get('id') }
  );

  async loadSongs(ids: string[]) {
    const allSongs = await this.songStorage.getSongs();

    this.songs.set(
      ids
        .map(id => allSongs.find(song => song.id === id))
        .filter((song): song is StoredSong => song !== undefined)
    );
  }

  playSong(song: StoredSong) {
    this.musicPlayer.setPlaylist(this.songs(), song);
  }

  removeSong(songId: string) {
    const playlistId = this.route.snapshot.paramMap.get('id');

    if (!playlistId) return;

    this.layout.playlists.update(playlists =>
      playlists.map(playlist =>
        playlist.id === playlistId
          ? {
            ...playlist,
            songIds: playlist.songIds.filter(id => id !== songId)
          }
          : playlist
      )
    );
  }
}
