/*
 * Lesson components for the retention-focused lesson format (see NOTES.md "How I want lessons built").
 *
 *   Checkpoint.mount(el, cfg)  closed-book written recall. While you answer it hides cfg.hide; afterwards it
 *                              unlocks the elements marked data-after="<cfg.id>". You self-grade against key points.
 *   WhyPrompt.init(root)       turns every <div class="why-prompt" data-id data-model> into a
 *                              "why does this step exist?" box. Your answer comes first, then the model answer.
 *   BuildLab.mount(el, cfg)    closed-book "build from memory" lab with a self-grading checklist and why-explanations.
 *   Summary.mount(el, cfg)     builds one PROGRESS.md line from everything stored for this lesson.
 *
 * Everything is saved in localStorage under "dva-lesson:<lesson>:<id>", so reloads don't lose work.
 */
(function () {
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const lessonKey = () => document.body.dataset.lesson || location.pathname;
  const K = (id) => 'dva-lesson:' + lessonKey() + ':' + id;
  const load = (id) => JSON.parse(localStorage.getItem(K(id)) || 'null');
  const save = (id, v) => localStorage.setItem(K(id), JSON.stringify(v));

  // ---------- gating: elements with data-after="cpX" stay locked until checkpoint cpX is done ----------
  const openedAt = {}; // checkpoint id -> time its section became readable (for the "rushing" signal)
  function refreshGates() {
    document.querySelectorAll('[data-after]').forEach((el) => {
      const done = (el.dataset.after || '').split(/\s+/).every((id) => (load(id) || {}).done);
      const was = el.classList.contains('locked');
      el.classList.toggle('locked', !done);
      if (!el.querySelector(':scope > .lock-note')) {
        const n = document.createElement('div');
        n.className = 'lock-note';
        n.textContent = 'Locked. Finish the recall checkpoint above (closed book, in writing) to open this part.';
        el.prepend(n);
      }
      if (was && done) el.querySelectorAll('.checkpoint[data-cp]').forEach((c) => (openedAt[c.dataset.cp] = Date.now()));
    });
  }

  // ---------- Checkpoint ----------
  // cfg: { id, title, hide: 'css selector of content to hide while recalling', minSeconds,
  //        questions: [{ q, model, points: [{ p, why }] }] }
  function mountCheckpoint(el, cfg) {
    el.classList.add('checkpoint');
    el.dataset.cp = cfg.id;
    if (!(cfg.id in openedAt)) openedAt[cfg.id] = Date.now();
    const minS = cfg.minSeconds == null ? 90 : cfg.minSeconds;
    const hideEls = () => (cfg.hide ? [...document.querySelectorAll(cfg.hide)] : []);
    let st = load(cfg.id) || { stage: 'idle', answers: [], covered: [] };

    function render() {
      const head = `<div class="cp-head"><span class="cp-kicker">${esc(cfg.kicker || 'Recall checkpoint · closed book')}</span><h3>${esc(cfg.title)}</h3></div>`;
      if (st.stage === 'idle') {
        el.innerHTML = head + `<p class="cp-lead">${cfg.lead ? esc(cfg.lead) : 'Answer in writing, from memory. The section above will be hidden while you answer. Full sentences are not needed, but vague answers are graded as missed.'}</p>
          <p><button type="button" class="cp-start">Start checkpoint</button></p>`;
        el.querySelector('.cp-start').onclick = () => {
          const secs = Math.round((Date.now() - openedAt[cfg.id]) / 1000);
          st = { stage: 'answer', answers: cfg.questions.map(() => ''), covered: [], rushed: secs < minS ? secs : null };
          save(cfg.id, st); render();
        };
        return;
      }
      if (st.stage === 'answer') {
        hideEls().forEach((h) => h.classList.add('recall-hidden'));
        el.innerHTML = head +
          (st.rushed != null ? `<p class="cp-rush">You reached this checkpoint ${st.rushed}s after the section opened. That's fine if you already knew the material. This checkpoint will show whether it actually stuck.</p>` : '') +
          cfg.questions.map((q, i) => `<div class="cp-q"><label for="${cfg.id}-a${i}"><strong>${i + 1}.</strong> ${esc(q.q)}</label>
            <textarea id="${cfg.id}-a${i}" rows="3" placeholder="Your answer, from memory">${esc(st.answers[i] || '')}</textarea></div>`).join('') +
          `<p><button type="button" class="cp-submit">Submit and compare</button> <span class="cp-hint"></span></p>`;
        const tas = [...el.querySelectorAll('textarea')];
        tas.forEach((t, i) => t.addEventListener('input', () => { st.answers[i] = t.value; save(cfg.id, st); }));
        el.querySelector('.cp-submit').onclick = () => {
          if (tas.some((t) => t.value.trim().length < 3)) { el.querySelector('.cp-hint').textContent = 'Answer every question first. "I don\'t know" is a valid answer and is graded as missed.'; return; }
          st.stage = 'grade'; st.covered = cfg.questions.map((q) => q.points.map(() => false)); save(cfg.id, st); render();
        };
        return;
      }
      hideEls().forEach((h) => h.classList.remove('recall-hidden'));
      if (st.stage === 'grade') {
        el.innerHTML = head + `<p class="cp-lead">Compare honestly. Tick a key point only if your answer stated it clearly. Something close but vague counts as missed.</p>` +
          cfg.questions.map((q, i) => `<div class="cp-q graded"><div class="cp-qtext"><strong>${i + 1}.</strong> ${esc(q.q)}</div>
            <div class="cp-yours"><span>Your answer</span>${esc(st.answers[i] || '').replace(/\n/g, '<br>')}</div>
            <div class="cp-model"><span>Model answer</span>${esc(q.model)}</div>
            <div class="cp-points">${q.points.map((p, j) => `<label><input type="checkbox" data-i="${i}" data-j="${j}"> ${esc(p.p)}</label>`).join('')}</div></div>`).join('') +
          `<p><button type="button" class="cp-grade">Done grading: show what I missed</button></p>`;
        el.querySelectorAll('.cp-points input').forEach((c) => c.addEventListener('change', () => { st.covered[c.dataset.i][c.dataset.j] = c.checked; save(cfg.id, st); }));
        el.querySelector('.cp-grade').onclick = () => { st.stage = 'done'; st.done = true; st.at = new Date().toISOString(); save(cfg.id, st); render(); refreshGates(); };
        return;
      }
      // done
      const total = cfg.questions.reduce((a, q) => a + q.points.length, 0);
      const got = st.covered.flat().filter(Boolean).length;
      const missed = [];
      cfg.questions.forEach((q, i) => q.points.forEach((p, j) => { if (!st.covered[i][j]) missed.push({ q: i + 1, p: p.p, why: p.why }); }));
      el.innerHTML = head + `<div class="cp-result ${missed.length ? 'no' : 'ok'}"><strong>${got} / ${total} key points recalled.</strong> ` +
        (missed.length ? 'Missed points are listed below. They go in your results log and come back in about 2 days without hints.' : 'Nothing missed. This section stuck.') + `</div>` +
        (missed.length ? `<ul class="cp-missed">${missed.map((m) => `<li><strong>Q${m.q}: ${esc(m.p)}</strong><br><span>Why it matters: ${esc(m.why)}</span></li>`).join('')}</ul>` : '') +
        `<details><summary>Show my answers and the model answers</summary>${cfg.questions.map((q, i) => `<p><strong>${i + 1}. ${esc(q.q)}</strong><br><em>You:</em> ${esc(st.answers[i] || '')}<br><em>Model:</em> ${esc(q.model)}</p>`).join('')}</details>` +
        `<p><button type="button" class="ghost cp-redo">Redo this checkpoint</button></p>`;
      el.querySelector('.cp-redo').onclick = () => { st = { stage: 'idle', answers: [], covered: [] }; save(cfg.id, st); openedAt[cfg.id] = 0; render(); };
    }
    render();
    return { summary: () => {
      const s = load(cfg.id); if (!s || !s.done) return null;
      const missed = []; cfg.questions.forEach((q, i) => q.points.forEach((p, j) => { if (!s.covered[i][j]) missed.push(`${cfg.label || cfg.id} Q${i + 1} "${p.p}"`); }));
      const total = cfg.questions.reduce((a, q) => a + q.points.length, 0);
      return { label: cfg.label || cfg.id, got: total - missed.length, total, missed };
    } };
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
  // cfg: { id, title, task (HTML string), hide: selector, items: [{ step, why }], solution?: HTML shown only after grading }
  function mountBuildLab(el, cfg) {
    el.classList.add('buildlab');
    let st = load(cfg.id) || { stage: 'idle' };
    const hideEls = () => (cfg.hide ? [...document.querySelectorAll(cfg.hide)] : []);
    function render() {
      const head = `<div class="cp-head"><span class="cp-kicker">Build from memory · closed book</span><h3>${esc(cfg.title)}</h3></div>`;
      if (st.stage === 'idle') {
        el.innerHTML = head + `<p class="cp-lead">The whole lesson will be hidden while you work. Close any other tabs or notes too. Do the task in CloudShell from memory. If you get stuck, try the next step; don't open the guide.</p><p><button type="button" class="bl-start">Start: hide the lesson</button></p>`;
        el.querySelector('.bl-start').onclick = () => { st = { stage: 'work', startedAt: Date.now() }; save(cfg.id, st); render(); };
        return;
      }
      if (st.stage === 'work') {
        hideEls().forEach((h) => h.classList.add('recall-hidden'));
        el.innerHTML = head + `<div class="bl-task">${cfg.task}</div><p><button type="button" class="bl-finish">I'm done (or stuck): grade myself</button></p>`;
        el.querySelector('.bl-finish').onclick = () => { st.stage = 'explain'; st.mins = Math.round((Date.now() - st.startedAt) / 60000); st.whys = cfg.items.map(() => ''); save(cfg.id, st); render(); };
        return;
      }
      if (st.stage === 'explain') {
        hideEls().forEach((h) => h.classList.add('recall-hidden'));
        el.innerHTML = head + `<p class="cp-lead">Still closed book. For each step: tick it only if you actually did it correctly without the guide, and write <em>why</em> the step exists in your own words.</p>` +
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
      hideEls().forEach((h) => h.classList.remove('recall-hidden'));
      if (st.stage === 'compare') {
        el.innerHTML = head + `<p class="cp-lead">Tick "my reason matched" only if your reason says the same thing as the model reason, not just something close to it.</p>` +
          cfg.items.map((it, i) => `<div class="cp-q graded"><div class="cp-qtext">${st.did[i] ? '✓' : '✗'} <strong>${esc(it.step)}</strong></div>
            <div class="cp-yours"><span>Your reason</span>${esc(st.whys[i])}</div><div class="cp-model"><span>Model reason</span>${esc(it.why)}</div>
            <label><input type="checkbox" class="bl-ok" data-i="${i}"> My reason matched</label></div>`).join('') +
          `<p><button type="button" class="bl-done">Finish grading</button></p>`;
        el.querySelectorAll('.bl-ok').forEach((c) => (c.onchange = () => { st.whyOk[c.dataset.i] = c.checked; save(cfg.id, st); }));
        el.querySelector('.bl-done').onclick = () => { st.stage = 'done'; st.done = true; save(cfg.id, st); render(); };
        return;
      }
      const did = st.did.filter(Boolean).length, why = st.whyOk.filter(Boolean).length, n = cfg.items.length;
      const miss = cfg.items.map((it, i) => (!st.did[i] || !st.whyOk[i]) ? `<li><strong>${esc(it.step)}</strong>${!st.did[i] ? ' (not done from memory)' : ''}${!st.whyOk[i] ? ' (reason missed)' : ''}<br><span>Why: ${esc(it.why)}</span></li>` : '').join('');
      el.innerHTML = head + `<div class="cp-result ${miss ? 'no' : 'ok'}"><strong>Steps from memory: ${did}/${n} · reasons: ${why}/${n}</strong> · ${st.mins} min</div>` +
        (miss ? `<ul class="cp-missed">${miss}</ul>` : '<p>Everything done from memory, with correct reasons.</p>') +
        (cfg.solution ? `<details class="bl-solution"><summary>Reference solution (open only after grading)</summary>${cfg.solution}</details>` : '') +
        `<p><button type="button" class="ghost bl-redo">Redo the lab</button></p>`;
      el.querySelector('.bl-redo').onclick = () => { st = { stage: 'idle' }; save(cfg.id, st); render(); };
    }
    render();
    return { summary: () => {
      const s = load(cfg.id); if (!s || !s.done) return null;
      const missed = cfg.items.map((it, i) => (!s.did[i] || !s.whyOk[i]) ? `lab "${it.step}"${!s.did[i] ? ' [step]' : ''}${!s.whyOk[i] ? ' [why]' : ''}` : null).filter(Boolean);
      return { did: s.did.filter(Boolean).length, why: s.whyOk.filter(Boolean).length, n: cfg.items.length, missed };
    } };
  }

  // ---------- Summary ----------
  // cfg: { lesson: 'L2', checkpoints: [handles], review: handle, quizKey: 'lesson-0002', lab: handle }
  function mountSummary(el, cfg) {
    el.innerHTML = `<p><button type="button" class="sum-build">Build my results line</button></p><textarea class="sum-out" rows="6" readonly hidden></textarea><p class="sum-tip" hidden>Paste this into the Log section of <code>PROGRESS.md</code>, add anything that confused you after <code>notes:</code>, then commit and push.</p>`;
    el.querySelector('.sum-build').onclick = () => {
      const parts = [], missed = [];
      const r = cfg.review && cfg.review.summary();
      if (r) { parts.push(`review ${r.got}/${r.total}`); missed.push(...r.missed); }
      (cfg.checkpoints || []).forEach((h) => { const c = h.summary(); if (c) { parts.push(`${c.label} ${c.got}/${c.total}`); missed.push(...c.missed); } else parts.push('checkpoint not done'); });
      if (cfg.quizKey) {
        const q = JSON.parse(localStorage.getItem('dva-quiz:' + cfg.quizKey) || 'null');
        if (q) { parts.push(`quiz ${q.right}/${q.total}`); (q.missed || []).forEach((m) => missed.push('quiz ' + m)); } else parts.push('quiz not done');
      }
      const l = cfg.lab && cfg.lab.summary();
      if (l) { parts.push(`lab steps ${l.did}/${l.n} why ${l.why}/${l.n}`); missed.push(...l.missed); } else if (cfg.lab) parts.push('lab not done');
      const line = `- ${cfg.lesson} done (${new Date().toISOString().slice(0, 10)}), ${parts.join(', ')}, missed: ${missed.length ? missed.join('; ') : 'none'}, notes: `;
      const out = el.querySelector('.sum-out'); out.hidden = false; out.value = line; out.select();
      el.querySelector('.sum-tip').hidden = false;
      if (navigator.clipboard) navigator.clipboard.writeText(line).catch(() => {});
    };
  }

  window.Checkpoint = { mount: mountCheckpoint };
  window.WhyPrompt = { init: initWhy };
  window.BuildLab = { mount: mountBuildLab };
  window.Summary = { mount: mountSummary };
  window.LessonGates = { refresh: refreshGates };
  document.addEventListener('DOMContentLoaded', () => { refreshGates(); initWhy(); });
})();
