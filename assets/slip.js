// Shared by "Send a slip" and the customer's page: sums, links, phone numbers and the message.
const AW = {
  money: n => '₦' + Math.round(n).toLocaleString('en-NG'),
  extra: s => s.items.reduce((t, i) => t + i[1], 0),
  whole: s => s.first + AW.extra(s),

  // The slip travels inside the link, after the #. No server is needed yet.
  pack(s) {
    const bytes = new TextEncoder().encode(JSON.stringify([1, s.from, s.to, s.job, s.first, s.phone, s.items, s.why || '', s.id || '']));
    let b = ''; for (const x of bytes) b += String.fromCharCode(x);
    return btoa(b).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  },
  visible: v => v.replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f-\u009f\u202a-\u202e\u2066-\u2069]/g, ''),
  isId: v => /^[a-z0-9]{10}$/.test(v),
  num: v => { const n = Number(String(v).replace(/[^\d.]/g, '')); return n > 0 && n <= 1e10 ? Math.round(n) : 0; },
  unpack(code) {
    try {
      const b = atob(code.replace(/-/g, '+').replace(/_/g, '/'));
      const a = JSON.parse(new TextDecoder().decode(Uint8Array.from(b, c => c.charCodeAt(0))));
      // Hidden characters that reverse text are dropped: they could make a price read backwards.
      const t = (v, n) => AW.visible(String(v ?? '')).replace(/\s+/g, ' ').trim().slice(0, n), ok = n => Number.isInteger(n) && n >= 0 && n <= 1e10;
      const s = { from: t(a[1], 40), to: t(a[2], 40), job: t(a[3], 60), first: a[4], phone: AW.phone(t(a[5], 20)) || '',
        items: a[6].slice(0, 12).map(i => [t(i[0], 80), i[1]]), why: t(a[7], 160), id: AW.isId(a[8]) ? a[8] : '' }; // older links stop at a[6] or a[7]
      return a[0] === 1 && s.from && ok(s.first) && s.items.length && s.items.every(i => i[0] && ok(i[1]) && i[1] > 0) ? s : null;
    } catch { return null; }
  },

  // Is this the real website (not a preview, and not a file on a computer)?
  live: () => /^https?:$/.test(location.protocol) && self.top === self,
  link: s => new URL('slip.html', location.href).href.split('#')[0] + '#' + AW.pack(s),

  // 0803 123 4567 becomes 2348031234567. Numbers from other countries start with +.
  phone(v) {
    const plus = /^\s*(\+|00)/.test(v), d = v.replace(/\D/g, '').replace(/^00/, '');
    if (/^0[789]\d{9}$/.test(d) && !plus) return '234' + d.slice(1);
    if (/^234[789]\d{9}$/.test(d)) return d;
    return plus && !d.startsWith('234') && d.length >= 8 && d.length <= 15 ? d : null;
  },
  wa: (phone, text) => 'https://wa.me/' + (phone || '') + '?text=' + encodeURIComponent(text),

  message: (s, link) => `Hello ${s.to || 'there'}, this is ${s.from}.\n\nI found extra work on your ${s.job || 'job'}:\n` +
    s.items.map(i => `• ${i[0]}: ${AW.money(i[1])}`).join('\n') +
    (s.why ? `\n\nWhy it is needed: ${s.why}` : '') +
    `\n\nExtra: ${AW.money(AW.extra(s))}\nWhole job, with this: ${AW.money(AW.whole(s))}\n\nI have not started it. Please open this to approve or decline:\n${link}`,

  keep(k, v) { try { v == null ? localStorage.removeItem(k) : localStorage.setItem(k, JSON.stringify(v)); } catch {} },
  kept(k) { try { return JSON.parse(localStorage.getItem(k)); } catch { return null; } },
  el(tag, cls, text) { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; },
  rows(list) {
    const dl = AW.el('dl');
    for (const [n, a] of list) { const d = AW.el('div'); d.append(AW.el('dt', '', n), AW.el('dd', '', AW.money(a))); dl.append(d); }
    return dl;
  }
};
AW.sample = { from: 'Musa', to: 'Mrs Ade', job: 'bathroom repair', first: 185000, phone: '', items: [['New pipe, 4 lengths', 18000], ['Workmanship', 15000], ['New stopcock', 7000]], why: 'The old pipe inside the wall is rotten. If we close the wall like this, it will leak again.' };
