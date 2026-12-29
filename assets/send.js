// "Send a slip": three short steps, a live picture of the message, then WhatsApp or a copied link.
{
  const $ = i => document.getElementById(i), KEY = 'aw-draft';
  const blank = () => ({ from: '', to: '', job: '', first: '', phone: '', their: '', why: '', items: [['', '']], step: 1 });
  const num = v => { const n = Number(String(v).replace(/[^\d.]/g, '')); return n > 0 && n <= 1e10 ? Math.round(n) : 0; };
  const nice = v => { const n = num(v); return n ? n.toLocaleString('en-NG') : ''; };
  const useExample = k => { const e = AW_EXAMPLES[k]; return { ...blank(), from: 'Musa', to: 'Mrs Ade', job: e.job, first: nice(e.first), why: e.why, items: e.items.map(i => [i[0], nice(i[1])]) }; };
  let d = blank();
  const old = AW.kept(KEY);
  if (old && Array.isArray(old.items) && old.items.length) d = { ...d, ...old, items: old.items.map(i => [String(i[0]), String(i[1])]) };
  const pick = location.hash.slice(1); if (Object.hasOwn(AW_EXAMPLES, pick)) d = useExample(pick);
  const save = () => AW.keep(KEY, d);
  const slip = () => ({ from: d.from.trim(), to: d.to.trim(), job: d.job.trim(), first: num(d.first), phone: AW.phone(d.phone) || '', why: d.why.replace(/\s+/g, ' ').trim(), items: d.items.map(i => [i[0].trim(), num(i[1])]).filter(i => i[0] && i[1]) });

  function items() {
    $('items').replaceChildren(...d.items.map((it, k) => {
      const r = AW.el('div', 'item'), n = AW.el('input'), box = AW.el('div', 'naira'), a = AW.el('input'), x = AW.el('button', 'x');
      n.id = 'work' + k; n.maxLength = 80; n.value = it[0]; n.placeholder = k ? 'What else?' : 'New pipe'; n.setAttribute('aria-label', `Work ${k + 1}`);
      a.id = 'price' + k; a.inputMode = 'numeric'; a.maxLength = 14; a.value = it[1]; a.placeholder = '0'; a.setAttribute('aria-label', `Price for work ${k + 1}, in naira`);
      n.oninput = () => { it[0] = n.value; n.removeAttribute('aria-invalid'); paint(); };
      a.oninput = () => { it[1] = a.value; a.removeAttribute('aria-invalid'); paint(); };
      a.onblur = () => { a.value = it[1] = nice(a.value); };
      x.type = 'button'; x.hidden = d.items.length < 2; x.setAttribute('aria-label', `Remove work ${k + 1}`);
      x.innerHTML = '<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M4 4l12 12M16 4L4 16" stroke="currentColor" stroke-width="3" stroke-linecap="round"/></svg>';
      x.onclick = () => { d.items.splice(k, 1); items(); paint(); $('work0').focus(); };
      box.append(a); r.append(n, box, x); return r;
    }));
    $('more').hidden = d.items.length >= 12;
  }

  function paint() {
    save();
    const s = slip(), v = { ...s, from: s.from || 'Your name', to: s.to || 'your customer', items: s.items.length ? s.items : [['The work you found', 0]] };
    $('sum').textContent = AW.money(AW.extra(s));
    const b = $('bubble'), p = t => AW.el('p', '', t);
    b.replaceChildren(p(`Hello ${v.to}, this is ${v.from}.`), p(`I found extra work on your ${v.job || 'job'}:`), AW.rows(v.items), ...(s.why ? [p('Why it is needed: ' + s.why)] : []), AW.rows([['Extra', AW.extra(s)], ['Whole job', AW.whole(s)]]), p('I have not started it.'), AW.el('em', '', 'Open to approve or decline'));
    $('peer').textContent = v.from; $('peerI').textContent = v.from[0].toUpperCase();
  }

  function fail(box, msg, bad) { $(box).textContent = msg; bad.setAttribute('aria-invalid', 'true'); bad.focus(); return false; }
  const check = {
    1() {
      $('e1').textContent = '';
      for (let k = 0; k < d.items.length; k++) {
        const [n, a] = d.items[k], spare = k > 0 && !n.trim() && !num(a); if (spare) continue;
        if (!n.trim()) return fail('e1', 'Write what the work is.', $('work' + k));
        if (!num(a)) return fail('e1', `Add a price for “${n.trim()}”.`, $('price' + k));
      }
      d.items = d.items.filter((i, k) => !k || i[0].trim()); items(); return true;
    },
    2() {
      $('e2').textContent = '';
      if (!d.from.trim()) return fail('e2', 'Write your name, so your customer knows who is asking.', $('from'));
      if (!d.to.trim()) return fail('e2', 'Write your customer’s name.', $('to'));
      if (!num(d.first)) return fail('e2', 'Write the price you agreed at first.', $('first'));
      if (d.phone.trim() && !AW.phone(d.phone)) return fail('e2', 'Check your WhatsApp number. It should look like 0803 123 4567.', $('phone'));
      return true;
    }
  };

  function go(n, focus = true) {
    d.step = n; save();
    for (const k of [1, 2, 3]) { $('s' + k).hidden = k !== n; $('t' + k).classList.toggle('on', k <= n); k === n ? $('t' + k).setAttribute('aria-current', 'step') : $('t' + k).removeAttribute('aria-current'); }
    if (n === 3) {
      const s = slip(); $('link').textContent = AW.live() ? AW.link(s) : 'slip.html#' + AW.pack(s);
      $('see').href = 'slip.html#' + AW.pack(s); $('notlive').hidden = AW.live(); $('copied').textContent = ''; aim();
      $('sendto').textContent = `Send it to ${s.to}`;
    }
    if (focus) { $('h' + n).focus({ preventScroll: true }); $('form').scrollIntoView({ block: 'start' }); }
  }
  const aim = () => { const s = slip(); $('wa').href = AW.wa(AW.phone(d.their), AW.message(s, AW.link(s))); };

  function start() {
    for (const f of ['why', 'from', 'to', 'job', 'first', 'phone', 'their']) {
      const e = $(f); e.value = d[f];
      e.oninput = () => { d[f] = e.value; e.removeAttribute('aria-invalid'); paint(); if (f === 'their') { $('e3').textContent = ''; aim(); } };
    }
    $('first').onblur = () => { $('first').value = d.first = nice(d.first); };
    items(); paint(); go(d.step === 3 && slip().items.length && d.from && d.to && num(d.first) ? 3 : d.step === 2 ? 2 : 1, false);
  }
  $('more').onclick = () => { d.items.push(['', '']); items(); $('work' + (d.items.length - 1)).focus(); save(); };
  $('s1').onsubmit = e => { e.preventDefault(); if (check[1]()) go(2); };
  $('s2').onsubmit = e => { e.preventDefault(); if (check[2]()) go(3); };
  $('b2').onclick = () => go(1); $('b3').onclick = () => go(2);
  $('eg').onclick = () => { d = useExample('plumber'); start(); };
  $('clear').onclick = () => { d = blank(); start(); go(1); };
  $('wa').onclick = e => { if (!AW.phone(d.their)) { e.preventDefault(); fail('e3', 'Type their WhatsApp number, like 0803 123 4567. For other countries, start with +.', $('their')); } };
  $('copy').onclick = async () => {
    try { await navigator.clipboard.writeText(AW.link(slip())); $('copied').textContent = 'Copied. Now paste it in any chat.'; }
    catch { const r = document.createRange(); r.selectNodeContents($('link')); getSelection().removeAllRanges(); getSelection().addRange(r); $('copied').textContent = 'Your phone did not allow copying. Press and hold the link to copy it.'; }
  };
  start();
}
