/*
 * Lesson quiz widget. Immediate feedback, per-option explanations.
 *
 * Usage in a lesson:
 *   <div id="quiz"></div>
 *   <script src="../assets/quiz.js"></script>
 *   <script>Quiz.mount(document.getElementById('quiz'), QUESTIONS, { key: 'lesson-0001' });</script>
 *
 * Question shape (same as mock exams):
 *   { id, skill, type: 'single'|'multi', select: 1|2|3, stem, options: [..],
 *     answer: [zeroBasedIdx..], explanation, why: [perOption..], ref,
 *     qualifier?: 'least operational overhead' }  // exact substring of stem; highlighted only after answering
 */
(function () {
  const L = 'ABCDEFGH';
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

  function same(a, b) {
    if (a.length !== b.length) return false;
    const x = [...a].sort(), y = [...b].sort();
    return x.every((v, i) => v === y[i]);
  }

  function renderQuestion(q, n, total, onAnswer) {
    const multi = q.type === 'multi';
    const name = 'q-' + q.id;
    const el = document.createElement('div');
    el.className = 'q';
    el.innerHTML =
      `<div class="q-head"><span>Question ${n} of ${total}</span><span>${q.skill ? 'Skill ' + esc(q.skill) : ''}</span></div>` +
      `<p class="q-stem">${esc(q.stem)}</p>` +
      (multi ? `<div class="q-select">Select ${['', 'ONE', 'TWO', 'THREE', 'FOUR'][q.select] || q.select}.</div>` : '') +
      q.options.map((o, i) =>
        `<label class="opt" data-i="${i}"><input type="${multi ? 'checkbox' : 'radio'}" name="${name}" value="${i}">` +
        `<span class="letter">${L[i]}</span><span><span class="text">${esc(o)}</span>` +
        `<span class="why">${q.why && q.why[i] ? esc(q.why[i]) : ''}</span></span></label>`).join('') +
      `<div class="q-actions"><button type="button" class="check">Check answer</button></div>` +
      `<div class="q-feedback"></div>`;

    const btn = el.querySelector('.check');
    const inputs = [...el.querySelectorAll('input')];
    const sync = () => {
      const n = inputs.filter((i) => i.checked).length;
      btn.disabled = multi ? n !== q.select : n !== 1;
    };
    inputs.forEach((i) => i.addEventListener('change', () => {
      if (multi) { // cap selections at q.select
        const checked = inputs.filter((x) => x.checked);
        if (checked.length > q.select) i.checked = false;
      }
      sync();
    }));
    sync();

    btn.addEventListener('click', () => {
      const picked = inputs.filter((i) => i.checked).map((i) => +i.value);
      const ok = same(picked, q.answer);
      inputs.forEach((i) => (i.disabled = true));
      el.querySelectorAll('.opt').forEach((o) => {
        const i = +o.dataset.i;
        if (q.answer.includes(i)) o.classList.add('correct');
        else if (picked.includes(i)) o.classList.add('wrong');
      });
      const fb = el.querySelector('.q-feedback');
      fb.className = 'q-feedback ' + (ok ? 'ok' : 'no');
      fb.innerHTML = `<strong>${ok ? 'Correct.' : 'Not quite. Correct answer: ' + q.answer.map((i) => L[i]).join(', ')}</strong>` +
        esc(q.explanation) + (q.ref ? ` <a href="${esc(q.ref)}" target="_blank" rel="noopener">AWS docs ↗</a>` : '');
      if (q.qualifier) { // highlight the qualifier only now, during review
        const stem = el.querySelector('.q-stem');
        const i = stem.textContent.toLowerCase().indexOf(q.qualifier.toLowerCase());
        if (i >= 0) {
          const t = stem.textContent;
          stem.innerHTML = esc(t.slice(0, i)) + '<mark class="qual">' + esc(t.slice(i, i + q.qualifier.length)) + '</mark>' + esc(t.slice(i + q.qualifier.length));
        }
        fb.innerHTML += `<div class="qual-note">Qualifier to spot: <mark class="qual">${esc(q.qualifier)}</mark>. It is what separates the best answer from answers that merely work.</div>`;
      }
      el.classList.add('revealed');
      btn.remove();
      onAnswer(q.id, ok);
    });
    return el;
  }

  function mount(root, questions, opts = {}) {
    const key = 'dva-quiz:' + (opts.key || location.pathname);
    const results = {};
    root.classList.add('quiz');
    root.innerHTML = '';
    const score = document.createElement('div');
    score.className = 'quiz-score';
    score.hidden = true;

    const finish = () => {
      const ids = Object.keys(results);
      if (ids.length < questions.length) return;
      const right = ids.filter((id) => results[id]).length;
      const pct = Math.round((right / questions.length) * 100);
      const prev = JSON.parse(localStorage.getItem(key) || 'null');
      if (questions === opts._all) localStorage.setItem(key, JSON.stringify({ right, total: questions.length, pct, at: new Date().toISOString(), best: Math.max(pct, prev ? prev.best || prev.pct : 0),
        missed: questions.map((q, i) => (results[q.id] ? null : `Q${i + 1} (${q.skill || q.id})`)).filter(Boolean) }));
      const wrong = questions.filter((q) => !results[q.id]);
      score.hidden = false;
      score.innerHTML = `<strong>${right} / ${questions.length} (${pct}%)</strong> — ` +
        (pct >= 80 ? 'Solid. Move on, and come back to this quiz in a few days without re-reading the lesson.'
          : 'Below 80%. Re-read the sections behind the missed questions, then retry them.') +
        (prev ? `<br><span style="color:var(--muted);font-size:.8rem">Previous attempt: ${prev.pct}% (${new Date(prev.at).toLocaleDateString()})</span>` : '') +
        (wrong.length ? `<div style="margin-top:.6rem"><button type="button" class="ghost retry">Retry the ${wrong.length} missed</button> <button type="button" class="ghost reset">Restart all</button></div>` :
          `<div style="margin-top:.6rem"><button type="button" class="ghost reset">Restart all</button></div>`);
      const r = score.querySelector('.retry');
      if (r) r.onclick = () => mount(root, wrong, opts);
      score.querySelector('.reset').onclick = () => mount(root, opts._all || questions, opts);
      // First full attempt only: ready-made lines for misses.md (date | lesson | question).
      if (opts.lesson && questions === opts._all && wrong.length) {
        const d = new Date().toISOString().slice(0, 10);
        const short = (s) => (s.length > 170 ? s.slice(0, 167).trimEnd() + '…' : s);
        const lines = wrong.map((q) => `- ${d} | ${opts.lesson} | quiz ${q.id}: ${short(q.stem)}`).join('\n');
        const box = document.createElement('div');
        box.className = 'miss-lines';
        box.innerHTML = `<span>Add these to misses.md</span><pre></pre>`;
        box.querySelector('pre').textContent = lines;
        score.appendChild(box);
      }
    };

    opts._all = opts._all || questions;
    questions.forEach((q, i) => root.appendChild(renderQuestion(q, i + 1, questions.length, (id, ok) => { results[id] = ok; finish(); })));
    root.appendChild(score);
  }

  window.Quiz = { mount };
})();
