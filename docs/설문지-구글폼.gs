/**
 * 「손끝으로 만나는 제주」 이용자 설문지를 구글 폼으로 만드는 Apps Script
 * 내용은 docs/설문지.md와 같아요.
 *
 * 사용법
 * 1. https://script.google.com 에 접속해 '새 프로젝트'를 만들어요.
 * 2. 이 파일 내용을 모두 붙여 넣고 저장해요.
 * 3. 위쪽 함수 선택에서 createSurveyForm 을 고르고 '실행'을 눌러요.
 * 4. 처음 실행할 때 권한 승인 창이 나오면 본인 계정으로 허용해요.
 * 5. 실행 로그에 나오는 '편집 주소'와 '응답 주소'로 폼을 열어요.
 */

// type: 'one' = 하나만 고르기, 'many' = 여러 개 고르기, 'text' = 긴 글
// max: 최대 선택 개수 (many에서만), other: '기타' 직접 입력 칸 사용 여부
var QUESTIONS = [
  { t: '1. 어떤 분이신가요?', type: 'one', req: true,
    c: ['농인 또는 난청인', '수어를 거의 모르는 청인', '수어를 조금 아는 청인', '수어 통역사 또는 수어를 가르치는 분'] },
  { t: '2. 평소 여행 정보를 볼 때 가장 편한 언어는 무엇인가요?', type: 'one', req: true, other: true,
    c: ['한국어', 'English', '中文', '日本語', 'Русский'] },
  { t: '3. 제주 올레길을 걸어 본 적이 있나요?', type: 'one', req: true,
    c: ['여러 코스를 걸어 봤어요', '한두 코스만 걸어 봤어요', '걸어 본 적은 없지만 걷고 싶어요', '걸을 계획이 없어요'] },
  { t: '4. 올레길이나 제주를 여행할 때 가장 불편했던 점(또는 걱정되는 점)은 무엇인가요? (최대 2개)', type: 'many', max: 2, req: true, other: true,
    c: ['코스마다 뭘 보면 좋을지 알기 어려워요', '소리로만 나오는 안내가 많아요', '한국어 외의 안내가 부족해요',
        '장소에 얽힌 이야기를 알기 어려워요', '걷는 중에 길과 거리 정보를 확인하기 어려워요', '불편한 점이 없어요'] },
  { t: '5. 여행 중 휴대폰으로 정보를 볼 때 어떤 방식이 가장 편한가요?', type: 'one', req: true,
    c: ['링크나 QR 코드를 눌러 바로 열리는 웹페이지', '앱스토어에서 설치하는 앱', '홈 화면에 아이콘을 추가해서 쓰는 웹페이지', '잘 모르겠어요'] },
  { t: '6. 한 곳(코스)에서 어떤 정보가 가장 도움이 될까요? (최대 3개)', type: 'many', max: 3, req: true, other: true,
    c: ['대표 명소와 위치', '그곳에 얽힌 제주 이야기', '장소 이름의 수어 그림', '수어 안내, 글자 안내판 같은 농인 이용 편의 정보',
        '걷기 난이도와 소요 시간', '주변 맛집과 쉴 곳'] },
  { t: '7. 귤손이가 알려주는 수어 그림은 어떤 형태가 가장 따라 하기 쉬울까요?', type: 'one', req: true,
    c: ['움직임 순서가 보이는 그림 (1단계, 2단계, 3단계)', '짧은 영상', '그림과 글 설명을 함께', '잘 모르겠어요'] },
  { t: '8. 올레길에서 찍은 사진을 등록하면 제주 지도가 내 사진으로 채워지는 기능을 쓰시겠어요?', type: 'one', req: true,
    c: ['꼭 쓸 거예요', '한두 번 써 볼 거예요', '별로 쓰고 싶지 않아요', '잘 모르겠어요'] },
  { t: '9. 사진을 등록할 때 가장 신경 쓰이는 점은 무엇인가요? (해당되는 것 모두)', type: 'many', req: true,
    c: ['내 사진이 서버로 전송되거나 다른 사람에게 보이는 것', '사진이 휴대폰에만 저장되어 다른 기기에서 못 보는 것',
        '사진 위에 프레임과 글자가 자동으로 붙는 것', '신경 쓰이는 점이 없어요'] },
  { t: '10. 이 서비스가 있다면 꼭 들어갔으면 하는 기능이나 하고 싶은 말을 자유롭게 적어 주세요.', type: 'text', req: false }
];

function createSurveyForm() {
  var form = FormApp.create('손끝으로 만나는 제주 이용자 설문');
  form.setDescription(
    '제주 올레길을 걷는 여행객이 이 서비스를 잘 쓸 수 있도록, 필요한 것과 불편한 점을 알아보는 설문이에요.\n' +
    '이름, 연락처 같은 개인정보는 묻지 않아요. 걸리는 시간은 약 3분이에요.');
  form.setCollectEmail(false);
  form.setConfirmationMessage('참여해 주셔서 감사합니다.');

  QUESTIONS.forEach(function (q) {
    var item;
    if (q.type === 'one') {
      item = form.addMultipleChoiceItem().setTitle(q.t).setChoiceValues(q.c);
      if (q.other) item.showOtherOption(true);
    } else if (q.type === 'many') {
      item = form.addCheckboxItem().setTitle(q.t).setChoiceValues(q.c);
      if (q.other) item.showOtherOption(true);
      if (q.max) {
        item.setValidation(
          FormApp.createCheckboxValidation()
            .requireSelectAtMost(q.max)
            .setHelpText('최대 ' + q.max + '개까지 고를 수 있어요.')
            .build());
      }
    } else {
      item = form.addParagraphTextItem().setTitle(q.t);
    }
    item.setRequired(q.req);
  });

  Logger.log('편집 주소: ' + form.getEditUrl());
  Logger.log('응답 주소: ' + form.getPublishedUrl());
}
