
import { Injectable } from '@angular/core';

export interface StoredSong {
  id: string;
  title: string;
  artist?: string;
  fileName: string;
  dateAdded: string;
  duration: number;
  audio: Blob;
}

@Injectable({
  providedIn: 'root'
})
export class SongStorageService {
  private databaseName = 'mono-music';
  private storeName = 'songs';

  private openDatabase(): Promise<IDBDatabase> {
    return new Promise((resolve, reject) => {
      const request = indexedDB.open(this.databaseName, 1);

      request.onupgradeneeded = () => {
        const database = request.result;

        if (!database.objectStoreNames.contains(this.storeName)) {
          database.createObjectStore(this.storeName, {
            keyPath: 'id'
          });
        }
      };

      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });
  }

  async getSongs(): Promise<StoredSong[]> {
    const database = await this.openDatabase();

    return new Promise((resolve, reject) => {
      const transaction = database.transaction(this.storeName, 'readonly');
      const request = transaction.objectStore(this.storeName).getAll();

      request.onsuccess = () => resolve(request.result as StoredSong[]);
      request.onerror = () => reject(request.error);
    });
  }

  async saveSong(song: StoredSong): Promise<void> {
    const database = await this.openDatabase();

    return new Promise((resolve, reject) => {
      const transaction = database.transaction(this.storeName, 'readwrite');

      transaction.objectStore(this.storeName).put(song);

      transaction.oncomplete = () => resolve();
      transaction.onerror = () => reject(transaction.error);
      transaction.onabort = () => reject(transaction.error);
    });
  }
  async deleteSong(id: string): Promise<void> {
  const database = await this.openDatabase();

  return new Promise((resolve, reject) => {
    const transaction = database.transaction(this.storeName, 'readwrite');

    transaction.objectStore(this.storeName).delete(id);

    transaction.oncomplete = () => resolve();
    transaction.onerror = () => reject(transaction.error);
  });
}
}
