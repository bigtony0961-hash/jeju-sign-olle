/* =====================================================================
   제주 이야기 AI 연결 모듈 (StoryAI)
   - 요청 만들기 → (저장본 또는 서버에서) 답 받기 → 답 검사 → 화면에 쓸 데이터 돌려주기
   - 어떤 실패든 예외를 던지지 않고 {ok:false, reason} 을 돌려줘요.
     화면(index.html)은 ok:false 이면 예전의 고정 문구("준비 중이에요")를 그대로 보여 줘요.
   - 설정은 config.js, 재료는 data/story-cards.js, 저장본은 data/stories.js,
     AI에게 보낼 고정 지시는 prompts/system-prompt.md (서버가 읽어요).
   ===================================================================== */
(function () {
  function cfg() { return window.AI_CONFIG || { mode: 'off' }; }
  function cards() { return window.STORY_CARDS || {}; }
  function saved() { return window.STORIES || {}; }

  /* 이 코스·언어에서 "이야기 보기" 버튼을 보여 줄지 */
  function available(course, lang) {
    var c = cfg();
    if (c.mode !== 'saved' && c.mode !== 'live') return false;
    if (!cards()[course]) return false;
    if (c.courses && c.courses.indexOf(course) < 0) return false;
    if (c.mode === 'saved') return !!saved()[course + '|' + lang];
    return !!c.endpoint;
  }

  /* AI(서버)에게 보낼 요청. 자료 카드의 이름·명소·사실(번호+문장)만 담아요.
     사진, 메모, 개인 정보, 검수 표시, 출처 주소는 넣지 않아요. */
  function buildRequest(course, lang) {
    var card = cards()[course];
    if (!card) return null;
    return {
      version: 1,
      task: 'jeju-story',
      course: course,
      lang: lang,
      card: {
        course: card.course,
        name: card.name,
        spots: card.spots.slice(),
        facts: card.facts.map(function (f) { return { id: f.id, text: f.text }; })
      }
    };
  }

  function digitsOf(s) { return String(s).match(/\d+/g) || []; }

  /* 받은 답 검사. 통과하면 {text, usedFacts, reviewed}, 아니면 null.
     - 모양: text 는 글, usedFacts 는 자료 카드에 있는 번호들(1개 이상)
     - 길이: config.maxChars 이하
     - 링크가 없어야 함
     - 본문의 숫자는 "쓴 사실·코스 이름"에 적힌 숫자에서만 나와야 함 (지어낸 연도·숫자 막기) */
  function validate(resp, course) {
    var card = cards()[course];
    if (!card || !resp || typeof resp !== 'object') return null;
    var text = typeof resp.text === 'string' ? resp.text.trim() : '';
    if (!text) return null;
    if (text.length > (cfg().maxChars || 700)) return null;
    if (/https?:|www\./i.test(text)) return null;
    var ids = resp.usedFacts;
    if (!Array.isArray(ids) || !ids.length) return null;
    var byId = {};
    card.facts.forEach(function (f) { byId[f.id] = f; });
    var allowed = {};
    digitsOf(card.course + ' ' + card.name).forEach(function (d) { allowed[d] = 1; });
    for (var i = 0; i < ids.length; i++) {
      var f = byId[ids[i]];
      if (!f) return null;
      digitsOf(f.text).forEach(function (d) { allowed[d] = 1; });
      /* 다른 언어에서 단위를 바꿔 쓸 때(150만 → 1.5 million, 5천 → 5,000)를 위해 사실마다 적어 둔 표기 */
      digitsOf((f.numAlt || []).join(' ')).forEach(function (d) { allowed[d] = 1; });
    }
    var nums = digitsOf(text);
    for (var j = 0; j < nums.length; j++) { if (!allowed[nums[j]]) return null; }
    return { text: text, usedFacts: ids.slice(), reviewed: resp.reviewed === true };
  }

  function sourcesOf(course) { return (cards()[course] || {}).sources || []; }

  /* 검수 표시: 저장본은 reviewed 값을 따르고, 서버 답은 항상 "검토 중".
     사실이 모두 대조되어(checked:true) 있지 않으면 "검토 중". */
  function reviewedFlag(course, usedFacts, fromResp) {
    var card = cards()[course];
    if (!fromResp) return false;
    return usedFacts.every(function (id) {
      return card.facts.some(function (f) { return f.id === id && f.checked === true; });
    });
  }

  function done(course, v, origin) {
    return {
      ok: true, origin: origin, text: v.text, usedFacts: v.usedFacts,
      sources: sourcesOf(course), reviewed: reviewedFlag(course, v.usedFacts, v.reviewed)
    };
  }

  function fail(reason) { return { ok: false, reason: reason }; }

  /* 이야기 가져오기. 항상 Promise 를 돌려주고, 절대 reject 하지 않아요. */
  function get(course, lang) {
    try {
      var c = cfg();
      if (c.mode === 'off') return Promise.resolve(fail('off'));
      if (!cards()[course]) return Promise.resolve(fail('no-card'));
      if (c.courses && c.courses.indexOf(course) < 0) return Promise.resolve(fail('course-off'));

      if (c.mode === 'saved') {
        var s = saved()[course + '|' + lang];
        if (!s) return Promise.resolve(fail('no-saved'));
        var vs = validate(s, course);
        return Promise.resolve(vs ? done(course, vs, 'saved') : fail('invalid'));
      }

      if (c.mode === 'live') {
        if (!c.endpoint) return Promise.resolve(fail('no-endpoint'));
        var req = buildRequest(course, lang);
        var ctl = typeof AbortController === 'function' ? new AbortController() : null;
        var timer = setTimeout(function () { if (ctl) ctl.abort(); }, c.timeoutMs || 8000);
        var timeout = new Promise(function (res) { setTimeout(function () { res(fail('timeout')); }, (c.timeoutMs || 8000) + 200); });
        var call = fetch(c.endpoint, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(req),
          credentials: 'omit',
          signal: ctl ? ctl.signal : undefined
        }).then(function (r) {
          if (!r.ok) return fail('http-' + r.status);
          return r.json().then(function (j) {
            if (j && typeof j.lang === 'string' && j.lang !== lang) return fail('wrong-lang');
            var v = validate(j, course);
            return v ? done(course, v, 'live') : fail('invalid');
          });
        }).catch(function () { return fail('network'); });
        return Promise.race([call, timeout]).then(function (x) { clearTimeout(timer); return x; });
      }
      return Promise.resolve(fail('bad-mode'));
    } catch (e) {
      return Promise.resolve(fail('error'));
    }
  }

  window.StoryAI = { available: available, buildRequest: buildRequest, validate: validate, get: get };
})();
