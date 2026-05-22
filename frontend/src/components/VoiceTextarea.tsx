'use client';

import { useEffect, useRef, useState } from 'react';
import { Mic, MicOff, Loader2 } from 'lucide-react';

interface Props {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  rows?: number;
  className?: string;
}

// SpeechRecognition is browser-prefixed; declare a minimal shape.
type RecognitionInstance = {
  start: () => void;
  stop: () => void;
  abort: () => void;
  continuous: boolean;
  interimResults: boolean;
  lang: string;
  onresult: ((ev: { results: ArrayLike<ArrayLike<{ transcript: string }>>; resultIndex: number }) => void) | null;
  onerror: ((ev: { error: string }) => void) | null;
  onend: (() => void) | null;
};

interface SpeechRecognitionCtor {
  new (): RecognitionInstance;
}

export function VoiceTextarea({ value, onChange, placeholder, rows = 3, className = '' }: Props) {
  const [supported, setSupported] = useState(false);
  const [listening, setListening] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const recognitionRef = useRef<RecognitionInstance | null>(null);
  const baseTextRef = useRef<string>('');

  useEffect(() => {
    const w = window as unknown as { SpeechRecognition?: SpeechRecognitionCtor; webkitSpeechRecognition?: SpeechRecognitionCtor };
    const Ctor = w.SpeechRecognition || w.webkitSpeechRecognition;
    if (Ctor) setSupported(true);
  }, []);

  const start = () => {
    setError(null);
    const w = window as unknown as { SpeechRecognition?: SpeechRecognitionCtor; webkitSpeechRecognition?: SpeechRecognitionCtor };
    const Ctor = w.SpeechRecognition || w.webkitSpeechRecognition;
    if (!Ctor) return;

    baseTextRef.current = value.replace(/\s+$/, '');
    const r = new Ctor();
    r.continuous = true;
    r.interimResults = true;
    r.lang = 'en-US';

    r.onresult = (ev) => {
      let transcript = '';
      for (let i = 0; i < ev.results.length; i++) {
        const res = ev.results[i] as ArrayLike<{ transcript: string }>;
        transcript += res[0].transcript;
      }
      const sep = baseTextRef.current ? ' ' : '';
      onChange(baseTextRef.current + sep + transcript.trim());
    };

    r.onerror = (ev) => {
      setError(ev.error === 'not-allowed' ? 'Microphone access denied' : `Voice input error: ${ev.error}`);
      setListening(false);
    };

    r.onend = () => setListening(false);

    recognitionRef.current = r;
    r.start();
    setListening(true);
  };

  const stop = () => {
    recognitionRef.current?.stop();
    recognitionRef.current = null;
    setListening(false);
  };

  useEffect(() => () => recognitionRef.current?.abort(), []);

  const inputCls =
    'w-full rounded-2xl border border-[var(--color-border)] bg-[var(--color-bg)] px-3.5 py-2.5 pr-12 text-sm outline-none transition focus:border-[var(--color-ink)] focus:bg-[var(--color-surface)] resize-none';

  return (
    <div className={`relative ${className}`}>
      <textarea
        rows={rows}
        placeholder={placeholder}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className={inputCls}
      />

      {supported && (
        <button
          type="button"
          onClick={listening ? stop : start}
          className={`absolute bottom-3 right-3 flex h-9 w-9 items-center justify-center rounded-full border transition ${
            listening
              ? 'border-[var(--color-danger)] bg-red-50 text-[var(--color-danger)] animate-pulse'
              : 'border-[var(--color-border)] bg-[var(--color-surface)] text-[var(--color-ink-muted)] hover:border-[var(--color-ink)] hover:text-[var(--color-ink)]'
          }`}
          aria-label={listening ? 'Stop voice input' : 'Start voice input'}
          title={listening ? 'Stop voice input' : 'Dictate'}
        >
          {listening ? <MicOff className="h-4 w-4" /> : <Mic className="h-4 w-4" />}
        </button>
      )}

      {!supported && (
        <span className="absolute bottom-3 right-3 flex h-9 w-9 items-center justify-center rounded-full text-[var(--color-ink-subtle)]" title="Voice input not supported in this browser">
          <Mic className="h-4 w-4 opacity-30" />
        </span>
      )}

      {error && <p className="mt-1 text-xs text-[var(--color-danger)]">{error}</p>}

      {listening && (
        <p className="mt-1 flex items-center gap-1 text-xs text-[var(--color-info)]">
          <Loader2 className="h-3 w-3 animate-spin" />
          Listening… click the mic to stop
        </p>
      )}
    </div>
  );
}
