
import { Injectable, signal } from '@angular/core';

interface LyricsResponse {
  plainLyrics?: string | null;
  syncedLyrics?: string | null;
}

export interface SyncedLyric {
  time: number;
  text: string;
}

@Injectable({
  providedIn: 'root'
})
export class LyricsService {
  lyrics = signal('');
  syncedLines = signal<SyncedLyric[]>([]);
  isLoading = signal(false);
  error = signal('');

  async loadLyrics(artist: string | undefined, title: string) {
    this.lyrics.set('');
    this.syncedLines.set([]);
    this.error.set('');

    if (!artist) {
      this.error.set('Artist information is missing.');
      return;
    }

    this.isLoading.set(true);

    try {
      const params = new URLSearchParams({
        track_name: title,
        artist_name: artist
      });

      const response = await fetch(
        `https://lrclib.net/api/get?${params.toString()}`
      );

      if (!response.ok) {
        throw new Error('Lyrics not found.');
      }

      const data = await response.json() as LyricsResponse;

      if (data.syncedLyrics) {
        const lines = this.parseSyncedLyrics(data.syncedLyrics);

        this.syncedLines.set(lines);
        this.lyrics.set(lines.map(line => line.text).join('\n'));
      } else if (data.plainLyrics) {
        this.lyrics.set(data.plainLyrics);
      } else {
        throw new Error('Lyrics not found.');
      }
    } catch {
      this.error.set('Could not find lyrics for this song.');
    } finally {
      this.isLoading.set(false);
    }
  }

  private parseSyncedLyrics(lyrics: string): SyncedLyric[] {
    const lines: SyncedLyric[] = [];

    for (const line of lyrics.split('\n')) {
      const match = line.match(
        /^\[(\d{2}):(\d{2})(?:\.(\d{1,3}))?\](.*)$/
      );

      if (!match) continue;

      const minutes = Number(match[1]);
      const seconds = Number(match[2]);
      const milliseconds = Number((match[3] || '0').padEnd(3, '0'));

      lines.push({
        time: minutes * 60 + seconds + milliseconds / 1000,
        text: match[4].trim()
      });
    }

    return lines.sort((a, b) => a.time - b.time);
  }
}
