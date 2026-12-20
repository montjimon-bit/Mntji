import { doc, setDoc } from 'firebase/firestore';
import { useState, type FormEvent } from 'react';
import { GOVERNORATES, normalizeOmanPhone } from '../../shared/config';
import type { Store } from '../../shared/types';
import { useAuth } from '../lib/auth';
import { db } from '../lib/firebase';
import { makeThumb } from '../lib/image';
import { errorText, useLang } from '../lib/i18n';
import { Label, Notice } from './ui';

/** Create or edit the signed-in user's store. The doc id is the owner's uid (enforced by rules). */
export function StoreForm({ store, onSaved }: { store?: Store | null; onSaved?: () => void }) {
  const { tr, lang } = useLang();
  const { user } = useAuth();
  const [logo, setLogo] = useState(store?.logo ?? '');
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<{ tone: 'error' | 'ok'; text: string } | null>(null);

  async function pickLogo(f?: File) {
    if (!f) return;
    try { setLogo(await makeThumb(f)); } catch { setMsg({ tone: 'error', text: tr('تعذّرت قراءة الصورة.', "Couldn't read that image.") }); }
  }

  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const whatsapp = normalizeOmanPhone(String(f.get('whatsapp')));
    if (!whatsapp) return setMsg({ tone: 'error', text: errorText('invalid_phone', tr) });
    setBusy(true);
    setMsg(null);
    try {
      await setDoc(doc(db, 'stores', user!.uid), {
        name: String(f.get('name')).trim(),
        bio: String(f.get('bio') || '').trim(),
        governorate: String(f.get('governorate')),
        whatsapp,
        logo,
        status: store?.status ?? 'active',
        createdAt: store?.createdAt ?? Date.now(),
      });
      setMsg({ tone: 'ok', text: tr('تم الحفظ.', 'Saved.') });
      onSaved?.();
    } catch (err: any) {
      setMsg({ tone: 'error', text: errorText(err.code, tr) });
    } finally {
      setBusy(false);
    }
  }

  return (
    <form onSubmit={submit} className="grid gap-5 md:grid-cols-2">
      <div className="flex items-center gap-4 md:col-span-2">
        <span className="grid size-20 shrink-0 place-items-center overflow-hidden rounded-full bg-gold-soft text-sm text-muted">
          {logo ? <img src={logo} alt="" className="size-full object-cover" /> : tr('الشعار', 'Logo')}
        </span>
        <label className="btn btn-ghost cursor-pointer">
          {tr('اختر شعار المتجر', 'Choose a logo')}
          <input type="file" accept="image/*" className="sr-only" onChange={(e) => pickLogo(e.target.files?.[0])} />
        </label>
      </div>
      <div>
        <Label htmlFor="s-name">{tr('اسم المتجر', 'Store name')}</Label>
        <input id="s-name" name="name" className="field" required minLength={2} maxLength={60} defaultValue={store?.name} />
      </div>
      <div>
        <Label htmlFor="s-wa">{tr('رقم واتساب المتجر (تصلك الطلبات عليه)', 'Store WhatsApp (orders reach you here)')}</Label>
        <input id="s-wa" name="whatsapp" className="field" dir="ltr" inputMode="tel" required placeholder="9xxxxxxx" defaultValue={store?.whatsapp?.replace(/^968/, '')} />
      </div>
      <div>
        <Label htmlFor="s-gov">{tr('المحافظة', 'Governorate')}</Label>
        <select id="s-gov" name="governorate" className="field" required defaultValue={store?.governorate ?? ''}>
          <option value="" disabled>{tr('اختر', 'Choose')}</option>
          {GOVERNORATES.map((g) => <option key={g.id} value={g.id}>{g[lang]}</option>)}
        </select>
      </div>
      <div className="md:col-span-2">
        <Label htmlFor="s-bio">{tr('نبذة قصيرة عن متجرك', 'A short line about your store')}</Label>
        <textarea id="s-bio" name="bio" className="field min-h-24" maxLength={400} defaultValue={store?.bio} placeholder={tr('مثلاً: حلويات عُمانية نسويها في البيت من وصفات الوالدة.', "e.g. Omani sweets made at home from mum's recipes.")} />
      </div>
      {msg && <div className="md:col-span-2"><Notice tone={msg.tone}>{msg.text}</Notice></div>}
      <button className="btn btn-primary md:col-span-2 md:justify-self-start" disabled={busy}>
        {store ? tr('حفظ التغييرات', 'Save changes') : tr('افتح المتجر', 'Open my store')}
      </button>
    </form>
  );
}
