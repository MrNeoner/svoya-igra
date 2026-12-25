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
              prompt: 'Сколько онлайна в пике накрутки показал счётчик на трансляции SLAY 2026 у Бустера (после чего резко рухнул вдвое)?',
              media: { type: 'image', src: 'media/slay-buster.png', alt: 'Аватар Бустера' },
              answer: 'Около 1,16 млн зрителей (1 165 434 в пике)',
            },
            {
              id: 'slay-200',
              value: 200,
              type: 'normal',
              prompt: 'Этот стример забрал главный титул SLAY King 2026 и звание лучшего мультигейминг-стримера. Назовите его ник.',
              media: { type: 'image', src: 'media/slay-dangerlyoha.png', alt: 'Фото победителя SLAY King 2026' },
              answer: 'DangerLyoha (Алексей Шпак)',
            },
            {
              id: 'slay-300',
              value: 300,
              type: 'normal',
              prompt: 'Угадайте стримершу по её аватарке — именно она завоевала титул SLAY Queen 2026.',
              media: { type: 'image', src: 'media/slay-morpheya.png', alt: 'Аватар победительницы SLAY Queen 2026' },
              answer: 'morphe_ya (Валерия Высоцкая)',
            },
            {
              id: 'slay-400',
              value: 400,
              type: 'normal',
              prompt: 'Какую мемную номинацию Иван Золо забрал на премии SLAY 2025, а в 2026-м снова появился на красной дорожке?',
              media: { type: 'image', src: 'media/slay-ivanzolo.png', alt: 'Фото Ивана Золо' },
              answer: 'Человек-мем года',
            },
            {
              id: 'slay-500',
              value: 500,
              type: 'normal',
              prompt: 'Какие две номинации на премии SLAY 2026 забрал Пятёрка (Кирилл Баранов)?',
              media: { type: 'image', src: 'media/slay-5opka.png', alt: 'Логотип Пятёрки' },
              answer: 'Лучший Minecraft-стример и Аудитория года',
            },
          ],
        },
        {
          // Положите фото в media/people-100.jpg ... media/people-500.jpg и раскомментируйте строки media:
          id: 'cat-people',
          title: 'Известные личности',
          questions: [
            {
              id: 'people-100',
              value: 100,
              type: 'normal',
              // media: { type: 'image', src: 'media/people-100.jpg', alt: 'Известная личность 100' },
              prompt: 'Кто на фото? Подсказка: самый популярный ютубер мира, прославившийся масштабными челленджами и раздачами денег.',
              answer: 'MrBeast (Джимми Дональдсон)',
            },
            {
              id: 'people-200',
              value: 200,
              type: 'normal',
              // media: { type: 'image', src: 'media/people-200.jpg', alt: 'Известная личность 200' },
              prompt: 'Кто на фото? Подсказка: основатель ВКонтакте и Telegram (круче взять старое фото без бороды!).',
              answer: 'Павел Дуров',
            },
            {
              id: 'people-300',
              value: 300,
              type: 'normal',
              // media: { type: 'image', src: 'media/people-300.jpg', alt: 'Известная личность 300' },
              prompt: 'Кто на фото? Подсказка: легендарный японский геймдизайнер, которого в интернете зовут «Гений».',
              answer: 'Хидэо Кодзима',
            },
            {
              id: 'people-400',
              value: 400,
              type: 'normal',
              // media: { type: 'image', src: 'media/people-400.jpg', alt: 'Известная личность 400' },
              prompt: 'Кто на фото? Подсказка: именно этот человек создал Minecraft, хотя в лицо его узнаёт далеко не каждый.',
              answer: 'Маркус Перссон (Notch)',
            },
            {
              id: 'people-500',
              value: 500,
              type: 'normal',
              // media: { type: 'image', src: 'media/people-500.jpg', alt: 'Известная личность 500' },
              prompt: 'Кто на фото? Подсказка: культовый снимок задержания 1977 года — этот парень позже стал одним из богатейших людей планеты.',
              answer: 'Билл Гейтс',
            },
          ],
        },
        {
          // Положите обрезанное фото наряда (без лица!) в media/outfit-100.jpg ... media/outfit-500.jpg
          // и полный кадр ответа в media/outfit-100-answer.jpg ... и раскомментируйте media / answerMedia.
          id: 'cat-outfit',
          title: 'Угадай стримера по одежде',
          questions: [
            {
              id: 'outfit-100',
              value: 100,
              type: 'normal',
              // media: { type: 'image', src: 'media/outfit-100.jpg', alt: 'Наряд стримера 100' },
              // answerMedia: { type: 'image', src: 'media/outfit-100-answer.jpg', alt: 'Полное фото' },
              prompt: 'Угадайте стримера по наряду! Подсказка: главный организатор премии SLAY.',
              answer: 'Бустер (Вячеслав Леонтьев)',
            },
            {
              id: 'outfit-200',
              value: 200,
              type: 'normal',
              // media: { type: 'image', src: 'media/outfit-200.jpg', alt: 'Наряд стримера 200' },
              // answerMedia: { type: 'image', src: 'media/outfit-200-answer.jpg', alt: 'Полное фото' },
              prompt: 'Угадайте стримера по образу со SLAY 2026! Подсказка: после срыва дорогого кастомного костюма он вышел в лаконичном балахоне.',
              answer: 'Пятёрка (5opka / Кирилл Баранов)',
            },
            {
              id: 'outfit-300',
              value: 300,
              type: 'normal',
              // media: { type: 'image', src: 'media/outfit-300.jpg', alt: 'Наряд стримера 300' },
              // answerMedia: { type: 'image', src: 'media/outfit-300-answer.jpg', alt: 'Полное фото' },
              prompt: 'Угадайте стримера по наряду! Подсказка: любит яркий брендовый оверсайз и аксессуары.',
              answer: 'Эвелон (Вадим Козаков)',
            },
            {
              id: 'outfit-400',
              value: 400,
              type: 'normal',
              // media: { type: 'image', src: 'media/outfit-400.jpg', alt: 'Наряд стримера 400' },
              // answerMedia: { type: 'image', src: 'media/outfit-400-answer.jpg', alt: 'Полное фото' },
              prompt: 'Угадайте стримера по его наряду с премии SLAY 2026! Подсказка: обладатель титула SLAY King 2026.',
              answer: 'DangerLyoha (Алексей Шпак)',
            },
            {
              id: 'outfit-500',
              value: 500,
              type: 'normal',
              // media: { type: 'image', src: 'media/outfit-500.jpg', alt: 'Наряд стримера 500' },
              // answerMedia: { type: 'image', src: 'media/outfit-500-answer.jpg', alt: 'Полное фото' },
              prompt: 'Угадайте стримершу по её вечернему наряду с премии SLAY! Подсказка: обладательница титула SLAY Queen 2026.',
              answer: 'morphe_ya (Валерия Высоцкая)',
            },
          ],
        },
        {
          // Фото: media/meme-100.jpg ... media/meme-500.jpg
          // media: { type: 'image', src: 'media/meme-100.jpg' },
          id: 'cat-memes',
          title: 'Название мема по фото',
          questions: [
            { id: 'meme-100', value: 100, type: 'normal', prompt: 'Заглушка 100: как называется этот мем?', answer: 'Название мема.' },
            { id: 'meme-200', value: 200, type: 'normal', prompt: 'Заглушка 200: как называется этот мем?', answer: 'Название мема.' },
            { id: 'meme-300', value: 300, type: 'bonus', prompt: 'Заглушка 300: как называется этот мем?', answer: 'Название мема.' },
            { id: 'meme-400', value: 400, type: 'normal', prompt: 'Заглушка 400: как называется этот мем?', answer: 'Название мема.' },
            { id: 'meme-500', value: 500, type: 'normal', prompt: 'Заглушка 500: как называется этот мем?', answer: 'Название мема.' },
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
              prompt: 'Игра 2015 года: седой охотник на чудовищ ищет свою приёмную дочь Цири. Назовите игру.',
              answer: 'The Witcher 3: Wild Hunt («Ведьмак 3: Дикая Охота»)',
            },
            {
              id: 'goty-200',
              value: 200,
              type: 'normal',
              prompt: 'Игра 2022 года от создателей Dark Souls. Придумывать её мир помогал Джордж Мартин, автор «Игры престолов».',
              answer: 'Elden Ring',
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
              prompt: 'Игра 2025 года от французской студии: Художница каждый год пишет число, и все, кто старше, исчезают.',
              answer: 'Clair Obscur: Expedition 33',
            },
            {
              id: 'goty-500',
              value: 500,
              type: 'normal',
              prompt: 'Какая игра стала самой первой «Игрой года» на The Game Awards в 2014 году? Подсказка: её сделала студия BioWare.',
              answer: 'Dragon Age: Inquisition',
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
        answer: 'Rick Astley — Never Gonna Give You Up (Рикролл).',
      },
      {
        id: 'final-3',
        title: 'Секрет класса',
        prompt: 'Финальный вопрос-заглушка по теме «Секрет класса». Замените на свой.',
        options: ['Вариант A', 'Вариант B', 'Вариант C', 'Вариант D'],
        correctOptionIndex: 2,
        answer: 'Вариант C',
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
        title: 'Скрытый босс',
        prompt: 'Финальный вопрос-заглушка по теме «Скрытый босс». Замените на свой.',
        options: ['Первый вариант', 'Второй вариант', 'Третий вариант', 'Четвёртый вариант'],
        correctOptionIndex: 3,
        answer: 'Четвёртый вариант',
      },
    ],
  },
};
