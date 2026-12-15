const $ = (id) => document.getElementById(id);
let survey = null;

function say(text, cls) {
  const m = $('msg');
  m.textContent = text;
  m.className = cls || '';
}

$('file').addEventListener('change', async (e) => {
  survey = null;
  $('go').disabled = true;
  $('list').innerHTML = '';
  $('info').textContent = '';
  say('');
  const f = e.target.files[0];
  if (!f) return;
  try {
    const md = await f.text();
    survey = parseSurvey(md);
  } catch (err) {
    say('파일을 읽지 못했어요.', 'err');
    return;
  }
  const n = survey.questions.length;
  if (!n) {
    say('문항을 찾지 못했어요. "**1. 질문**" 형식인지 확인해 주세요.', 'err');
    return;
  }
  const kinds = { one: '객관식', many: '체크박스', text: '장문' };
  $('info').textContent = `${survey.title || '(제목 없음)'} · 문항 ${n}개`;
  survey.questions.forEach((q) => {
    const li = document.createElement('li');
    li.textContent = `${q.title} [${kinds[q.kind]}${q.kind === 'text' ? '' : ' ' + (q.choices.length + (q.other ? 1 : 0)) + '개'}]`;
    $('list').appendChild(li);
  });
  $('go').disabled = false;
});

$('go').addEventListener('click', async () => {
  if (!survey) return;
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  if (!tab || !/^https:\/\/docs\.google\.com\/forms\//.test(tab.url || '')) {
    say('구글 폼 편집 화면 탭에서 실행해 주세요.', 'err');
    return;
  }
  if (!/\/edit/.test(tab.url)) {
    say('폼 편집 화면(…/edit)이 아니에요.', 'err');
    return;
  }
  try {
    await chrome.scripting.executeScript({ target: { tabId: tab.id }, files: ['content.js'] });
    const res = await chrome.tabs.sendMessage(tab.id, {
      type: 'fill',
      survey,
      opts: {
        header: $('header').checked,
        requireChoice: $('reqChoice').checked,
        requireText: $('reqText').checked
      }
    });
    if (res && res.ok) {
      say('입력을 시작했어요. 폼 화면 아래 진행 표시를 확인하세요. (이 창은 닫아도 돼요)', 'ok');
    } else {
      say((res && res.error) || '시작하지 못했어요.', 'err');
    }
  } catch (err) {
    say('실행하지 못했어요: ' + (err && err.message ? err.message : err), 'err');
  }
});
