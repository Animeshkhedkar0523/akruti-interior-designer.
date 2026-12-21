import React, { useRef, useState } from 'react';
import imageCompression from 'browser-image-compression';
import { FolderOpen, Upload, X, Check, Search } from 'lucide-react';
import { useCms } from '../cmsStore';

interface ImagePickerFieldProps {
  label: string;
  value: string;
  onChange: (nextUrl: string) => void;
  helper?: string;
  accept?: string;
  aspectClass?: string;
}

export const ImagePickerField: React.FC<ImagePickerFieldProps> = ({
  label,
  value,
  onChange,
  helper,
  accept = 'image/jpeg,image/png,image/webp,image/heic',
  aspectClass = 'aspect-[16/10]',
}) => {
  const { media, addMedia, notify } = useCms();
  const [modalOpen, setModalOpen] = useState(false);
  const [search, setSearch] = useState('');
  const [uploading, setUploading] = useState(false);
  const quickInputRef = useRef<HTMLInputElement>(null);
  const modalInputRef = useRef<HTMLInputElement>(null);

  const imageItems = media.filter(
    (m) =>
      m.kind === 'image' &&
      (m.path.toLowerCase().includes(search.toLowerCase()) ||
        m.alt.toLowerCase().includes(search.toLowerCase()))
  );

  const handleUpload = async (file: File | undefined) => {
    if (!file) return;
    if (file.size > 15 * 1024 * 1024) {
      notify('error', `${file.name} exceeds 15 MB limit.`);
      return;
    }
    setUploading(true);
    try {
      const fullBlob = await imageCompression(file, {
        maxWidthOrHeight: 1600,
        initialQuality: 0.82,
        fileType: 'image/webp',
        useWebWorker: true,
      });
      const thumbBlob = await imageCompression(file, {
        maxWidthOrHeight: 600,
        initialQuality: 0.78,
        fileType: 'image/webp',
        useWebWorker: true,
      });
      // Read as data URL so preview persists across reloads in Local Studio Mode
      const toDataUrl = (blob: Blob) =>
        new Promise<string>((resolve, reject) => {
          const reader = new FileReader();
          reader.onload = () => resolve(String(reader.result));
          reader.onerror = reject;
          reader.readAsDataURL(blob);
        });

      const [fullUrl, thumbUrl] = await Promise.all([
        toDataUrl(fullBlob),
        toDataUrl(thumbBlob),
      ]);
      const cleanName = file.name.replace(/\.[^.]+$/, '').replace(/[-_]+/g, ' ');
      addMedia({
        id: `media-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
        path: fullUrl,
        thumbPath: thumbUrl,
        kind: 'image',
        mime: 'image/webp',
        size: fullBlob.size,
        alt: cleanName,
        tags: ['upload', 'webp'],
        createdAt: new Date().toISOString(),
      });
      onChange(fullUrl);
      setModalOpen(false);
      notify('success', `Uploaded & selected "${cleanName}" (WebP).`);
    } catch {
      notify('error', 'Could not process image file.');
    } finally {
      setUploading(false);
    }
  };

  const displayName = value.startsWith('data:')
    ? 'Uploaded image (WebP)'
    : value.split('/').pop() || 'No image selected';

  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between gap-2">
        <span className="text-xs uppercase tracking-wider text-[var(--text-secondary)] font-medium">
          {label}
        </span>
        {helper && <span className="text-[0.68rem] text-[var(--text-secondary)]">{helper}</span>}
      </div>

      <div className="rounded-lg border border-[var(--border)] bg-[var(--bg)] p-2.5 flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
        <div
          className={`w-full sm:w-28 shrink-0 ${aspectClass} rounded-md overflow-hidden border border-[var(--border)] bg-[var(--surface)] flex items-center justify-center`}
        >
          {value ? (
            <img src={value} alt={label} className="w-full h-full object-cover" loading="lazy" />
          ) : (
            <span className="text-[0.65rem] text-[var(--text-secondary)]">No photo</span>
          )}
        </div>

        <div className="flex-1 min-w-0 space-y-2">
          <p className="text-xs font-mono text-[var(--text-secondary)] truncate" title={value}>
            {displayName}
          </p>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setModalOpen(true)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md border border-[var(--border)] hover:border-[var(--accent)] bg-[var(--surface-elevated)] text-xs font-medium text-[var(--text)] cursor-pointer"
            >
              <FolderOpen className="w-3.5 h-3.5 text-[var(--accent-text)]" />
              Browse Files
            </button>
            <button
              type="button"
              disabled={uploading}
              onClick={() => quickInputRef.current?.click()}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-[var(--accent-contrast)] text-xs font-semibold cursor-pointer disabled:opacity-50"
            >
              <Upload className="w-3.5 h-3.5" />
              {uploading ? 'Uploading…' : 'Upload'}
            </button>
            <input
              ref={quickInputRef}
              type="file"
              accept={accept}
              className="hidden"
              onChange={(e) => {
                handleUpload(e.target.files?.[0]);
                e.target.value = '';
              }}
            />
          </div>
        </div>
      </div>

      {/* File Manager Modal */}
      {modalOpen && (
        <div
          className="fixed inset-0 z-[80] bg-black/65 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setModalOpen(false)}
        >
          <div
            className="w-full max-w-4xl max-h-[86vh] rounded-2xl border border-[var(--border)] bg-[var(--surface-elevated)] shadow-2xl flex flex-col overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-5 py-4 border-b border-[var(--border)] flex flex-wrap items-center justify-between gap-3">
              <div>
                <h3 className="font-serif-display text-2xl sm:text-3xl text-[var(--text)] leading-none">
                  File Manager
                </h3>
                <p className="text-xs text-[var(--text-secondary)] mt-1">
                  Pick an existing photo or upload directly from your phone / computer.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                aria-label="Close file manager"
                className="w-9 h-9 rounded-full border border-[var(--border)] flex items-center justify-center text-[var(--text)] hover:border-[var(--accent)] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="px-5 py-3 border-b border-[var(--border)] flex flex-wrap items-center justify-between gap-3 bg-[var(--surface)]/40">
              <div className="relative flex-1 min-w-[200px]">
                <Search className="w-4 h-4 text-[var(--text-secondary)] absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="search"
                  placeholder="Search photos…"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="w-full pl-9 pr-3 py-2 rounded-lg border border-[var(--border)] bg-[var(--bg)] text-sm text-[var(--text)]"
                />
              </div>
              <button
                type="button"
                disabled={uploading}
                onClick={() => modalInputRef.current?.click()}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-[var(--accent-contrast)] text-xs font-semibold uppercase tracking-wider cursor-pointer disabled:opacity-50"
              >
                <Upload className="w-4 h-4" />
                {uploading ? 'Compressing WebP…' : 'Upload from Device'}
              </button>
              <input
                ref={modalInputRef}
                type="file"
                accept={accept}
                className="hidden"
                onChange={(e) => {
                  handleUpload(e.target.files?.[0]);
                  e.target.value = '';
                }}
              />
            </div>

            <div className="flex-1 overflow-y-auto p-5">
              {imageItems.length === 0 ? (
                <p className="py-12 text-center text-sm text-[var(--text-secondary)]">
                  No matching images found. Click “Upload from Device” to add one.
                </p>
              ) : (
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3.5">
                  {imageItems.map((item) => {
                    const selected = item.path === value || item.thumbPath === value;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => {
                          onChange(item.path);
                          setModalOpen(false);
                        }}
                        className={`group text-left rounded-xl border overflow-hidden cursor-pointer transition-all ${
                          selected
                            ? 'border-[var(--accent)] ring-2 ring-[var(--accent)]/40'
                            : 'border-[var(--border)] hover:border-[var(--accent)]'
                        }`}
                      >
                        <div className="relative aspect-[4/3] bg-[var(--surface)]">
                          <img
                            src={item.thumbPath || item.path}
                            alt={item.alt}
                            loading="lazy"
                            className="w-full h-full object-cover"
                          />
                          {selected && (
                            <span className="absolute top-2 right-2 w-6 h-6 rounded-full bg-[var(--accent)] text-[var(--accent-contrast)] flex items-center justify-center shadow">
                              <Check className="w-3.5 h-3.5" />
                            </span>
                          )}
                        </div>
                        <p className="px-2.5 py-2 text-[0.68rem] text-[var(--text)] truncate bg-[var(--bg)]">
                          {item.alt || item.path.split('/').pop()}
                        </p>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
