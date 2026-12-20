import { MessageCircle, Send, X } from 'lucide-react';
import { useEffect, useRef, useState, type FormEvent } from 'react';
import { api } from '../lib/api';
import { useAuth } from '../lib/auth';
import { errorText, useLang } from '../lib/i18n';

interface Msg { role: 'user' | 'model'; text: string }

export function AwniChat() {
  const { tr } = useLang();
  const { user, openAuth } = useAuth();
  const [open, setOpen] = useState(false);
  const [msgs, setMsgs] = useState<Msg[]>([]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const list = useRef<HTMLDivElement>(null);
  useEffect(() => { list.current?.scrollTo({ top: list.current.scrollHeight }); }, [msgs, busy]);

  async function send(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const input = e.currentTarget.elements.namedItem('m') as HTMLInputElement;
    const message = input.value.trim();
    if (!message || busy) return;
    if (!user) return openAuth();
    input.value = '';
    setError('');
    const history = msgs.slice(-8);
    setMsgs((m) => [...m, { role: 'user', text: message }]);
    setBusy(true);
    try {
      const { reply } = await api<{ reply: string }>('ai/chat', { message, history });
      setMsgs((m) => [...m, { role: 'model', text: reply }]);
    } catch (err: any) {
      setError(errorText(err.message, tr));
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="fixed bottom-4 end-4 z-40 flex flex-col items-end gap-3">
      {open && (
        <section
          aria-label={tr('عوني، مساعد منتجي', 'Awni, the Montaji assistant')}
          className="card flex h-[min(520px,calc(100dvh-7rem))] w-[min(380px,calc(100vw-2rem))] flex-col overflow-hidden shadow-[0_12px_40px_-12px_rgb(15_44_55/0.35)]"
        >
          <div className="flex items-center justify-between bg-petrol px-4 py-3 text-paper">
            <div>
              <p className="font-display text-lg leading-tight">{tr('عوني', 'Awni')}</p>
              <p className="text-sm text-paper/70">{tr('أسأله عن الشراء، أو كيف تبدأ مشروعك', 'Ask about buying, or starting your business')}</p>
            </div>
            <button onClick={() => setOpen(false)} className="rounded-lg p-1.5 hover:bg-petrol-deep" aria-label={tr('إغلاق', 'Close')}>
              <X size={20} aria-hidden />
            </button>
          </div>
          <div ref={list} className="flex flex-1 flex-col gap-3 overflow-y-auto p-4" aria-live="polite">
            {msgs.length === 0 && (
              <p className="text-[15px] text-muted">
                {tr('مثلاً: "كيف أسعّر الحلوى اللي أسويها في البيت؟" أو "وش أحتاج عشان أطلع سجل تجاري منزلي؟"', 'For example: "How should I price homemade sweets?"')}
              </p>
            )}
            {msgs.map((m, i) => (
              <p
                key={i}
                className={`max-w-[85%] whitespace-pre-wrap rounded-xl px-3.5 py-2.5 text-[15px] ${m.role === 'user' ? 'self-end bg-petrol text-paper' : 'self-start bg-sand text-ink'}`}
              >
                {m.text}
              </p>
            ))}
            {busy && <p className="self-start text-sm text-muted">{tr('عوني يكتب...', 'Awni is typing...')}</p>}
            {error && <p role="alert" className="text-sm text-danger">{error}</p>}
          </div>
          <form onSubmit={send} className="flex gap-2 border-t border-line p-3">
            <input name="m" className="field" maxLength={1000} placeholder={tr('اكتب سؤالك', 'Type your question')} aria-label={tr('رسالتك', 'Your message')} />
            <button className="btn btn-primary px-3" disabled={busy} aria-label={tr('إرسال', 'Send')}>
              <Send size={18} className="rtl:-scale-x-100" aria-hidden />
            </button>
          </form>
        </section>
      )}
      <button
        onClick={() => setOpen(!open)}
        className="btn btn-gold rounded-full shadow-[0_8px_24px_-10px_rgb(15_44_55/0.5)]"
        aria-expanded={open}
      >
        <MessageCircle size={20} aria-hidden />
        {tr('اسأل عوني', 'Ask Awni')}
      </button>
    </div>
  );
}
