import React, { useState } from 'react';
import { Film, Sliders, RotateCcw, CheckCircle2, AlertCircle } from 'lucide-react';
import { useCms } from '../cmsStore';
import { DEFAULT_SNAPSHOT } from '../../content/defaults';
import { ImagePickerField } from '../components/ImagePickerField';

export const HeroFilmView: React.FC = () => {
  const { draft, updateDraft, notify, user } = useCms();
  const hf = draft.heroFilm;
  const [scrubT, setScrubT] = useState(0);
  const [advancedOpen, setAdvancedOpen] = useState(false);
  const [mp4Check, setMp4Check] = useState<{ ok: boolean; msg: string } | null>(null);

  const set = <K extends keyof typeof hf>(key: K, value: (typeof hf)[K]) => {
    updateDraft((prev) => ({
      ...prev,
      heroFilm: { ...prev.heroFilm, [key]: value },
    }));
  };

  const validateMp4File = async (file: File) => {
    if (file.size > 40 * 1024 * 1024) {
      setMp4Check({ ok: false, msg: `${file.name} exceeds 40 MB limit.` });
      return;
    }
    try {
      const { createFile, MP4BoxBuffer } = await import('mp4box');
      const buf = await file.arrayBuffer();
      const mp4 = createFile();
      mp4.onReady = (info: {
        videoTracks?: { codec: string; nb_samples: number; duration: number; timescale: number; video?: { width: number; height: number } }[];
      }) => {
        const t = info.videoTracks?.[0];
        if (!t) {
          setMp4Check({ ok: false, msg: 'No video track detected.' });
          return;
        }
        const dur = t.timescale ? (t.duration / t.timescale).toFixed(2) : '?';
        const fps = t.timescale && t.duration ? Math.round((t.nb_samples * t.timescale) / t.duration) : '?';
        setMp4Check({
          ok: true,
          msg: `${file.name}: ${t.codec}, ${t.video?.width}×${t.video?.height}, ${fps} fps, ${t.nb_samples} frames (${dur}s)`,
        });
      };
      mp4.appendBuffer(MP4BoxBuffer.fromArrayBuffer(buf, 0));
      mp4.flush();
    } catch {
      setMp4Check({ ok: false, msg: 'Could not parse MP4 container. Ensure H.264 MP4.' });
    }
  };

  const activeBeats = [
    { name: 'Intro', start: 0, end: 1.6, color: '#B8925A' },
    { name: 'Sign A', start: 0.8, end: 2.7, color: '#8C9A84' },
    { name: 'Sign B', start: 2.5, end: 4.4, color: '#8C9A84' },
    { name: 'Wall', start: 4.9, end: 8.2, color: '#9C7844' },
    { name: 'Kitchen Card', start: 5.3, end: 6.6, color: '#D4AF72' },
    { name: 'Project Fan', start: 6.4, end: 8.0, color: '#B8925A' },
    { name: 'Overview', start: 8.9, end: 11.0, color: '#6B625A' },
  ];

  const currentLabels = activeBeats
    .filter((b) => scrubT >= b.start && scrubT <= b.end)
    .map((b) => b.name);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-serif-display text-4xl font-medium text-[var(--text)]">
            Hero Film Editor
          </h1>
          <p className="text-sm text-[var(--text-secondary)] mt-1">
            Control the scroll-driven Day/Night camera reel, beat texts, plan cards, and timings.
          </p>
        </div>
        <select
          value={hf.mode}
          onChange={(e) => set('mode', e.target.value as 'film' | '3d')}
          className="px-4 py-2 rounded-lg border border-[var(--border)] bg-[var(--surface-elevated)] text-sm font-medium"
        >
          <option value="film">Mode: Scroll Film (Recommended)</option>
          <option value="3d">Mode: 3D Living Room</option>
        </select>
      </div>

      {/* Beat Timeline Scrubber */}
      <div className="rounded-xl border border-[var(--border)] bg-[var(--surface-elevated)] p-6 space-y-4">
        <div className="flex items-center justify-between text-xs uppercase tracking-wider text-[var(--text-secondary)]">
          <span className="flex items-center gap-2 font-semibold">
            <Film className="w-4 h-4 text-[var(--accent-text)]" />
            Beat Timeline Scrubber
          </span>
          <span className="font-mono text-[var(--text)]">
            T = {scrubT.toFixed(1)}s / {hf.reelDuration}s
          </span>
        </div>

        <input
          type="range"
          min={0}
          max={hf.reelDuration}
          step={0.1}
          value={scrubT}
          onChange={(e) => setScrubT(Number(e.target.value))}
          className="w-full accent-[var(--accent)]"
        />

        <div className="space-y-1.5">
          {activeBeats.map((b) => (
            <div key={b.name} className="flex items-center gap-3 text-xs">
              <span className="w-24 text-[var(--text-secondary)] shrink-0">{b.name}</span>
              <div className="flex-1 h-2.5 rounded-full bg-[var(--surface)] relative overflow-hidden">
                <div
                  className="absolute top-0 bottom-0 rounded-full opacity-85"
                  style={{
                    left: `${(b.start / hf.reelDuration) * 100}%`,
                    width: `${((b.end - b.start) / hf.reelDuration) * 100}%`,
                    backgroundColor: b.color,
                  }}
                />
              </div>
              <span className="w-16 text-right font-mono text-[0.68rem] text-[var(--text-secondary)]">
                {b.start}–{b.end}s
              </span>
            </div>
          ))}
        </div>

        <p className="text-xs text-[var(--text-secondary)]">
          Active beats at <strong>{scrubT.toFixed(1)}s</strong>:{' '}
          <span className="text-[var(--accent-text)] font-medium">
            {currentLabels.length > 0 ? currentLabels.join(', ') : 'Camera transition'}
          </span>
        </p>
      </div>

      {/* MP4 Validator */}
      <div className="rounded-xl border border-[var(--border)] bg-[var(--surface-elevated)] p-6 space-y-4">
        <h2 className="font-serif-display text-2xl text-[var(--text)]">
          Film &amp; Plate Assets
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <label className="block space-y-1">
            <span className="text-xs uppercase tracking-wider text-[var(--text-secondary)]">
              Day Film URL (1920×1080, 25fps H.264)
            </span>
            <input
              type="text"
              value={hf.day}
              onChange={(e) => set('day', e.target.value)}
              className="w-full px-3 py-2 rounded-lg border border-[var(--border)] bg-[var(--bg)] text-sm font-mono"
            />
          </label>
          <label className="block space-y-1">
            <span className="text-xs uppercase tracking-wider text-[var(--text-secondary)]">
              Night Film URL (matching frame count)
            </span>
            <input
              type="text"
              value={hf.night}
              onChange={(e) => set('night', e.target.value)}
              className="w-full px-3 py-2 rounded-lg border border-[var(--border)] bg-[var(--bg)] text-sm font-mono"
            />
          </label>
          <ImagePickerField
            label="Day Hero Plate"
            value={hf.plateDay}
            onChange={(url) => set('plateDay', url)}
          />
          <ImagePickerField
            label="Night Hero Plate"
            value={hf.plateNight}
            onChange={(url) => set('plateNight', url)}
          />
        </div>

        <div className="pt-2">
          <label className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-[var(--border)] hover:border-[var(--accent)] text-xs font-semibold uppercase tracking-wider cursor-pointer">
            Validate Local MP4 File (mp4box)
            <input
              type="file"
              accept="video/mp4"
              className="hidden"
              onChange={(e) => {
                const f = e.target.files?.[0];
                if (f) validateMp4File(f);
              }}
            />
          </label>
          {mp4Check && (
            <p
              className={`mt-2.5 text-xs flex items-center gap-2 ${
                mp4Check.ok ? 'text-[var(--sage-text)]' : 'text-red-500'
              }`}
            >
              {mp4Check.ok ? (
                <CheckCircle2 className="w-4 h-4" />
              ) : (
                <AlertCircle className="w-4 h-4" />
              )}
              {mp4Check.msg}
            </p>
          )}
        </div>
      </div>

      {/* Beat Texts */}
      <div className="rounded-xl border border-[var(--border)] bg-[var(--surface-elevated)] p-6 space-y-5">
        <h2 className="font-serif-display text-2xl text-[var(--text)]">Beat Copy &amp; Labels</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <label className="block space-y-1">
            <span className="text-xs uppercase tracking-wider text-[var(--text-secondary)]">
              Intro H1 Headline
            </span>
            <input
              type="text"
              value={hf.introH1}
              onChange={(e) => set('introH1', e.target.value)}
              className="w-full px-3 py-2 rounded-lg border border-[var(--border)] bg-[var(--bg)] text-sm"
            />
          </label>
          <label className="block space-y-1">
            <span className="text-xs uppercase tracking-wider text-[var(--text-secondary)]">
              Intro Pill
            </span>
            <input
              type="text"
              value={hf.introPill}
              onChange={(e) => set('introPill', e.target.value)}
              className="w-full px-3 py-2 rounded-lg border border-[var(--border)] bg-[var(--bg)] text-sm"
            />
          </label>
          <label className="block space-y-1 md:col-span-2">
            <span className="text-xs uppercase tracking-wider text-[var(--text-secondary)]">
              Intro Description
            </span>
            <textarea
              rows={2}
              value={hf.introDescription}
              onChange={(e) => set('introDescription', e.target.value)}
              className="w-full px-3 py-2 rounded-lg border border-[var(--border)] bg-[var(--bg)] text-sm"
            />
          </label>
          <label className="block space-y-1">
            <span className="text-xs uppercase tracking-wider text-[var(--text-secondary)]">
              Sign A Text
            </span>
            <input
              type="text"
              value={hf.signAText}
              onChange={(e) => set('signAText', e.target.value)}
              className="w-full px-3 py-2 rounded-lg border border-[var(--border)] bg-[var(--bg)] text-sm"
            />
          </label>
          <label className="block space-y-1">
            <span className="text-xs uppercase tracking-wider text-[var(--text-secondary)]">
              Sign B Text
            </span>
            <input
              type="text"
              value={hf.signBText}
              onChange={(e) => set('signBText', e.target.value)}
              className="w-full px-3 py-2 rounded-lg border border-[var(--border)] bg-[var(--bg)] text-sm"
            />
          </label>
          <label className="block space-y-1">
            <span className="text-xs uppercase tracking-wider text-[var(--text-secondary)]">
              Wall Slogan
            </span>
            <input
              type="text"
              value={hf.wallText}
              onChange={(e) => set('wallText', e.target.value)}
              className="w-full px-3 py-2 rounded-lg border border-[var(--border)] bg-[var(--bg)] text-sm"
            />
          </label>
          <label className="block space-y-1">
            <span className="text-xs uppercase tracking-wider text-[var(--text-secondary)]">
              Skip Intro Label
            </span>
            <input
              type="text"
              value={hf.skipLabel}
              onChange={(e) => set('skipLabel', e.target.value)}
              className="w-full px-3 py-2 rounded-lg border border-[var(--border)] bg-[var(--bg)] text-sm"
            />
          </label>
        </div>
      </div>

      {/* Advanced Timings (Owner/Admin only) */}
      {(user?.role === 'owner' || user?.role === 'admin') && (
        <div className="rounded-xl border border-[var(--border)] bg-[var(--surface-elevated)] overflow-hidden">
          <button
            type="button"
            onClick={() => setAdvancedOpen((v) => !v)}
            className="w-full px-6 py-4 flex items-center justify-between text-left cursor-pointer"
          >
            <span className="flex items-center gap-2 font-serif-display text-2xl text-[var(--text)]">
              <Sliders className="w-4 h-4 text-[var(--accent-text)]" />
              Advanced Reel Timings (KEYS, TURN_WINDOW, VP)
            </span>
            <span className="text-xs uppercase tracking-wider text-[var(--text-secondary)]">
              {advancedOpen ? 'Collapse' : 'Expand'}
            </span>
          </button>

          {advancedOpen && (
            <div className="px-6 pb-6 pt-2 border-t border-[var(--border)] space-y-4">
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <label className="space-y-1">
                  <span className="text-xs text-[var(--text-secondary)]">Reel Length (s)</span>
                  <input
                    type="number"
                    value={hf.reelDuration}
                    onChange={(e) => set('reelDuration', Number(e.target.value))}
                    className="w-full px-3 py-2 rounded-lg border border-[var(--border)] bg-[var(--bg)] text-sm"
                  />
                </label>
                <label className="space-y-1">
                  <span className="text-xs text-[var(--text-secondary)]">Turn Start (s)</span>
                  <input
                    type="number"
                    step={0.1}
                    value={hf.turnStart}
                    onChange={(e) => set('turnStart', Number(e.target.value))}
                    className="w-full px-3 py-2 rounded-lg border border-[var(--border)] bg-[var(--bg)] text-sm"
                  />
                </label>
                <label className="space-y-1">
                  <span className="text-xs text-[var(--text-secondary)]">Turn End (s)</span>
                  <input
                    type="number"
                    step={0.1}
                    value={hf.turnEnd}
                    onChange={(e) => set('turnEnd', Number(e.target.value))}
                    className="w-full px-3 py-2 rounded-lg border border-[var(--border)] bg-[var(--bg)] text-sm"
                  />
                </label>
                <label className="space-y-1">
                  <span className="text-xs text-[var(--text-secondary)]">Turn Shift X</span>
                  <input
                    type="number"
                    value={hf.turnShiftX}
                    onChange={(e) => set('turnShiftX', Number(e.target.value))}
                    className="w-full px-3 py-2 rounded-lg border border-[var(--border)] bg-[var(--bg)] text-sm"
                  />
                </label>
              </div>
              <button
                type="button"
                onClick={() => {
                  updateDraft((prev) => ({
                    ...prev,
                    heroFilm: {
                      ...prev.heroFilm,
                      keys: DEFAULT_SNAPSHOT.heroFilm.keys,
                      turnStart: DEFAULT_SNAPSHOT.heroFilm.turnStart,
                      turnEnd: DEFAULT_SNAPSHOT.heroFilm.turnEnd,
                      turnShiftX: DEFAULT_SNAPSHOT.heroFilm.turnShiftX,
                      reelDuration: DEFAULT_SNAPSHOT.heroFilm.reelDuration,
                    },
                  }));
                  notify('info', 'Reset timings to defaults.');
                }}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg border border-[var(--border)] hover:border-[var(--accent)] text-xs font-semibold cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                Reset Timings to Defaults
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
