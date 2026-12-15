/*
 * Mock exam engine — DVA-C03 format: 65 questions, 130 minutes, pass mark 720/1000.
 * Two modes, like Udemy practice tests:
 *   - Exam mode:     timed, no feedback until you submit.
 *   - Practice mode: untimed, check each answer as you go.
 * State persists in localStorage, so a refresh or closed tab does not lose progress.
 *
 * Usage:
 *   <div id="exam"></div>
 *   <script src="questions.js"></script>   // defines window.MOCK_EXAM = { id, title, minutes, questions:[...] }
 *   <script src="../assets/exam.js"></script>
 *   <script>Exam.mount(document.getElementById('exam'), window.MOCK_EXAM);</script>
 */
(function () {
  const L = 'ABCDEFGH';
  const DOMAINS = {
    1: 'Development with AWS Services (30%)',
    2: 'Security (26%)',
    3: 'Testing and Deployment (22%)',
    4: 'Troubleshooting and Optimization (22%)',
  };
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const same = (a, b) => a.length === b.length && [...a].sort().every((v, i) => v === [...b].sort()[i]);
  const fmt = (ms) => {
    const s = Math.max(0, Math.floor(ms / 1000));
    const h = Math.floor(s / 3600), m = Math.floor((s % 3600) / 60), x = s % 60;
    return (h ? h + ':' : '') + String(m).padStart(2, '0') + ':' + String(x).padStart(2, '0');
  };
  const QUAL_RE = /\b(least operational overhead|least (?:amount of )?(?:development|operational|management|administrative) (?:effort|overhead)|least privilege|fewest (?:changes|steps)|lowest (?:latency|cost)|least expensive|most (?:cost[- ]effective|secure|efficient|operationally efficient|scalable|reliable|resilient|performant)|minimal (?:code changes|effort))\b/i;
  const qualOf = (q) => q.qualifier || ((q.stem.match(QUAL_RE) || [])[0]) || null;
  const stemHTML = (q, reveal) => {
    const t = q.stem, ql = reveal ? qualOf(q) : null;
    if (!ql) return esc(t);
    const i = t.toLowerCase().indexOf(ql.toLowerCase());
    return i < 0 ? esc(t) : esc(t.slice(0, i)) + '<mark class="qual">' + esc(t.slice(i, i + ql.length)) + '</mark>' + esc(t.slice(i + ql.length));
  };
  const shuffle = (arr) => { const a = [...arr]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

  function mount(root, exam) {
    const KEY = 'dva-exam:' + exam.id;
    const HKEY = 'dva-exam-history:' + exam.id;
    const byId = Object.fromEntries(exam.questions.map((q) => [q.id, q]));
    const minutes = exam.minutes || 130;
    const passPct = exam.passPct || 72;
    let S = JSON.parse(localStorage.getItem(KEY) || 'null');
    let tick = null;

    const save = () => localStorage.setItem(KEY, JSON.stringify(S));
    const history = () => JSON.parse(localStorage.getItem(HKEY) || '[]');

    function intro() {
      clearInterval(tick);
      const h = history();
      root.innerHTML = `
        <div class="page">
          <div class="crumbs"><a href="../index.html">Course home</a> · <a href="../reference/roadmap.html">Roadmap</a></div>
          <h1>${esc(exam.title)}</h1>
          <p class="subtitle">${exam.questions.length} questions · ${minutes} minutes · pass mark 720 / 1000</p>
          <div class="callout">
            <p>Same format as the real DVA-C03: multiple choice (one correct answer out of four) and multiple response (two or three correct out of five or more). No penalty for guessing, so answer every question.</p>
            <p>The real exam scores 50 questions and quietly ignores 15 unscored ones. This mock scores all ${exam.questions.length}. AWS uses a scaled score. The estimate here is linear, with roughly ${passPct}% correct ≈ 720, so treat it as a guide, not a prediction.</p>
            <p>Question order is reshuffled on every attempt. Your progress is saved in this browser, so you can close the tab and come back.</p>
          </div>
          <h3>Choose a mode</h3>
          <p><button type="button" id="go-exam">Start exam mode (timed, ${minutes} min)</button>
             <button type="button" class="ghost" id="go-practice">Practice mode (untimed, instant feedback)</button></p>
          ${h.length ? `<h3>Past attempts</h3><table><tr><th>Date</th><th>Mode</th><th>Score</th><th>Est. scaled</th><th>Time</th></tr>${h.map((a) => `<tr><td>${new Date(a.at).toLocaleString()}</td><td>${a.mode}</td><td>${a.right}/${a.total} (${a.pct}%)</td><td>${a.scaled}</td><td>${a.time}</td></tr>`).join('')}</table>` : ''}
        </div>`;
      root.querySelector('#go-exam').onclick = () => start('exam');
      root.querySelector('#go-practice').onclick = () => start('practice');
    }

    function start(mode) {
      const now = Date.now();
      S = { mode, order: shuffle(exam.questions.map((q) => q.id)), answers: {}, flags: {}, checked: {}, cur: 0, startedAt: now, endsAt: mode === 'exam' ? now + minutes * 60000 : null, submitted: false };
      save(); run();
    }

    function run() {
      root.innerHTML = `
        <div class="exam-bar"><div class="inner">
          <strong>${esc(exam.title)}</strong>
          <span class="progress"></span>
          <span class="timer"></span>
          <span><button type="button" class="ghost" id="to-review">Review &amp; submit</button></span>
        </div></div>
        <div class="page wide"><div id="qview"></div><div class="grid" id="grid"></div></div>`;
      root.querySelector('#to-review').onclick = review;
      if (S.mode === 'exam') {
        const t = root.querySelector('.timer');
        const upd = () => {
          const left = S.endsAt - Date.now();
          t.textContent = '⏱ ' + fmt(left);
          t.classList.toggle('low', left < 10 * 60000);
          if (left <= 0) { clearInterval(tick); alert('Time is up. Your exam is being submitted.'); submit(); }
        };
        upd(); clearInterval(tick); tick = setInterval(upd, 1000);
      } else {
        root.querySelector('.timer').textContent = 'Practice mode';
      }
      showQ(S.cur);
    }

    function grid(onPick, resultMode) {
      const g = root.querySelector('#grid');
      g.innerHTML = S.order.map((id, i) => {
        const cls = [];
        if (resultMode) cls.push(same(S.answers[id] || [], byId[id].answer) ? 'r-ok' : 'r-bad');
        else { if ((S.answers[id] || []).length) cls.push('answered'); if (i === S.cur) cls.push('current'); }
        if (S.flags[id]) cls.push('flagged');
        return `<button type="button" class="${cls.join(' ')}" data-i="${i}" title="Question ${i + 1}">${i + 1}</button>`;
      }).join('');
      g.querySelectorAll('button').forEach((b) => (b.onclick = () => onPick(+b.dataset.i)));
      const answered = S.order.filter((id) => (S.answers[id] || []).length).length;
      const p = root.querySelector('.progress');
      if (p) p.textContent = `${answered} / ${S.order.length} answered · ${Object.values(S.flags).filter(Boolean).length} flagged`;
    }

    function optionsHTML(q, picked, reveal, lock) {
      const multi = q.type === 'multi';
      return q.options.map((o, i) => {
        let cls = 'opt';
        if (reveal) { if (q.answer.includes(i)) cls += ' correct'; else if (picked.includes(i)) cls += ' wrong'; }
        return `<label class="${cls}" data-i="${i}"><input type="${multi ? 'checkbox' : 'radio'}" name="opt" value="${i}" ${picked.includes(i) ? 'checked' : ''} ${lock ? 'disabled' : ''}>` +
          `<span class="letter">${L[i]}</span><span><span class="text">${esc(o)}</span>${reveal ? `<span class="why">${esc((q.why || [])[i] || '')}</span>` : ''}</span></label>`;
      }).join('');
    }

    function feedbackHTML(q, picked) {
      const ok = same(picked, q.answer);
      const ql = qualOf(q);
      return `<div class="q-feedback ${ok ? 'ok' : 'no'}">${ql ? `<div class="qual-note">Qualifier to spot: <mark class="qual">${esc(ql)}</mark></div>` : ''}<strong>${ok ? 'Correct.' : (picked.length ? 'Incorrect.' : 'Not answered.') + ' Correct answer: ' + q.answer.map((i) => L[i]).join(', ')}</strong>${esc(q.explanation)}` +
        `<div style="margin-top:.4rem;color:var(--muted);font-size:.78rem">Domain ${q.domain} · Skill ${esc(q.skill)}${q.ref ? ` · <a href="${esc(q.ref)}" target="_blank" rel="noopener">AWS docs ↗</a>` : ''}</div></div>`;
    }

    function showQ(i) {
      S.cur = i; save();
      const id = S.order[i], q = byId[id];
      const picked = S.answers[id] || [];
      const multi = q.type === 'multi';
      const checked = S.mode === 'practice' && S.checked[id];
      const v = root.querySelector('#qview');
      v.innerHTML = `
        <div class="q quiz ${checked ? 'revealed' : ''}">
          <div class="q-head"><span>Question ${i + 1} of ${S.order.length}</span>
            <label class="flag-toggle"><input type="checkbox" id="flag" ${S.flags[id] ? 'checked' : ''}> Flag for review</label></div>
          <p class="q-stem">${stemHTML(q, checked)}</p>
          ${multi ? `<div class="q-select">Select ${['', 'ONE', 'TWO', 'THREE', 'FOUR'][q.select]}.</div>` : ''}
          ${optionsHTML(q, picked, checked, checked)}
          ${S.mode === 'practice' && !checked ? `<div class="q-actions"><button type="button" id="check">Check answer</button></div>` : ''}
          ${checked ? feedbackHTML(q, picked) : ''}
        </div>
        <div class="exam-nav">
          <button type="button" class="ghost" id="prev" ${i === 0 ? 'disabled' : ''}>← Previous</button>
          <button type="button" id="next">${i === S.order.length - 1 ? 'Review & submit →' : 'Next →'}</button>
        </div>`;
      v.querySelectorAll('input[name=opt]').forEach((inp) => inp.addEventListener('change', () => {
        let cur = [...v.querySelectorAll('input[name=opt]:checked')].map((x) => +x.value);
        if (multi && cur.length > q.select) { inp.checked = false; cur = cur.filter((x) => x !== +inp.value); }
        S.answers[id] = cur; save(); grid(showQ);
      }));
      v.querySelector('#flag').onchange = (e) => { S.flags[id] = e.target.checked; save(); grid(showQ); };
      const chk = v.querySelector('#check');
      if (chk) chk.onclick = () => { S.checked[id] = true; save(); showQ(i); };
      v.querySelector('#prev').onclick = () => showQ(i - 1);
      v.querySelector('#next').onclick = () => (i === S.order.length - 1 ? review() : showQ(i + 1));
      grid(showQ);
      window.scrollTo({ top: 0 });
    }

    function review() {
      const v = root.querySelector('#qview');
      const unanswered = S.order.filter((id) => !(S.answers[id] || []).length).length;
      const flagged = S.order.filter((id) => S.flags[id]).length;
      v.innerHTML = `
        <h2 style="margin-top:1rem">Review before submitting</h2>
        <p>${unanswered ? `<strong style="color:var(--bad)">${unanswered} unanswered.</strong> Guessing costs nothing, so answer them.` : 'All questions answered.'}
           ${flagged ? ` ${flagged} flagged (marked with a dot).` : ''} Click any number to go back to it.</p>
        <p><button type="button" id="submit">Submit exam</button> <button type="button" class="ghost" id="back">Back to question ${S.cur + 1}</button></p>`;
      v.querySelector('#submit').onclick = () => { if (confirm('Submit the exam? You cannot change answers after this.')) submit(); };
      v.querySelector('#back').onclick = () => showQ(S.cur);
      grid(showQ);
    }

    function submit() {
      clearInterval(tick);
      S.submitted = true; S.finishedAt = Date.now(); save();
      const right = S.order.filter((id) => same(S.answers[id] || [], byId[id].answer)).length;
      const pct = Math.round((right / S.order.length) * 1000) / 10;
      const h = history();
      h.unshift({ at: S.finishedAt, mode: S.mode, right, total: S.order.length, pct, scaled: scaled(pct), time: fmt(S.finishedAt - S.startedAt) });
      localStorage.setItem(HKEY, JSON.stringify(h.slice(0, 20)));
      results();
    }

    // Linear estimate: passPct% correct → 720. Clamped to 100–1000. Not AWS's real scaling.
    function scaled(pct) {
      const s = pct <= passPct ? 100 + (pct / passPct) * 620 : 720 + ((pct - passPct) / (100 - passPct)) * 280;
      return Math.round(Math.min(1000, Math.max(100, s)));
    }

    function results(filter = 'all') {
      clearInterval(tick);
      const ids = S.order;
      const ok = (id) => same(S.answers[id] || [], byId[id].answer);
      const right = ids.filter(ok).length;
      const pct = Math.round((right / ids.length) * 1000) / 10;
      const sc = scaled(pct);
      const pass = sc >= 720;
      const dom = [1, 2, 3, 4].map((d) => {
        const qs = ids.filter((id) => byId[id].domain === d);
        const r = qs.filter(ok).length;
        return { d, r, n: qs.length, p: qs.length ? Math.round((r / qs.length) * 100) : 0 };
      });
      const shown = ids.map((id, i) => ({ id, i })).filter(({ id }) =>
        filter === 'all' ? true : filter === 'wrong' ? !ok(id) : filter === 'flagged' ? S.flags[id] :
        filter === 'unanswered' ? !(S.answers[id] || []).length : byId[id].domain === +filter);

      root.innerHTML = `
        <div class="page wide">
          <div class="crumbs"><a href="../index.html">Course home</a> · <a href="../reference/roadmap.html">Roadmap</a></div>
          <h1>${esc(exam.title)}: results</h1>
          <div class="result-hero ${pass ? 'pass' : 'fail'}">
            <div class="big">${sc}</div>
            <div class="verdict"><strong>${pass ? 'PASS (estimated)' : 'FAIL (estimated)'}</strong></div>
            <div>${right} / ${ids.length} correct (${pct}%) · ${S.mode} mode · time used ${fmt((S.finishedAt || Date.now()) - S.startedAt)}</div>
          </div>
          <h2>By domain</h2>
          <table>${dom.map((x) => `<tr><td style="width:45%">D${x.d} · ${DOMAINS[x.d]}</td><td style="width:15%">${x.r}/${x.n} (${x.p}%)</td><td><div class="bar"><span style="width:${x.p}%;background:${x.p >= 72 ? 'var(--ok)' : 'var(--bad)'}"></span></div></td></tr>`).join('')}</table>
          <div class="callout"><p>Under 72% in a domain means it needs work. Go back to that domain's lessons on the <a href="../reference/roadmap.html">roadmap</a>, then tell your teacher (Claude) which questions you missed so the next lessons can target them.</p></div>
          <h2>Review every question</h2>
          <div class="filters">${[['all', 'All'], ['wrong', 'Incorrect'], ['flagged', 'Flagged'], ['unanswered', 'Unanswered'], ['1', 'D1'], ['2', 'D2'], ['3', 'D3'], ['4', 'D4']]
            .map(([k, t]) => `<button type="button" data-f="${k}" class="${k === String(filter) ? 'on' : ''}">${t}</button>`).join('')}</div>
          <div class="grid" id="grid"></div>
          <div id="list" class="quiz"></div>
          <p style="margin-top:2rem"><button type="button" id="retake">Retake (new order)</button> <button type="button" class="ghost" id="home">Exam home</button></p>
        </div>`;
      root.querySelectorAll('.filters button').forEach((b) => (b.onclick = () => results(b.dataset.f)));
      root.querySelector('#list').innerHTML = shown.map(({ id, i }) => {
        const q = byId[id], picked = S.answers[id] || [];
        return `<div class="q revealed" id="r-${i}"><div class="q-head"><span>Question ${i + 1}${S.flags[id] ? ' · flagged' : ''}</span><span>${ok(id) ? '✓' : '✗'}</span></div>
          <p class="q-stem">${stemHTML(q, true)}</p>${q.type === 'multi' ? `<div class="q-select">Select ${['', 'ONE', 'TWO', 'THREE'][q.select]}.</div>` : ''}
          ${optionsHTML(q, picked, true, true)}${feedbackHTML(q, picked)}</div>`;
      }).join('') || '<p>No questions match this filter.</p>';
      grid((i) => { const el = document.getElementById('r-' + i); if (el) el.scrollIntoView({ behavior: 'smooth' }); else results('all'); }, true);
      root.querySelector('#retake').onclick = () => { localStorage.removeItem(KEY); S = null; intro(); };
      root.querySelector('#home').onclick = () => { localStorage.removeItem(KEY); S = null; intro(); };
    }

    if (!S) intro();
    else if (S.submitted) results();
    else if (S.mode === 'exam' && Date.now() >= S.endsAt) submit();
    else run();
  }

  window.Exam = { mount };
})();
