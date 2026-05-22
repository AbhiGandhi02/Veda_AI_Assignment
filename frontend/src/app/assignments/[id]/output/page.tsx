'use client';

import { useEffect, useRef, useState } from 'react';
import { useParams } from 'next/navigation';
import { Download, RotateCcw, Sparkles, AlertTriangle } from 'lucide-react';
import { api } from '@/lib/api';
import { useStore } from '@/lib/store';
import { useAssignmentJob } from '@/lib/socket';
import { QuestionPaperView } from '@/components/QuestionPaperView';
import type { QuestionPaper } from '@/lib/types';

export default function OutputPage() {
  const params = useParams<{ id: string }>();
  const assignmentId = params.id;

  const job = useStore((s) => s.job);
  const applyJobEvent = useStore((s) => s.applyJobEvent);
  const resetJob = useStore((s) => s.resetJob);

  const [paper, setPaper] = useState<QuestionPaper | null>(null);
  const [paperLoading, setPaperLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [downloading, setDownloading] = useState(false);
  const paperRef = useRef<HTMLDivElement>(null);

  // Subscribe to socket events for this assignment id
  useAssignmentJob(assignmentId);

  // On mount: figure out current state by polling the assignment + paper endpoints
  useEffect(() => {
    let alive = true;
    setError(null);

    (async () => {
      try {
        const assignment = await api.getAssignment(assignmentId);
        if (!alive) return;

        if (assignment.status === 'completed') {
          applyJobEvent('completed', { assignmentId, message: 'Already generated', progress: 100 });
          await loadPaper();
        } else if (assignment.status === 'failed') {
          applyJobEvent('failed', { assignmentId, message: 'Previous attempt failed' });
        } else {
          applyJobEvent(
            assignment.status === 'processing' ? 'processing' : 'queued',
            { assignmentId, message: assignment.status === 'processing' ? 'Generating questions...' : 'Queued for generation', progress: assignment.status === 'processing' ? 30 : 5 },
          );
        }
      } catch (e) {
        if (alive) setError((e as Error).message);
      }
    })();

    return () => {
      alive = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [assignmentId]);

  // When job transitions to completed, fetch the paper
  useEffect(() => {
    if (job.phase === 'completed' && job.assignmentId === assignmentId && !paper) {
      loadPaper();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [job.phase, job.assignmentId]);

  const loadPaper = async () => {
    setPaperLoading(true);
    try {
      const p = await api.getQuestionPaper(assignmentId);
      setPaper(p);
      setError(null);
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setPaperLoading(false);
    }
  };

  const handleRegenerate = async () => {
    if (!confirm('Regenerate the question paper? The current one will be replaced.')) return;
    setPaper(null);
    resetJob();
    try {
      await api.regenerate(assignmentId);
      applyJobEvent('queued', { assignmentId, message: 'Regeneration queued', progress: 5 });
    } catch (e) {
      setError((e as Error).message);
    }
  };

  const handleDownloadPdf = async () => {
    if (!paperRef.current) return;
    setDownloading(true);
    try {
      // Dynamic imports keep PDF deps out of the initial bundle.
      const [{ toJpeg }, { default: jsPDF }] = await Promise.all([
        import('html-to-image'),
        import('jspdf'),
      ]);

      const node = paperRef.current;
      const dataUrl = await toJpeg(node, {
        quality: 0.95,
        pixelRatio: 2,
        backgroundColor: '#ffffff',
        cacheBust: true,
      });

      // Probe rendered image size for accurate aspect-ratio in the PDF
      const img = await new Promise<HTMLImageElement>((resolve, reject) => {
        const el = new window.Image();
        el.onload = () => resolve(el);
        el.onerror = reject;
        el.src = dataUrl;
      });

      const pdf = new jsPDF({ orientation: 'portrait', unit: 'pt', format: 'a4' });
      const pageWidth = pdf.internal.pageSize.getWidth();
      const pageHeight = pdf.internal.pageSize.getHeight();

      const imgWidth = pageWidth;
      const imgHeight = (img.height * imgWidth) / img.width;

      // Multi-page slicing
      let heightLeft = imgHeight;
      let position = 0;
      pdf.addImage(dataUrl, 'JPEG', 0, position, imgWidth, imgHeight);
      heightLeft -= pageHeight;
      while (heightLeft > 0) {
        position = heightLeft - imgHeight;
        pdf.addPage();
        pdf.addImage(dataUrl, 'JPEG', 0, position, imgWidth, imgHeight);
        heightLeft -= pageHeight;
      }

      const filename = `${(paper?.subject || 'assignment').replace(/\s+/g, '-').toLowerCase()}-${paper?.grade || ''}.pdf`;
      pdf.save(filename);
    } catch (e) {
      alert(`Download failed: ${(e as Error).message}`);
    } finally {
      setDownloading(false);
    }
  };

  const isBusy = !paper && (job.phase === 'queued' || job.phase === 'processing' || paperLoading);
  const isFailed = job.phase === 'failed';

  return (
    <div className="mx-auto max-w-5xl px-6 py-6">
      {/* Action strip — AI assistant banner */}
      <div className="no-print flex flex-col gap-3 rounded-2xl bg-[var(--color-accent)] p-4 text-white sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-start gap-3">
          <Sparkles className="mt-0.5 h-5 w-5 shrink-0" />
          <p className="text-sm leading-snug">
            {paper
              ? `Here is your customized question paper for ${paper.grade} ${paper.subject}.`
              : 'Hang tight — your customized question paper is being generated.'}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleRegenerate}
            disabled={isBusy}
            className="flex items-center gap-2 rounded-full border border-white/30 px-3 py-1.5 text-sm font-medium transition hover:bg-white/10 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <RotateCcw className="h-4 w-4" /> Regenerate
          </button>
          <button
            type="button"
            onClick={handleDownloadPdf}
            disabled={!paper || downloading}
            className="flex items-center gap-2 rounded-full bg-white px-3 py-1.5 text-sm font-medium text-[var(--color-ink)] transition hover:bg-white/90 disabled:cursor-not-allowed disabled:opacity-60"
          >
            <Download className="h-4 w-4" /> {downloading ? 'Preparing…' : 'Download as PDF'}
          </button>
        </div>
      </div>

      {/* Body */}
      <div className="mt-6">
        {error && (
          <div className="flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-[var(--color-danger)]">
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {isBusy && !paper && <GeneratingState phase={job.phase} message={job.message} progress={job.progress} />}

        {isFailed && !paper && (
          <div className="flex flex-col items-center rounded-2xl border border-red-200 bg-red-50 px-6 py-16 text-center">
            <AlertTriangle className="h-10 w-10 text-[var(--color-danger)]" />
            <h2 className="mt-4 text-base font-semibold text-[var(--color-danger)]">Generation failed</h2>
            <p className="mt-1 max-w-md text-sm text-[var(--color-ink-muted)]">{job.message || 'Something went wrong.'}</p>
            <button
              type="button"
              onClick={handleRegenerate}
              className="mt-5 flex items-center gap-2 rounded-full bg-[var(--color-accent)] px-4 py-2 text-sm font-medium text-white hover:bg-[var(--color-accent-soft)]"
            >
              <RotateCcw className="h-4 w-4" /> Try Again
            </button>
          </div>
        )}

        {paper && <QuestionPaperView ref={paperRef} paper={paper} />}
      </div>
    </div>
  );
}

function GeneratingState({
  phase,
  message,
  progress,
}: {
  phase: string;
  message: string;
  progress: number;
}) {
  return (
    <div className="flex flex-col items-center rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] px-6 py-16 text-center">
      <div className="relative h-16 w-16">
        <div className="absolute inset-0 animate-ping rounded-full bg-[var(--color-info-soft)]" />
        <div className="relative flex h-16 w-16 items-center justify-center rounded-full bg-[var(--color-info-soft)]">
          <Sparkles className="h-7 w-7 text-[var(--color-info)]" />
        </div>
      </div>
      <h2 className="mt-5 text-base font-semibold">Generating your question paper</h2>
      <p className="mt-1 text-sm text-[var(--color-ink-muted)]">
        {message || (phase === 'queued' ? 'Queued — starting shortly…' : 'Working with AI…')}
      </p>
      <div className="mt-6 h-2 w-full max-w-md overflow-hidden rounded-full bg-[var(--color-bg)]">
        <div
          className="h-full rounded-full bg-[var(--color-info)] transition-all duration-500"
          style={{ width: `${Math.max(5, progress)}%` }}
        />
      </div>
      <p className="mt-2 text-xs tabular-nums text-[var(--color-ink-subtle)]">{Math.round(progress)}%</p>
    </div>
  );
}
