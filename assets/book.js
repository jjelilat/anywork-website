// The job book: every slip sent, the answer, and the money received. Kept on this phone only.
// All reading and saving goes through load() and save(), so accounts can replace them later.
const AWB = {
  KEY: 'aw-book', ME: 'aw-me',
  id: () => [...crypto.getRandomValues(new Uint8Array(10))].map(n => (n % 36).toString(36)).join(''),

  // Nothing gets into the book without passing here, including a copy brought back from a file.
  clean(raw) {
    const list = v => Array.isArray(v) ? v : [], t = (v, n) => AW.visible(typeof v === 'string' ? v : '').replace(/\s+/g, ' ').trim().slice(0, n);
    const cash = n => Number.isInteger(n) && n >= 0 && n <= 1e10, ok = v => typeof v === 'string' && AW.isId(v), when = n => Number.isFinite(n) && n > 0 && n < 8e15 ? n : Date.now();
    const seen = new Set(), once = v => !seen.has(v) && !!seen.add(v); // a job or slip number may appear only once
    return list(raw?.jobs).slice(0, 2000).filter(j => j && ok(j.id) && cash(j.first) && once(j.id)).map(j => ({
      id: j.id, from: t(j.from, 40), to: t(j.to, 40) || 'Customer', their: AW.phone('+' + t(j.their, 20)) || '', job: t(j.job, 60), first: j.first, at: when(j.at),
      slips: list(j.slips).slice(0, 100).filter(s => s && ok(s.id) && once(s.id)).map(s => ({ id: s.id, at: when(s.at), phone: AW.phone('+' + t(s.phone, 20)) || '', before: cash(s.before) ? s.before : j.first, why: t(s.why, 160), state: ['yes', 'no', 'old'].includes(s.state) ? s.state : 'wait',
        items: list(s.items).slice(0, 12).filter(i => Array.isArray(i) && t(i[0], 80) && cash(i[1])).map(i => [t(i[0], 80), i[1]]) })).filter(s => s.items.length),
      paid: list(j.paid).slice(0, 200).filter(p => p && cash(p.amount) && p.amount > 0).map(p => ({ amount: p.amount, at: when(p.at) }))
    }));
  },
  load() {
    let text = null, raw = null; try { text = localStorage.getItem(AWB.KEY); raw = JSON.parse(text); } catch {}
    const jobs = AWB.clean(raw);
    // If any of it cannot be read, put the original aside before the next save writes over it.
    if (text && !(Array.isArray(raw?.jobs) && raw.jobs.length === jobs.length)) {
      AWB.damaged = true;
      try { if (!Object.keys(localStorage).some(k => k.startsWith(AWB.KEY + '-damaged') && localStorage.getItem(k) === text)) localStorage.setItem(`${AWB.KEY}-damaged-${Date.now()}`, text); } catch {}
    }
    return jobs;
  },
  // Says whether it was really saved: a full or locked phone must not lose a job quietly.
  save(jobs) { const v = JSON.stringify({ v: 1, jobs }); try { localStorage.setItem(AWB.KEY, v); return localStorage.getItem(AWB.KEY) === v; } catch { return false; } },

  // Jobs from a saved copy that are not in the book yet. A slip number already in use is dropped.
  fresh(now, got) {
    const used = new Set(now.flatMap(j => [j.id, ...j.slips.map(s => s.id)]));
    return got.filter(j => !used.has(j.id)).map(j => ({ ...j, slips: j.slips.filter(s => !used.has(s.id)) }));
  },

  sum: s => s.items.reduce((t, i) => t + i[1], 0),
  agreed: j => j.slips.filter(s => s.state === 'yes').reduce((t, s) => t + AWB.sum(s), 0),
  total: j => j.first + AWB.agreed(j),
  paid: j => j.paid.reduce((t, p) => t + p.amount, 0),
  left: j => Math.max(0, AWB.total(j) - AWB.paid(j)),
  waiting: j => j.slips.find(s => s.state === 'wait'),
  find: (jobs, slip) => { for (const j of jobs) { const s = j.slips.find(x => x.id === slip); if (s) return [j, s]; } return []; },

  // Called when a slip goes out. A corrected slip takes the place of the one before it.
  sent(slip, their, jobId, mine) {
    const jobs = AWB.load(); let j = jobs.find(x => x.id === jobId);
    if (!j) { j = { id: AWB.id(), first: slip.first, at: Date.now(), slips: [], paid: [] }; jobs.unshift(j); mine = true; }
    if (mine) Object.assign(j, { to: slip.to, job: slip.job, first: slip.first });
    j.from = slip.from; if (their) j.their = their;
    if (!j.slips.some(s => s.id === slip.id)) {
      j.slips.forEach(s => { if (s.state === 'wait') s.state = 'old'; });
      j.slips.push({ id: slip.id, at: Date.now(), phone: slip.phone, before: slip.first, why: slip.why, items: slip.items, state: 'wait' });
    }
    return AWB.save(jobs) ? j.id : null;
  }
};
