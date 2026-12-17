/* 코스별 그림 연결 (키 = 코스 번호, index.html 의 Z[].n)
   - 그림은 Gemini(AI)가 만든 예시 그림이에요. 실제 코스 풍경이 아니에요.
   - 원본 시트: images/sheets/sheet-N.png (한 장에 4칸) → 칸별로 잘라 images/ 에 저장
   - 파일이 없는 코스는 index.html 이 프로젝트 색의 기본 그림을 대신 보여 줘요.
   - 칸 내용은 코스 이름의 지역 분위기만 반영했어요 (확인된 사실이 있는 코스는 1, 7코스뿐). */
window.COURSE_IMAGES = {
  '1': 'images/course-one.png',
  '2': 'images/course-two.png',
  '3': 'images/course-three.png',
  '4': 'images/course-four.png',
  '5': 'images/course-five.png',
  '6': 'images/course-six.png',
  '7': 'images/course-seven.png',
  '8': 'images/course-eight.png'
  /* 9~21, 1-1, 10-1, 18-1: 아직 그림이 없어요 (묶음 3~6 만드는 중) */
};
