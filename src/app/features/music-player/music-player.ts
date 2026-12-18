
import { Injectable, signal, computed } from '@angular/core';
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
    shuffle = signal(false);
    repeat = signal(false);
    playlist = signal<StoredSong[]>([]);

    likedSongs = signal<string[]>(
        this.loadStoredIds('mono-liked-songs')
    );

    recentlyPlayed = signal<StoredSong[]>([]);

    private loadStoredIds(key: string): string[] {
        if (typeof localStorage === 'undefined') return [];

        try {
            const stored = localStorage.getItem(key);
            return stored ? JSON.parse(stored) as string[] : [];
        } catch {
            return [];
        }
    }

    private saveLikedSongs() {
        if (typeof localStorage !== 'undefined') {
            localStorage.setItem(
                'mono-liked-songs',
                JSON.stringify(this.likedSongs())
            );
        }
    }

    isLiked(songId: string): boolean {
        return this.likedSongs().includes(songId);
    }

    toggleLike(songId: string) {
        this.likedSongs.update(songs =>
            songs.includes(songId)
                ? songs.filter(id => id !== songId)
                : [...songs, songId]
        );

        this.saveLikedSongs();
    }

    addToRecentlyPlayed(song: StoredSong) {
        this.recentlyPlayed.update(songs => [
            song,
            ...songs.filter(item => item.id !== song.id)
        ]);
    }

    upNext = computed(() => {
        const songs = this.playlist();
        const current = this.currentSong();

        if (!current) return songs;

        const index = songs.findIndex(song => song.id === current.id);

        if (index === -1) return songs;

        return songs.slice(index + 1);
    });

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
            if (this.repeat()) {
                const current = this.currentSong();
                if (current) this.playSong(current);
                return;
            }

            if (this.shuffle()) {
                const songs = this.playlist();
                const current = this.currentSong();

                if (songs.length > 1 && current) {
                    const available = songs.filter(song => song.id !== current.id);
                    const randomSong = available[Math.floor(Math.random() * available.length)];
                    this.playSong(randomSong);
                    return;
                }
            }

            const next = this.upNext();

            if (next.length > 0) {
                this.playSong(next[0]);
            } else {
                this.isPlaying.set(false);
                this.currentTime.set(0);
            }
        });

        this.audio.addEventListener('play', () => {
            this.isPlaying.set(true);
        });

        this.audio.addEventListener('pause', () => {
            this.isPlaying.set(false);
        });
    }

    setPlaylist(songs: StoredSong[], selectedSong: StoredSong) {
        this.playlist.set(songs);
        this.playSong(selectedSong);
    }

    playSong(song: StoredSong) {
        if (!this.audio) return;

        this.releaseObjectUrl();

        this.currentObjectUrl = URL.createObjectURL(song.audio);
        this.audio.src = this.currentObjectUrl;

        this.currentSong.set(song);
        this.currentTime.set(0);

        this.addToRecentlyPlayed(song);

        this.audio.play().catch(() => {
            this.isPlaying.set(false);
        });
    }

    playFromQueue(song: StoredSong) {
        this.playSong(song);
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

    toggleShuffle() {
        this.shuffle.update(value => !value);
    }

    toggleRepeat() {
        this.repeat.update(value => !value);
    }

    private releaseObjectUrl() {
        if (this.currentObjectUrl) {
            URL.revokeObjectURL(this.currentObjectUrl);
            this.currentObjectUrl = null;
        }
    }

    nextSong() {
        const songs = this.playlist();
        const current = this.currentSong();

        if (!current || songs.length === 0) return;

        const index = songs.findIndex(song => song.id === current.id);
        const nextIndex = (index + 1) % songs.length;

        this.playSong(songs[nextIndex]);
    }

    previousSong() {
        const songs = this.playlist();
        const current = this.currentSong();

        if (!current || songs.length === 0) return;

        const index = songs.findIndex(song => song.id === current.id);
        const previousIndex = (index - 1 + songs.length) % songs.length;

        this.playSong(songs[previousIndex]);
    }
}
