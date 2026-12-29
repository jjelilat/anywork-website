// The customer's page: reads the slip from the link and lets them approve or decline.
{
  const box = document.getElementById('paper'), code = location.hash.slice(1), sample = !code, s = sample ? AW.sample : AW.unpack(code);
  const { el, money } = AW, key = 'aw-answer:' + code;
  const button = (cls, text, fn) => { const b = el('button', cls, text); b.type = 'button'; b.onclick = fn; return b; };
  const focusTop = () => { const h = box.querySelector('h1'); h.tabIndex = -1; h.focus({ preventScroll: true }); h.style.outline = 0; scrollTo({ top: 0 }); };

  const why = () => { const w = el('div', 'why'); w.append(el('b', '', 'Why it is needed'), el('p', '', s.why)); return w; };

  function ask(moved) {
    const extra = AW.extra(s), hero = el('div', 'extra', 'Extra to pay');
    hero.append(el('b', '', money(extra)));
    box.replaceChildren(el('p', 'who', s.from), el('h1', '', 'Your job needs some extra work'),
      el('p', '', `${s.to ? 'Hello ' + s.to + '. ' : ''}${s.from} has not started this. Please look through it, then answer below.`),
      AW.rows(s.items), ...(s.why ? [why()] : []), hero, el('p', '', `Price agreed before this: ${money(s.first)}. Whole job, with this: ${money(AW.whole(s))}.`),
      button('btn teal', 'Approve ' + money(extra), () => end(1)), button('text', 'Decline', () => end(0)));
    if (moved) focusTop();
  }
  function end(yes, moved = true) {
    if (!sample) AW.keep(key, yes);
    const r = el('div', 'res'), extra = money(AW.extra(s));
    r.innerHTML = `<svg class="pin" viewBox="0 0 92 92" aria-hidden="true"><circle cx="46" cy="46" r="46" fill="${yes ? '#1f8a56' : '#5b7371'}"/><path d="${yes ? 'M27 48l13 13 26-29' : 'M28 46h36'}" fill="none" stroke="#fff" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
    r.append(el('h1', '', yes ? `You approved ${extra}` : 'You said no to this one'),
      el('p', '', yes ? `The whole job becomes ${money(AW.whole(s))}.` : `The job stays at ${money(s.first)}.`),
      el('p', '', `One last thing: send your answer, so ${s.from} knows.${s.phone ? ` It goes to the WhatsApp number +${s.phone}. If that is not their number, do not send it.` : ''}`));
    const a = el('a', 'btn teal', 'Send my answer on WhatsApp'), lines = s.items.map(i => i[0]).join(', ');
    a.target = '_blank'; a.rel = 'noopener';
    // Lets the artisan put the answer in their job book with one tap. The two amounts show what this customer really saw.
    const book = s.id && AW.live() ? `\n\nFor ${s.from}: tap this to save my answer in your job book.\n${new URL('jobs.html', location.href).href.split('#')[0]}#${yes ? 'yes' : 'no'}.${s.id}.${AW.extra(s)}.${s.first}` : '';
    a.href = AW.wa(s.phone, (yes ? `Hello ${s.from}, I approve the extra ${extra} (${lines}). The whole job is now ${money(AW.whole(s))}. You can start.` : `Hello ${s.from}, I do not approve the extra ${extra} (${lines}). Please do not start it. Let us talk.`) + book);
    r.append(a, button('text', 'Change my answer', () => { AW.keep(key, null); ask(true); }));
    box.replaceChildren(r); if (moved) focusTop();
  }
  if (!s) {
    const a = el('a', 'btn teal', 'Go to the AnyWork home page'); a.href = 'index.html';
    box.replaceChildren(el('h1', '', 'This link is not complete'), el('p', '', 'Part of it may have been cut off when it was copied. Ask the person who sent it to send it again.'), a);
  } else {
    document.getElementById('sample').hidden = !sample;
    const before = sample ? null : AW.kept(key); before === 0 || before === 1 ? end(before, false) : ask(false);
  }
  addEventListener('hashchange', () => location.reload());
}
