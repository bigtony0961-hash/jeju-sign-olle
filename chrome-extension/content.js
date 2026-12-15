// 구글 폼 편집 화면에 설문 문항을 자동으로 만들어 주는 스크립트
// popup.js 가 주입하고, { type: 'fill', survey, opts } 메시지를 받으면 실행해요.
(() => {
  if (window.__jejuSurveyFill) return;
  window.__jejuSurveyFill = true;

  const TYPE_VALUE = { one: '2', many: '4', text: '1' }; // 객관식, 체크박스, 장문형
  const DEFAULT_TITLES = ['제목 없는 질문', 'Untitled Question', ''];
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
  const visible = (el) => !!el && el.offsetParent !== null;

  function click(el) {
    ['mousedown', 'mouseup', 'click'].forEach((t) =>
      el.dispatchEvent(new MouseEvent(t, { bubbles: true, cancelable: true, view: window })));
  }

  async function waitFor(fn, timeout = 4000, step = 100) {
    const end = Date.now() + timeout;
    while (Date.now() < end) {
      const v = fn();
      if (v) return v;
      await sleep(step);
    }
    return null;
  }

  function selectAll(el) {
    if (typeof el.select === 'function') {
      el.select();
    } else {
      const s = getSelection();
      const r = document.createRange();
      r.selectNodeContents(el);
      s.removeAllRanges();
      s.addRange(r);
    }
  }

  const current = (el) => ('value' in el && el.tagName === 'INPUT' ? el.value : el.innerText);
  const same = (a, b) => a.replace(/\s+/g, ' ').trim() === b.replace(/\s+/g, ' ').trim();

  // 입력칸을 눌러 활성화한 뒤 내용을 통째로 바꿔요. 줄바꿈(\n)은 줄 바꿈으로 넣고,
  // 입력이 반영되지 않으면 몇 번 다시 시도해요.
  async function typeInto(el, text) {
    for (let attempt = 0; attempt < 4; attempt++) {
      click(el);
      el.focus();
      await sleep(150);
      selectAll(el);
      String(text).split('\n').forEach((p, i) => {
        if (i > 0) document.execCommand('insertLineBreak');
        if (p) document.execCommand('insertText', false, p);
      });
      await sleep(200);
      if (same(current(el), String(text))) return true;
    }
    return false;
  }

  const editables = () =>
    [...document.querySelectorAll('[contenteditable=true][role=textbox]')].filter(visible);
  const inCard = (card, label) =>
    [...card.querySelectorAll(`[aria-label="${label}"]`)].filter(visible);
  const cardOf = (el) => el.closest('[data-item-id]');

  // ---- 화면 위 진행 표시 ----
  let bar;
  function status(text, done) {
    if (!bar) {
      bar = document.createElement('div');
      bar.style.cssText =
        'position:fixed;left:50%;bottom:24px;transform:translateX(-50%);z-index:2147483647;' +
        'background:#202124;color:#fff;padding:10px 18px;border-radius:20px;font:700 14px/1.4 sans-serif;' +
        'box-shadow:0 2px 8px #0006;max-width:90vw;text-align:center';
      bar.setAttribute('role', 'status');
      document.body.appendChild(bar);
    }
    bar.textContent = text;
    if (done) setTimeout(() => { if (bar) { bar.remove(); bar = null; } }, 6000);
  }

  // ---- 문항 하나 만들기 ----
  // 폼 제목·설명 다음(인덱스 2~)에서 기본 제목 상태인 편집칸
  const blankTitleEditable = () =>
    editables().slice(2).find((e) => DEFAULT_TITLES.includes(e.innerText.trim()) && cardOf(e));

  async function newQuestion() {
    const existing = blankTitleEditable();
    if (existing) return existing; // 비어 있는 질문이 있으면 그것부터 사용
    const btn = [...document.querySelectorAll('[aria-label="질문 추가"]')].find(visible);
    if (!btn) throw new Error('"질문 추가" 버튼을 찾지 못했어요. 폼 편집 화면인지 확인해 주세요.');
    click(btn);
    const el = await waitFor(blankTitleEditable, 5000);
    if (!el) throw new Error('새 질문 칸이 나타나지 않았어요.');
    return el;
  }

  async function setType(card, kind) {
    if (kind === 'one') return; // 새 질문의 기본값이 객관식
    const lb = inCard(card, '질문 유형').find((e) => e.getAttribute('role') === 'listbox');
    if (!lb) throw new Error('질문 유형 선택칸을 찾지 못했어요.');
    // 다른 질문의 닫힌 메뉴가 같이 잡히지 않게, 방금 연 목록(질문 유형 칸에서 가장 가까운 것)을 골라요.
    const selectedText = () => (lb.innerText || '').trim();
    for (let attempt = 0; attempt < 3; attempt++) {
      click(lb);
      await sleep(400);
      const lr = lb.getBoundingClientRect();
      const opt = [...document.querySelectorAll('[role=option]')]
        .filter((o) => visible(o) && o.getAttribute('data-value') === TYPE_VALUE[kind])
        .sort((a, b) => Math.abs(a.getBoundingClientRect().top - lr.top) - Math.abs(b.getBoundingClientRect().top - lr.top))[0];
      if (!opt) throw new Error('질문 유형 목록을 찾지 못했어요.');
      click(opt);
      await sleep(600);
      const want = { many: '체크박스', text: '장문형' }[kind];
      if (selectedText().includes(want)) return;
    }
    throw new Error('질문 유형을 바꾸지 못했어요.');
  }

  async function fillQuestion(q, opts) {
    const title = await newQuestion();
    const card = cardOf(title);
    if (!(await typeInto(title, q.title))) throw new Error(`제목을 입력하지 못했어요: ${q.title}`);
    await sleep(400);
    await setType(card, q.kind);

    if (q.kind !== 'text') {
      // 기본으로 있는 첫 옵션칸("옵션 1")부터 채우고, 모자라면 "옵션 추가" 칸을 눌러
      // 새로 생기는 옵션칸에 이어서 채워요. (누르는 순간 "옵션 N" 칸이 하나 더 생겨요.)
      await waitFor(() => inCard(card, '옵션 값')[0]);
      const rowValues = () => inCard(card, '옵션 값').map((i) => i.value);
      for (let i = 0; i < q.choices.length; i++) {
        if (i === 0) {
          const box = inCard(card, '옵션 값')[0];
          if (!box) throw new Error('옵션 입력칸을 찾지 못했어요.');
          if (!(await typeInto(box, q.choices[0]))) throw new Error(`선택지를 입력하지 못했어요: ${q.choices[0]}`);
          await sleep(300);
          continue;
        }
        // "옵션 추가" 칸을 누르면 새 옵션 줄("옵션 N")이 생겨요. 그 줄에 직접 입력해요.
        if (rowValues().length <= i) {
          const add = await waitFor(() => inCard(card, '옵션 추가')[0]);
          if (!add) throw new Error('옵션 추가 칸을 찾지 못했어요.');
          click(add);
          add.focus();
          await waitFor(() => rowValues().length > i, 3000);
          await sleep(300);
        }
        const row = inCard(card, '옵션 값')[i];
        if (!row || !(await typeInto(row, q.choices[i]))) {
          throw new Error(`선택지를 입력하지 못했어요: ${q.choices[i]}`);
        }
        await sleep(300);
      }
      if (q.other) {
        const o = inCard(card, "'기타' 추가").find((e) => e.getAttribute('role') === 'button');
        if (o) { click(o); await sleep(350); }
      }
    }

    const wantReq = q.kind === 'text' ? opts.requireText : opts.requireChoice;
    const req = inCard(card, '필수').find((e) => e.getAttribute('role') === 'checkbox');
    if (req && wantReq && req.getAttribute('aria-checked') !== 'true') {
      click(req);
      await sleep(250);
    }
  }

  async function fillForm(survey, opts) {
    const qs = survey.questions;
    if (opts.header) {
      const eds = editables();
      if (survey.title && eds[0]) { await typeInto(eds[0], survey.title); await sleep(300); }
      if (survey.description && eds[1]) { await typeInto(eds[1], survey.description); await sleep(300); }
    }
    for (let i = 0; i < qs.length; i++) {
      status(`문항 입력 중… ${i + 1}/${qs.length}`);
      await fillQuestion(qs[i], opts);
      await sleep(400);
    }
    status(`완료: ${qs.length}개 문항을 입력했어요. 내용을 확인해 주세요.`, true);
  }

  let running = false;
  chrome.runtime.onMessage.addListener((msg, _sender, reply) => {
    if (!msg || msg.type !== 'fill') return;
    if (!/\/forms\/.*\/edit/.test(location.pathname)) {
      reply({ ok: false, error: '구글 폼 편집 화면(…/edit)에서 실행해 주세요.' });
      return;
    }
    if (running) { reply({ ok: false, error: '이미 입력 중이에요.' }); return; }
    running = true;
    reply({ ok: true, started: true });
    fillForm(msg.survey, msg.opts)
      .catch((e) => status('중단: ' + (e && e.message ? e.message : e), true))
      .finally(() => { running = false; });
  });
})();
