/**
 * 「손끝으로 만나는 제주」 설문 시험용 응답 50건 자동 제출
 *
 * 사용법: 구글 폼 편집 화면 ⋮ → 스크립트 편집기에 붙여 넣고 submitSampleResponses 실행.
 * 시험용 폼에서만 쓰세요. 가상의 응답이라 실제 설문 폼에 넣으면 결과가 오염돼요.
 */

// 여행자 유형별 인원과 응답 경향 (가중치는 선택지 순서대로)
var PERSONAS = [
  { name: '20대 커플', count: 10,
    q1: [0, 8, 2, 0], q2: [90, 6, 2, 2, 0], q3: [8, 30, 54, 8],
    q4: [5, 1, 2, 4, 5, 1], q5: [55, 5, 35, 5], q6: [6, 5, 3, 1, 3, 6],
    q7: [30, 30, 36, 4], q8: [50, 35, 5, 10], q9: [3, 2, 5, 3],
    comments: ['사진 지도가 채워지는 게 커플 여행 기록으로 좋겠어요.', '예쁜 사진 스팟도 같이 알려 주세요.', '둘이서 코스 완주 도장 모으는 기능이 있으면 좋겠어요.', '맛집과 카페 정보도 코스별로 있으면 좋겠어요.', ''] },
  { name: '가족 여행', count: 8,
    q1: [0, 7, 3, 0], q2: [96, 2, 1, 1, 0], q3: [8, 35, 40, 17],
    q4: [5, 1, 1, 4, 4, 2], q5: [60, 5, 30, 5], q6: [5, 6, 2, 1, 7, 5],
    q7: [40, 25, 30, 5], q8: [35, 40, 12, 13], q9: [5, 4, 2, 3],
    comments: ['아이와 걸을 수 있는 쉬운 코스를 알려 주세요.', '아이들이 수어를 배우는 게 재미있을 것 같아요.', '유모차가 다닐 수 있는 길인지도 알려 주세요.', '화장실과 쉼터 위치가 지도에 나오면 좋겠어요.', ''] },
  { name: '혼자 여행', count: 9,
    q1: [0, 6, 3, 1], q2: [88, 8, 2, 2, 0], q3: [35, 40, 20, 5],
    q4: [6, 1, 2, 5, 5, 2], q5: [58, 4, 33, 5], q6: [7, 6, 3, 1, 5, 2],
    q7: [38, 35, 22, 5], q8: [45, 38, 7, 10], q9: [5, 3, 2, 4],
    comments: ['혼자 걸을 때 길 안내가 정확했으면 좋겠어요.', '코스별 소요 시간이 꼭 있었으면 좋겠어요.', '오프라인에서도 볼 수 있으면 좋겠어요.', '완주한 코스가 지도에 채워지는 게 동기부여가 될 것 같아요.', ''] },
  { name: '외국인', count: 10,
    q1: [0, 8, 2, 0], q2: [0, 40, 25, 20, 15], q3: [5, 25, 55, 15],
    q4: [2, 1, 8, 4, 3, 1], q5: [60, 5, 30, 5], q6: [6, 6, 5, 1, 3, 3],
    q7: [35, 30, 30, 5], q8: [45, 35, 8, 12], q9: [4, 3, 2, 3],
    comments: ['영어 설명이 같이 있으면 좋겠어요.', '한국어를 몰라도 이해할 수 있는 안내가 필요해요.', '제주 이야기를 외국어로 읽을 수 있으면 좋겠어요.', '수어가 나라마다 다르다는 걸 알게 돼서 흥미로웠어요.', ''] },
  { name: '농인·난청인 여행자', count: 8,
    q1: [10, 0, 0, 0], q2: [96, 2, 1, 1, 0], q3: [30, 35, 30, 5],
    q4: [3, 8, 2, 3, 3, 0], q5: [62, 5, 30, 3], q6: [4, 3, 8, 8, 3, 2],
    q7: [42, 33, 22, 3], q8: [40, 40, 10, 10], q9: [4, 3, 2, 2],
    comments: ['글자 안내판이 어디에 있는지 알려 주세요.', '소리로만 나오는 안내가 많아서 불편했어요.', '수어 영상이 짧게 있으면 좋겠어요.', '농인 여행객을 위한 편의 정보를 꼭 넣어 주세요.', ''] },
  { name: '수어 통역사·교육자', count: 5,
    q1: [0, 0, 1, 10], q2: [96, 2, 1, 1, 0], q3: [40, 35, 20, 5],
    q4: [3, 6, 2, 4, 2, 2], q5: [60, 5, 30, 5], q6: [4, 5, 8, 6, 3, 1],
    q7: [40, 25, 33, 2], q8: [50, 35, 5, 10], q9: [5, 3, 2, 2],
    comments: ['제주 지명 수어가 정확한지 검수하는 과정이 있었으면 해요.', '수업 자료로 쓸 수 있게 수어 그림 다운로드가 있으면 좋겠어요.', '국제수어와 한국수어를 구분해서 보여 주세요.', ''] }
];

var Q1 = ['농인 또는 난청인', '수어를 거의 모르는 청인', '수어를 조금 아는 청인', '수어 통역사 또는 수어를 가르치는 분'];
var Q2 = ['한국어', 'English', '中文', '日本語', 'Русский'];
var Q2_OTHER = ['Français', 'Tiếng Việt', 'ภาษาไทย'];
var Q3 = ['여러 코스를 걸어 봤어요', '한두 코스만 걸어 봤어요', '걸어 본 적은 없지만 걷고 싶어요', '걸을 계획이 없어요'];
var Q4 = ['코스마다 뭘 보면 좋을지 알기 어려워요', '소리로만 나오는 안내가 많아요', '한국어 외의 안내가 부족해요', '장소에 얽힌 이야기를 알기 어려워요', '걷는 중에 길과 거리 정보를 확인하기 어려워요', '불편한 점이 없어요'];
var Q5 = ['링크나 QR 코드를 눌러 바로 열리는 웹페이지', '앱스토어에서 설치하는 앱', '홈 화면에 아이콘을 추가해서 쓰는 웹페이지', '잘 모르겠어요'];
var Q6 = ['대표 명소와 위치', '그곳에 얽힌 제주 이야기', '장소 이름의 수어 그림', '수어 안내, 글자 안내판 같은 농인 이용 편의 정보', '걷기 난이도와 소요 시간', '주변 맛집과 쉴 곳'];
var Q7 = ['움직임 순서가 보이는 그림 (1단계, 2단계, 3단계)', '짧은 영상', '그림과 글 설명을 함께', '잘 모르겠어요'];
var Q8 = ['꼭 쓸 거예요', '한두 번 써 볼 거예요', '별로 쓰고 싶지 않아요', '잘 모르겠어요'];
var Q9 = ['내 사진이 서버로 전송되거나 다른 사람에게 보이는 것', '사진이 휴대폰에만 저장되어 다른 기기에서 못 보는 것', '사진 위에 프레임과 글자가 자동으로 붙는 것', '신경 쓰이는 점이 없어요'];

// 같은 결과가 다시 나오도록 고정 시드 난수
var seed = 20261215;
function rnd() { seed = (seed * 1664525 + 1013904223) % 4294967296; return seed / 4294967296; }
function pick(w) {
  var t = 0, i;
  for (i = 0; i < w.length; i++) t += w[i];
  var x = rnd() * t;
  for (i = 0; i < w.length; i++) { x -= w[i]; if (x < 0) return i; }
  return w.length - 1;
}
// 중복 없이 1~max개 고르기. noneIdx는 "해당 없음" 선택지로 다른 것과 함께 고르지 않아요.
function pickMany(w, max, noneIdx) {
  if (noneIdx !== null && rnd() < 0.1) return [noneIdx];
  var n = 1 + Math.floor(rnd() * max), set = {}, got = 0, guard = 0;
  while (got < n && guard++ < 60) {
    var i = pick(w);
    if (i !== noneIdx && !set[i]) { set[i] = true; got++; }
  }
  return Object.keys(set).map(Number).sort(function (a, b) { return a - b; });
}
function names(list, idxs) { return idxs.map(function (i) { return list[i]; }); }

// 제목이 "N."으로 시작하는 문항 찾기
function itemByNumber(form, n) {
  var items = form.getItems();
  for (var i = 0; i < items.length; i++) {
    if (items[i].getTitle().indexOf(n + '. ') === 0) return items[i];
  }
  throw new Error(n + '번 문항을 찾지 못했어요. 문항 제목이 "' + n + '. "으로 시작하는지 확인하세요.');
}

function buildAnswers() {
  var all = [];
  PERSONAS.forEach(function (p) {
    for (var k = 0; k < p.count; k++) {
      var a = { persona: p.name };
      a.q1 = Q1[pick(p.q1)];
      a.q2 = (p.name === '외국인' && rnd() < 0.12) ? Q2_OTHER[Math.floor(rnd() * Q2_OTHER.length)] : Q2[pick(p.q2)];
      a.q3 = Q3[pick(p.q3)];
      a.q4 = names(Q4, pickMany(p.q4, 2, 5));          // 최대 2개
      a.q5 = Q5[pick(p.q5)];
      a.q6 = names(Q6, pickMany(p.q6, 3, null));       // 최대 3개
      a.q7 = Q7[pick(p.q7)];
      a.q8 = Q8[pick(p.q8)];
      a.q9 = names(Q9, pickMany(p.q9, 3, 3));          // 해당되는 것 모두
      a.q10 = rnd() < 0.6 ? p.comments[Math.floor(rnd() * p.comments.length)] : '';
      all.push(a);
    }
  });
  // 제출 순서를 섞어서 유형이 뭉치지 않게 해요.
  for (var i = all.length - 1; i > 0; i--) {
    var j = Math.floor(rnd() * (i + 1)), t = all[i]; all[i] = all[j]; all[j] = t;
  }
  return all;
}

function submitSampleResponses() {
  var form = FormApp.getActiveForm();
  if (!form) throw new Error('구글 폼 안에서 연 스크립트 편집기에서 실행해 주세요.');
  if (!form.isAcceptingResponses()) form.setAcceptingResponses(true);

  var it = [];
  for (var n = 1; n <= 10; n++) it[n] = itemByNumber(form, n);

  var answers = buildAnswers();
  var done = 0;
  answers.forEach(function (a) {
    var r = form.createResponse();
    r.withItemResponse(it[1].asMultipleChoiceItem().createResponse(a.q1));
    r.withItemResponse(it[2].asMultipleChoiceItem().createResponse(a.q2));   // 목록에 없으면 '기타'로 들어가요
    r.withItemResponse(it[3].asMultipleChoiceItem().createResponse(a.q3));
    r.withItemResponse(it[4].asCheckboxItem().createResponse(a.q4));
    r.withItemResponse(it[5].asMultipleChoiceItem().createResponse(a.q5));
    r.withItemResponse(it[6].asCheckboxItem().createResponse(a.q6));
    r.withItemResponse(it[7].asMultipleChoiceItem().createResponse(a.q7));
    r.withItemResponse(it[8].asMultipleChoiceItem().createResponse(a.q8));
    r.withItemResponse(it[9].asCheckboxItem().createResponse(a.q9));
    if (a.q10) r.withItemResponse(it[10].asParagraphTextItem().createResponse(a.q10));
    r.submit();
    done++;
    Utilities.sleep(300);
  });
  Logger.log('제출 완료: ' + done + '건 / 현재 폼 응답 수: ' + form.getResponses().length);
}
