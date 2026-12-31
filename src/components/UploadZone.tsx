import { useCallback, useRef, useState } from 'react';
import { UploadCloud, Loader2, CheckCircle2, AlertCircle, X, FolderOpen } from 'lucide-react';
import { uploadVideos } from '../api';
import type { VideoItem } from '../types';

type ItemStatus = 'queued' | 'uploading' | 'done' | 'error';

interface QueueItem {
  name: string;
  status: ItemStatus;
  message?: string;
}

interface UploadZoneProps {
  onUploaded: (videos: VideoItem[]) => void;
}

export function UploadZone({ onUploaded }: UploadZoneProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [dragging, setDragging] = useState(false);
  const [queue, setQueue] = useState<QueueItem[]>([]);
  const [busy, setBusy] = useState(false);

  const setItem = (name: string, update: Partial<QueueItem>) =>
    setQueue((q) => q.map((item) => (item.name === name ? { ...item, ...update } : item)));

  const handleFiles = useCallback(
    async (fileList: FileList | null) => {
      if (!fileList || fileList.length === 0) return;
      const files = Array.from(fileList);
      setQueue(files.map((f) => ({ name: f.name, status: 'queued' })));
      setBusy(true);

      try {
        // Upload all files in one request; server analyzes each in turn.
        setQueue((q) => q.map((i) => (i.status === 'queued' ? { ...i, status: 'uploading' } : i)));
        const result = await uploadVideos(files);

        for (const video of result.videos) {
          setItem(video.original_name, { status: 'done' });
        }
        for (const err of result.errors) {
          setItem(err.file, { status: 'error', message: err.detail });
        }
        onUploaded(result.videos);
      } catch (err) {
        const message = err instanceof Error ? err.message : 'Upload failed';
        setQueue((q) =>
          q.map((i) =>
            i.status === 'uploading' || i.status === 'queued'
              ? { ...i, status: 'error', message }
              : i
          )
        );
      } finally {
        setBusy(false);
      }
    },
    [onUploaded]
  );

  const clearQueue = () => setQueue([]);
  const lastError = queue.find((i) => i.status === 'error')?.message;

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div className="text-center">
        <h2 className="text-xl font-bold text-white">Upload your saved reels</h2>
        <p className="mt-1.5 text-sm text-slate-400">
          Drop your videos and the AI will figure out what each one is, why it's useful, and where it belongs.
        </p>
      </div>

      <div
        onDragOver={(e) => {
          e.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDragging(false);
          if (!busy) handleFiles(e.dataTransfer.files);
        }}
        onClick={() => !busy && inputRef.current?.click()}
        className={`glass-card cursor-pointer border-2 border-dashed p-10 text-center transition-all ${
          dragging
            ? 'border-purple-500 bg-purple-500/10 scale-[1.01]'
            : 'border-white/15 hover:border-purple-500/50 hover:bg-white/[0.05]'
        } ${busy ? 'pointer-events-none opacity-70' : ''}`}
      >
        <input
          ref={inputRef}
          type="file"
          accept="video/mp4,video/quicktime,video/x-m4v,video/webm"
          multiple
          className="hidden"
          onChange={(e) => {
            handleFiles(e.target.files);
            e.target.value = '';
          }}
        />

        <div className="space-y-3">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-purple-500/15">
            {busy ? (
              <Loader2 className="h-6 w-6 animate-spin text-purple-300" />
            ) : (
              <UploadCloud className="h-6 w-6 text-purple-300" />
            )}
          </div>
          <div>
            <p className="text-sm font-semibold text-white">
              {busy ? 'Analyzing your videos with AI...' : 'Drag & drop videos, or click to browse'}
            </p>
            <p className="mt-1 text-xs text-slate-500">MP4 or MOV, up to 200 MB each — select several at once</p>
          </div>
          {!busy && (
            <span className="btn-primary mt-2">
              <FolderOpen className="h-4 w-4" /> Choose files
            </span>
          )}
        </div>
      </div>

      {queue.length > 0 && (
        <div className="glass-card divide-y divide-white/5">
          <div className="flex items-center justify-between px-4 py-2.5">
            <p className="text-xs font-semibold text-slate-400">
              {busy ? 'Processing...' : 'Finished'}
            </p>
            {!busy && (
              <button onClick={clearQueue} className="btn-ghost !border-0 !px-2 !py-1" aria-label="Clear list">
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </div>
          {queue.map((item) => (
            <div key={item.name} className="flex items-center gap-3 px-4 py-2.5">
              {item.status === 'done' ? (
                <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400" />
              ) : item.status === 'error' ? (
                <AlertCircle className="h-4 w-4 shrink-0 text-rose-400" />
              ) : (
                <Loader2 className="h-4 w-4 shrink-0 animate-spin text-purple-400" />
              )}
              <span className="min-w-0 flex-1 truncate text-xs text-slate-300">{item.name}</span>
              <span
                className={`shrink-0 text-[11px] ${
                  item.status === 'error' ? 'text-rose-400' : 'text-slate-500'
                }`}
              >
                {item.message || (item.status === 'done' ? 'Analyzed' : item.status === 'error' ? 'Failed' : 'Processing')}
              </span>
            </div>
          ))}
        </div>
      )}

      {lastError && !busy && (
        <div className="flex items-start gap-3 rounded-xl border border-rose-500/30 bg-rose-500/10 p-4 text-sm text-rose-300">
          <AlertCircle className="h-5 w-5 shrink-0" />
          <span>{lastError}</span>
        </div>
      )}

      <p className="text-center text-xs text-slate-500">
        The AI samples frames from each video, compares them against every category, and writes a short
        benefit analysis — what you learn and why it's worth watching.
      </p>
    </div>
  );
}
