// 설문지.md 형식을 구글 폼 문항 목록으로 바꾸는 함수
// 규칙
//  - "# 제목"            : 폼 제목 (「」는 지워요)
//  - 첫 "---" 앞의 일반 문장 : 폼 설명 (목록, 제목 줄은 제외)
//  - "**N. 질문**"        : 문항 제목
//  - "- [ ] 선택지"       : 선택지. 여러 개 선택(체크박스)은 제목에 "(최대 N개)" 또는 "(해당되는 것 모두)"가 있을 때
//  - "기타 (   )"         : 선택지 대신 '기타' 직접 입력 칸
//  - 선택지가 없으면      : 장문형(자유 입력)
(function (root) {
  function parseSurvey(md) {
    const lines = md.replace(/\r/g, '').split('\n');
    const survey = { title: '', description: '', questions: [] };
    const desc = [];
    let seenRule = false;
    let q = null;

    const flush = () => {
      if (!q) return;
      if (q.choices.length === 0 && !q.other) q.kind = 'text';
      else q.kind = /최대\s*\d+\s*개|모두/.test(q.title) ? 'many' : 'one';
      const m = q.title.match(/최대\s*(\d+)\s*개/);
      q.max = m ? Number(m[1]) : 0;
      survey.questions.push(q);
      q = null;
    };

    for (const raw of lines) {
      const line = raw.trim();
      if (!line) continue;
      if (/^#\s+/.test(line) && !survey.title) {
        survey.title = line.replace(/^#\s+/, '').replace(/[「」]/g, '').trim();
        continue;
      }
      if (/^---+$/.test(line)) { seenRule = true; flush(); continue; }
      if (!seenRule) {
        if (!/^(#|-|\*|>)/.test(line)) desc.push(line);
        continue;
      }
      if (/^#{2,}\s/.test(line)) { flush(); continue; }

      const qm = line.match(/^\*\*(\d+\.\s*.+?)\*\*$/);
      if (qm) { flush(); q = { title: qm[1].trim(), kind: 'one', choices: [], other: false, max: 0 }; continue; }

      const om = line.match(/^-\s*\[[ xX]?\]\s*(.+)$/);
      if (om && q) {
        const text = om[1].trim();
        if (/^기타(\s*\(.*\))?$/.test(text)) q.other = true;
        else q.choices.push(text);
      }
    }
    flush();
    survey.description = desc.join('\n');
    return survey;
  }
  root.parseSurvey = parseSurvey;
})(typeof window !== 'undefined' ? window : globalThis);
