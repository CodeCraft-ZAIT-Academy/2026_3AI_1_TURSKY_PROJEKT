
import { Injectable, signal } from '@angular/core';
import { StoredSong } from '../library/song-storage.service';

@Injectable({
  providedIn: 'root'
})
export class MusicPlayerService {
  private audio: HTMLAudioElement | null = null;
  private currentObjectUrl: string | null = null;

  currentSong = signal<StoredSong | null>(null);
  isPlaying = signal(false);
  currentTime = signal(0);
  duration = signal(0);
  volume = signal(0.7);

  constructor() {
    if (typeof Audio === 'undefined') return;

    this.audio = new Audio();
    this.audio.volume = this.volume();

    this.audio.addEventListener('timeupdate', () => {
      this.currentTime.set(this.audio?.currentTime ?? 0);
    });

    this.audio.addEventListener('loadedmetadata', () => {
      this.duration.set(this.audio?.duration || 0);
    });

    this.audio.addEventListener('ended', () => {
      this.isPlaying.set(false);
      this.currentTime.set(0);
    });

    this.audio.addEventListener('play', () => {
      this.isPlaying.set(true);
    });

    this.audio.addEventListener('pause', () => {
      this.isPlaying.set(false);
    });
  }

  playSong(song: StoredSong) {
    if (!this.audio) return;

    this.releaseObjectUrl();

    this.currentObjectUrl = URL.createObjectURL(song.audio);
    this.audio.src = this.currentObjectUrl;

    this.currentSong.set(song);
    this.currentTime.set(0);

    this.audio.play().catch(() => {
      this.isPlaying.set(false);
    });
  }

  togglePlay() {
    if (!this.audio || !this.currentSong()) return;

    if (this.audio.paused) {
      this.audio.play().catch(() => this.isPlaying.set(false));
    } else {
      this.audio.pause();
    }
  }

  seek(time: number) {
    if (!this.audio || !Number.isFinite(this.audio.duration)) return;

    this.audio.currentTime = Math.max(
      0,
      Math.min(time, this.audio.duration)
    );
  }

  setVolume(value: number) {
    const safeValue = Math.max(0, Math.min(1, value));

    this.volume.set(safeValue);

    if (this.audio) {
      this.audio.volume = safeValue;
    }
  }

  private releaseObjectUrl() {
    if (this.currentObjectUrl) {
      URL.revokeObjectURL(this.currentObjectUrl);
      this.currentObjectUrl = null;
    }
  }
}
