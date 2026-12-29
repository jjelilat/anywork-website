// Menu and the WhatsApp walk-through. Used on every page.
{
  const $ = (q, e = document) => e.querySelector(q), $$ = (q, e = document) => [...e.querySelectorAll(q)];
  const menu = $('#menu'), burger = $('#burger'), glide = $('.glide');
  if (menu) {
    const set = open => { menu.classList.toggle('open', open); burger.setAttribute('aria-expanded', open); burger.setAttribute('aria-label', open ? 'Close menu' : 'Open menu'); };
    burger.onclick = () => set(!menu.classList.contains('open'));
    addEventListener('keydown', e => { if (e.key === 'Escape' && menu.classList.contains('open')) { set(false); burger.focus(); } });
    addEventListener('pointerdown', e => { if (!e.target.closest('.nav')) set(false); });
    menu.addEventListener('focusout', e => { if (e.relatedTarget && !e.relatedTarget.closest('.nav')) set(false); });
    menu.addEventListener('click', e => { if (e.target.closest('a')) set(false); });
    const to = a => { glide.style.cssText = `opacity:1;width:${a.offsetWidth}px;transform:translateX(${a.offsetLeft}px)`; };
    const rest = () => { glide.style.opacity = 0; };
    $$('a', menu).forEach(a => { a.addEventListener('pointerenter', () => to(a)); a.addEventListener('focus', () => to(a)); });
    menu.addEventListener('pointerleave', rest); menu.addEventListener('focusout', rest);
  }

  for (const demo of $$('.demo')) {
    const caps = $$('.caps li', demo), parts = $$('[data-from],[data-to]', demo), sides = $$('.stage>div', demo);
    const still = matchMedia('(prefers-reduced-motion:reduce)').matches, last = caps.length;
    let step = last, timer = 0;
    const show = n => {
      step = n;
      caps.forEach((c, i) => { c.className = i + 1 === n ? 'now' : i + 1 < n ? 'was' : ''; });
      parts.forEach(p => p.classList.toggle('off', n < (+p.dataset.from || 0) || n > (+p.dataset.to || 99)));
      const customer = n === 3 || n === 4; sides[0].classList.toggle('away', customer); sides[1].classList.toggle('away', !customer);
    };
    // Goes round for as long as it is on the screen, and rests longer on the last step.
    const run = () => { timer = setTimeout(() => { show(step === last ? 1 : step + 1); run(); }, step === 1 ? 3200 : step === last ? 5500 : 3800); };
    if (still) { show(last); continue; }
    show(1);
    new IntersectionObserver(e => { clearTimeout(timer); if (e.at(-1).isIntersecting) run(); }, { threshold: .2 }).observe($('.stage', demo));
  }
}
