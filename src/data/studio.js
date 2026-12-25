export const SUPPORTED_LANGS = ['en', 'zh-TW', 'zh-CN'];
export const DEFAULT_LANG = 'en';

export const STUDIO_COMMON = {
  name: 'NekoDevWorks',
  heroLines: ['WE MAKE', 'WHATEVER', 'WE WANT.'],
  email: 'nekodevworks@gmail.com',
  copyright: 'copyright@nekodevworks2026-2027',
};

/**
 * Multiplane Hero Silhouette Actors
 *
 * Supports both static PNG silhouettes now AND future AI-video -> frame-by-frame
 * animated silhouette sprite sheets later:
 *
 *   type: 'static'      -> uses `src` directly
 *   type: 'spritesheet' -> add `cols`, `rows`, `frames`, `fps`, `pingPong`
 */
export const HERO_ACTORS = [
  {
    id: 'stretch-far-left',
    type: 'static',
    src: './silhouettes/02_stretch.png',
    depth: -2.05,
    xRatio: -0.82,
    mobileXRatio: -0.7,
    yBase: -0.92,
    height: 2.22,
    color: '#A9B2C0',
    opacity: 0.92,
    floatAmp: 0.042,
    floatSpeed: 0.9,
    floatPhase: 0.3,
    sway: 0.018,
    scrollSpread: -0.85,
  },
  {
    id: 'glance-far-right',
    type: 'static',
    src: './silhouettes/04_glance.png',
    depth: -1.95,
    xRatio: 0.36,
    mobileXRatio: 0.68,
    yBase: -0.9,
    height: 2.28,
    color: '#A2ACB9',
    opacity: 0.92,
    floatAmp: 0.038,
    floatSpeed: 0.85,
    floatPhase: 2.1,
    sway: 0.024,
    scrollSpread: 0.65,
  },
  {
    id: 'stride-mid-left',
    type: 'static',
    src: './silhouettes/01_stride.png',
    depth: -0.38,
    xRatio: -0.52,
    mobileXRatio: -0.42,
    yBase: -1.04,
    height: 2.48,
    color: '#5B6372',
    opacity: 0.98,
    floatAmp: 0.032,
    floatSpeed: 1.05,
    floatPhase: 1.2,
    sway: 0.016,
    scrollSpread: -1.05,
  },
  {
    id: 'stand-mid-right',
    type: 'static',
    src: './silhouettes/05_stand.png',
    depth: -0.32,
    xRatio: 0.56,
    mobileXRatio: 0.56,
    yBase: -1.03,
    height: 2.52,
    color: '#525A68',
    opacity: 0.98,
    floatAmp: 0.03,
    floatSpeed: 1.0,
    floatPhase: 3.4,
    sway: 0.014,
    scrollSpread: 0.95,
  },
  {
    id: 'seated-near-center',
    type: 'static',
    src: './silhouettes/03_seated.png',
    depth: 0.58,
    xRatio: 0.2,
    mobileXRatio: 0.02,
    yBase: -0.86,
    height: 2.22,
    color: '#0A0C10',
    opacity: 1.0,
    floatAmp: 0.056,
    floatSpeed: 1.18,
    floatPhase: 0.8,
    sway: 0.015,
    scrollSpread: 0.25,
    floating: true,
  },
  {
    id: 'turn-near-right',
    type: 'static',
    src: './silhouettes/06_turn.png',
    depth: 0.66,
    xRatio: 0.81,
    mobileXRatio: 0.85,
    yBase: -1.08,
    height: 2.58,
    color: '#0A0C10',
    opacity: 1.0,
    floatAmp: 0.034,
    floatSpeed: 1.08,
    floatPhase: 4.5,
    sway: 0.02,
    scrollSpread: 1.35,
  },
];

const MEMBER_BASE = [
  {
    id: 'nagi',
    name: 'Akashi Nagi',
    alias: 'Tco3-',
    watermark: 'FOUNDER',
    portrait: './portraits/nagi.png',
    accent: '#194BFF',
    signalYellow: '#FFD200',
    lanyardTint: '#161922',
    badgePalette: 'black-yellow-cobalt',
  },
  {
    id: 'uki',
    name: 'Akashi Uki',
    alias: '',
    watermark: 'CO-FOUNDER',
    portrait: './portraits/uki.png',
    accent: '#E83828',
    signalYellow: '#FFD200',
    lanyardTint: '#18181D',
    badgePalette: 'yellow-black-vermilion',
  },
];

const WORK_MEDIA = {
  'blender-brushstroke-rendering': [
    './works/blender-brush-01.jpg',
    './works/blender-brush-02.jpg',
    './works/blender-brush-03.jpg',
  ],
};

export const LOCALES = {
  en: {
    lang: 'en',
    metaTitle: 'NekoDevWorks',
    metaDescription:
      'NekoDevWorks — An independent collective building software, games, web experiences, and digital experiments.',
    nav: {
      studio: 'Studio',
      philosophy: 'Philosophy',
      members: 'Members',
      works: 'Works',
      menu: 'Menu',
      close: 'Close',
    },
    studio: {
      joinWithSpace: true,
      tokens: [
        { text: 'NekoDevWorks' },
        { text: 'is' },
        { text: 'an' },
        { text: 'independent' },
        { text: 'collective' },
        { text: 'building' },
        { text: 'software,', mode: 'software' },
        { text: 'games,', mode: 'games' },
        { text: 'web', mode: 'web' },
        { text: 'experiences,', mode: 'web' },
        { text: 'and' },
        { text: 'restless' },
        { text: 'digital' },
        { text: 'experiments', mode: 'experiments' },
        { text: 'driven' },
        { text: 'purely' },
        { text: 'by' },
        { text: 'curiosity' },
        { text: 'and' },
        { text: 'craft.' },
      ],
    },
    philosophy: {
      titleLines: ['Traversing', 'the Fantasy'],
      line1: "Most things are built to answer someone else's gaze.",
      line2Lead: 'Step past the demand, accept that nothing guarantees the work, and ',
      line2Accent: 'make it anyway.',
    },
    membersSection: {
      title: 'Members',
      flipBadge: 'Flip badge',
      nextMember: 'Next member',
      note: 'Core roster, joined by rotating collaborators across each project.',
      members: [
        {
          ...MEMBER_BASE[0],
          role: 'Founder',
          fields: [
            { key: 'role', label: 'Role', value: 'Founder' },
            { key: 'born', label: 'Born', value: '2003.03.25' },
            { key: 'species', label: 'Species', value: '???' },
            { key: 'gender', label: 'Gender', value: 'Male' },
          ],
        },
        {
          ...MEMBER_BASE[1],
          role: 'Co-Founder',
          fields: [
            { key: 'role', label: 'Role', value: 'Co-Founder' },
            { key: 'born', label: 'Born', value: 'Undisclosed' },
            { key: 'species', label: 'Species', value: 'Undisclosed' },
            { key: 'gender', label: 'Gender', value: 'Undisclosed' },
          ],
        },
      ],
    },
    worksSection: {
      title: 'Works',
      placeholder: 'Releases will appear here as they ship.',
      closeLightbox: 'Close',
      works: [
        {
          id: 'blender-brushstroke-rendering',
          title: 'Brushstroke Style Rendering',
          medium: 'Blender',
          summary: 'Painterly brushstroke rendering studies built in Blender.',
          images: [
            {
              src: WORK_MEDIA['blender-brushstroke-rendering'][0],
              alt: 'Painterly sunlit green hillside with wildflowers and brushed clouds rendered in Blender',
            },
            {
              src: WORK_MEDIA['blender-brushstroke-rendering'][1],
              alt: 'Dynamic brushstroke wind burst streaking across a painterly meadow rendered in Blender',
            },
            {
              src: WORK_MEDIA['blender-brushstroke-rendering'][2],
              alt: 'Upward view of swirling blue painterly sky, brushed clouds, and swaying grass in Blender',
            },
          ],
        },
      ],
    },
    footer: {
      joinHeading: 'Join Us',
      copy: 'Copy',
      copied: 'Copied.',
    },
  },

  'zh-TW': {
    lang: 'zh-TW',
    metaTitle: 'NekoDevWorks',
    metaDescription:
      'NekoDevWorks 是一個獨立創作集體，純粹出於好奇與手藝，打造軟體、遊戲、網頁體驗與數位實驗。',
    nav: {
      studio: '工作室',
      philosophy: '理念',
      members: '成員',
      works: '作品',
      menu: '選單',
      close: '關閉',
    },
    studio: {
      joinWithSpace: false,
      tokens: [
        { text: 'NekoDevWorks', gapAfter: true },
        { text: '是一個' },
        { text: '獨立創作' },
        { text: '集體，' },
        { text: '純粹' },
        { text: '出於好奇' },
        { text: '與手藝，' },
        { text: '打造' },
        { text: '軟體', mode: 'software' },
        { text: '、' },
        { text: '遊戲', mode: 'games' },
        { text: '、' },
        { text: '網頁體驗', mode: 'web' },
        { text: '與' },
        { text: '永不停歇的' },
        { text: '數位實驗', mode: 'experiments' },
        { text: '。' },
      ],
    },
    philosophy: {
      titleLines: ['穿越', '幻想'],
      line1: '世上多數作品，都是為了回應他者的凝視。',
      line2Lead: '跨過那道要求，接受沒有任何東西能替作品作保，',
      line2Accent: '然後照做不誤。',
    },
    membersSection: {
      title: '成員',
      flipBadge: '翻轉工牌',
      nextMember: '下一位成員',
      note: '固定核心成員，並隨不同企劃與流動夥伴共同協作。',
      members: [
        {
          ...MEMBER_BASE[0],
          role: '創辦人',
          fields: [
            { key: 'role', label: '身分', value: '創辦人' },
            { key: 'born', label: '生日', value: '2003.03.25' },
            { key: 'species', label: '種族', value: '???' },
            { key: 'gender', label: '性別', value: '男' },
          ],
        },
        {
          ...MEMBER_BASE[1],
          role: '共同創辦人',
          fields: [
            { key: 'role', label: '身分', value: '共同創辦人' },
            { key: 'born', label: '生日', value: '不願透露' },
            { key: 'species', label: '種族', value: '不願透露' },
            { key: 'gender', label: '性別', value: '不願透露' },
          ],
        },
      ],
    },
    worksSection: {
      title: '作品',
      placeholder: '作品將在完成後陸續公開。',
      closeLightbox: '關閉',
      works: [
        {
          id: 'blender-brushstroke-rendering',
          title: '基於 Blender 的筆觸風格渲染',
          medium: 'Blender',
          summary: '在 Blender 中探索繪畫筆觸質感的風格化渲染實驗。',
          images: [
            {
              src: WORK_MEDIA['blender-brushstroke-rendering'][0],
              alt: 'Blender 筆觸風格渲染：陽光下的手繪感綠坡、野花與浮雲',
            },
            {
              src: WORK_MEDIA['blender-brushstroke-rendering'][1],
              alt: 'Blender 筆觸風格渲染：掠過草地的動態筆觸風痕',
            },
            {
              src: WORK_MEDIA['blender-brushstroke-rendering'][2],
              alt: 'Blender 筆觸風格渲染：仰視旋轉藍天筆觸與白雲',
            },
          ],
        },
      ],
    },
    footer: {
      joinHeading: '加入我們',
      copy: '複製',
      copied: '已複製',
    },
  },

  'zh-CN': {
    lang: 'zh-CN',
    metaTitle: 'NekoDevWorks',
    metaDescription:
      'NekoDevWorks 是一个独立创作集体，纯粹出于好奇与手艺，打造软件、游戏、网页体验与数字实验。',
    nav: {
      studio: '工作室',
      philosophy: '理念',
      members: '成员',
      works: '作品',
      menu: '菜单',
      close: '关闭',
    },
    studio: {
      joinWithSpace: false,
      tokens: [
        { text: 'NekoDevWorks', gapAfter: true },
        { text: '是一个' },
        { text: '独立创作' },
        { text: '集体，' },
        { text: '纯粹' },
        { text: '出于好奇' },
        { text: '与手艺，' },
        { text: '打造' },
        { text: '软件', mode: 'software' },
        { text: '、' },
        { text: '游戏', mode: 'games' },
        { text: '、' },
        { text: '网页体验', mode: 'web' },
        { text: '与' },
        { text: '永不停歇的' },
        { text: '数字实验', mode: 'experiments' },
        { text: '。' },
      ],
    },
    philosophy: {
      titleLines: ['穿越', '幻想'],
      line1: '世上多数作品，都是为了回应他者的凝视。',
      line2Lead: '跨过那道要求，接受没有任何东西能替作品作保，',
      line2Accent: '然后照做不误。',
    },
    membersSection: {
      title: '成员',
      flipBadge: '翻转工牌',
      nextMember: '下一位成员',
      note: '固定核心成员，并随不同企划与流动伙伴共同协作。',
      members: [
        {
          ...MEMBER_BASE[0],
          role: '创始人',
          fields: [
            { key: 'role', label: '身份', value: '创始人' },
            { key: 'born', label: '生日', value: '2003.03.25' },
            { key: 'species', label: '种族', value: '???' },
            { key: 'gender', label: '性别', value: '男' },
          ],
        },
        {
          ...MEMBER_BASE[1],
          role: '联合创始人',
          fields: [
            { key: 'role', label: '身份', value: '联合创始人' },
            { key: 'born', label: '生日', value: '不愿透露' },
            { key: 'species', label: '种族', value: '不愿透露' },
            { key: 'gender', label: '性别', value: '不愿透露' },
          ],
        },
      ],
    },
    worksSection: {
      title: '作品',
      placeholder: '作品将在完成后陆续公开。',
      closeLightbox: '关闭',
      works: [
        {
          id: 'blender-brushstroke-rendering',
          title: '基于 Blender 的笔触风格渲染',
          medium: 'Blender',
          summary: '在 Blender 中探索绘画笔触质感的风格化渲染实验。',
          images: [
            {
              src: WORK_MEDIA['blender-brushstroke-rendering'][0],
              alt: 'Blender 笔触风格渲染：阳光下的手绘感绿坡、野花与浮云',
            },
            {
              src: WORK_MEDIA['blender-brushstroke-rendering'][1],
              alt: 'Blender 笔触风格渲染：掠过草地的动态笔触风痕',
            },
            {
              src: WORK_MEDIA['blender-brushstroke-rendering'][2],
              alt: 'Blender 笔触风格渲染：仰视旋转蓝天笔触与白云',
            },
          ],
        },
      ],
    },
    footer: {
      joinHeading: '加入我们',
      copy: '复制',
      copied: '已复制',
    },
  },
};

export function getLocaleData(lang) {
  return LOCALES[lang] || LOCALES[DEFAULT_LANG];
}
