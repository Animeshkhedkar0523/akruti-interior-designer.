/// <reference lib="webworker" />
import { createFile, DataStream, Endianness, MP4BoxBuffer } from 'mp4box';
import type { FilmKey } from './frameCache';

export interface DecodeRequest {
  film: FilmKey;
  url: string;
  width: number;
  height: number;
}

export type WorkerMessage =
  | { type: 'meta'; film: FilmKey; n: number; fps: number }
  | { type: 'frame'; film: FilmKey; i: number; blob: Blob }
  | { type: 'done'; film: FilmKey; count: number }
  | { type: 'error'; film: FilmKey; message: string };

interface MP4TrackInfo {
  id: number;
  codec: string;
  nb_samples: number;
  duration: number;
  timescale: number;
  video?: { width: number; height: number };
}

interface MP4Sample {
  is_sync: boolean;
  cts: number;
  duration: number;
  timescale: number;
  data?: ArrayBufferLike | Uint8Array;
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function extractAvcDescription(mp4: any, trackId: number): Uint8Array | undefined {
  const trak = mp4.getTrackById?.(trackId);
  const entry = trak?.mdia?.minf?.stbl?.stsd?.entries?.[0];
  if (!entry) return undefined;
  const box = entry.avcC || entry.hvcC || entry.vpcC || entry.av1C;
  if (!box) return undefined;
  const stream = new DataStream(undefined, 0, Endianness.BIG_ENDIAN);
  box.write(stream);
  const pos = stream.getPosition();
  if (pos <= 8) return undefined;
  return new Uint8Array(stream.buffer, 8, pos - 8);
}

async function decodeFilm({ film, url, width, height }: DecodeRequest) {
  if (typeof VideoDecoder === 'undefined' || typeof OffscreenCanvas === 'undefined') {
    self.postMessage({
      type: 'error',
      film,
      message: 'VideoDecoder or OffscreenCanvas unavailable',
    } satisfies WorkerMessage);
    return;
  }

  let response: Response;
  try {
    response = await fetch(url);
  } catch (err) {
    self.postMessage({
      type: 'error',
      film,
      message: err instanceof Error ? err.message : 'Network error',
    } satisfies WorkerMessage);
    return;
  }

  if (!response.ok) {
    self.postMessage({
      type: 'error',
      film,
      message: `HTTP ${response.status} for ${url}`,
    } satisfies WorkerMessage);
    return;
  }

  const contentType = response.headers.get('content-type') || '';
  if (contentType.includes('text/html')) {
    // Vite SPA fallback returned index.html because the MP4 file is not present yet
    self.postMessage({
      type: 'error',
      film,
      message: `Missing MP4 file: ${url}`,
    } satisfies WorkerMessage);
    return;
  }

  const buffer = await response.arrayBuffer();
  const canvas = new OffscreenCanvas(width, height);
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    self.postMessage({
      type: 'error',
      film,
      message: 'Could not create OffscreenCanvas 2D context',
    } satisfies WorkerMessage);
    return;
  }

  const mp4 = createFile();
  let frameIndex = 0;
  let extractedCount = 0;
  let flushed = false;
  let encodeChain: Promise<void> = Promise.resolve();
  let expectedSamples = 0;
  let decoder: VideoDecoder | null = null;
  let decoderFailed = false;

  const donePromise = new Promise<void>((resolve, reject) => {
    mp4.onError = (_module: string, message: string) => {
      decoderFailed = true;
      reject(new Error(message || 'MP4Box parse error'));
    };

    mp4.onReady = (info: { videoTracks?: MP4TrackInfo[] }) => {
      const track = info.videoTracks?.[0];
      if (!track) {
        decoderFailed = true;
        reject(new Error('No video track found in MP4'));
        return;
      }

      expectedSamples = track.nb_samples || 0;
      const durationSec = track.timescale ? track.duration / track.timescale : 0;
      const fps =
        durationSec > 0 && expectedSamples > 0
          ? Math.round(expectedSamples / durationSec)
          : 25;

      self.postMessage({
        type: 'meta',
        film,
        n: expectedSamples,
        fps,
      } satisfies WorkerMessage);

      const description = extractAvcDescription(mp4, track.id);

      decoder = new VideoDecoder({
        output: (videoFrame) => {
          const currentIdx = frameIndex++;
          encodeChain = encodeChain
            .then(async () => {
              ctx.drawImage(videoFrame, 0, 0, width, height);
              videoFrame.close();
              const blob = await canvas.convertToBlob({
                type: 'image/jpeg',
                quality: 0.86,
              });
              self.postMessage({
                type: 'frame',
                film,
                i: currentIdx,
                blob,
              } satisfies WorkerMessage);
            })
            .catch((err) => {
              try {
                videoFrame.close();
              } catch {
                // ignore
              }
              decoderFailed = true;
              reject(err);
            });
        },
        error: (err) => {
          decoderFailed = true;
          reject(err);
        },
      });

      const config: VideoDecoderConfig = {
        codec: track.codec,
        codedWidth: track.video?.width,
        codedHeight: track.video?.height,
        optimizeForLatency: false,
      };
      if (description) {
        config.description = description;
      }

      try {
        decoder.configure(config);
      } catch (err) {
        decoderFailed = true;
        reject(err);
        return;
      }

      mp4.setExtractionOptions(track.id, null, { nbSamples: 1e6 });
      mp4.start();
    };

    mp4.onSamples = (_id: number, _user: unknown, samples: MP4Sample[]) => {
      if (!decoder || decoderFailed) return;
      for (const sample of samples) {
        if (!sample.data) continue;
        const data =
          sample.data instanceof Uint8Array
            ? sample.data
            : new Uint8Array(sample.data);
        const chunk = new EncodedVideoChunk({
          type: sample.is_sync ? 'key' : 'delta',
          timestamp: (1e6 * sample.cts) / sample.timescale,
          duration: (1e6 * sample.duration) / sample.timescale,
          data,
        });
        try {
          decoder.decode(chunk);
        } catch (err) {
          decoderFailed = true;
          reject(err);
          return;
        }
      }

      extractedCount += samples.length;
      if (flushed || (expectedSamples > 0 && extractedCount < expectedSamples)) return;
      flushed = true;

      const activeDecoder = decoder;
      activeDecoder
        .flush()
        .then(() => encodeChain)
        .then(() => {
          try {
            activeDecoder.close();
          } catch {
            // ignore
          }
          resolve();
        })
        .catch((err) => {
          decoderFailed = true;
          reject(err);
        });
    };

    try {
      const mp4Buf = MP4BoxBuffer.fromArrayBuffer(buffer, 0);
      mp4.appendBuffer(mp4Buf);
      mp4.flush();
    } catch (err) {
      decoderFailed = true;
      reject(err);
    }
  });

  try {
    await donePromise;
    self.postMessage({
      type: 'done',
      film,
      count: frameIndex || expectedSamples,
    } satisfies WorkerMessage);
  } catch (err) {
    self.postMessage({
      type: 'error',
      film,
      message: err instanceof Error ? err.message : 'Decode failed',
    } satisfies WorkerMessage);
  }
}

let queue: Promise<void> = Promise.resolve();

self.onmessage = (event: MessageEvent<DecodeRequest>) => {
  const req = event.data;
  queue = queue.then(() => decodeFilm(req));
};
