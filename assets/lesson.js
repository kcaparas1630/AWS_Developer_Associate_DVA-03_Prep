/*
 * Lesson components (see NOTES.md "How I want lessons built").
 *
 *   Checkpoint.mount(el, cfg)  closed-book written recall. Nothing is locked or timed. A "Hide the section"
 *                              button collapses cfg.hide when YOU choose to. You self-tick key points; every missed
 *                              point shows why it matters, and missed questions are listed as lines for misses.md.
 *   WhyPrompt.init(root)       turns every <div class="why-prompt" data-id data-model> into a
 *                              "why does this step exist?" box. Your answer comes first, then the model answer.
 *   BuildLab.mount(el, cfg)    closed-book "build from memory" task (used by the challenges) with a self-grading
 *                              checklist and why-explanations. Missed steps are listed as lines for misses.md.
 *
 * Page label for misses.md lines: <body data-label="L2a"> (falls back to data-lesson).
 * Everything is saved in localStorage under "dva-lesson:<lesson>:<id>", so reloads don't lose work.
 */
(function () {
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const lessonKey = () => document.body.dataset.lesson || location.pathname;
  const label = () => document.body.dataset.label || lessonKey();
  const K = (id) => 'dva-lesson:' + lessonKey() + ':' + id;
  const load = (id) => JSON.parse(localStorage.getItem(K(id)) || 'null');
  const save = (id, v) => localStorage.setItem(K(id), JSON.stringify(v));
  const today = () => new Date().toISOString().slice(0, 10);

  // A block of ready-made misses.md lines: "- date | lesson | question"
  function missLines(lines) {
    if (!lines.length) return '';
    return `<div class="miss-lines"><span>Add these to misses.md</span><pre>${esc(lines.join('\n'))}</pre></div>`;
  }

  // ---------- Checkpoint ----------
  // cfg: { id, title, kicker?, lead?, hide?: 'css selector of the section body', questions: [{ q, model, points: [{ p, why }] }] }
  function mountCheckpoint(el, cfg) {
    el.classList.add('checkpoint');
    const hideEls = () => (cfg.hide ? [...document.querySelectorAll(cfg.hide)] : []);
    let st = load(cfg.id) || { stage: 'idle', answers: [], covered: [] };

    function hideToggle() {
      if (!cfg.hide) return '';
      const hidden = hideEls().some((h) => h.classList.contains('recall-hidden'));
      return `<button type="button" class="ghost cp-hide">${hidden ? 'Show the section again' : 'Hide the section above'}</button>`;
    }
    function wireToggle() {
      const b = el.querySelector('.cp-hide');
      if (b) b.onclick = () => {
        const hide = !hideEls().some((h) => h.classList.contains('recall-hidden'));
        hideEls().forEach((h) => h.classList.toggle('recall-hidden', hide));
        b.textContent = hide ? 'Show the section again' : 'Hide the section above';
      };
    }

    function render() {
      const head = `<div class="cp-head"><span class="cp-kicker">${esc(cfg.kicker || 'Recall checkpoint · closed book')}</span><h3>${esc(cfg.title)}</h3></div>`;
      if (st.stage === 'idle') {
        el.innerHTML = head + `<p class="cp-lead">${cfg.lead ? esc(cfg.lead) : 'Hide or scroll away from the section, then answer in writing from memory. Full sentences are not needed, but vague answers count as missed.'}</p>
          <p><button type="button" class="cp-start">Start checkpoint</button> ${hideToggle()}</p>`;
        el.querySelector('.cp-start').onclick = () => { st = { stage: 'answer', answers: cfg.questions.map(() => ''), covered: [] }; save(cfg.id, st); render(); };
        wireToggle();
        return;
      }
      if (st.stage === 'answer') {
        el.innerHTML = head +
          cfg.questions.map((q, i) => `<div class="cp-q"><label for="${cfg.id}-a${i}"><strong>${i + 1}.</strong> ${esc(q.q)}</label>
            <textarea id="${cfg.id}-a${i}" rows="3" placeholder="Your answer, from memory">${esc(st.answers[i] || '')}</textarea></div>`).join('') +
          `<p><button type="button" class="cp-submit">Submit and compare</button> ${hideToggle()} <span class="cp-hint"></span></p>`;
        const tas = [...el.querySelectorAll('textarea')];
        tas.forEach((t, i) => t.addEventListener('input', () => { st.answers[i] = t.value; save(cfg.id, st); }));
        wireToggle();
        el.querySelector('.cp-submit').onclick = () => {
          if (tas.some((t) => t.value.trim().length < 3)) { el.querySelector('.cp-hint').textContent = 'Answer every question first. "I don\'t know" is a valid answer and counts as missed.'; return; }
          st.stage = 'grade'; st.covered = cfg.questions.map((q) => q.points.map(() => false)); save(cfg.id, st); render();
        };
        return;
      }
      if (st.stage === 'grade') {
        el.innerHTML = head + `<p class="cp-lead">Compare honestly. Tick a key point only if your answer stated it clearly. Close but vague counts as missed.</p>` +
          cfg.questions.map((q, i) => `<div class="cp-q graded"><div class="cp-qtext"><strong>${i + 1}.</strong> ${esc(q.q)}</div>
            <div class="cp-yours"><span>Your answer</span>${esc(st.answers[i] || '').replace(/\n/g, '<br>')}</div>
            <div class="cp-model"><span>Model answer</span>${esc(q.model)}</div>
            <div class="cp-points">${q.points.map((p, j) => `<label><input type="checkbox" data-i="${i}" data-j="${j}"> ${esc(p.p)}</label>`).join('')}</div></div>`).join('') +
          `<p><button type="button" class="cp-grade">Done grading: show what I missed</button></p>`;
        el.querySelectorAll('.cp-points input').forEach((c) => c.addEventListener('change', () => { st.covered[c.dataset.i][c.dataset.j] = c.checked; save(cfg.id, st); }));
        el.querySelector('.cp-grade').onclick = () => { st.stage = 'done'; st.done = true; st.at = new Date().toISOString(); save(cfg.id, st); render(); };
        return;
      }
      // done
      const total = cfg.questions.reduce((a, q) => a + q.points.length, 0);
      const got = st.covered.flat().filter(Boolean).length;
      const missed = [];
      cfg.questions.forEach((q, i) => q.points.forEach((p, j) => { if (!st.covered[i][j]) missed.push({ q: i + 1, p: p.p, why: p.why }); }));
      const d = (st.at || new Date().toISOString()).slice(0, 10);
      const lines = cfg.questions.filter((q, i) => st.covered[i].some((c) => !c)).map((q) => `- ${d} | ${label()} | ${q.q}`);
      el.innerHTML = head + `<div class="cp-result ${missed.length ? 'no' : 'ok'}"><strong>${got} / ${total} key points recalled.</strong> ` +
        (missed.length ? (cfg.reviewNote || 'Add the missed questions to misses.md. They come back in the spaced review about 2 days from now, without hints.') : 'Nothing missed.') + `</div>` +
        (missed.length ? `<ul class="cp-missed">${missed.map((m) => `<li><strong>Q${m.q}: ${esc(m.p)}</strong><br><span>Why it matters: ${esc(m.why)}</span></li>`).join('')}</ul>` : '') +
        (cfg.noLines ? '' : missLines(lines)) +
        `<details><summary>Show my answers and the model answers</summary>${cfg.questions.map((q, i) => `<p><strong>${i + 1}. ${esc(q.q)}</strong><br><em>You:</em> ${esc(st.answers[i] || '')}<br><em>Model:</em> ${esc(q.model)}</p>`).join('')}</details>` +
        `<p><button type="button" class="ghost cp-redo">Redo this checkpoint</button></p>`;
      hideEls().forEach((h) => h.classList.remove('recall-hidden'));
      el.querySelector('.cp-redo').onclick = () => { st = { stage: 'idle', answers: [], covered: [] }; save(cfg.id, st); render(); };
    }
    render();
  }

  // ---------- WhyPrompt ----------
  function initWhy(root) {
    (root || document).querySelectorAll('.why-prompt[data-id]').forEach((el) => {
      if (el.dataset.ready) return; el.dataset.ready = '1';
      const id = 'why-' + el.dataset.id;
      const st = load(id) || {};
      el.innerHTML = `<label>Why does this step exist? (your own words, before you run it)</label><textarea rows="2">${esc(st.a || '')}</textarea>
        <button type="button" class="ghost">Compare</button><div class="why-model" ${st.shown ? '' : 'hidden'}><span>Model reason</span>${esc(el.dataset.model)}</div>`;
      const ta = el.querySelector('textarea'), b = el.querySelector('button'), m = el.querySelector('.why-model');
      ta.oninput = () => save(id, { a: ta.value, shown: !m.hidden });
      b.onclick = () => { if (ta.value.trim().length < 3) { ta.placeholder = 'Write your reason first.'; ta.focus(); return; } m.hidden = false; save(id, { a: ta.value, shown: true }); };
    });
  }

  // ---------- BuildLab ----------
  // cfg: { id, title, task (HTML string), items: [{ step, why }], solution?: HTML shown only after grading }
  function mountBuildLab(el, cfg) {
    el.classList.add('buildlab');
    let st = load(cfg.id) || { stage: 'idle' };
    function render() {
      const head = `<div class="cp-head"><span class="cp-kicker">Build from memory · closed book</span><h3>${esc(cfg.title)}</h3></div>`;
      if (st.stage === 'idle') {
        el.innerHTML = head + `<p class="cp-lead">Close the lessons and your notes. Do the task in CloudShell from memory. If you get stuck on one step, move to the next; don't open a guide.</p><p><button type="button" class="bl-start">Start</button></p>`;
        el.querySelector('.bl-start').onclick = () => { st = { stage: 'work', startedAt: Date.now() }; save(cfg.id, st); render(); };
        return;
      }
      if (st.stage === 'work') {
        el.innerHTML = head + `<div class="bl-task">${cfg.task}</div><p><button type="button" class="bl-finish">I'm done (or stuck): grade myself</button></p>`;
        el.querySelector('.bl-finish').onclick = () => { st.stage = 'explain'; st.mins = Math.round((Date.now() - st.startedAt) / 60000); st.whys = cfg.items.map(() => ''); save(cfg.id, st); render(); };
        return;
      }
      if (st.stage === 'explain') {
        el.innerHTML = head + `<p class="cp-lead">Still closed book. For each step: tick it only if you actually did it correctly without help, and write <em>why</em> the step exists in your own words.</p>` +
          cfg.items.map((it, i) => `<div class="cp-q"><label><input type="checkbox" class="bl-did" data-i="${i}" ${st.did && st.did[i] ? 'checked' : ''}> <strong>${esc(it.step)}</strong></label>
            <textarea rows="2" data-i="${i}" placeholder="Why does this step exist?">${esc(st.whys[i] || '')}</textarea></div>`).join('') +
          `<p><button type="button" class="bl-reveal">Show model reasons</button> <span class="cp-hint"></span></p>`;
        st.did = st.did || cfg.items.map(() => false);
        el.querySelectorAll('.bl-did').forEach((c) => (c.onchange = () => { st.did[c.dataset.i] = c.checked; save(cfg.id, st); }));
        el.querySelectorAll('textarea').forEach((t) => (t.oninput = () => { st.whys[t.dataset.i] = t.value; save(cfg.id, st); }));
        el.querySelector('.bl-reveal').onclick = () => {
          if (st.whys.some((w) => (w || '').trim().length < 3)) { el.querySelector('.cp-hint').textContent = 'Write a reason for every step first. "Not sure" is allowed and counts as missed.'; return; }
          st.stage = 'compare'; st.whyOk = cfg.items.map(() => false); save(cfg.id, st); render();
        };
        return;
      }
      if (st.stage === 'compare') {
        el.innerHTML = head + `<p class="cp-lead">Tick "my reason matched" only if your reason says the same thing as the model reason, not just something close to it.</p>` +
          cfg.items.map((it, i) => `<div class="cp-q graded"><div class="cp-qtext">${st.did[i] ? '✓' : '✗'} <strong>${esc(it.step)}</strong></div>
            <div class="cp-yours"><span>Your reason</span>${esc(st.whys[i])}</div><div class="cp-model"><span>Model reason</span>${esc(it.why)}</div>
            <label><input type="checkbox" class="bl-ok" data-i="${i}"> My reason matched</label></div>`).join('') +
          `<p><button type="button" class="bl-done">Finish grading</button></p>`;
        el.querySelectorAll('.bl-ok').forEach((c) => (c.onchange = () => { st.whyOk[c.dataset.i] = c.checked; save(cfg.id, st); }));
        el.querySelector('.bl-done').onclick = () => { st.stage = 'done'; st.done = true; st.at = new Date().toISOString(); save(cfg.id, st); render(); };
        return;
      }
      const did = st.did.filter(Boolean).length, why = st.whyOk.filter(Boolean).length, n = cfg.items.length;
      const miss = cfg.items.map((it, i) => (!st.did[i] || !st.whyOk[i]) ? `<li><strong>${esc(it.step)}</strong>${!st.did[i] ? ' (not done from memory)' : ''}${!st.whyOk[i] ? ' (reason missed)' : ''}<br><span>Why: ${esc(it.why)}</span></li>` : '').join('');
      const d = (st.at || new Date().toISOString()).slice(0, 10);
      const lines = cfg.items.filter((it, i) => !st.did[i] || !st.whyOk[i]).map((it) => `- ${d} | ${label()} | ${it.step}`);
      el.innerHTML = head + `<div class="cp-result ${miss ? 'no' : 'ok'}"><strong>Steps from memory: ${did}/${n} · reasons: ${why}/${n}</strong> · ${st.mins} min</div>` +
        (miss ? `<ul class="cp-missed">${miss}</ul>` : '<p>Everything done from memory, with correct reasons.</p>') +
        missLines(lines) +
        (cfg.solution ? `<details class="bl-solution"><summary>Reference solution (open only after grading)</summary>${cfg.solution}</details>` : '') +
        `<p><button type="button" class="ghost bl-redo">Redo</button></p>`;
      el.querySelector('.bl-redo').onclick = () => { st = { stage: 'idle' }; save(cfg.id, st); render(); };
    }
    render();
  }

  window.Checkpoint = { mount: mountCheckpoint };
  window.WhyPrompt = { init: initWhy };
  window.BuildLab = { mount: mountBuildLab };
  document.addEventListener('DOMContentLoaded', () => initWhy());
})();
