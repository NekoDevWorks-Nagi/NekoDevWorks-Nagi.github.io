# NekoDevWorks

**NekoDevWorks** 工作室官方靜態首頁，採用 Vite、Three.js、GSAP（ScrollTrigger）與 Lenis 建構。

- **三語支援（預設英語 `en` / 繁體中文 `zh-TW` / 简体中文 `zh-CN`）**：首次造訪一律預設英語，支援即時無縫切換、Unicode 分片載入中文字體（`Noto Sans TC` / `Noto Sans SC`），並同步重繪 3D 工牌貼圖。
- **三組互動式 Three.js 場景**：
  - 首屏多平面貓娘剪影景深舞台與純色幾何雕塑；
  - 創立理念（*Traversing the Fantasy*）可拖拽旋轉與點擊穿越展開的 3D 嵌套陀螺儀裝置；
  - 成員介紹區受重力約束的 Verlet 物理編織掛繩與反光玻璃 3D 工牌（採用 Poly Haven CC0 PBR 材質）。

## 本地開發與靜態建置

```bash
npm install
npm run dev
npm run build
npm run preview
```

`vite.config.js` 已配置相對路徑 `base: './'`，建置產物 `dist/` 可零修改直接部署至 **GitHub Pages**（支援根網域與子路徑，內建 `.github/workflows/deploy.yml`）或 **Cloudflare Pages**（Build command：`npm run build`，Build output directory：`dist`）。

## 維護工作室內容

所有可編輯的三語文案、成員資料與作品清單皆集中於 `src/data/studio.js`：
- `STUDIO_COMMON`：工作室名稱、首屏英文主字、聯絡信箱（`nekodevworks@gmail.com`）與版權宣告。
- `LOCALES`：`en`、`zh-TW`、`zh-CN` 完整語系資料（導覽列、工作室宣言與互動關鍵字、創立理念、成員檔案、作品集與頁尾）。
- `HERO_ACTORS`：支援靜態透明 PNG 剪影（`type: 'static'`）與未來由 AI 影片逐格匯出的動態精靈表（`type: 'spritesheet'`）。

## CC0 3D 材質授權說明

`public/textures/` 內所有 PBR 貼圖與棚拍環境光 HDRI 均取自 **Poly Haven**，採 **CC0 Public Domain** 授權：
- `studio_env.hdr`（`studio_small_09`）
- `lanyard_fabric_*`（`denim_fabric_04`）
- `badge_metal_*`（`metal_plate_02`）
- `badge_paper_*`（`grey_plaster`）
