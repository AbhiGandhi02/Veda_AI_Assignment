'use client';

import { io, Socket } from 'socket.io-client';
import { useEffect } from 'react';
import { useStore } from './store';

const SOCKET_URL = process.env.NEXT_PUBLIC_SOCKET_URL || 'http://localhost:5000';

let socket: Socket | null = null;

export function getSocket(): Socket {
  if (!socket) {
    socket = io(SOCKET_URL, {
      transports: ['websocket', 'polling'],
      autoConnect: true,
    });
  }
  return socket;
}

/**
 * Subscribes to job events for one assignmentId.
 * Pass `null` to unsubscribe / do nothing.
 */
export function useAssignmentJob(assignmentId: string | null) {
  const applyJobEvent = useStore((s) => s.applyJobEvent);

  useEffect(() => {
    if (!assignmentId) return;
    const s = getSocket();
    s.emit('subscribe', assignmentId);

    const onStarted = (ev: { assignmentId: string; message: string }) =>
      applyJobEvent('processing', { ...ev, progress: 10 });
    const onProgress = (ev: { assignmentId: string; message: string; progress: number }) =>
      applyJobEvent('processing', ev);
    const onCompleted = (ev: { assignmentId: string; message: string; paperId: string }) =>
      applyJobEvent('completed', { ...ev, progress: 100 });
    const onFailed = (ev: { assignmentId: string; message: string }) =>
      applyJobEvent('failed', { ...ev, progress: 0 });

    s.on('job:started', onStarted);
    s.on('job:progress', onProgress);
    s.on('job:completed', onCompleted);
    s.on('job:failed', onFailed);

    return () => {
      s.emit('unsubscribe', assignmentId);
      s.off('job:started', onStarted);
      s.off('job:progress', onProgress);
      s.off('job:completed', onCompleted);
      s.off('job:failed', onFailed);
    };
  }, [assignmentId, applyJobEvent]);
}
