'use client';

import { useRef, useState } from 'react';
import { Upload, FileText, X } from 'lucide-react';

interface Props {
  file: File | null;
  onChange: (file: File | null) => void;
}

const ACCEPTED = ['.pdf', '.txt'];
const ACCEPT_ATTR = ACCEPTED.join(',');
const MAX_BYTES = 10 * 1024 * 1024;

export function UploadDropzone({ file, onChange }: Props) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [dragOver, setDragOver] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleFile = (f: File | null) => {
    setError(null);
    if (!f) return onChange(null);
    const ext = '.' + f.name.split('.').pop()?.toLowerCase();
    if (!ACCEPTED.includes(ext)) {
      setError('Only PDF or TXT files are allowed');
      return;
    }
    if (f.size > MAX_BYTES) {
      setError('File must be under 10MB');
      return;
    }
    onChange(f);
  };

  if (file) {
    return (
      <div className="flex items-center justify-between rounded-xl border border-[var(--color-border)] bg-[var(--color-bg)] p-4">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-[var(--color-surface)]">
            <FileText className="h-5 w-5 text-[var(--color-ink-muted)]" />
          </div>
          <div className="min-w-0">
            <p className="truncate text-sm font-medium">{file.name}</p>
            <p className="text-xs text-[var(--color-ink-subtle)]">{(file.size / 1024).toFixed(1)} KB</p>
          </div>
        </div>
        <button
          type="button"
          onClick={() => handleFile(null)}
          className="rounded-md p-1.5 text-[var(--color-ink-muted)] hover:bg-[var(--color-surface)] hover:text-[var(--color-danger)]"
          aria-label="Remove file"
        >
          <X className="h-4 w-4" />
        </button>
      </div>
    );
  }

  return (
    <div>
      <div
        onDragOver={(e) => {
          e.preventDefault();
          setDragOver(true);
        }}
        onDragLeave={() => setDragOver(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDragOver(false);
          handleFile(e.dataTransfer.files?.[0] ?? null);
        }}
        className={`flex flex-col items-center justify-center rounded-xl border-2 border-dashed px-6 py-10 text-center transition ${
          dragOver
            ? 'border-[var(--color-ink)] bg-[var(--color-bg)]'
            : 'border-[var(--color-border)] bg-[var(--color-bg)]'
        }`}
      >
        <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-full bg-[var(--color-surface)]">
          <Upload className="h-5 w-5 text-[var(--color-ink-muted)]" />
        </div>
        <p className="text-sm font-medium">Choose a file or drag &amp; drop it here</p>
        <p className="mt-1 text-xs text-[var(--color-ink-subtle)]">PDF, TXT up to 10MB</p>
        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          className="mt-4 rounded-full border border-[var(--color-border)] bg-[var(--color-surface)] px-4 py-2 text-sm font-medium transition hover:border-[var(--color-ink)]"
        >
          Browse Files
        </button>
        <input
          ref={inputRef}
          type="file"
          accept={ACCEPT_ATTR}
          className="hidden"
          onChange={(e) => handleFile(e.target.files?.[0] ?? null)}
        />
        <p className="mt-3 text-xs text-[var(--color-ink-subtle)]">
          Upload reference material to base questions on (optional)
        </p>
      </div>
      {error && <p className="mt-2 text-xs text-[var(--color-danger)]">{error}</p>}
    </div>
  );
}
