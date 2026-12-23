import React, { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { listenInterests, type Interest } from '../services/marketplace-service';

const input = 'w-full px-3.5 py-2.5 rounded-xl border border-slate-300 bg-white text-xs text-slate-900';
const STATUS = {
  pending: 'طلبكم عند الإدارة، وتظهر الشركة بعد الموافقة.',
  approved: 'شركتكم ظاهرة في صفحة الشركات الطلابية.',
  rejected: 'شركتكم غير معروضة حالياً. عدّلوا البيانات وأرسلوها مرة ثانية.',
};

/** تبويب البائع: تسجيل الشركة الطلابية وطلبات المستثمرين */
export const StudentCompanyPanel: React.FC = () => {
  const { user, userProfile, saveUserProfileDetails } = useAuth();
  const saved = userProfile?.studentCompany;
  const [college, setCollege] = useState(saved?.college || '');
  const [about, setAbout] = useState(saved?.about || '');
  const [seeksInvestor, setSeeksInvestor] = useState(saved?.seeksInvestor ?? true);
  const [interests, setInterests] = useState<Interest[]>([]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(false);

  const uid = user?.uid;
  useEffect(() => (uid ? listenInterests(uid, setInterests) : undefined), [uid]);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError(false);
    try {
      // أي تعديل يرجع للإدارة، حتى لا يتغير النص بعد الموافقة عليه
      await saveUserProfileDetails({
        studentCompany: { college: college.trim(), about: about.trim(), seeksInvestor, status: 'pending' },
      });
    } catch {
      setError(true);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="grid lg:grid-cols-2 gap-6">
      <form onSubmit={submit} className="bg-white rounded-3xl border border-slate-200 p-5 space-y-4 text-xs text-slate-700">
        <div className="space-y-1">
          <h3 className="text-sm font-black text-[#153e4d]">شركة طلابية</h3>
          <p>تظهر باسم متجرك «{userProfile?.storeName}» مع كل ما تعرضه في السوق.</p>
          {saved && <p role="status" className="font-bold text-[#153e4d]">{STATUS[saved.status]}</p>}
        </div>
        <label className="block space-y-1.5">
          <span className="font-bold">الكلية أو الجامعة</span>
          <input required pattern=".*\S.*" maxLength={80} value={college} onChange={(e) => setCollege(e.target.value)} className={input} />
        </label>
        <label className="block space-y-1.5">
          <span className="font-bold">فكرة الشركة، وإيش تحتاج من المستثمر</span>
          <textarea required minLength={20} maxLength={600} rows={5} value={about} onChange={(e) => setAbout(e.target.value)} className={input} />
        </label>
        <label className="flex items-center gap-2 cursor-pointer">
          <input type="checkbox" checked={seeksInvestor} onChange={(e) => setSeeksInvestor(e.target.checked)} />
          <span>نستقبل طلبات المستثمرين</span>
        </label>
        {error && <p role="alert" className="font-bold text-rose-700">تعذر الحفظ. حاول مرة ثانية.</p>}
        <button type="submit" disabled={busy} className="px-5 py-2.5 rounded-xl bg-[#153e4d] hover:bg-[#1f5b70] text-white font-bold cursor-pointer disabled:opacity-50">
          {saved ? 'احفظ وأرسل للموافقة' : 'أرسل للموافقة'}
        </button>
      </form>

      <section className="bg-white rounded-3xl border border-slate-200 p-5 space-y-3">
        <h3 className="text-sm font-black text-[#153e4d]">مستثمرون مهتمون ({interests.length})</h3>
        {interests.length === 0 && <p className="text-xs text-slate-500">ما وصلكم طلب بعد.</p>}
        <ul className="divide-y divide-slate-100">
          {interests.map((row) => (
            <li key={row.id} className="py-3 text-xs space-y-1">
              <p className="font-bold text-slate-900">{row.investorName}</p>
              <a href={`tel:+968${row.phone}`} dir="ltr" className="inline-block text-[#153e4d] underline tabular-nums">{row.phone}</a>
              <p className="text-slate-600 leading-relaxed whitespace-pre-line break-words">{row.note}</p>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
};
