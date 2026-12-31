import { useMemo, useState } from 'react';
import { ShieldAlert, Briefcase, Handshake, Users, Sparkles, Copy } from 'lucide-react';
import { translateDm } from '../api';
type DmType = 'Spam / Scam' | 'Collab' | 'Professional' | 'Friend';

const DUMMY_DMS = [
  { id: 1, name: 'glowbrand_official', text: 'Hi! We loved your reels. We want a paid collaboration to promote our skincare product. Please share your rate card.' },
  { id: 2, name: 'rahul_friend', text: 'Bro, are we going for a movie tomorrow? Are you free in the evening?' },
  { id: 3, name: 'win_money_fast', text: 'Congratulations! You won free money. Click this link now: bit.ly/win123' },
  { id: 4, name: 'priya_client', text: 'Hello, we have a project for our business. Can we schedule a meeting tomorrow to discuss the quotation?' },
  { id: 5, name: 'stylekart', text: 'We would like to send you a PR package for a sponsored post. Are you interested in this brand collaboration?' },
  { id: 6, name: 'sneha_07', text: 'Your last reel was really good. What is the name of that song?' },
  { id: 7, name: 'crypto_earn_daily', text: 'Earn 5000 per day from home. Send your OTP and click www.fastcash.example to start.' },
  { id: 8, name: 'arjun_studio', text: 'Hi, I need your video editing service for a client project. Please share your price and timeline.' },
];

function detectDm(text: string): DmType {
  const t = text.toLowerCase();
  if (/(http|www\.|bit\.ly|click|free money|win|prize|otp|password|lottery|earn)/.test(t)) return 'Spam / Scam';
  if (/(collab|brand|promotion|promote|sponsored|pr package|paid)/.test(t)) return 'Collab';
  if (/(meeting|project|client|business|quotation|service|price)/.test(t)) return 'Professional';
  return 'Friend';
}

const TABS: ('All' | DmType)[] = ['All', 'Collab', 'Professional', 'Friend', 'Spam / Scam'];

export function DMDetection() {
  const [tab, setTab] = useState<'All' | DmType>('All');
  const [selected, setSelected] = useState(DUMMY_DMS[0]);
  const [intent, setIntent] = useState('');
  const [reply, setReply] = useState('');

  const messages = useMemo(() => DUMMY_DMS.map((m) => ({ ...m, type: detectDm(m.text) })), []);
  const visible = tab === 'All' ? messages : messages.filter((m) => m.type === tab);
  const selectedType = detectDm(selected.text);

    const makeReply = async () => {
    if (!intent.trim()) return;
    if (selectedType === 'Spam / Scam') {
      setReply('This is spam. Do not reply or click the link. Delete and block this account.');
      return;
    }
    setReply('Translating...');
    try {
      setReply(await translateDm(intent));
    } catch {
      setReply('Translation failed. Backend running unda chudu.');
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap gap-2">
        {TABS.map((t) => (
          <button key={t} onClick={() => setTab(t)}
            className={`rounded-full px-4 py-2 text-xs font-semibold ${tab === t ? 'bg-purple-600 text-white' : 'bg-white/5 text-slate-300'}`}>
            {t} ({t === 'All' ? messages.length : messages.filter((m) => m.type === t).length})
          </button>
        ))}
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <div className="glass-card space-y-3 p-5">
          {visible.map((m) => (
            <button key={m.id} onClick={() => { setSelected(m); setReply(''); }}
              className={`w-full rounded-xl border p-4 text-left ${selected.id === m.id ? 'border-purple-500/50 bg-purple-500/10' : 'border-white/5 bg-white/5'}`}>
              <div className="flex items-center justify-between gap-3">
                <p className="text-sm font-semibold text-white">@{m.name}</p>
                <span className={`flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-semibold ${
                  m.type === 'Spam / Scam' ? 'bg-rose-500/20 text-rose-300' :
                  m.type === 'Collab' ? 'bg-purple-500/20 text-purple-300' :
                  m.type === 'Professional' ? 'bg-sky-500/20 text-sky-300' : 'bg-emerald-500/20 text-emerald-300'}`}>
                  {m.type === 'Spam / Scam' && <ShieldAlert className="h-3 w-3" />}
                  {m.type === 'Collab' && <Handshake className="h-3 w-3" />}
                  {m.type === 'Professional' && <Briefcase className="h-3 w-3" />}
                  {m.type === 'Friend' && <Users className="h-3 w-3" />}
                  {m.type}
                </span>
              </div>
              <p className="mt-1 text-xs text-slate-400">{m.text}</p>
              {m.type === 'Spam / Scam' && <p className="mt-2 text-xs font-semibold text-rose-300">Warning: Do not click the link. Delete this message.</p>}
            </button>
          ))}
        </div>

        <div className="glass-card h-fit p-6">
          <h2 className="text-base font-semibold text-white">AI Assistant</h2>
          <p className="mt-1 text-xs text-slate-400">Selected: @{selected.name} · {selectedType}</p>
          <p className="mt-4 rounded-xl bg-white/5 p-3 text-sm text-slate-300">{selected.text}</p>
          <textarea value={intent} onChange={(e) => setIntent(e.target.value)} rows={3}
            placeholder="Type what you want to say, for example: ask the rate, ask for details"
            className="input-field mt-4 w-full resize-none" />
          <button onClick={makeReply} className="btn-primary mt-4">
            <Sparkles className="h-4 w-4" /> Generate English Reply
          </button>
          {reply && (
            <div className="mt-5 rounded-xl border border-white/10 bg-white/5 p-4">
              <p className="text-sm text-slate-200">{reply}</p>
              <button onClick={() => navigator.clipboard.writeText(reply)} className="btn-ghost mt-3 !py-1.5">
                <Copy className="h-3.5 w-3.5" /> Copy Reply
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}