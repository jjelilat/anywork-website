// "My jobs": what each customer agreed to, what they have paid, and what is left.
{
  const { el, money } = AW, $ = i => document.getElementById(i), day = n => new Date(n).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
  const DAY = 864e5, ago = n => new Date(Date.now() - n * DAY).getTime();
  const example = () => [
    { id: 'example001', from: 'Musa', to: 'Mrs Ade', their: '', job: 'bathroom repair', first: 185000, at: ago(6), paid: [{ amount: 100000, at: ago(5) }], slips: [{ id: 'exampleaa1', at: ago(4), phone: '', before: 185000, why: AW.sample.why, state: 'yes', items: AW.sample.items }] },
    { id: 'example002', from: 'Musa', to: 'Mr Bello', their: '', job: 'kitchen sink', first: 45000, at: ago(1), paid: [], slips: [{ id: 'exampleaa2', at: ago(1), phone: '', before: 45000, why: 'The old tap is cracked, so it will drip on the new cabinet.', state: 'wait', items: [['New mixer tap', 22000]] }] },
    { id: 'example003', from: 'Musa', to: 'Mama Tobi', their: '', job: 'water tank', first: 60000, at: ago(20), paid: [{ amount: 68000, at: ago(15) }], slips: [{ id: 'exampleaa3', at: ago(19), phone: '', before: 60000, why: '', state: 'yes', items: [['New float valve', 8000]] }] }];
  let jobs = [], trial = false, open = new Set(), paying = '', news = null;
  const button = (cls, text, fn) => { const b = el('button', cls, text); b.type = 'button'; b.onclick = fn; return b; };
  const link = (cls, text, href, out) => { const a = el('a', cls, text); a.href = href; if (out) { a.target = '_blank'; a.rel = 'noopener'; } return a; };
  const box = (cls, ...kids) => { const d = el('div', cls); d.append(...kids.filter(Boolean)); return d; };
  const what = j => j.job ? 'your ' + j.job : 'the job', hello = j => `Hello ${j.to}, this is ${j.from || 'your artisan'}.`;

  // Read the book again just before a change, so a second open tab cannot undo it.
  function change(id, fn, focus) {
    if (!trial) jobs = AWB.load();
    const j = jobs.find(x => x.id === id); if (j) fn(j);
    if (!trial && !AWB.save(jobs)) news = { bad: true, title: 'This did not save', text: 'Your phone is full, or this browser does not allow saving. Free some space and try again.' };
    draw(); if (focus) document.getElementById('job-' + id)?.querySelector('h3').focus();
  }
  const slipOf = (j, s) => ({ from: j.from || 'Your artisan', to: j.to, job: j.job, first: s.before, phone: s.phone, items: s.items, why: s.why, id: s.id });
  const askAgain = (j, s) => AW.wa(j.their, AW.message(slipOf(j, s), AW.link(slipOf(j, s))));
  const balance = j => AW.wa(j.their, `${hello(j)}\n\nThe whole price for ${what(j)} is ${money(AWB.total(j))}. ${AWB.paid(j) ? `You have paid ${money(AWB.paid(j))}, so ` : ''}${money(AWB.left(j))} is left.\n\nPlease, when can you send it? Thank you.`);
  const receipt = j => AW.wa(j.their, `${hello(j)}\n\nPayment record for ${what(j)}\n\nFirst price: ${money(j.first)}\n${j.slips.filter(s => s.state === 'yes').flatMap(s => s.items).map(i => `• ${i[0]}: ${money(i[1])}\n`).join('')}Whole job: ${money(AWB.total(j))}\n\n${j.paid.map(p => `Paid on ${day(p.at)}: ${money(p.amount)}\n`).join('')}${AWB.left(j) ? `Left to pay: ${money(AWB.left(j))}` : 'Everything is paid.'}\n\nThank you.`);

  function pay(j) {
    const f = el('form', 'pay'), l = el('label', '', 'How much did they pay you?'), n = box('naira'), i = el('input'), e = el('p', 'err'), b = el('button', 'btn teal', 'Save it');
    f.noValidate = true; i.id = l.htmlFor = 'pay-' + j.id; i.inputMode = 'numeric'; i.maxLength = 14; i.autocomplete = 'off'; e.setAttribute('role', 'alert'); n.append(i);
    i.oninput = () => { e.textContent = ''; i.removeAttribute('aria-invalid'); };
    f.onsubmit = v => {
      v.preventDefault(); const a = AW.num(i.value), no = t => { e.textContent = t; i.setAttribute('aria-invalid', 'true'); i.focus(); };
      if (!a) return no('Write the amount, like 20,000.');
      if (a > AWB.left(j)) return no(`Only ${money(AWB.left(j))} is left on this job. Check the amount.`);
      paying = ''; change(j.id, x => { x.paid.push({ amount: a, at: Date.now() }); news = { title: `${money(a)} saved for ${x.to}`, text: AWB.left(x) ? `${money(AWB.left(x))} is left to collect.` : 'This job is fully paid. Well done.', act: link('btn teal', 'Send them a payment record', receipt(x), true) }; }); $('news').focus();
    };
    f.append(l, n, e, box('steps-go', b, button('text', 'Cancel', () => { paying = ''; draw(); }))); return f;
  }

  function card(j) {
    const w = AWB.waiting(j), left = AWB.left(j), paid = AWB.paid(j), over = paid - AWB.total(j), c = el('article', 'jobcard'), h = el('h3', '', j.to); c.id = 'job-' + j.id; h.tabIndex = -1;
    const pill = el('span', 'state ' + (w ? 'wait' : left ? 'owe' : 'done'), w ? 'Waiting for answer' : left ? 'Money to collect' : 'Fully paid');
    c.append(box('jobtop', box('', h, el('p', '', (j.job ? j.job[0].toUpperCase() + j.job.slice(1) : 'Job') + ', ' + day(j.at))), pill));
    if (w) c.append(box('asked', el('b', '', `You asked for ${money(AWB.sum(w))} extra`), el('p', '', w.items.map(i => i[0]).join(', ')), el('p', '', 'Do not start this part until they say yes.')));
    const bar = el('progress'); bar.max = AWB.total(j) || 1; bar.value = Math.min(paid, bar.max); bar.setAttribute('aria-label', 'How much of the job is paid');
    c.append(AW.rows([['Whole job', AWB.total(j)], ['Paid', paid], ['Left to collect', left]]), bar);
    if (over > 0) c.append(el('p', 'err', `They have paid ${money(over)} more than the price.`));
    const set = (s, state) => change(j.id, x => { const y = x.slips.find(z => z.id === s.id); if (y) y.state = state; }, true);
    if (paying === j.id) c.append(pay(j));
    else if (w) c.append(box('acts2', button('btn teal', 'They said yes', () => set(w, 'yes')), button('btn line', 'They said no', () => set(w, 'no'))), box('acts2 small', trial ? null : link('text', 'Ask again on WhatsApp', askAgain(j, w), true), left ? payButton('text', j) : null));
    else if (left) c.append(box('acts2', payButton('btn teal', j), link('btn line', 'Ask for the balance', balance(j), true)));
    else c.append(box('acts2', link('btn line', 'Send them a payment record', receipt(j), true)));

    const d = el('details'), s = el('summary', '', 'See everything'), b = box('more'); d.open = open.has(j.id); d.ontoggle = () => d.open ? open.add(j.id) : open.delete(j.id);
    b.append(el('h4', '', 'First price'), AW.rows([['Agreed at the start', j.first]]));
    for (const x of j.slips.filter(x => x.state !== 'old')) {
      b.append(el('h4', '', `Extra, ${day(x.at)}: ${{ yes: 'they said yes', no: 'they said no', wait: 'waiting' }[x.state]}`), AW.rows(x.items));
      if (x.why) b.append(el('p', '', 'Why: ' + x.why));
      if (x.state !== 'wait') b.append(button('text', 'Change this answer', () => set(x, 'wait')));
    }
    if (j.paid.length) b.append(el('h4', '', 'Money received'));
    j.paid.forEach((p, k) => b.append(box('got', el('span', '', day(p.at)), el('b', '', money(p.amount)), sure('Remove', 'Tap again to remove', () => change(j.id, x => { x.paid.splice(k, 1); }, true), `Remove ${money(p.amount)}, ${day(p.at)}`))));
    b.append(box('acts2 small', !w && !trial ? link('text', 'Add more extra work', 'send.html#job-' + j.id) : null, left && paid ? link('text', 'Send a payment record', receipt(j), true) : null, sure('Delete this job', 'Tap again to delete it for good', () => { if (!trial) jobs = AWB.load(); jobs = jobs.filter(x => x.id !== j.id); if (!trial) AWB.save(jobs); draw(); $('list').focus(); })));
    d.append(s, b); c.append(d); return c;
  }
  const payButton = (cls, j) => button(cls, 'Add money received', () => { paying = j.id; draw(); $('pay-' + j.id).focus(); });
  // A second tap instead of a pop-up question.
  function sure(text, again, fn, name) {
    let armed = 0; const b = button('text', text, () => { if (armed) { clearTimeout(armed); return fn(); } b.textContent = again; b.removeAttribute('aria-label'); armed = setTimeout(() => { armed = 0; b.textContent = text; if (name) b.setAttribute('aria-label', name); }, 5000); });
    if (name) b.setAttribute('aria-label', name); return b;
  }

  function draw() {
    const live = jobs.filter(j => AWB.waiting(j) || AWB.left(j)), done = jobs.filter(j => !live.includes(j)), all = f => jobs.reduce((t, j) => t + f(j), 0);
    $('empty').hidden = !!jobs.length; $('full').hidden = !jobs.length; $('trial').hidden = !trial; $('safe').hidden = trial;
    $('owed').textContent = money(all(AWB.left)); $('won').textContent = money(all(AWB.agreed));
    $('owedby').textContent = (n => n ? `From ${n} job${n > 1 ? 's' : ''}` : 'Nobody owes you')(jobs.filter(AWB.left).length);
    // Waiting jobs first, then the biggest balance.
    live.sort((a, b) => !!AWB.waiting(b) - !!AWB.waiting(a) || AWB.left(b) - AWB.left(a));
    $('list').replaceChildren(...live.map(card)); $('donebox').hidden = !done.length; $('donen').textContent = `Finished and paid (${done.length})`; $('done').replaceChildren(...done.map(card));
    $('save').hidden = !jobs.length; $('news').hidden = !news;
    if (news) $('news').replaceChildren(...[el('h2', '', news.title), el('p', '', news.text), ...[news.act ?? []].flat()].filter(Boolean)), $('news').classList.toggle('bad', !!news.bad);
    news = null;
  }

  // The customer's WhatsApp answer carries a link such as jobs.html#yes.k3j9x2m4qa.40000.185000
  // It holds the answer, the slip number, the extra they saw and the price before it.
  function start() {
    const h = location.hash.slice(1), m = /^(yes|no)\.([a-z0-9]{10})(?:\.(\d{1,11})\.(\d{1,11}))?$/.exec(h); trial = h === 'example'; jobs = trial ? example() : AWB.load(); paying = '';
    if (m) {
      history.replaceState(null, '', location.pathname + location.search);
      const [j, s] = AWB.find(jobs, m[2]), yes = m[1] === 'yes';
      if (!s) news = { bad: true, title: 'This slip is not in your book', text: `The answer in the link is “${yes ? 'yes' : 'no'}”. The slip may have been sent from another phone or browser. Open the link there.` };
      else if (s.state === 'old') news = { bad: true, title: 'This answer is for an older slip', text: `You sent ${j.to} a newer one after it. Ask them to answer the newest slip.` };
      else if (!m[3]) news = { bad: true, title: 'This link does not show the price', text: `Nothing has changed in your book. Read ${j.to}’s message, then tap their answer on the job below.` };
      else if (+m[3] !== AWB.sum(s) || +m[4] !== s.before) news = { bad: true, title: 'The prices do not match', text: `This answer is for ${money(+m[3])} extra on a job of ${money(+m[4])}. You asked for ${money(AWB.sum(s))} extra on a job of ${money(s.before)}. Nothing has changed in your book. Call ${j.to} before you start.` };
      else if (s.state !== 'wait' && s.state !== m[1]) {
        const word = v => v === 'yes' ? 'yes' : 'no', keep = button('text', `Keep “${word(s.state)}”`, () => { draw(); $('list').focus(); }); keep.style.color = 'inherit';
        news = { bad: true, title: `${j.to} has two different answers`, text: `Your book says “${word(s.state)}” to ${money(AWB.sum(s))}. This link says “${word(m[1])}”. It may be an old message, so check which one came last.`,
          act: [button('btn', `Change it to “${word(m[1])}”`, () => { change(j.id, x => { const y = x.slips.find(z => z.id === s.id); if (y) y.state = m[1]; }, true); }), keep] };
      }
      else {
        s.state = m[1];
        news = AWB.save(jobs) ? { title: `${j.to} said ${yes ? 'yes' : 'no'} to ${money(AWB.sum(s))}`, text: yes ? `The whole job is now ${money(AWB.total(j))}. If this came from ${j.to}’s own chat, you can start.` : 'Do not start that part. The price stays as it was.' } : { bad: true, title: 'This did not save', text: 'Your phone is full, or this browser does not allow saving. The answer is still in your WhatsApp chat.' };
      }
    }
    if (!news && AWB.damaged && !trial) news = { bad: true, title: 'Part of your book could not be read', text: 'We kept the damaged part on this phone. If you have a saved copy, bring it back at the bottom of this page.' };
    draw(); if (m) $('news').focus();
  }

  $('save').onclick = () => {
    const a = el('a'); a.href = URL.createObjectURL(new Blob([JSON.stringify({ v: 1, jobs: AWB.load() })], { type: 'application/json' })); a.download = `anywork-jobs-${new Date().toISOString().slice(0, 10)}.json`;
    document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 60000); $('safemsg').textContent = 'Your copy is in your downloads. Send it to yourself on WhatsApp too, so it is not only on this phone.';
  };
  $('file').onchange = async e => {
    const f = e.target.files[0]; e.target.value = ''; if (!f) return; let got = [];
    try { if (f.size < 5e6) got = AWB.clean(JSON.parse(await f.text())); } catch {}
    if (!got.length) { $('safemsg').textContent = 'There are no jobs in that file. Choose the one that starts with “anywork-jobs”.'; return; }
    const now = AWB.load(), add = AWB.fresh(now, got);
    const saved = AWB.save([...now, ...add]); jobs = AWB.load(); draw();
    $('safemsg').textContent = !saved ? 'Your phone did not allow saving. Free some space and try again.' : add.length ? `${add.length} job${add.length > 1 ? 's' : ''} brought back.` : 'Every job in that file is already here.';
  };
  addEventListener('hashchange', start);
  addEventListener('storage', e => { if (e.key === AWB.KEY && !trial && !paying) { jobs = AWB.load(); draw(); } });
  start(); if (!trial && jobs.length) navigator.storage?.persist?.().catch(() => {});
}
