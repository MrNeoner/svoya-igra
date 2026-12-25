// ============================================================================
//  ПАК ВОПРОСОВ ДЛЯ «СВОЕЙ ИГРЫ»
//  Правьте этот файл в Блокноте или VS Code — пересобирать игру не нужно.
//  После сохранения просто обновите страницу в браузере (F5).
//
//  Медиа (картинки, гифки, видео, аудио):
//  1. Положите файл в папку media/ рядом с index.html (например: media/cat.jpg)
//  2. Укажите media: { type: "image", src: "media/cat.jpg" }
//     Типы: "image" | "video" | "audio"
//  3. В ответ можно добавить answerMedia: { ... }
//
//  Спецвопросы:
//  - «Кот в мешке» и «Аукцион» игра ставит САМА: по одному на раунд в случайных
//    клетках, в каждой новой игре заново. В паке их указывать не нужно.
//  - type: "normal" — обычный вопрос
//  - type: "bonus"  — «Вопрос ×2» (двойные очки без штрафа)
//  - Если всё же написать type: "cat" или "auction", вопрос будет таким всегда,
//    а случайный того же типа в этом раунде не появится.
//
//  Финал:
//  - 5 тем: команды убирают 3, между оставшимися 2 крутится колесо.
//  - В каждой теме 4 варианта ответа (options) и индекс правильного (correctOptionIndex: 0..3).
//  - Можно добавить media и answerMedia, как в обычных вопросах.
// ============================================================================

window.SVOYA_IGRA_PACK = {
  id: 'svoya-igra-v3',
  title: 'Своя Игра',
  rounds: [
    {
      id: 'round-1',
      title: 'Раунд 1',
      categories: [
        {
          id: 'cat-slay',
          title: 'SLAY',
          questions: [
            {
              id: 'slay-100',
              value: 100,
              type: 'normal',
              prompt: 'Этот победитель набрал 57,40% голосов — самый уверенный результат среди этой пятёрки. Какую номинацию SLAY 2026 он забрал?',
              media: { type: 'image', src: 'media/slay-100.jpg', alt: 'Победитель SLAY 2026' },
              answerMedia: { type: 'image', src: 'media/slay-100-answer.jpg', alt: 'Exile — Ютубер года' },
              answer: 'Ютубер года — Exile, 57,40% голосов',
            },
            {
              id: 'slay-200',
              value: 200,
              type: 'normal',
              prompt: 'За какую игровую дисциплину этот стример получил статуэтку «Лучший стример» на SLAY 2026?',
              media: { type: 'image', src: 'media/slay-200.jpg', alt: 'Победитель SLAY 2026' },
              answerMedia: { type: 'image', src: 'media/slay-200-answer.jpg', alt: 'StRoGo — Лучший CS-стример' },
              answer: 'CS — Лучший CS-стример, StRoGo, 38,36% голосов',
            },
            {
              id: 'slay-300',
              value: 300,
              type: 'normal',
              prompt: 'В какой номинации, посвящённой не самому стримеру, а его зрителям, он победил на SLAY 2026 — и набрал ли больше 40%?',
              media: { type: 'image', src: 'media/slay-300.jpg', alt: 'Победитель SLAY 2026' },
              answerMedia: { type: 'image', src: 'media/slay-300-answer.jpg', alt: '5opka — Аудитория года' },
              answer: 'Аудитория года — 5opka, 39,02%, чуть меньше 40%!',
            },
            {
              id: 'slay-400',
              value: 400,
              type: 'normal',
              prompt: 'Какой стример забрал номинацию «Человек-мем года» на SLAY 2026?',
              answerMedia: { type: 'image', src: 'media/slay-400-answer.jpg', alt: 'Йосып — Человек-мем года' },
              answer: 'Йосып',
            },
            {
              id: 'slay-500',
              value: 500,
              type: 'normal',
              prompt: 'Он взял главный титул SLAY King 2026, но с самым скромным процентом в этой пятёрке. Назовите точный процент (±3%)!',
              media: { type: 'image', src: 'media/slay-500.jpg', alt: 'Победитель SLAY King 2026' },
              answerMedia: { type: 'image', src: 'media/slay-500-answer.jpg', alt: 'DangerLyoha — SLAY King' },
              answer: '22,42% — DangerLyoha, SLAY King 2026',
            },
          ],
        },
        {
          id: 'cat-people',
          title: 'Известные личности',
          questions: [
            {
              id: 'people-100',
              value: 100,
              type: 'normal',
              media: { type: 'image', src: 'media/people-100.jpg', alt: 'Кто на фото?' },
              prompt: 'Кто на фото?',
              answer: 'MrBeast',
            },
            {
              id: 'people-200',
              value: 200,
              type: 'normal',
              media: { type: 'image', src: 'media/people-200.jpg', alt: 'Кто на фото?' },
              prompt: 'Кто на фото?',
              answer: 'Павел Дуров',
            },
            {
              id: 'people-300',
              value: 300,
              type: 'normal',
              media: { type: 'image', src: 'media/people-300.jpg', alt: 'Кто на фото?' },
              prompt: 'Кто на фото?',
              answer: 'Маркус Перссон, создатель Minecraft',
            },
            {
              id: 'people-400',
              value: 400,
              type: 'normal',
              media: { type: 'image', src: 'media/people-400-gotham.jpg', alt: 'Кто на фото?' },
              answerMedia: { type: 'image', src: 'media/people-400-answer.jpg', alt: 'Леви Розман — GothamChess' },
              prompt: 'Кто на фото?',
              answer: 'Леви Розман — GothamChess',
            },
            {
              id: 'people-500',
              value: 500,
              type: 'normal',
              media: { type: 'image', src: 'media/people-500.jpg', alt: 'Кто на фото?' },
              prompt: 'Кто на фото? Снимок 1977 года',
              answer: 'Билл Гейтс',
            },
          ],
        },
        {
          id: 'cat-outfit',
          title: 'Угадай стримера по одежде',
          questions: [
            {
              id: 'outfit-100',
              value: 100,
              type: 'normal',
              media: { type: 'image', src: 'media/outfit-100.jpg', alt: 'Наряд стримера' },
              answerMedia: { type: 'image', src: 'media/outfit-100-answer.jpg', alt: 'Бустер' },
              prompt: 'Угадайте стримера по наряду!',
              answer: 'Бустер',
            },
            {
              id: 'outfit-200',
              value: 200,
              type: 'normal',
              media: { type: 'image', src: 'media/outfit-200.jpg', alt: 'Наряд стримера' },
              answerMedia: { type: 'image', src: 'media/outfit-200-answer.jpg', alt: 'Папич' },
              prompt: 'Угадайте стримера по одежде! Влог из Дубая',
              answer: 'Папич',
            },
            {
              id: 'outfit-300',
              value: 300,
              type: 'normal',
              media: { type: 'image', src: 'media/outfit-300.jpg', alt: 'Наряд стримера' },
              answerMedia: { type: 'image', src: 'media/outfit-300-answer.jpg', alt: 'DangerLyoha' },
              prompt: 'Угадайте стримера по наряду!',
              answer: 'DangerLyoha',
            },
            {
              id: 'outfit-400',
              value: 400,
              type: 'normal',
              media: { type: 'image', src: 'media/outfit-400.jpg', alt: 'Наряд стримера' },
              answerMedia: { type: 'image', src: 'media/outfit-400-answer.jpg', alt: 'Big Russian Boss' },
              prompt: 'Угадайте стримера по наряду! SLAY 2024',
              answer: 'Big Russian Boss',
            },
            {
              id: 'outfit-500',
              value: 500,
              type: 'normal',
              media: { type: 'image', src: 'media/outfit-500.jpg', alt: 'Наряд в костюме пингвина' },
              answerMedia: { type: 'image', src: 'media/outfit-500-answer.jpg', alt: 'Сатир' },
              prompt: 'Угадайте, кто в этом костюме!',
              answer: 'Сатир',
            },
          ],
        },
        {
          id: 'cat-memes',
          title: 'Мем',
          questions: [
            {
              id: 'meme-100',
              value: 100,
              type: 'normal',
              media: { type: 'image', src: 'media/meme-100.jpg', alt: 'Параграф из учебника' },
              prompt: 'С каким мемом связан данный параграф? В ответе нужно назвать стримера и мем',
              answer: 'Старый бог — программное обеспечение',
            },
            {
              id: 'meme-200',
              value: 200,
              type: 'normal',
              media: { type: 'image', src: 'media/meme-200.jpg', alt: 'Мем на 200 баллов' },
              prompt: 'Назовите человека, который изображён, и мем, который он сделал — фразу',
              answer: 'Мисоло — «А у меня бати нет»',
            },
            {
              id: 'meme-300',
              value: 300,
              type: 'bonus',
              media: { type: 'image', src: 'media/meme-300.jpg', alt: 'Кадр из мема' },
              prompt: 'Назови окончание фразы из мема!',
              answer: 'и куриная грудка',
            },
            {
              id: 'meme-400',
              value: 400,
              type: 'normal',
              prompt: 'Благодаря какой игре у Йосыпа появилось кучу мемов?',
              answer: 'Майнкрафт',
            },
            {
              id: 'meme-500',
              value: 500,
              type: 'normal',
              prompt: 'Как звали легендарного японского пса породы сиба-ину, который стал лицом мема Doge и символом Dogecoin?',
              answer: 'Кабосу',
            },
          ],
        },
        {
          id: 'cat-goty',
          title: 'Игры года',
          questions: [
            {
              id: 'goty-100',
              value: 100,
              type: 'normal',
              prompt: 'Трейлер этой тогда ещё не вышедшей игры собрал больше 90 миллионов просмотров за сутки — в ней двое главных героев-напарников, а события снова разворачиваются в солнечном городе с пляжами и пальмами.',
              answer: 'GTA VI',
            },
            {
              id: 'goty-200',
              value: 200,
              type: 'normal',
              prompt: 'Головоломка от первого лица, где вместо обычной стрельбы ты соединяешь синюю и оранжевую дыры в стенах, а всю игру тебя подкалывает саркастичный робот, когда-то обещавший торт.',
              answer: 'Portal 2',
            },
            {
              id: 'goty-300',
              value: 300,
              type: 'normal',
              prompt: 'Игра в огромном открытом мире с безумной проработкой деталей — от грязи на сапогах до реакции лошади на холод — про банду вне закона на закате Дикого Запада.',
              answer: 'Red Dead Redemption 2',
            },
            {
              id: 'goty-400',
              value: 400,
              type: 'normal',
              prompt: 'Кооперативная игра, которую вообще нельзя пройти одному: двое поссорившихся родителей становятся крошечными и проходят разные испытания, чтобы снова научиться работать вместе.',
              answer: 'It Takes Two',
            },
            {
              id: 'goty-500',
              value: 500,
              type: 'normal',
              prompt: 'Культовый шутер 2004 года про молчаливого учёного в очках, который сражается с инопланетным захватом Земли, а фанаты до сих пор шутят, что третья часть никогда не выйдет.',
              answer: 'Half-Life 2',
            },
          ],
        },
      ],
    },
  ],
  finalRound: {
    title: 'Финал',
    themes: [
      {
        id: 'final-1',
        title: 'История интернета',
        prompt: 'Каким было самое первое сообщение, успешно отправленное по сети ARPANET 29 октября 1969 года?',
        options: ['HI', 'LO', 'OK', 'GO'],
        correctOptionIndex: 1,
        answer: 'LO — пытались отправить LOGIN, но система зависла после двух букв',
      },
      {
        id: 'final-2',
        title: 'Музыкальные хиты',
        prompt: 'Какой клип стал самым первым видео на YouTube, которое преодолело отметку в 1 миллиард просмотров?',
        options: [
          'Justin Bieber — Baby',
          'PSY — Gangnam Style',
          'Luis Fonsi — Despacito',
          'Wiz Khalifa — See You Again',
        ],
        correctOptionIndex: 1,
        answer: 'PSY — Gangnam Style, декабрь 2012 года',
      },
      {
        id: 'final-3',
        title: 'Игровые легенды',
        prompt: 'Запечатанная копия какой игры 1985 года была продана в 2021 году за рекордные 2 миллиона долларов?',
        options: ['The Legend of Zelda', 'Super Mario 64', 'Super Mario Bros.', 'Tetris'],
        correctOptionIndex: 2,
        answer: 'Super Mario Bros. — сделка на платформе Rally в августе 2021 года',
      },
      {
        id: 'final-4',
        title: 'Секреты кино',
        prompt: 'Откуда художник Саймон Уайтли взял символы для знаменитого падающего зелёного кода из фильма «Матрица»?',
        options: [
          'Из справочника по радиоэлектронике',
          'Из японской книги рецептов суши',
          'Из шрифтов старого IBM PC',
          'Из древней таблицы иероглифов',
        ],
        correctOptionIndex: 1,
        answer: 'Из японской книги рецептов суши — символы отзеркалили и пустили вертикально',
      },
      {
        id: 'final-5',
        title: 'Стриминг и Twitch',
        prompt: 'Как изначально назывался сервис Twitch до ребрендинга в 2011 году?',
        options: ['Stream.tv', 'Justin.tv', 'LiveGame.tv', 'Cast.tv'],
        correctOptionIndex: 1,
        answer: 'Justin.tv — игровой раздел выделили в отдельный сайт Twitch в 2011 году',
      },
    ],
  },
};
