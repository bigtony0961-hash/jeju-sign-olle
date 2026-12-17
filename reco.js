/* =====================================================================
   코스 추천 AI 연결 모듈 (RecoAI)
   - 조건에 맞는 코스가 하나도 없을 때만 index.html 이 불러요.
   - 설정: config.js 의 AI_CONFIG.recommend (지금 mode:'off' → 부르지 않음)
   - AI에게 보내는 고정 지시: prompts/recommend-prompt.md (서버가 읽어요)
   - 어떤 실패든 예외를 던지지 않고 {ok:false, reason} 을 돌려줘요 → 화면은 "가장 가까운 코스"를 보여 줘요.
   - 보내는 것: 고른 조건 + 코스 카탈로그(이름·지역·거리·시간·난이도). 사진·수첩·개인 정보는 보내지 않아요.
   ===================================================================== */
(function () {
  function cfg() { return (window.AI_CONFIG && window.AI_CONFIG.recommend) || { mode: 'off' }; }
  function enabled() { var c = cfg(); return c.mode === 'live' && !!c.endpoint; }

  function buildRequest(conds, catalog, lang) {
    return { version: 1, task: 'jeju-course-reco', lang: lang, max: cfg().max || 3, conds: conds, catalog: catalog };
  }

  function digitsOf(s) { return String(s).match(/\d+/g) || []; }
  function fail(reason) { return { ok: false, reason: reason }; }

  /* 받은 답 검사. 통과하면 [{course, reason}], 아니면 null.
     - picks 는 1~max 개, 모두 카탈로그에 있는 코스, 중복 없음
     - reason 은 글(160자 이하), 링크 없음
     - reason 의 숫자는 그 코스의 카탈로그 값이나 조건에 있는 숫자만 */
  function validate(resp, req) {
    if (!resp || typeof resp !== 'object' || !Array.isArray(resp.picks)) return null;
    var max = req.max || 3;
    if (!resp.picks.length || resp.picks.length > max) return null;
    var byId = {};
    req.catalog.forEach(function (c) { byId[c.id] = c; });
    var condDigits = digitsOf(JSON.stringify(req.conds));
    var seen = {}, out = [];
    for (var i = 0; i < resp.picks.length; i++) {
      var p = resp.picks[i];
      if (!p || typeof p.course !== 'string' || !byId[p.course] || seen[p.course]) return null;
      var reason = typeof p.reason === 'string' ? p.reason.trim() : '';
      if (!reason || reason.length > 160 || /https?:|www\./i.test(reason)) return null;
      var allowed = {};
      digitsOf(JSON.stringify(byId[p.course])).concat(condDigits).forEach(function (d) { allowed[d] = 1; });
      var nums = digitsOf(reason);
      for (var j = 0; j < nums.length; j++) { if (!allowed[nums[j]]) return null; }
      seen[p.course] = 1;
      out.push({ course: p.course, reason: reason });
    }
    return out;
  }

  /* 요청을 보내고 답을 받아 검사해요. 항상 Promise 를 돌려주고 reject 하지 않아요. */
  function get(req) {
    try {
      if (!enabled()) return Promise.resolve(fail('off'));
      var c = cfg();
      var ctl = typeof AbortController === 'function' ? new AbortController() : null;
      var ms = c.timeoutMs || 8000;
      var timer = setTimeout(function () { if (ctl) ctl.abort(); }, ms);
      var timeout = new Promise(function (res) { setTimeout(function () { res(fail('timeout')); }, ms + 200); });
      var call = fetch(c.endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(req),
        credentials: 'omit',
        signal: ctl ? ctl.signal : undefined
      }).then(function (r) {
        if (!r.ok) return fail('http-' + r.status);
        return r.json().then(function (j) {
          if (j && typeof j.lang === 'string' && j.lang !== req.lang) return fail('wrong-lang');
          var v = validate(j, req);
          return v ? { ok: true, picks: v } : fail('invalid');
        });
      }).catch(function () { return fail('network'); });
      return Promise.race([call, timeout]).then(function (x) { clearTimeout(timer); return x; });
    } catch (e) {
      return Promise.resolve(fail('error'));
    }
  }

  window.RecoAI = { enabled: enabled, buildRequest: buildRequest, validate: validate, get: get };
})();
