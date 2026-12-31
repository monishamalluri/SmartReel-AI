import { useState } from 'react';
import { X, CheckCircle2, Brain, Lightbulb, Target, Trash2, Wand2, Play } from 'lucide-react';
import type { VideoItem, Category } from '../types';
import { CATEGORIES } from '../types';
import { absoluteUrl, updateVideoCategory, deleteVideo } from '../api';

interface VideoModalProps {
  video: VideoItem;
  videos?: VideoItem[];
  onOpen?: (video: VideoItem) => void;
  onClose: () => void;
  onUpdated: (video: VideoItem) => void;
  onDeleted: (id: string) => void;
}

export function VideoModal({ video, videos = [], onOpen, onClose, onUpdated, onDeleted }: VideoModalProps) {
  const [correcting, setCorrecting] = useState(false);
  const [saving, setSaving] = useState(false);
  const scores = Object.entries(video.scores || {}).sort((a, b) => b[1] - a[1]).slice(0, 8);
  const displayCategory = video.user_category || video.category;

  const others = videos.filter((v) => v.id !== video.id);
  const sameCategory = others.filter((v) => (v.user_category || v.category) === displayCategory);
  const rest = others.filter((v) => (v.user_category || v.category) !== displayCategory);
  const suggestions = [...sameCategory, ...rest].slice(0, 6);

  const handleCorrect = async (category: Category) => {
    setSaving(true);
    try {
      const updated = await updateVideoCategory(video.id, category);
      onUpdated(updated);
      setCorrecting(false);
    } catch (err) {
      alert(err instanceof Error ? err.message : 'Failed to update');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!confirm('Delete this reel permanently?')) return;
    try {
      await deleteVideo(video.id);
      onDeleted(video.id);
      onClose();
    } catch (err) {
      alert(err instanceof Error ? err.message : 'Failed to delete');
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm" onClick={onClose}>
      <div className="glass-card max-h-[90vh] w-full max-w-3xl overflow-y-auto bg-[#0d1220] p-6 scrollbar-thin animate-fade-up" onClick={(e) => e.stopPropagation()}>
        <div className="mb-5 flex items-start justify-between gap-4">
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <h2 className="truncate text-lg font-bold text-white">{video.original_name}</h2>
              {video.corrected && <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400" />}
            </div>
            <p className="mt-1 text-xs text-slate-500">
              {displayCategory} · {Math.round(video.confidence * 100)}% confidence · {Math.round(video.duration)}s · {formatDateTime(video.created_at)}
            </p>
          </div>
          <button onClick={onClose} className="btn-ghost !px-2.5" aria-label="Close">
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="grid gap-6 lg:grid-cols-2">
          <div className="space-y-4">
            <div className="overflow-hidden rounded-xl bg-black">
              <video key={video.id} src={absoluteUrl(video.video_url)} poster={video.thumbnail_path ? absoluteUrl(video.thumbnail_url) : undefined} controls autoPlay className="aspect-video w-full" />
            </div>
            <div className="glass-card p-4">
              <h3 className="flex items-center gap-2 text-sm font-semibold text-white">
                <Brain className="h-4 w-4 text-purple-400" /> AI benefit analysis
              </h3>
              <div className="mt-3 space-y-3 text-sm leading-relaxed text-slate-300">
                <p><span className="font-medium text-white">What it's about:</span> {video.benefit_about}</p>
                <p><span className="font-medium text-white">What you learn:</span> {video.benefit_learn}</p>
                <p><span className="font-medium text-white">What you gain:</span> {video.benefit_gain}</p>
                <p><span className="font-medium text-white">Useful for:</span> <span className="capitalize">{video.benefit_useful_for}</span></p>
              </div>
            </div>
            <div className="rounded-xl border border-purple-500/25 bg-purple-500/10 p-4">
              <h3 className="flex items-center gap-2 text-sm font-semibold text-purple-200">
                <Lightbulb className="h-4 w-4" /> Suggested takeaway
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-200">{video.benefit_action}</p>
            </div>
          </div>

          <div className="space-y-4">
            <div className="glass-card p-4">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-semibold text-white">Category</h3>
                <span className="rounded-lg bg-purple-500/20 px-3 py-1 text-sm font-bold text-purple-200">{displayCategory}</span>
              </div>
              {video.corrected && (
                <p className="mt-2 flex items-center gap-1.5 text-xs text-emerald-400">
                  <CheckCircle2 className="h-3.5 w-3.5" /> You corrected this from {video.category}
                </p>
              )}
              <button onClick={() => setCorrecting(!correcting)} className="btn-ghost mt-3 w-full">
                <Wand2 className="h-4 w-4" /> {correcting ? 'Cancel' : 'Wrong category? Correct it'}
              </button>
              {correcting && (
                <div className="mt-3 grid max-h-64 grid-cols-2 gap-2 overflow-y-auto pr-1">
                  {CATEGORIES.map((cat) => (
                    <button key={cat} disabled={saving} onClick={() => handleCorrect(cat)} className={`rounded-xl border p-2.5 text-xs font-medium transition-all disabled:opacity-50 ${cat === displayCategory ? 'border-purple-500/60 bg-purple-500/20 text-white' : 'border-white/10 bg-white/5 text-slate-300 hover:border-purple-500/50 hover:bg-purple-500/15 hover:text-white'}`}>
                      {cat}
                    </button>
                  ))}
                </div>
              )}
            </div>

            <div className="glass-card p-4">
              <h3 className="flex items-center gap-2 text-sm font-semibold text-white">
                <Target className="h-4 w-4 text-purple-400" /> Model confidence by category
              </h3>
              <div className="mt-3 space-y-2">
                {scores.map(([cat, score]) => (
                  <div key={cat} className="flex items-center gap-3">
                    <span className="w-32 shrink-0 truncate text-[11px] font-medium text-slate-400">{cat}</span>
                    <div className="h-2 flex-1 overflow-hidden rounded-full bg-white/10">
                      <div className={`h-full rounded-full transition-all duration-700 ${cat === displayCategory ? 'bg-gradient-to-r from-purple-500 to-fuchsia-500' : 'bg-slate-600'}`} style={{ width: `${Math.max(2, (score as number) * 100)}%` }} />
                    </div>
                    <span className="w-10 text-right text-[11px] font-semibold text-slate-400">{Math.round((score as number) * 100)}%</span>
                  </div>
                ))}
              </div>
            </div>

            <button onClick={handleDelete} className="flex w-full items-center justify-center gap-2 rounded-xl border border-rose-500/30 bg-rose-500/10 px-4 py-2.5 text-sm font-medium text-rose-300 transition-colors hover:bg-rose-500/20">
              <Trash2 className="h-4 w-4" /> Delete reel
            </button>
          </div>
        </div>

        {suggestions.length > 0 && (
          <div className="mt-6">
            <h3 className="text-sm font-semibold text-white">More like this · {displayCategory}</h3>
            <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-3">
              {suggestions.map((item) => (
                <button key={item.id} onClick={() => onOpen?.(item)} className="group overflow-hidden rounded-xl bg-white/5 text-left transition-colors hover:bg-white/10">
                  <div className="relative aspect-video bg-navy-800">
                    {item.thumbnail_path ? (
                      <img src={absoluteUrl(item.thumbnail_url)} alt={item.original_name} className="h-full w-full object-cover" loading="lazy" />
                    ) : (
                      <div className="flex h-full items-center justify-center"><Play className="h-8 w-8 text-slate-600" /></div>
                    )}
                    <span className="absolute left-2 top-2 rounded-md bg-purple-600/80 px-1.5 py-0.5 text-[10px] font-semibold text-white">
                      {item.user_category || item.category}
                    </span>
                  </div>
                  <div className="p-2.5">
                    <p className="truncate text-xs font-medium text-white">{item.original_name}</p>
                    <p className="mt-0.5 text-[11px] text-slate-500">{formatDateTime(item.created_at)}</p>
                  </div>
                </button>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

function formatDateTime(value: string): string {
  if (!value) return '';
  const date = new Date(value.endsWith('Z') || value.includes('+') ? value : value + 'Z');
  if (isNaN(date.getTime())) return value;
  return date.toLocaleString('en-IN', { day: 'numeric', month: 'short', year: 'numeric', hour: 'numeric', minute: '2-digit', hour12: true });
}