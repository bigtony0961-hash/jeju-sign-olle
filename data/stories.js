/* =====================================================================
   미리 만들어 저장한 이야기 — config.js 의 mode 가 'saved' 일 때만 읽어요.
   (지금 config.js 는 'off' 라서 이 글들은 화면에 나오지 않아요.)

   ▶ 이 18편(3코스 × 6언어)은 prompts/system-prompt.md 의 규칙과 data/story-cards.js 의 사실만 보고 썼어요.
   ▶ 모두 reviewed:false (검토 중). 사람이 자료 카드·공식 페이지와 대조해 확인한 뒤에만 true 로 바꿔요.
   ▶ zh/ja/ru/fr 은 AI 초안이라 원어민 검수가 필요해요.

   형식:  '코스|언어': { text: '본문', usedFacts: [사실 번호들], reviewed: false }
   - usedFacts 는 data/story-cards.js 의 사실 번호(id)예요. 아니면 화면에서 쓰이지 않아요.
   - 본문의 숫자는 그 사실들에 적힌 숫자(또는 numAlt 표기)만 허용돼요(storyai.js 가 검사).
   ===================================================================== */
window.STORIES = {

  /* ---------- 7코스 (사실 1·2·3·4) ---------- */
  '7|ko': { usedFacts: [1, 2, 3, 4], reviewed: false,
    text: "7코스에서는 먼저 외돌개를 만나요. 서귀포 바다에 홀로 선 바위섬인데, 약 150만 년 전 화산 폭발로 생겼어요. 돔베낭길의 '돔베'는 제주어로 도마라는 뜻이고, 속골에서는 깊은 계곡이 바다까지 이어져요." },
  '7|en': { usedFacts: [1, 2, 3, 4], reviewed: false,
    text: "On Route 7, you will first meet Oedolgae(외돌개), a rock island standing alone in the sea off Seogwipo. It was formed by a volcanic eruption about 1.5 million years ago. In Doembenanggil(돔베낭길), 'doembe' means a chopping board in the Jeju dialect, and at Sokgol(속골) a deep valley runs all the way to the sea." },
  '7|zh': { usedFacts: [1, 2, 3, 4], reviewed: false,
    text: "走在第7号路线上,你会先遇到外突岛(외돌개)。它是独自立在西归浦海中的岩石岛,约150万年前因火山喷发而形成。Doembenanggil(돔베낭길)里的“돔베”在济州方言中是砧板的意思,而在Sokgol(속골),一条很深的溪谷一直通到大海。" },
  '7|ja': { usedFacts: [1, 2, 3, 4], reviewed: false,
    text: "7コースでは、まずオェドルゲ(외돌개)に出会います。西帰浦の海にぽつんと立つ岩の島で、約150万年前の火山の噴火でできました。Doembenanggil(돔베낭길)の「ドンベ」は済州の言葉でまな板のこと。Sokgol(속골)では、深い谷が海までつながっています。" },
  '7|ru': { usedFacts: [1, 2, 3, 4], reviewed: false,
    text: "На маршруте 7 вы сначала встретите Oedolgae (외돌개) — одинокий скалистый остров в море у Согвипо. Он появился примерно 1,5 млн лет назад после извержения вулкана. «Doembe» в названии Doembenanggil (돔베낭길) на диалекте Чеджу означает разделочную доску, а в Sokgol (속골) глубокая долина тянется прямо к морю." },
  '7|fr': { usedFacts: [1, 2, 3, 4], reviewed: false,
    text: "Sur le parcours 7, vous rencontrez d'abord Oedolgae (외돌개), un rocher isolé en pleine mer près de Seogwipo. Il est né d'une éruption volcanique il y a environ 1,5 million d'années. À Doembenanggil (돔베낭길), « doembe » signifie « planche à découper » en dialecte de Jeju, et à Sokgol (속골), une vallée profonde descend jusqu'à la mer." },

  /* ---------- 1코스 (사실 1·2·6·4) ---------- */
  '1|ko': { usedFacts: [1, 2, 6, 4], reviewed: false,
    text: "1코스는 제주올레에서 가장 먼저 열린 길이에요. 말미오름은 말 머리를 닮아 두산봉이라고도 하고, 정상에서 성산일출봉과 우도가 보여요. 성산일출봉은 약 5천 년 전 바다에서 일어난 화산 활동으로 생겼어요. 종달리 옛 소금밭에서는 바닷물을 가마솥에 끓여 소금을 만들었어요." },
  '1|en': { usedFacts: [1, 2, 6, 4], reviewed: false,
    text: "Route 1 is the very first path that Jeju Olle opened. Malmi Oreum(말미오름) looks like a horse's head, so it is also called Dusanbong, and from its top you can see Seongsan Ilchulbong and Udo. Seongsan Ilchulbong was formed by volcanic activity under the sea about 5,000 years ago. At the old salt fields of Jongdal-ri(종달리), people boiled seawater in iron pots to make salt." },
  '1|zh': { usedFacts: [1, 2, 6, 4], reviewed: false,
    text: "第1号路线是济州偶来最早开通的一条路。Malmi Oreum(말미오름)形似马头,也叫Dusanbong(두산봉),站在山顶可以看到城山日出峰和牛岛。城山日出峰是约5000年前海底火山活动形成的。在Jongdal-ri(종달리)的旧盐田,人们曾把海水倒进大锅里煮成盐。" },
  '1|ja': { usedFacts: [1, 2, 6, 4], reviewed: false,
    text: "1コースは、済州オルレで最初に開かれた道です。Malmi Oreum(말미오름)は馬の頭に似ていて、Dusanbong(두산봉)とも呼ばれ、山頂から城山日出峰と牛島が見えます。城山日出峰は、約5000年前の海での火山活動でできました。Jongdal-ri(종달리)の昔の塩田では、海水を大きな釜で煮て塩を作っていました。" },
  '1|ru': { usedFacts: [1, 2, 6, 4], reviewed: false,
    text: "Маршрут 1 — первый путь, открытый Чеджу Олле. Холм Malmi Oreum (말미오름) похож на голову лошади, поэтому его ещё называют Dusanbong, а с вершины видны Seongsan Ilchulbong и остров Udo. Seongsan Ilchulbong образовался примерно 5000 лет назад в результате вулканической активности в море. На старых солончаках Jongdal-ri (종달리) люди выпаривали морскую воду в больших котлах, чтобы получить соль." },
  '1|fr': { usedFacts: [1, 2, 6, 4], reviewed: false,
    text: "Le parcours 1 est le tout premier chemin ouvert par Jeju Olle. Malmi Oreum (말미오름) ressemble à une tête de cheval, d'où son autre nom, Dusanbong ; depuis son sommet, on voit Seongsan Ilchulbong et Udo. Seongsan Ilchulbong s'est formé il y a environ 5 000 ans par une activité volcanique sous la mer. Aux anciennes salines de Jongdal-ri (종달리), on faisait bouillir l'eau de mer dans de grandes marmites pour obtenir du sel." },

  /* ---------- 1-1코스 우도 (사실 1·2·3·4) ---------- */
  '1-1|ko': { usedFacts: [1, 2, 3, 4], reviewed: false,
    text: "우도는 소가 누운 모습을 닮은 섬이에요. 우도봉은 소의 머리, 세비코지는 소의 꼬리로 여겨요. 홍조단괴해변은 우리나라에서 이곳에서만 볼 수 있는 하얀 백사장이고, 2004년에 천연기념물 제438호가 되었어요. 우도등대공원은 한국 최초의 등대 테마 공원이에요." },
  '1-1|en': { usedFacts: [1, 2, 3, 4], reviewed: false,
    text: "Udo is an island shaped like a lying cow. Udobong(우도봉) is seen as the cow's head and Sebikoji(세비코지) as its tail. Hongjodangoe Beach(홍조단괴해변) is made of white red-algae deposits and shells, can be seen only here in Korea, and became Natural Monument No. 438 in 2004. Udo Lighthouse Park(우도등대공원) is Korea's first lighthouse theme park." },
  '1-1|zh': { usedFacts: [1, 2, 3, 4], reviewed: false,
    text: "牛岛的样子像一头躺着的牛。Udobong(우도봉)被看作牛的头,Sebikoji(세비코지)被看作牛的尾巴。Hongjodangoe(홍조단괴해변)的沙滩由红藻形成的白色沉积物和贝壳构成,在韩国只有这里能看到,2004年被指定为天然纪念物第438号。Udo Lighthouse Park(우도등대공원)是韩国第一个灯塔主题公园。" },
  '1-1|ja': { usedFacts: [1, 2, 3, 4], reviewed: false,
    text: "牛島は、牛が寝そべった姿に似た島です。Udobong(우도봉)は牛の頭、Sebikoji(세비코지)は牛のしっぽと考えられています。Hongjodangoe(홍조단괴해변)は、紅藻が作った白い堆積物と貝殻でできた砂浜で、韓国ではここだけで見られ、2004年に天然記念物第438号に指定されました。Udo Lighthouse Park(우도등대공원)は韓国初の灯台テーマパークです。" },
  '1-1|ru': { usedFacts: [1, 2, 3, 4], reviewed: false,
    text: "Остров Udo похож на лежащую корову. Udobong (우도봉) считается головой коровы, а Sebikoji (세비코지) — её хвостом. Пляж Hongjodangoe (홍조단괴해변) состоит из белых отложений красных водорослей и ракушек; в Корее такое можно увидеть только здесь, а в 2004 году он получил статус памятника природы № 438. Udo Lighthouse Park (우도등대공원) — первый в Корее тематический парк маяков." },
  '1-1|fr': { usedFacts: [1, 2, 3, 4], reviewed: false,
    text: "Udo est une île qui ressemble à un bœuf couché. Udobong (우도봉) est considéré comme la tête du bœuf et Sebikoji (세비코지) comme sa queue. La plage de Hongjodangoe (홍조단괴해변) est faite de dépôts blancs d'algues rouges et de coquillages ; on ne la voit qu'ici en Corée, et elle est devenue monument naturel n° 438 en 2004. Udo Lighthouse Park (우도등대공원) est le premier parc à thème sur les phares de Corée." }
};
