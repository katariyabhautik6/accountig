import { useState, useRef, useEffect, useCallback } from 'react';
import { saveMediaBlob } from '../store/mediaDb';
import { makeNotification } from '../store/erpStore';
import type { ErpLmsStore, VideoLecture } from '../types/erp';

function formatDuration(totalSeconds: number): string {
  const mins = Math.floor(totalSeconds / 60);
  const secs = totalSeconds % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export function useLectureRecorder(
  updateStore: (updater: (prev: ErpLmsStore) => ErpLmsStore) => void,
  instructorName: string
) {
  const [isRecording, setIsRecording] = useState(false);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [recordingTitle, setRecordingTitle] = useState('');
  const [recorderError, setRecorderError] = useState<string | null>(null);

  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const streamRef = useRef<MediaStream | null>(null);
  const startTimeRef = useRef<number>(0);
  const metaRef = useRef<{ title: string; module: string; classId?: string }>({
    title: 'Recorded Lecture',
    module: 'Taught Notes',
  });

  useEffect(() => {
    if (!isRecording) return;
    const timer = window.setInterval(() => {
      setElapsedSeconds(Math.floor((Date.now() - startTimeRef.current) / 1000));
    }, 500);
    return () => window.clearInterval(timer);
  }, [isRecording]);

  const stopStreams = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
  };

  const finalizeAndSave = useCallback(async () => {
    const durationSecs = Math.max(1, Math.round((Date.now() - startTimeRef.current) / 1000));
    const mimeType = chunksRef.current[0]?.type || 'video/webm';
    const blob = new Blob(chunksRef.current, { type: mimeType });
    chunksRef.current = [];
    stopStreams();
    setIsRecording(false);
    setElapsedSeconds(0);

    if (blob.size === 0) return;

    const mediaKey = 'rec-' + Date.now();
    await saveMediaBlob(mediaKey, blob);

    const { title, module, classId } = metaRef.current;
    const durationStr = formatDuration(durationSecs);
    const newVideo: VideoLecture = {
      id: 'vid-' + Date.now(),
      title: title.trim() || 'Recorded Practical Lecture',
      duration: durationStr,
      module: module || 'Taught Notes',
      recordedDate: new Date().toLocaleDateString('en-GB', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
      }),
      instructor: instructorName || 'Prof. R. K. Shah',
      watched: false,
      gradient: 'from-blue-600 to-indigo-700',
      chapters: ['00:00 Live Lecture Recording', `${durationStr} Session End`],
      mediaKey,
      fileName: `${title.trim().replace(/\s+/g, '-').toLowerCase() || 'lecture'}.webm`,
    };

    updateStore((prev) => ({
      ...prev,
      videoLectures: [newVideo, ...prev.videoLectures],
      liveClasses: classId
        ? prev.liveClasses.map((c) => (c.id === classId ? { ...c, status: 'Completed' } : c))
        : prev.liveClasses,
      notifications: [
        makeNotification(
          'Lecture Auto-Saved to Dashboard',
          `"${newVideo.title}" (${durationStr}) saved to Video Lectures.`,
          'Material'
        ),
        ...prev.notifications,
      ],
    }));
  }, [instructorName, updateStore]);

  const startRecording = useCallback(
    async (title: string, module = 'Taught Notes', classId?: string) => {
      setRecorderError(null);
      if (!navigator.mediaDevices?.getDisplayMedia) {
        setRecorderError('Screen recording is not supported in this browser.');
        return;
      }

      try {
        const displayStream = await navigator.mediaDevices.getDisplayMedia({
          video: true,
          audio: true,
        });

        let combinedStream = displayStream;
        try {
          const micStream = await navigator.mediaDevices.getUserMedia({ audio: true });
          const tracks = [
            ...displayStream.getVideoTracks(),
            ...displayStream.getAudioTracks(),
            ...micStream.getAudioTracks(),
          ];
          combinedStream = new MediaStream(tracks);
        } catch {
          // Proceed with display stream only if microphone permission is declined
        }

        const supportedMime = MediaRecorder.isTypeSupported('video/webm;codecs=vp9')
          ? 'video/webm;codecs=vp9'
          : 'video/webm';
        const recorder = new MediaRecorder(combinedStream, { mimeType: supportedMime });

        chunksRef.current = [];
        metaRef.current = {
          title: title.trim() || 'Online Practical Lecture',
          module,
          classId,
        };
        setRecordingTitle(metaRef.current.title);

        recorder.ondataavailable = (ev) => {
          if (ev.data && ev.data.size > 0) {
            chunksRef.current.push(ev.data);
          }
        };

        recorder.onstop = () => {
          void finalizeAndSave();
        };

        displayStream.getVideoTracks()[0]?.addEventListener('ended', () => {
          if (recorder.state !== 'inactive') {
            recorder.stop();
          }
        });

        streamRef.current = combinedStream;
        mediaRecorderRef.current = recorder;
        startTimeRef.current = Date.now();
        recorder.start(1000);
        setIsRecording(true);
      } catch (err) {
        stopStreams();
        setRecorderError(
          err instanceof Error ? err.message : 'Recording permission was cancelled.'
        );
      }
    },
    [finalizeAndSave]
  );

  const stopRecording = useCallback(() => {
    const rec = mediaRecorderRef.current;
    if (rec && rec.state !== 'inactive') {
      rec.stop();
    } else {
      stopStreams();
      setIsRecording(false);
    }
  }, []);

  return {
    isRecording,
    elapsedFormatted: formatDuration(elapsedSeconds),
    recordingTitle,
    recorderError,
    clearRecorderError: () => setRecorderError(null),
    startRecording,
    stopRecording,
  };
}
