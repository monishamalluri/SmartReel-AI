import { Play, CheckCircle2, CalendarDays } from 'lucide-react';
import type { VideoItem } from '../types';
import { absoluteUrl } from '../api';

interface VideoCardProps {
  video: VideoItem;
  onOpen: (video: VideoItem) => void;
}

export function VideoCard({ video, onOpen }: VideoCardProps) {
  const confidencePct = Math.round((video.confidence || 0) * 100);
  const displayCategory = video.user_category || video.category;

  return (
    <div
      onClick={() => onOpen(video)}
      className="glass-card glass-card-hover group cursor-pointer overflow-hidden animate-fade-up"
    >
      <div className="relative aspect-video overflow-hidden bg-navy-800">
        {video.thumbnail_path ? (
          <img
            src={absoluteUrl(video.thumbnail_url)}
            alt={video.original_name}
            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
            loading="lazy"
          />
        ) : (
          <div className="flex h-full items-center justify-center">
            <Play className="h-10 w-10 text-slate-600" />
          </div>
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100" />
        <div className="absolute inset-0 flex items-center justify-center opacity-0 transition-all duration-300 group-hover:opacity-100">
          <div className="flex h-12 w-12 items-center justify-center rounded-full bg-purple-600/90 shadow-xl shadow-purple-900/50 backdrop-blur">
            <Play className="ml-0.5 h-5 w-5 fill-white text-white" />
          </div>
        </div>
        <span className="absolute bottom-2 right-2 rounded-md bg-black/70 px-1.5 py-0.5 text-[11px] font-medium text-white backdrop-blur">
          {formatDuration(video.duration)}
        </span>
        <div className="absolute left-2 top-2 rounded-lg bg-purple-600/80 px-2 py-1 text-[11px] font-semibold text-white backdrop-blur">
          {displayCategory}
        </div>
        {video.corrected && (
          <div className="absolute right-2 top-2 flex items-center gap-1 rounded-lg bg-emerald-500/90 px-2 py-1 text-[11px] font-medium text-white">
            <CheckCircle2 className="h-3 w-3" />
          </div>
        )}
      </div>

      <div className="p-4">
        <h3 className="truncate text-sm font-semibold text-white" title={video.original_name}>
          {video.original_name}
        </h3>
        <div className="mt-1 flex items-center gap-1 text-[11px] text-slate-500">
          <CalendarDays className="h-3 w-3" />
          <span>{formatDateTime(video.created_at)}</span>
        </div>
        <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-slate-400">{video.summary}</p>
        <div className="mt-3 flex items-center gap-2">
          <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-white/10">
            <div
              className={`h-full rounded-full ${
                confidencePct >= 70 ? 'bg-emerald-500' : confidencePct >= 45 ? 'bg-amber-500' : 'bg-rose-500'
              }`}
              style={{ width: `${confidencePct}%` }}
            />
          </div>
          <span className="text-[11px] font-semibold text-slate-400">{confidencePct}%</span>
        </div>
      </div>
    </div>
  );
}

function formatDuration(seconds: number): string {
  if (!seconds) return '0:00';
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  return `${mins}:${secs.toString().padStart(2, '0')}`;
}

function formatDateTime(value: string): string {
  if (!value) return '';
  const date = new Date(value.endsWith('Z') || value.includes('+') ? value : value + 'Z');
  if (isNaN(date.getTime())) return value;
  return date.toLocaleString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
    hour12: true,
  });
}