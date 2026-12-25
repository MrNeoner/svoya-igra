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
              media: { type: 'image', src: 'media/people-400.jpg', alt: 'Кто на фото?' },
              prompt: 'Кто на фото?',
              answer: 'Хидэо Кодзима',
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
              prompt: 'В этой категории засветился мем «программное обеспечение». Назовите настоящее имя Старого бога или его точный ник на Twitch!',
              answer: 'Вадим Елизаров — ник stariy_bog',
            },
          ],
        },
        {
          // Победители номинации Game of the Year на The Game Awards
          id: 'cat-goty',
          title: 'Игры года',
          questions: [
            {
              id: 'goty-100',
              value: 100,
              type: 'normal',
              prompt: 'Игра 2018 года: суровый бог войны с бородой и топором вместе с сыном отправляется к самой высокой горе девяти миров.',
              answer: 'God of War',
            },
            {
              id: 'goty-200',
              value: 200,
              type: 'normal',
              prompt: 'Игра 2020 года: мрачное продолжение истории Элли о выживании и мести после эпидемии кордицепса.',
              answer: 'The Last of Us Part II',
            },
            {
              id: 'goty-300',
              value: 300,
              type: 'normal',
              prompt: 'Игра 2021 года, в которую нельзя играть одному: супруги на грани развода превращаются в кукол.',
              answer: 'It Takes Two',
            },
            {
              id: 'goty-400',
              value: 400,
              type: 'normal',
              prompt: 'Игра 2023 года: гигантская пошаговая RPG по Dungeons & Dragons, где исход диалогов и проверок решает бросок кубика D20.',
              answer: "Baldur's Gate 3",
            },
            {
              id: 'goty-500',
              value: 500,
              type: 'normal',
              prompt: 'Игра 2019 года от авторов Dark Souls: беспощадный самурайский экшен с протезом вместо руки и идеальным парированием.',
              answer: 'Sekiro: Shadows Die Twice',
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
        prompt: 'Какой год считается рождением термина «мем» в книге Ричарда Докинза «Эгоистичный ген»?',
        options: ['1976', '1989', '1995', '2004'],
        correctOptionIndex: 0,
        answer: '1976 — термин появился в книге «Эгоистичный ген».',
      },
      {
        id: 'final-2',
        title: 'Музыкальные хиты',
        prompt: 'Какой трек стал главным музыкальным розыгрышем в истории интернета?',
        options: [
          'Darude — Sandstorm',
          'Rick Astley — Never Gonna Give You Up',
          'PSY — Gangnam Style',
          'Smash Mouth — All Star',
        ],
        correctOptionIndex: 1,
        answer: 'Rick Astley — Never Gonna Give You Up',
      },
      {
        id: 'final-3',
        title: 'Игровые легенды',
        prompt: 'Какая игра стала самой продаваемой видеоигрой в истории, обогнав GTA V и Tetris?',
        options: ['GTA V', 'Minecraft', 'Tetris', 'Wii Sports'],
        correctOptionIndex: 1,
        answer: 'Minecraft — более 300 миллионов проданных копий',
      },
      {
        id: 'final-4',
        title: 'Киноцитаты',
        prompt: 'Из какого фильма взят знаменитый кадр с «Нельзя просто так взять и…»?',
        options: ['Гарри Поттер', 'Матрица', 'Властелин колец', 'Звёздные войны'],
        correctOptionIndex: 2,
        answer: 'Властелин колец: Братство Кольца.',
      },
      {
        id: 'final-5',
        title: 'Стриминг и Twitch',
        prompt: 'В каком году прошла самая первая премия SLAY, организованная Бустером?',
        options: ['2021', '2022', '2023', '2024'],
        correctOptionIndex: 2,
        answer: '2023 — первая церемония прошла 18 декабря 2023 года',
      },
    ],
  },
};
