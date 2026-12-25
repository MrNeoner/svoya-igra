import type { GamePack } from '../types/game';

export const DEMO_PACK: GamePack = {
  id: 'meme-scaffold-v2',
  title: 'Своя Игра: Мем-каркас',
  subtitle: 'Встроенный демо-пак — замените вопросы на свои в файле pack.js',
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
              id: 'r1-c1-100',
              value: 100,
              type: 'normal',
              prompt: 'Сколько онлайна в пике накрутки показал счётчик на трансляции SLAY 2026 у Бустера (после чего резко рухнул вдвое)?',
              media: {
                type: 'image',
                src: 'media/slay-buster.png',
                alt: 'Аватар Бустера',
              },
              answer: 'Около 1,16 млн зрителей (1 165 434 в пике)',
            },
            {
              id: 'r1-c1-200',
              value: 200,
              type: 'normal',
              prompt: 'Этот стример забрал главный титул SLAY King 2026 и звание лучшего мультигейминг-стримера. Назовите его ник.',
              media: {
                type: 'image',
                src: 'media/slay-dangerlyoha.png',
                alt: 'Фото победителя SLAY King 2026',
              },
              answer: 'DangerLyoha (Алексей Шпак)',
            },
            {
              id: 'r1-c1-300',
              value: 300,
              type: 'cat',
              catTheme: 'Королева SLAY 2026',
              prompt: 'Угадайте стримершу по её аватарке — именно она завоевала титул SLAY Queen 2026.',
              media: {
                type: 'image',
                src: 'media/slay-morpheya.png',
                alt: 'Аватар победительницы SLAY Queen 2026',
              },
              answer: 'morphe_ya (Валерия Высоцкая)',
            },
            {
              id: 'r1-c1-400',
              value: 400,
              type: 'normal',
              prompt: 'Какую мемную номинацию Иван Золо забрал на премии SLAY 2025, а в 2026-м снова появился на красной дорожке?',
              media: {
                type: 'image',
                src: 'media/slay-ivanzolo.png',
                alt: 'Фото Ивана Золо',
              },
              answer: 'Человек-мем года',
            },
            {
              id: 'r1-c1-500',
              value: 500,
              type: 'auction',
              prompt: 'Какие две номинации на премии SLAY 2026 забрал Пятёрка (Кирилл Баранов)?',
              media: {
                type: 'image',
                src: 'media/slay-5opka.png',
                alt: 'Логотип Пятёрки',
              },
              answer: 'Лучший Minecraft-стример и Аудитория года',
            },
          ],
        },
        {
          id: 'cat-frames',
          title: 'Угадай кадр',
          questions: [
            {
              id: 'r1-c2-100',
              value: 100,
              type: 'normal',
              prompt: 'Пример вопроса с графикой (100). Замените файл в папке media/.',
              media: {
                type: 'image',
                src: 'media/demo-meme-brain.svg',
                alt: 'Пример графики',
              },
              answer: 'Ответ для вопроса с графикой.',
            },
            {
              id: 'r1-c2-200',
              value: 200,
              type: 'normal',
              prompt: 'Что произойдёт в следующую секунду этого легендарного кадра?',
              answer: 'Развязка мема с картинкой в ответе.',
              answerMedia: {
                type: 'image',
                src: 'media/demo-meme-cat.svg',
                alt: 'Медиа-добивка',
              },
            },
            { id: 'r1-c2-300', value: 300, type: 'normal', prompt: 'Заглушка 300: из какого фильма вырезан этот шаблон?', answer: 'Название первоисточника.' },
            { id: 'r1-c2-400', value: 400, type: 'normal', prompt: 'Заглушка 400: какая деталь спрятана на оригинальном фото?', answer: 'Скрытая деталь.' },
            { id: 'r1-c2-500', value: 500, type: 'normal', prompt: 'Заглушка 500: в каком году этот шаблон стал вирусным?', answer: 'Год и история.' },
          ],
        },
        {
          id: 'cat-sounds',
          title: 'Звуки и треки',
          questions: [
            { id: 'r1-c3-100', value: 100, type: 'normal', prompt: 'Слот для звукового мема (100).', answer: 'Название звука.' },
            { id: 'r1-c3-200', value: 200, type: 'normal', prompt: 'Заглушка 200: продолжите фразу из аудио.', answer: 'Продолжение.' },
            { id: 'r1-c3-300', value: 300, type: 'normal', prompt: 'Заглушка 300: под этот трек обычно делают какие ролики?', answer: 'Сюжет мема.' },
            { id: 'r1-c3-400', value: 400, type: 'normal', prompt: 'Заглушка 400: узнайте ремикс по первым нотам.', answer: 'Оригинал.' },
            { id: 'r1-c3-500', value: 500, type: 'normal', prompt: 'Заглушка 500: источник культового звукового эффекта.', answer: 'Источник.' },
          ],
        },
        {
          id: 'cat-school',
          title: 'Школьный вайб',
          questions: [
            { id: 'r1-c4-100', value: 100, type: 'normal', prompt: 'Заглушка 100: мем про первый урок в понедельник.', answer: 'Ответ.' },
            { id: 'r1-c4-200', value: 200, type: 'normal', prompt: 'Заглушка 200: подпись на нижней половине шаблона.', answer: 'Ответ.' },
            { id: 'r1-c4-300', value: 300, type: 'bonus', prompt: 'Вопрос ×2: реакция на «достаём двойные листочки».', answer: 'Ответ.' },
            { id: 'r1-c4-400', value: 400, type: 'normal', prompt: 'Заглушка 400: проект за ночь до сдачи.', answer: 'Ответ.' },
            { id: 'r1-c4-500', value: 500, type: 'normal', prompt: 'Заглушка 500: локальный мем вашего класса.', answer: 'Ответ.' },
          ],
        },
        {
          id: 'cat-lore',
          title: 'Лор и тренды',
          questions: [
            { id: 'r1-c5-100', value: 100, type: 'normal', prompt: 'Заглушка 100: интернет-сленг года.', answer: 'Ответ.' },
            { id: 'r1-c5-200', value: 200, type: 'normal', prompt: 'Заглушка 200: формат коротких видео со склейкой.', answer: 'Ответ.' },
            { id: 'r1-c5-300', value: 300, type: 'normal', prompt: 'Заглушка 300: главный персонаж тренда.', answer: 'Ответ.' },
            { id: 'r1-c5-400', value: 400, type: 'normal', prompt: 'Заглушка 400: с чего начался легендарный спор?', answer: 'Ответ.' },
            { id: 'r1-c5-500', value: 500, type: 'normal', prompt: 'Заглушка 500: сложный вопрос для знатоков.', answer: 'Ответ.' },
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
        answer: '1976',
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
        title: 'Секрет класса',
        prompt: 'Финальный вопрос-заглушка по теме «Секрет класса».',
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
        answer: 'Властелин колец',
      },
      {
        id: 'final-5',
        title: 'Скрытый босс',
        prompt: 'Финальный вопрос-заглушка по теме «Скрытый босс».',
        options: ['Первый вариант', 'Второй вариант', 'Третий вариант', 'Четвёртый вариант'],
        correctOptionIndex: 3,
        answer: 'Четвёртый вариант',
      },
    ],
  },
};
