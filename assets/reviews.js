// SAMPLE REVIEWS, FOR TESTING ONLY. These people are made up.
// Before launch, replace this list with real reviews from real users, and remove "sample: true".
const AW_REVIEWS = [
  { name: 'Musa', trade: 'Plumber', place: 'Lagos', stars: 5, sample: true, text: 'Before, I go just do the extra and beg for the money after. Now the customer don see the price before I touch anything.' },
  { name: 'Mrs Ade', trade: 'Customer', place: 'Ibadan', stars: 5, sample: true, text: 'I was at work when he found the bad pipe. I read the message, saw the total and approved it from my desk.' },
  { name: 'Chinedu', trade: 'Electrician', place: 'Enugu', stars: 4, sample: true, text: 'E easy to use. I want make e remember my old customers so I no go type their name every time.' },
  { name: 'Halima', trade: 'Customer', place: 'Kano', stars: 5, sample: true, text: 'I said no to one of the extras. Nobody quarrelled, and he finished the job at the first price.' },
  { name: 'Tunde', trade: 'Painter', place: 'Abeokuta', stars: 5, sample: true, text: 'My customer’s son lives abroad and he is the one paying. I sent him the link and he answered the same day.' },
  { name: 'Emeka', trade: 'AC repairer', place: 'Port Harcourt', stars: 3, sample: true, text: 'The slip is clear, but where I was working the network was bad, so I had to wait before I could send it.' }
];
{
  const { el } = AW, SKIN = ['#8a5234', '#9a5f3d', '#6f3f27', '#a56a45'], TOP = ['#f5b53d', '#e4694b', '#14767c', '#7a5bb5', '#4a9d66', '#4666c4'];
  // Small drawn faces, so no real person's photo is used for a made-up review.
  const face = (k, woman) => { const c = SKIN[k % 4], t = TOP[k % 6]; return `<svg viewBox="0 0 60 60" aria-hidden="true"><path fill="${['#d3ecf3', '#ffe9bb', '#f9d5cb', '#d6eed9', '#dbe3fa', '#efdfcd'][k % 6]}" d="M0 0h60v60H0z"/><path d="M8 62c0-13 9-18 22-18s22 5 22 18z" fill="${TOP[(k + 2) % 6]}"/><path d="M25 38h10v9q-5 5-10 0z" fill="${c}"/><rect x="18" y="16" width="24" height="28" rx="12" fill="${c}"/>${woman ? `<path d="M17 24C8 14 16 3 29 6 44 1 54 13 43 24 36 18 24 18 17 24z" fill="${t}"/>` : `<path d="M17 23c0-17 26-17 26 0q-13-6-26 0z" fill="${t}"/>`}<path d="M23 28q2-2 4 0M33 28q2-2 4 0M25 35q5 5 10 0" fill="none" stroke="#1d100a" stroke-width="1.800" stroke-linecap="round"/></svg>`; };
  const star = on => `<svg class="${on ? 'on' : ''}" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 1.800l3.100 6.600 7.100.9-5.200 5 1.300 7.100L12 18l-6.300 3.400L7 14.300l-5.200-5 7.100-.9z"/></svg>`;
  const card = (r, k) => {
    const c = el('article', 'rev'), h = el('header'), who = el('div'), st = el('div', 'stars');
    h.innerHTML = face(k, r.trade === 'Customer'); who.append(el('b', '', r.name), el('span', '', [r.trade, r.place].filter(Boolean).join(', '))); h.append(who);
    st.innerHTML = [1, 2, 3, 4, 5].map(n => star(n <= r.stars)).join(''); st.setAttribute('role', 'img'); st.setAttribute('aria-label', `${r.stars} out of 5 stars`);
    const wrap = el('div', 'stars'); st.style.display = 'flex'; wrap.append(st, el('small', '', r.mine ? 'Only you see this' : 'Sample'));
    c.append(wrap, el('p', '', r.text), h); h.style.marginTop = 'auto'; return c;
  };
  const list = document.getElementById('revs'), KEY = 'aw-my-reviews';
  const mine = () => (AW.kept(KEY) || []).filter(r => r && r.name && r.text);
  const draw = () => { const n = +list.dataset.max || 99; list.replaceChildren(...[...(n === 99 ? mine().map(r => ({ ...r, mine: true })) : []), ...AW_REVIEWS].slice(0, n).map((r, k) => card(r, k))); };
  draw();

  const form = document.getElementById('revform');
  if (form) {
    const g = i => document.getElementById(i), err = g('rerr'), DRAFT = 'aw-review-draft', d = AW.kept(DRAFT) || {};
    for (const f of ['rname', 'rtrade', 'rtext']) { g(f).value = d[f] || ''; g(f).oninput = () => { d[f] = g(f).value; AW.keep(DRAFT, d); }; }
    const pick = n => { d.stars = n; AW.keep(DRAFT, d); form.querySelectorAll('.rate label').forEach((l, k) => l.classList.toggle('on', k < n)); const r = g('st' + n); if (r) r.checked = true; };
    form.querySelectorAll('.rate label').forEach((l, k) => { l.insertAdjacentHTML('beforeend', star(true)); l.querySelector('input').onchange = () => pick(k + 1); });
    if (d.stars) pick(d.stars);
    form.onsubmit = e => {
      e.preventDefault(); err.textContent = g('rok').textContent = '';
      if (!d.stars) { err.textContent = 'Choose how many stars.'; g('st5').focus(); return; }
      for (const [f, m] of [['rname', 'Write your name.'], ['rtext', 'Write a few words about how it went.']]) if (!g(f).value.trim()) { err.textContent = m; g(f).focus(); return; }
      AW.keep(KEY, [{ name: g('rname').value.trim(), trade: g('rtrade').value.trim(), stars: d.stars, text: g('rtext').value.trim() }, ...mine()].slice(0, 10));
      AW.keep(DRAFT, null); for (const k in d) delete d[k]; form.reset(); pick(0); draw();
      g('rok').textContent = 'Added at the top of the list. In this test version, only you can see it.'; list.scrollIntoView({ block: 'start' });
    };
  }
}
