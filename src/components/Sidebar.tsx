import { LayoutDashboard, UploadCloud, Film, BarChart3, Video, MessagesSquare } from 'lucide-react';

const NAV_ITEMS = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'upload', label: 'Upload', icon: UploadCloud },
  { id: 'reels', label: 'My Reels', icon: Film },
  { id: 'insights', label: 'AI Insights', icon: BarChart3 },
  { id: 'dm', label: 'DM Detection', icon: MessagesSquare },
] as const;

export type ViewId = (typeof NAV_ITEMS)[number]['id'] | `cat-${string}`;

interface SidebarProps {
  activeView: string;
  onViewChange: (view: ViewId) => void;
  categoryCounts: Record<string, number>;
}

export function Sidebar({ activeView, onViewChange, categoryCounts }: SidebarProps) {
  return (
    <aside className="flex h-full w-60 shrink-0 flex-col border-r border-white/5 bg-[#0d1220]">
      <div className="flex items-center gap-3 px-6 py-6">
        <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-purple-500 to-fuchsia-600 shadow-lg shadow-purple-900/50">
          <Video className="h-4.5 w-4.5 text-white" />
        </div>
        <h1 className="text-base font-bold tracking-tight text-white">SmartReel AI</h1>
      </div>

      <nav className="flex-1 space-y-1 px-3">
        {NAV_ITEMS.map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            onClick={() => onViewChange(id)}
            className={`flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-all ${
              activeView === id
                ? 'bg-purple-600/20 text-purple-200'
                : 'text-slate-400 hover:bg-white/5 hover:text-slate-200'
            }`}
          >
            <Icon className={`h-4 w-4 shrink-0 ${activeView === id ? 'text-purple-300' : 'text-slate-500'}`} />
            {label}
          </button>
        ))}

        <p className="px-3 pb-2 pt-6 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
          Categories
        </p>
        {Object.entries(categoryCounts)
          .sort((a, b) => b[1] - a[1])
          .map(([cat, count]) => (
            <button
              key={cat}
              onClick={() => onViewChange(`cat-${cat}`)}
              className={`flex w-full items-center justify-between rounded-xl px-3 py-2 text-sm transition-all ${
                activeView === `cat-${cat}`
                  ? 'bg-purple-600/20 text-purple-200'
                  : 'text-slate-400 hover:bg-white/5 hover:text-slate-200'
              }`}
            >
              <span className="truncate text-left">{cat}</span>
              <span className="ml-2 shrink-0 rounded-full bg-white/10 px-2 text-[11px] font-semibold text-slate-300">
                {count}
              </span>
            </button>
          ))}
      </nav>
    </aside>
  );
}
