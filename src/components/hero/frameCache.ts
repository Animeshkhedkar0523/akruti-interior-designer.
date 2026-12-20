export type FilmKey = 'day' | 'night';

interface FilmStore {
  blobs: (Blob | undefined)[];
  bitmaps: Map<number, ImageBitmap>;
  pending: Set<number>;
  count: number;
  fps: number;
  ready: boolean;
  failed: boolean;
  done: boolean;
}

function createEmptyStore(defaultFps: number): FilmStore {
  return {
    blobs: [],
    bitmaps: new Map(),
    pending: new Set(),
    count: 0,
    fps: defaultFps,
    ready: false,
    failed: false,
    done: false,
  };
}

export class FilmFrameCache {
  private maxBitmaps: number;
  private stores: Record<FilmKey, FilmStore>;
  private onReadyCallback?: () => void;

  constructor(maxBitmaps: number, defaultFps = 25, onReady?: () => void) {
    this.maxBitmaps = maxBitmaps;
    this.onReadyCallback = onReady;
    this.stores = {
      day: createEmptyStore(defaultFps),
      night: createEmptyStore(defaultFps),
    };
  }

  setMeta(film: FilmKey, count: number, fps: number) {
    const store = this.stores[film];
    store.count = count;
    store.fps = fps > 0 ? fps : store.fps;
    store.blobs = new Array<Blob | undefined>(count);
    store.failed = false;
  }

  putBlob(film: FilmKey, index: number, blob: Blob) {
    const store = this.stores[film];
    store.blobs[index] = blob;
    if (!store.ready) {
      store.ready = true;
      this.onReadyCallback?.();
    }
  }

  markDone(film: FilmKey) {
    this.stores[film].done = true;
  }

  markFailed(film: FilmKey) {
    this.stores[film].failed = true;
  }

  isReady(film: FilmKey): boolean {
    return this.stores[film].ready && !this.stores[film].failed;
  }

  getCount(film: FilmKey): number {
    return this.stores[film].count;
  }

  getFps(film: FilmKey): number {
    return this.stores[film].fps;
  }

  getDecodedCount(film: FilmKey): number {
    const store = this.stores[film];
    let c = 0;
    for (let i = 0; i < store.blobs.length; i++) {
      if (store.blobs[i]) c++;
    }
    return c;
  }

  /**
   * Returns an already-decoded ImageBitmap if cached, or the nearest cached neighbor
   * so scrubbing never flashes blank while a frame finishes decoding.
   */
  getBitmap(film: FilmKey, index: number): ImageBitmap | null {
    const store = this.stores[film];
    const clamped = this.clampIndex(store, index);
    if (clamped < 0) return null;
    const direct = store.bitmaps.get(clamped);
    if (direct) return direct;

    // Fallback to nearest already-decoded bitmap
    let best: ImageBitmap | null = null;
    let bestDist = Infinity;
    for (const [k, bmp] of store.bitmaps) {
      const d = Math.abs(k - clamped);
      if (d < bestDist) {
        bestDist = d;
        best = bmp;
      }
    }
    return best;
  }

  /**
   * Requests decoding for i0-2 .. i0+6 ordered in scroll direction.
   */
  prefetch(film: FilmKey, centerIndex: number, direction: 1 | -1) {
    const store = this.stores[film];
    if (!store.ready || store.blobs.length === 0) return;

    const offsets =
      direction >= 0 ? [0, 1, 2, 3, 4, 5, 6, -1, -2] : [0, -1, -2, 1, 2, 3, 4, 5, 6];

    for (const off of offsets) {
      const idx = this.clampIndex(store, centerIndex + off);
      if (idx < 0) continue;
      if (store.bitmaps.has(idx) || store.pending.has(idx)) continue;
      const blob = store.blobs[idx];
      if (!blob) continue;

      store.pending.add(idx);
      createImageBitmap(blob)
        .then((bmp) => {
          store.pending.delete(idx);
          if (store.bitmaps.has(idx)) {
            bmp.close();
            return;
          }
          store.bitmaps.set(idx, bmp);
          this.evictIfNeeded(store, centerIndex);
          this.onReadyCallback?.();
        })
        .catch(() => {
          store.pending.delete(idx);
        });
    }
  }

  private clampIndex(store: FilmStore, index: number): number {
    const len = store.blobs.length;
    if (len === 0) return -1;
    if (index < 0) return 0;
    if (index >= len) return len - 1;
    return index;
  }

  /**
   * LRU eviction: closes and drops the bitmap farthest from the current frame index.
   */
  private evictIfNeeded(store: FilmStore, currentIndex: number) {
    while (store.bitmaps.size > this.maxBitmaps) {
      let farthestKey = -1;
      let farthestDist = -1;
      for (const key of store.bitmaps.keys()) {
        const dist = Math.abs(key - currentIndex);
        if (dist > farthestDist) {
          farthestDist = dist;
          farthestKey = key;
        }
      }
      if (farthestKey < 0) break;
      const bmp = store.bitmaps.get(farthestKey);
      bmp?.close();
      store.bitmaps.delete(farthestKey);
    }
  }

  dispose() {
    (['day', 'night'] as const).forEach((film) => {
      const store = this.stores[film];
      for (const bmp of store.bitmaps.values()) {
        bmp.close();
      }
      store.bitmaps.clear();
      store.blobs = [];
      store.pending.clear();
      store.ready = false;
    });
  }
}
