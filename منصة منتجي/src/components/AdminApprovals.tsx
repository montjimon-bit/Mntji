import React, { useEffect, useState } from 'react';
import { useCart } from '../context/CartContext';
import type { UserProfile } from '../context/AuthContext';
import { approveCourse, listenDrivers, listenStudentApplications, setDriverApproved, setStudentCompanyStatus } from '../services/marketplace-service';

const yes = 'px-4 py-2 rounded-xl bg-[#153e4d] hover:bg-[#1f5b70] text-white text-xs font-bold cursor-pointer disabled:opacity-50';
const no = 'px-4 py-2 rounded-xl border border-slate-300 text-slate-700 hover:bg-slate-50 text-xs font-bold cursor-pointer disabled:opacity-50';

export const AdminApprovals: React.FC = () => {
  const { myListings, deleteProduct } = useCart();
  const [drivers, setDrivers] = useState<UserProfile[]>([]);
  const [companies, setCompanies] = useState<UserProfile[]>([]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(false);
  const courses = myListings.filter((p) => p.status === 'pending');

  useEffect(() => listenDrivers(setDrivers), []);
  useEffect(() => listenStudentApplications(setCompanies), []);

  const run = async (action: () => Promise<void>) => {
    setBusy(true);
    setError(false);
    try {
      await action();
    } catch (err) {
      console.error(err);
      setError(true);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-6">
      {error && <p role="alert" className="text-xs font-bold text-rose-700">تعذر الحفظ. حاول مرة ثانية.</p>}

      <section className="bg-white rounded-3xl border border-slate-200 p-5 space-y-3">
        <h3 className="text-sm font-black text-[#153e4d]">دورات تنتظر موافقتك ({courses.length})</h3>
        {courses.length === 0 && <p className="text-xs text-slate-500">ما في دورات جديدة.</p>}
        <ul className="divide-y divide-slate-100">
          {courses.map((course) => (
            <li key={course.id} className="py-3 flex flex-wrap items-center justify-between gap-3">
              <div className="min-w-0 max-w-xl text-xs space-y-1">
                <p className="font-bold text-slate-900">{course.title}</p>
                <p className="text-slate-500">
                  {course.seller.name}، المدرب: {course.instructor}، {course.duration}، {course.price ? `${course.price.toFixed(3)} ر.ع.` : 'مجاناً'}
                </p>
                <p className="text-slate-600 leading-relaxed">{course.description}</p>
              </div>
              <div className="flex gap-2">
                <button type="button" disabled={busy} onClick={() => run(() => approveCourse(course.id))} className={yes}>وافق</button>
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => window.confirm(`تحذف دورة "${course.title}" نهائياً؟`) && run(() => deleteProduct(course.id))}
                  className={no}
                >
                  ارفض واحذف
                </button>
              </div>
            </li>
          ))}
        </ul>
      </section>

      <section className="bg-white rounded-3xl border border-slate-200 p-5 space-y-3">
        <h3 className="text-sm font-black text-[#153e4d]">الشركات الطلابية ({companies.length})</h3>
        {companies.length === 0 && <p className="text-xs text-slate-500">ما سجّلت أي شركة بعد.</p>}
        <ul className="divide-y divide-slate-100">
          {companies.map(({ userId, storeName, displayName, phone, studentCompany }) => (
            <li key={userId} className="py-3 flex flex-wrap items-center justify-between gap-3">
              <div className="min-w-0 max-w-xl text-xs space-y-1">
                <p className="font-bold text-slate-900">{storeName || displayName}</p>
                <p className="text-slate-500">{studentCompany!.college}{phone && `، ${phone}`}</p>
                <p className="text-slate-600 leading-relaxed whitespace-pre-line break-words">{studentCompany!.about}</p>
              </div>
              <div className="flex gap-2">
                {studentCompany!.status !== 'approved' && (
                  <button type="button" disabled={busy} onClick={() => run(() => setStudentCompanyStatus(userId, 'approved'))} className={yes}>وافق</button>
                )}
                {studentCompany!.status !== 'rejected' && (
                  <button type="button" disabled={busy} onClick={() => run(() => setStudentCompanyStatus(userId, 'rejected'))} className={no}>
                    {studentCompany!.status === 'approved' ? 'أوقف العرض' : 'ارفض'}
                  </button>
                )}
              </div>
            </li>
          ))}
        </ul>
      </section>

      <section className="bg-white rounded-3xl border border-slate-200 p-5 space-y-3">
        <h3 className="text-sm font-black text-[#153e4d]">المندوبون ({drivers.length})</h3>
        {drivers.length === 0 && <p className="text-xs text-slate-500">ما سجّل أي مندوب بعد.</p>}
        <ul className="divide-y divide-slate-100">
          {[...drivers]
            .sort((a, b) => Number(Boolean(a.driverApproved)) - Number(Boolean(b.driverApproved)))
            .map((driver) => (
              <li key={driver.userId} className="py-3 flex flex-wrap items-center justify-between gap-3">
                <div className="text-xs space-y-1">
                  <p className="font-bold text-slate-900">{driver.displayName}</p>
                  <p className="text-slate-500">
                    {driver.governorate ? `${driver.wilayat}، ${driver.governorate}` : 'ما حدد منطقته'}
                  </p>
                  {driver.phone && <p className="text-slate-500 tabular-nums">{driver.phone}</p>}
                </div>
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => run(() => setDriverApproved(driver.userId, !driver.driverApproved))}
                  className={driver.driverApproved ? no : yes}
                >
                  {driver.driverApproved ? 'أوقف الحساب' : 'وافق'}
                </button>
              </li>
            ))}
        </ul>
      </section>
    </div>
  );
};
