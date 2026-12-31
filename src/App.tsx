import { useEffect, useMemo, useState } from 'react';
import { Search, UploadCloud, Film, Layers, Sparkles, CheckCircle2, Loader2 } from 'lucide-react';
import { Sidebar, type ViewId } from './components/Sidebar';
import { VideoCard } from './components/VideoCard';
import { UploadZone } from './components/UploadZone';
import { VideoModal } from './components/VideoModal';
import { DMDetection } from './components/DMDetection';
import { fetchVideos } from './api';
import { CATEGORIES, type VideoItem } from './types';

interface AppProps {
  initialView?: ViewId;
}

export default function App({ initialView }: AppProps) {
  const [videos, setVideos] = useState<VideoItem[]>([]);
  const [view, setView] = useState<ViewId>(initialView || 'dashboard');
  const [search, setSearch] = useState('');
  const [selected, setSelected] = useState<VideoItem | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [backendOffline, setBackendOffline] = useState(false);

  const load = async () => {
    setLoading(true);
    try {
      setError(null);
      setVideos(await fetchVideos());
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Could not reach the AI backend';
      setError(message);
      setBackendOffline(message.includes('backend is not running'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []);

  const activeCategory: string | null = view.startsWith('cat-') ? view.slice(4) : null;

  const filtered = useMemo(() => {
    let list = videos;
    if (activeCategory) {
      list = list.filter((v) => (v.user_category || v.category) === activeCategory);
    }
    if (search.trim()) {
      const q = search.toLowerCase();
      list = list.filter((v) =>
        v.original_name.toLowerCase().includes(q) ||
        v.summary?.toLowerCase().includes(q) ||
        v.benefit_about?.toLowerCase().includes(q) ||
        v.benefit_learn?.toLowerCase().includes(q) ||
        (v.user_category || v.category).toLowerCase().includes(q)
      );
    }
    return list;
  }, [videos, activeCategory, search]);

  const categoryCounts = useMemo(() => {
    const counts: Record<string, number> = {};
    for (const v of videos) {
      const c = v.user_category || v.category;
      counts[c] = (counts[c] || 0) + 1;
    }
    return counts;
  }, [videos]);

  const avgConfidence = videos.length
    ? Math.round((videos.reduce((s, v) => s + (v.confidence || 0), 0) / videos.length) * 100)
    : 0;
  const correctedCount = videos.filter((v) => v.corrected).length;

  const handleUploaded = (newVideos: VideoItem[]) => {
    setVideos((prev) => [...newVideos, ...prev]);
  };

  const handleUpdated = (updated: VideoItem) => {
    setVideos((prev) => prev.map((v) => (v.id === updated.id ? updated : v)));
    setSelected(updated);
  };

  const handleDeleted = (id: string) => {
    setVideos((prev) => prev.filter((v) => v.id !== id));
  };

  const viewTitle = activeCategory
    ? activeCategory
    : view === 'reels' ? 'My Reels'
    : view === 'insights' ? 'AI Insights'
    : view === 'upload' ? 'Upload'
    : view === 'dm' ? 'DM Detection'
    :'Dashboard';

  return (
    <div className="flex h-screen overflow-hidden bg-[#0a0e1a]">
      <Sidebar activeView={view} onViewChange={setView} categoryCounts={categoryCounts} />

      <main className="flex-1 overflow-y-auto scrollbar-thin">
        <header className="sticky top-0 z-10 border-b border-white/5 bg-[#0a0e1a]/80 px-8 py-5 backdrop-blur-lg">
          <div className="flex items-center justify-between gap-6">
            <div className="flex items-center gap-3">
              <h1 className="text-xl font-bold text-white">{viewTitle}</h1>
              {(view === 'reels' || activeCategory) && (
                <span className="rounded-full bg-white/10 px-2.5 py-0.5 text-xs font-semibold text-slate-300">
                  {filtered.length}
                </span>
              )}
            </div>
            <div className="relative w-full max-w-sm">
              <Search className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search by topic, keyword or category..."
                className="input-field pl-10"
              />
            </div>
          </div>
        </header>

        <div className="p-8">
          {error && (
            <div className="mb-6 rounded-xl border border-rose-500/30 bg-rose-500/10 p-4 text-sm text-rose-300">
              <p>{error}</p>
              {backendOffline && (
                <ol className="mt-3 list-decimal space-y-1 pl-5 text-xs text-slate-300">
                  <li>Open a terminal in VS Code (Terminal {'>'} New Terminal).</li>
                  <li>Run: <code className="rounded bg-black/40 px-1.5 py-0.5 text-purple-200">pip install -r requirements.txt</code></li>
                  <li>Run: <code className="rounded bg-black/40 px-1.5 py-0.5 text-purple-200">uvicorn backend.main:app --port 8000</code></li>
                  <li>Verify it works: open <code className="rounded bg-black/40 px-1.5 py-0.5 text-purple-200">http://localhost:8000/api/health</code> — it should say ok.</li>
                </ol>
              )}
              <button onClick={load} className="btn-ghost mt-3 !py-1.5">Retry</button>
            </div>
          )}

          {loading && !error && (
            <div className="flex items-center gap-3 rounded-xl border border-white/10 bg-white/5 p-4 text-sm text-slate-300">
              <Loader2 className="h-4 w-4 animate-spin text-purple-400" />
              Loading your library...
            </div>
          )}

          {view === 'upload' && <UploadZone onUploaded={handleUploaded} />}
          {view === 'dm' && <DMDetection />}
          {view === 'dashboard' && (
            <DashboardView
              videos={videos}
              categoryCounts={categoryCounts}
              avgConfidence={avgConfidence}
              correctedCount={correctedCount}
              loading={loading}
              onOpen={setSelected}
              onGoUpload={() => setView('upload')}
              onGoReels={() => setView('reels')}
              onGoCategory={(c) => setView(`cat-${c}` as ViewId)}
            />
          )}

          {view === 'insights' && (
            <InsightsView videos={videos} avgConfidence={avgConfidence} correctedCount={correctedCount} />
          )}

          {(view === 'reels' || activeCategory) && (
            <GalleryView videos={filtered} loading={loading} onOpen={setSelected} />
          )}
        </div>
      </main>
      {selected && (
        <VideoModal
          video={selected}
          videos={videos}
          onOpen={setSelected}
          onClose={() => setSelected(null)}
          onUpdated={handleUpdated}
          onDeleted={handleDeleted}
        />
      )}
    </div>
  );
}

function DashboardView({ videos, categoryCounts, avgConfidence, correctedCount, loading, onOpen, onGoUpload, onGoReels, onGoCategory }: {
  videos: VideoItem[];
  categoryCounts: Record<string, number>;
  avgConfidence: number;
  correctedCount: number;
  loading: boolean;
  onOpen: (v: VideoItem) => void;
  onGoUpload: () => void;
  onGoReels: () => void;
  onGoCategory: (c: string) => void;
}) {
  return (
    <div className="space-y-8">
      <div className="glass-card flex flex-col items-start justify-between gap-4 bg-gradient-to-r from-purple-600/15 to-fuchsia-600/10 p-6 sm:flex-row sm:items-center">
        <div>
          <h2 className="text-lg font-semibold text-white">Organize your saved reels</h2>
          <p className="mt-1 text-sm text-slate-400">
            Upload the reels you've saved and let AI categorize them and explain what you gain from each one.
          </p>
        </div>
        <button onClick={onGoUpload} className="btn-primary shrink-0">
          <UploadCloud className="h-4 w-4" /> Upload reels
        </button>
      </div>

      <div className="grid grid-cols-3 gap-4">
        <div className="glass-card p-5">
          <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-purple-500 to-fuchsia-600">
            <Film className="h-5 w-5 text-white" />
          </div>
          <p className="text-2xl font-bold text-white">{videos.length}</p>
          <p className="mt-0.5 text-xs text-slate-400">Reels organized</p>
        </div>
        <div className="glass-card p-5">
          <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-sky-500 to-blue-600">
            <Layers className="h-5 w-5 text-white" />
          </div>
          <p className="text-2xl font-bold text-white">{Object.keys(categoryCounts).length}</p>
          <p className="mt-0.5 text-xs text-slate-400">Categories in use</p>
        </div>
        <div className="glass-card p-5">
          <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-emerald-500 to-teal-600">
            <Sparkles className="h-5 w-5 text-white" />
          </div>
          <p className="text-2xl font-bold text-white">{avgConfidence}%</p>
          <p className="mt-0.5 text-xs text-slate-400">Avg. AI confidence</p>
        </div>
      </div>

      <div>
        <h2 className="mb-4 text-lg font-semibold text-white">Category collections</h2>
        <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
          {CATEGORIES.filter((c) => (categoryCounts[c] || 0) > 0).map((cat) => (
            <button
              key={cat}
              onClick={() => onGoCategory(cat)}
              className="glass-card glass-card-hover p-4 text-left"
            >
              <p className="text-sm font-semibold text-white">{cat}</p>
              <p className="mt-0.5 text-xs text-slate-400">{categoryCounts[cat]} reel{categoryCounts[cat] === 1 ? '' : 's'}</p>
            </button>
          ))}
        </div>
      </div>

      <div>
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-lg font-semibold text-white">Recently added</h2>
          {videos.length > 4 && (
            <button onClick={onGoReels} className="text-xs font-medium text-purple-300 hover:text-purple-200">
              View all
            </button>
          )}
        </div>
        {loading ? (
          <p className="text-sm text-slate-500">Loading your library...</p>
        ) : videos.length === 0 ? (
          <div className="glass-card p-10 text-center">
            <Film className="mx-auto mb-3 h-10 w-10 text-slate-600" />
            <p className="text-sm font-medium text-white">Your library is empty</p>
            <p className="mt-1 text-xs text-slate-500">Upload your first saved reel to see the AI organize it.</p>
            <button onClick={onGoUpload} className="btn-primary mt-4">
              <UploadCloud className="h-4 w-4" /> Upload a reel
            </button>
          </div>
        ) : (
          <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4">
            {videos.slice(0, 8).map((v) => <VideoCard key={v.id} video={v} onOpen={onOpen} />)}
          </div>
        )}
      </div>
    </div>
  );
}

function GalleryView({ videos, loading, onOpen }: { videos: VideoItem[]; loading: boolean; onOpen: (v: VideoItem) => void }) {
  if (loading) return <p className="text-sm text-slate-500">Loading reels...</p>;
  if (videos.length === 0) {
    return (
      <div className="glass-card p-10 text-center">
        <Film className="mx-auto mb-3 h-10 w-10 text-slate-600" />
        <p className="text-sm font-medium text-white">No reels found</p>
        <p className="mt-1 text-xs text-slate-500">Try a different search or upload something new.</p>
      </div>
    );
  }
  return (
    <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4">
      {videos.map((v) => <VideoCard key={v.id} video={v} onOpen={onOpen} />)}
    </div>
  );
}

function InsightsView({ videos, avgConfidence, correctedCount }: { videos: VideoItem[]; avgConfidence: number; correctedCount: number }) {
  const distribution = useMemo(() => {
    const counts: Record<string, number> = {};
    for (const v of videos) {
      const c = v.user_category || v.category;
      counts[c] = (counts[c] || 0) + 1;
    }
    return CATEGORIES.map((c) => ({ category: c, count: counts[c] || 0 })).sort((a, b) => b.count - a.count);
  }, [videos]);

  const lowConfidence = videos.filter((v) => v.confidence < 0.45 && !v.corrected);
  const maxCount = Math.max(1, ...distribution.map((d) => d.count));

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-3 gap-4">
        <div className="glass-card p-5">
          <p className="text-2xl font-bold text-white">{avgConfidence}%</p>
          <p className="mt-0.5 text-xs text-slate-400">Average AI confidence</p>
        </div>
        <div className="glass-card p-5">
          <p className="text-2xl font-bold text-white">{correctedCount}</p>
          <p className="mt-0.5 text-xs text-slate-400">Your corrections</p>
        </div>
        <div className="glass-card p-5">
          <p className="text-2xl font-bold text-white">{videos.length}</p>
          <p className="mt-0.5 text-xs text-slate-400">Reels analyzed</p>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <div className="glass-card p-6">
          <h3 className="text-sm font-semibold text-white">Library distribution</h3>
          <div className="mt-4 space-y-3">
            {distribution.map(({ category, count }) => (
              <div key={category} className="flex items-center gap-3">
                <span className="w-36 shrink-0 truncate text-xs font-medium text-slate-400">{category}</span>
                <div className="h-3 flex-1 overflow-hidden rounded-full bg-white/5">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-purple-500 to-fuchsia-500 transition-all duration-700"
                    style={{ width: `${(count / maxCount) * 100}%` }}
                  />
                </div>
                <span className="w-8 text-right text-xs font-semibold text-slate-300">{count}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="glass-card p-6">
          <h3 className="text-sm font-semibold text-white">Needs your review</h3>
          <p className="mt-1 text-xs text-slate-500">Reels where the AI was less than 45% confident and you haven't corrected them yet.</p>
          {lowConfidence.length === 0 ? (
            <p className="mt-4 text-xs text-slate-500">Nothing here — the model is confident about your whole library.</p>
          ) : (
            <div className="mt-4 space-y-2">
              {lowConfidence.map((v) => (
                <div key={v.id} className="flex items-center justify-between rounded-xl border border-amber-500/20 bg-amber-500/5 p-3">
                  <div className="min-w-0">
                    <p className="truncate text-xs font-medium text-white">{v.original_name}</p>
                    <p className="text-[11px] text-slate-500">Guessed: {v.category} · {Math.round(v.confidence * 100)}%</p>
                  </div>
                  <span className="ml-3 flex shrink-0 items-center gap-1 rounded-lg bg-amber-500/20 px-2 py-1 text-[11px] font-semibold text-amber-300">
                    <CheckCircle2 className="h-3 w-3" /> Review
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
