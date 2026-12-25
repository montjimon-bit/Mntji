import { MONTHS, WHAT_IFS, study, type CostItem, type Plan } from './feasibility';
import { headline, notes, omr, pieces, type T } from './feasibility-text';

// صفحة A4 بوحدات 96dpi
const W = 794;
const H = 1123;
const EDGE = 60;
const INK = '#10262f';
const SOFT = '#5a6d75';
const LINE = '#d5dcda';
const GOLD = '#80591f';
const PETROL = '#153e4d';
const BAD = '#b3342d';

const BODY = "'IBM Plex Sans Arabic','IBM Plex Sans',sans-serif";
const TITLE = "'Noto Naskh Arabic','Newsreader',serif";

/** المتصفح هو الذي يرسم العربي، فيطلع متصل وصحيح بدون مكتبة PDF ولا خط مرفق */
export const drawReport = async (plan: Plan, rtl: boolean, t: T, scale: number): Promise<HTMLCanvasElement[]> => {
  const sample = 'منتجي Montaji 0123';
  await Promise.all(
    [`400 15px ${BODY}`, `500 15px ${BODY}`, `600 15px ${BODY}`, `500 34px ${TITLE}`].map((f) => document.fonts.load(f, sample))
  ).catch(() => {}); // بدون إنترنت يكمل بخط الجهاز

  const s = study(plan);
  const pages: HTMLCanvasElement[] = [];
  let ctx!: CanvasRenderingContext2D;
  let y = 0;

  const start = rtl ? W - EDGE : EDGE;
  const end = rtl ? EDGE : W - EDGE;
  const inward = rtl ? -1 : 1;

  const text = (value: string, x: number, at: number, font: string, color = INK, align: 'start' | 'end' | 'center' = 'start') => {
    ctx.font = font;
    ctx.fillStyle = color;
    ctx.textAlign = align;
    ctx.fillText(value, x, at);
  };
  const rule = (at: number, color = LINE, width = 1) => {
    ctx.fillStyle = color;
    ctx.fillRect(EDGE, at, W - EDGE * 2, width);
  };
  const wrap = (value: string, font: string, max: number) => {
    ctx.font = font;
    const lines: string[] = [];
    let line = '';
    for (const word of value.split(/\s+/).filter(Boolean)) {
      // كلمة أطول من السطر تنكسر بدل ما تطلع برا الصفحة
      let rest = word;
      while (ctx.measureText(rest).width > max) {
        if (line) lines.push(line);
        line = '';
        let cut = rest.length - 1;
        while (cut > 1 && ctx.measureText(rest.slice(0, cut)).width > max) cut--;
        lines.push(rest.slice(0, cut));
        rest = rest.slice(cut);
      }
      const next = line ? `${line} ${rest}` : rest;
      if (ctx.measureText(next).width > max) {
        lines.push(line);
        line = rest;
      } else line = next;
    }
    if (line) lines.push(line);
    return lines;
  };
  const clip = (value: string, font: string, max: number) => {
    const [first, more] = wrap(value, font, max);
    return more ? `${wrap(value, font, max - 16)[0]}…` : first || '';
  };

  const newPage = () => {
    const canvas = document.createElement('canvas');
    canvas.width = Math.round(W * scale);
    canvas.height = Math.round(H * scale);
    ctx = canvas.getContext('2d')!;
    ctx.scale(scale, scale);
    ctx.direction = rtl ? 'rtl' : 'ltr';
    ctx.fillStyle = '#fff';
    ctx.fillRect(0, 0, W, H);
    pages.push(canvas);
    text(t('مُنتجي', 'Montaji'), start, 66, `500 24px ${TITLE}`, PETROL);
    text(new Date().toLocaleDateString(rtl ? 'ar-OM-u-nu-latn' : 'en-GB', { year: 'numeric', month: 'long', day: 'numeric' }), end, 64, `400 13px ${BODY}`, SOFT, 'end');
    // نفس نقشة المعيّنات في الموقع
    ctx.strokeStyle = GOLD;
    ctx.lineWidth = 1;
    for (let x = EDGE; x + 12 < W - EDGE; x += 14) {
      ctx.beginPath();
      ctx.moveTo(x + 7, 82);
      ctx.lineTo(x + 12, 86);
      ctx.lineTo(x + 7, 90);
      ctx.lineTo(x + 2, 86);
      ctx.closePath();
      ctx.stroke();
    }
    y = 138;
  };
  const room = (need: number) => {
    if (y + need > H - 90) newPage();
  };
  const heading = (value: string, need = 90) => {
    room(need);
    y += 26;
    text(value, start, y, `600 17px ${BODY}`, PETROL);
    y += 14;
  };
  const row = (label: string, value: string, strong = false, color = INK) => {
    room(30);
    const font = `${strong ? 600 : 400} 14px ${BODY}`;
    text(clip(label, font, 430), start, y + 20, font);
    text(value, end, y + 20, `${strong ? 600 : 500} 14px ${BODY}`, color, 'end');
    y += 30;
    rule(y, strong ? GOLD : LINE);
  };
  const money = (n: number) => `${omr(n)} ${t('ر.ع.', 'OMR')}`;

  newPage();
  for (const line of wrap(plan.name.trim() || t('دراسة جدوى مشروعي', 'My feasibility study'), `500 34px ${TITLE}`, W - EDGE * 2).slice(0, 3)) {
    text(line, start, y, `500 34px ${TITLE}`);
    y += 50;
  }
  for (const line of wrap(plan.note, `400 14px ${BODY}`, W - EDGE * 2).slice(0, 8)) {
    text(line, start, y - 8, `400 14px ${BODY}`, SOFT);
    y += 24;
  }
  y += 14;
  text(headline(plan, [], t), start, y, `600 22px ${BODY}`, s.profit < 0 || s.margin <= 0 ? BAD : PETROL);
  y += 30;

  const facts = [
    [t('ربح القطعة', 'Profit per piece'), s.margin < 0 ? `${t('خسارة', 'Loss')} ${omr(s.margin)}` : omr(s.margin)],
    [t('مبيعات الشهر', 'Monthly sales'), omr(s.revenue)],
    [t('تغطي مصاريفك عند', 'Costs covered at'), s.breakEven === null ? t('غير ممكن', 'Not possible') : `${pieces(s.breakEven)} ${t('قطعة', 'pieces')}`],
    [t('يرجع رأس المال', 'Money back'), s.payback === null ? t('ما يرجع', 'Never') : s.payback === 0 ? t('من البداية', 'From day one') : `${t('الشهر', 'Month')} ${pieces(s.payback)}`],
  ];
  const cell = (W - EDGE * 2) / 4;
  rule(y);
  facts.forEach(([label, value], i) => {
    const x = start + inward * i * cell;
    text(label, x, y + 26, `400 12px ${BODY}`, SOFT);
    text(value, x, y + 50, `600 17px ${BODY}`);
  });
  y += 68;
  rule(y);

  // رصيد المشروع شهر بشهر
  heading(t('رصيد المشروع في أول سنتين', 'Project balance over the first two years'), 240);
  y += 8;
  const top = y;
  const tall = 170;
  const low = Math.min(0, ...s.cash);
  const high = Math.max(0, ...s.cash);
  const span = high - low || 1;
  const px = (month: number) => start + inward * (month / MONTHS) * (W - EDGE * 2);
  const py = (value: number) => top + ((high - value) / span) * tall;
  ctx.beginPath();
  ctx.moveTo(px(0), py(0));
  s.cash.forEach((v, m) => ctx.lineTo(px(m), py(v)));
  ctx.lineTo(px(MONTHS), py(0));
  ctx.closePath();
  ctx.fillStyle = 'rgb(128 89 31 / 0.12)';
  ctx.fill();
  rule(py(0), SOFT);
  ctx.beginPath();
  s.cash.forEach((v, m) => (m ? ctx.lineTo(px(m), py(v)) : ctx.moveTo(px(m), py(v))));
  ctx.strokeStyle = GOLD;
  ctx.lineWidth = 2.5;
  ctx.stroke();
  if (s.payback !== null && s.payback > 0 && s.payback <= MONTHS) {
    ctx.beginPath();
    ctx.arc(px(s.payback), py(s.cash[s.payback]), 5, 0, Math.PI * 2);
    ctx.fillStyle = PETROL;
    ctx.fill();
  }
  y = top + tall + 22;
  [0, 6, 12, 18, 24].forEach((m) =>
    text(m ? `${t('شهر', 'Month')} ${m}` : t('البداية', 'Start'), px(m), y, `400 12px ${BODY}`, SOFT, m === 0 ? 'start' : m === 24 ? 'end' : 'center')
  );
  y += 16;

  const table = (title: string, items: CostItem[], sum: number) => {
    heading(title);
    items.forEach((i, n) => {
      if (n === items.length - 1) room(60); // المجموع ما ينفصل عن آخر بند
      row(i.label.trim() || t('بند بدون اسم', 'Unnamed item'), money(i.amount));
    });
    row(t('المجموع', 'Total'), money(sum), true);
    y += 14;
  };
  heading(t('البيع', 'Sales'));
  row(t('سعر القطعة', 'Price per piece'), money(s.price));
  row(t('تكلفة القطعة', 'Cost per piece'), money(s.cost));
  row(t('المتوقع بيعه في الشهر', 'Expected monthly sales'), `${pieces(s.units)} ${t('قطعة', 'pieces')}`);
  y += 14;
  table(t('مصاريف البداية (مرة واحدة)', 'Start-up costs (once)'), plan.start, s.capital);
  table(t('المصاريف الشهرية', 'Monthly costs'), plan.monthly, s.fixed);

  heading(t('لو تغيرت الظروف', 'If things change'));
  WHAT_IFS.forEach((w) => {
    const after = study(plan, [w.id]);
    row(t(w.ar, w.en), headline(plan, [w.id], t), false, after.profit < 0 ? BAD : INK);
  });
  y += 14;

  heading(t('ملاحظات على أرقامك', 'Notes on your numbers'));
  for (const note of notes(plan, t)) {
    const lines = wrap(note, `400 14px ${BODY}`, W - EDGE * 2 - 18);
    room(lines.length * 24 + 10);
    y += 8;
    ctx.fillStyle = GOLD;
    ctx.fillRect(start + inward * 3 - 3, y + 9, 6, 6);
    for (const line of lines) {
      text(line, start + inward * 18, y + 17, `400 14px ${BODY}`);
      y += 24;
    }
  }

  pages.forEach((page, i) => {
    ctx = page.getContext('2d')!;
    rule(H - 66);
    text(
      t('دراسة أولية محسوبة من أرقام صاحب المشروع، وليست ضمان ربح ولا موافقة تمويل.', 'A first study based on the owner’s own numbers. Not a guarantee of profit or financing.'),
      start, H - 44, `400 11.5px ${BODY}`, SOFT
    );
    text(`${t('صفحة', 'Page')} ${i + 1} ${t('من', 'of')} ${pages.length}`, end, H - 44, `400 11.5px ${BODY}`, SOFT, 'end');
  });
  return pages;
};

/** ملف PDF بسيط: كل صفحة صورة بمقاس A4 */
export const imagesToPdf = (images: { data: Uint8Array; width: number; height: number }[]): Blob => {
  const encoder = new TextEncoder();
  const parts: Uint8Array[] = [];
  const offsets: number[] = [];
  let size = 0;
  const add = (part: string | Uint8Array) => {
    const bytes = typeof part === 'string' ? encoder.encode(part) : part;
    parts.push(bytes);
    size += bytes.length;
  };
  const object = (id: number, dict: string, stream?: string | Uint8Array) => {
    offsets[id] = size;
    add(`${id} 0 obj\n${dict}\n`);
    if (stream !== undefined) {
      add('stream\n');
      add(stream);
      add('\nendstream\n');
    }
    add('endobj\n');
  };

  add('%PDF-1.4\n');
  object(1, '<< /Type /Catalog /Pages 2 0 R >>');
  object(2, `<< /Type /Pages /Count ${images.length} /Kids [${images.map((_, i) => `${3 + i * 3} 0 R`).join(' ')}] >>`);
  images.forEach((image, i) => {
    const id = 3 + i * 3;
    const draw = 'q 595.28 0 0 841.89 0 0 cm /P Do Q';
    object(id, `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595.28 841.89] /Resources << /XObject << /P ${id + 2} 0 R >> >> /Contents ${id + 1} 0 R >>`);
    object(id + 1, `<< /Length ${draw.length} >>`, draw);
    object(
      id + 2,
      `<< /Type /XObject /Subtype /Image /Width ${image.width} /Height ${image.height} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${image.data.length} >>`,
      image.data
    );
  });
  const table = size;
  const count = 3 + images.length * 3;
  add(`xref\n0 ${count}\n0000000000 65535 f \n`);
  for (let id = 1; id < count; id++) add(`${String(offsets[id]).padStart(10, '0')} 00000 n \n`);
  add(`trailer\n<< /Size ${count} /Root 1 0 R >>\nstartxref\n${table}\n%%EOF\n`);
  return new Blob(parts as BlobPart[], { type: 'application/pdf' });
};

export const savePdf = async (plan: Plan, rtl: boolean, t: T) => {
  const pages = await drawReport(plan, rtl, t, 2.2);
  const images = await Promise.all(
    pages.map(async (page) => {
      const blob = await new Promise<Blob | null>((done) => page.toBlob(done, 'image/jpeg', 0.9));
      if (!blob) throw new Error('image failed');
      return { data: new Uint8Array(await blob.arrayBuffer()), width: page.width, height: page.height };
    })
  );
  const url = URL.createObjectURL(imagesToPdf(images));
  const link = document.createElement('a');
  const name = plan.name.replace(/[\\/:*?"<>|\n]+/g, ' ').trim().slice(0, 60);
  link.href = url;
  link.download = `${t('دراسة جدوى', 'Feasibility study')}${name ? ` ${name}` : ''}.pdf`;
  document.body.append(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 60_000);
};
