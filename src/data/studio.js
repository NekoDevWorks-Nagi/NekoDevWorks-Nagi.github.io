export const SUPPORTED_LANGS = ['en', 'zh-TW', 'zh-CN'];
export const DEFAULT_LANG = 'en';

export const STUDIO_COMMON = {
  name: 'NekoDevWorks',
  heroLines: ['WE MAKE', 'WHATEVER', 'WE WANT.'],
  email: 'hi@nekodev.work',
  githubUrl: 'https://github.com/NekoDevWorks-Nagi',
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
  flowsplit: [
    './works/flowsplit-01.jpg',
    './works/flowsplit-02.jpg',
    './works/flowsplit-03.jpg',
  ],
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
      'NekoDevWorks: An independent collective building software, games, web experiences, and digital experiments.',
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
          id: 'flowsplit',
          title: 'FlowSplit',
          medium: 'Web Prototype',
          summary:
            'Zero-sum shared-expense ledger with cash-flow Sankey, debt-graph collapse, and a drag-and-drop splitter.',
          links: [
            { label: 'Live Demo', href: 'https://flowsplit.nekodev.work/' },
            { label: 'GitHub', href: 'https://github.com/NekoDevWorks-Nagi/flowsplit' },
          ],
          images: [
            {
              src: WORK_MEDIA.flowsplit[0],
              alt: 'FlowSplit cash flow overview showing KPI summary cards and a three-column Sankey diagram in USD',
            },
            {
              src: WORK_MEDIA.flowsplit[1],
              alt: 'FlowSplit debt graph collapsed from ten pairwise IOUs down to four minimal transfers',
            },
            {
              src: WORK_MEDIA.flowsplit[2],
              alt: 'FlowSplit drag-and-drop multi-item expense splitter with weighted Hamilton remainder allocation',
            },
          ],
        },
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
      joinHeading: 'Get in Touch',
      copy: 'Copy',
      copied: 'Copied.',
      github: 'GitHub',
      backToTop: 'Top',
      legalTrigger: 'Legal & Credits',
      copyright: '© 2026 NekoDevWorks. All rights reserved.',
      legal: {
        title: 'Legal & Credits',
        close: 'Close',
        items: [
          {
            heading: 'Copyright & Original Work',
            body: 'All original visuals, character silhouettes, renderings, and code presented on this site are the property of NekoDevWorks unless stated otherwise. Unauthorized commercial use or redistribution is not permitted.',
          },
          {
            heading: 'Privacy',
            body: 'This is a static site. We do not collect personal data, run third-party analytics, or set tracking cookies. Only your chosen language preference is stored locally in your browser.',
          },
          {
            heading: 'Open Source & CC0 Assets',
            body: 'Built with Vite, Three.js, GSAP, Lenis, Bricolage Grotesque, DM Sans, and Noto Sans. 3D studio lighting HDRI and PBR surface textures are sourced from Poly Haven under the CC0 Public Domain license.',
          },
        ],
      },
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
          id: 'flowsplit',
          title: 'FlowSplit',
          medium: '網頁互動原型',
          summary: '多人複式零和分帳原型，結合桑基資金流、債務圖一鍵坍縮與拖曳分攤器。',
          links: [
            { label: '線上演示', href: 'https://flowsplit.nekodev.work/' },
            { label: 'GitHub', href: 'https://github.com/NekoDevWorks-Nagi/flowsplit' },
          ],
          images: [
            {
              src: WORK_MEDIA.flowsplit[0],
              alt: 'FlowSplit 資金流向總覽：KPI 摘要卡與三欄式美元桑基圖',
            },
            {
              src: WORK_MEDIA.flowsplit[1],
              alt: 'FlowSplit 債務圖一鍵坍縮：由 10 筆原始欠款簡化為 4 筆最簡轉帳',
            },
            {
              src: WORK_MEDIA.flowsplit[2],
              alt: 'FlowSplit 拖曳多子項分攤器：支援加權與最大餘數精確分配',
            },
          ],
        },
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
      joinHeading: '聯絡我們',
      copy: '複製',
      copied: '已複製',
      github: 'GitHub',
      backToTop: '回到頂部',
      legalTrigger: '版權與聲明',
      copyright: '© 2026 NekoDevWorks. 保留所有權利。',
      legal: {
        title: '版權與聲明',
        close: '關閉',
        items: [
          {
            heading: '版權與原創內容',
            body: '除另有註明外，本站所有原創視覺、角色剪影、渲染影像與程式碼皆歸 NekoDevWorks 所有，未經授權不得用於商業用途或二次分發。',
          },
          {
            heading: '隱私聲明',
            body: '本站為純靜態網站，不蒐集個人資料，亦不植入第三方統計或追蹤 Cookie，僅於瀏覽器本機保存您手動切換的語言偏好。',
          },
          {
            heading: '開源與 CC0 素材致謝',
            body: '本站採用 Vite、Three.js、GSAP、Lenis、Bricolage Grotesque、DM Sans 與 Noto Sans 建構；3D 棚拍環境光與 PBR 材質貼圖取自 Poly Haven，採 CC0 Public Domain 授權。',
          },
        ],
      },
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
          id: 'flowsplit',
          title: 'FlowSplit',
          medium: '网页交互原型',
          summary: '多人复式零和分账原型，结合桑基资金流、债务图一键坍缩与拖拽分摊器。',
          links: [
            { label: '在线演示', href: 'https://flowsplit.nekodev.work/' },
            { label: 'GitHub', href: 'https://github.com/NekoDevWorks-Nagi/flowsplit' },
          ],
          images: [
            {
              src: WORK_MEDIA.flowsplit[0],
              alt: 'FlowSplit 资金流向总览：KPI 摘要卡与三栏式美元桑基图',
            },
            {
              src: WORK_MEDIA.flowsplit[1],
              alt: 'FlowSplit 债务图一键坍缩：由 10 笔原始欠款简化为 4 笔最简转账',
            },
            {
              src: WORK_MEDIA.flowsplit[2],
              alt: 'FlowSplit 拖拽多子项分摊器：支持加权与最大余数精确分配',
            },
          ],
        },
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
      joinHeading: '联系我们',
      copy: '复制',
      copied: '已复制',
      github: 'GitHub',
      backToTop: '回到顶部',
      legalTrigger: '版权与声明',
      copyright: '© 2026 NekoDevWorks. 保留所有权利。',
      legal: {
        title: '版权与声明',
        close: '关闭',
        items: [
          {
            heading: '版权与原创内容',
            body: '除另有注明外，本站所有原创视觉、角色剪影、渲染影像与代码均归 NekoDevWorks 所有，未经许可不得用于商业用途或二次分发。',
          },
          {
            heading: '隐私声明',
            body: '本站为纯静态网站，不收集个人数据，也不植入第三方统计或追踪 Cookie，仅在浏览器本地保存您手动切换的语言偏好。',
          },
          {
            heading: '开源与 CC0 材质致谢',
            body: '本站基于 Vite、Three.js、GSAP、Lenis、Bricolage Grotesque、DM Sans 与 Noto Sans 构建；3D 棚拍环境光与 PBR 材质贴图取自 Poly Haven，采用 CC0 Public Domain 授权。',
          },
        ],
      },
    },
  },
};

export function getLocaleData(lang) {
  return LOCALES[lang] || LOCALES[DEFAULT_LANG];
}
