<div align="center">

# 爆笑！喂河馬大作戰 `v6.0`
### カバ太郎のエサやり劇場 &nbsp;/&nbsp; FEED KABA-TARO!

**商業零售完全版（v6.0）：暫停設定選單 × 1.2s 場記板開場 × 技巧集氣 Fever × 關卡評級蓋章 × 12 項成就圖鑑 × PWA 離線版！**  
**完全市販版（v6.0）：ポーズ設定 × 1.2秒カチンコOP × スキルFeverゲージ × ステージ評価スタンプ × 実績12種 × PWA対応！**  
**Commercial Retail Edition (v6.0): Pause & Settings, 1.2s Clapperboard Intro, Skill-Driven Fever Gauge, Stage Mastery Ranks, 12 Achievements & Offline PWA**

![Version 6.0](https://img.shields.io/badge/Version-v6.0_Commercial_Retail-ff2e63?style=flat-square)
![Mobile First 100dvh](https://img.shields.io/badge/Mobile_First-100dvh_Anti--Zoom-ff4136?style=flat-square)
![Desktop Stage](https://img.shields.io/badge/Desktop_Stage-960%C3%97600_60fps-e67e22?style=flat-square)
![Web Audio 26 SFX](https://img.shields.io/badge/Audio-26_SFX_%2B_17_Voice_Gags-9b59b6?style=flat-square)
![TypeScript](https://img.shields.io/badge/TypeScript-5.7-3178c6?style=flat-square)
![Vite](https://img.shields.io/badge/Vite-6.0-646cff?style=flat-square)
![Languages](https://img.shields.io/badge/i18n-繁中%20%7C%20日本語%20%7C%20EN-ffd60a?style=flat-square)
![Zero External Assets](https://img.shields.io/badge/Assets-100%25_Procedural_Offline_PWA-2ecc71?style=flat-square)
![Checks 16/16](https://img.shields.io/badge/Verify-16%2F16_Checks_Passed-16a34a?style=flat-square)

</div>

```
  ╔════════════════════════════════════════════════════════════════════╗
  ║   💬 88888888 黃金時段開播！     💬 田中個假髮飛咗🤣    💬 神救球! ║
  ║ 🔴 LIVE 爆笑河馬TV  [SCORE: 8,620 / 目標 8,500] [TIME: 09] [⏸][❓] ║
  ║ ┌──────────────────────────┐  [🔥 LAST 12s! ×1.5 衝刺!] [🪙 1,450] ║
  ║ │🎬 急急如律令  +750  11s  │  [FEVER ████████░░ 82%] [🧽 +30!]     ║
  ║ │餵「核爆山葵」噴火燒甩佢！│  \   ⚡拍返去!    /    [ ☂️ SPACE ]    ║
  ║ └──────────────────────────┘   \  ((👑王冠)) /                     ║
  ║  🔥禿頭飛行假髮!       ◄── 👁️ 追眼/抖頭 イヤイヤ!! ──►  🔴99.9K🔥  ║
  ║   🧑‍🌾飼育員田中           ((● ●))  🩸💦   ← 彈力橡膠鼻   📱6K-Chan  ║
  ║  [💦 池水棄置 +50]   ╔═( 🐹脹頰×4 )═╗  (爆裂環形燈!)   [💦 +50]    ║
  ║   「我個假髮呀!!」   ║👆GULP! ×3.0! ║  (⚠️ BAN危機)  「還返手機!」 ║
  ║                      ╚══════════════╝                              ║
  ║     ┌──────────┐       ┌──────────────┐       ┌──────────┐         ║
  ║     │ ! 📱陷阱 │       │🎬 導演指定!  │       │   🌱     │ ◄─ 卡片 ║
  ║     └──────────┘       │  ! 🟢 山葵   │       └──────────┘         ║
  ║  [字幕] 🏆紙扇救球神 | 📺 Peak 98.4% | +🪙 420 通告費 | 黃金大結局 ║
  ╚════════════════════════════════════════════════════════════════════╝
```

---

## 👑 v6.0 商業零售完全版 / v6.0 完全市販版 / What's New in v6.0 (Commercial Retail Edition)

**v6.0（商業零售完全版）** 在 v5.0 黃金時段特別篇之上完成全套商業級打磨：新增 **暫停與獨立開關設定視窗**、**1.2 秒綜藝場記板開場＋最後 12 秒 `1.18×` BGM 加速**、**關卡最佳評級印章（`S/A/B/C`）**、**技巧集氣 Fever 條**、**主畫面可互動玩具河馬**、**雙分頁圖鑑與 12 項成就（附即時提示條）**，以及 **手機安全彈幕軌道與離線 PWA 封裝**！

### 1. ⏸️ 暫停與設定視窗（`#btn-pause` / `#pause-modal`）
- **雙重暫停觸發**：點擊頂部清晰雙豎線內聯 SVG **`#btn-pause`** 按鈕、按 **`Escape`** 鍵，或切換分頁（`visibilitychange`）/ 視窗失焦（`window.blur`）均會自動暫停。
- **4 組獨立持久開關（`GameSettings`）**：`BGM`、`SFX`、`Voice`（語音吐槽）、`Danmaku`（彈幕留言）各自獨立切換並寫入 `localStorage`（`kaba_taro_save_v1`），標題圖示零重複 Emoji。

### 2. 🎬 1.2s 綜藝場記板開場 ＆ `1.18×` 高潮 BGM 加速
- 每話開播播放 **1.2 秒綜藝電視場記板（Clapperboard Episode Intro）** 拍合動畫，定格彈出 **`ACTION!!`** 爆星印章與 **`'clapperboard'`** 拍子木音效。
- 進入最後 12 秒黃金衝刺（Climax）時，背景音樂速度即時加速至 **`1.18×`**！

### 3. 💮 關卡最佳評級印章（Stage Mastery Best-Rank Stamps）
- 標題選關列（`1` / `2` / `3` / `SP`）直接蓋上每關歷史最佳通關評級印章：**`S`** / **`A`** / **`B`** / **`C`**（持久化於 `stageBestRanks`）。

### 4. 🔥 技巧集氣 Fever 條（Skill-Driven Fever Gauge）
- 全新 **`0–100%` 技能能量條（`.hud-fever-pill`）**：透過精準命中、空中紙扇救球、手動 `MEGA GULP`、抹鏡頭污漬與導演大字報指令持續充能，**滿 `100%` 自動啟動 FEVER ×2！**

### 5. 🦛 主畫面可互動玩具河馬（Interactive Title Screen Toy Hippo）
- 標題覆蓋層中央區開放**指標穿透（center pass-through）**：玩家在主畫面即可直接 **拖拉橡膠鼻伸縮回彈**，或 **連篤兩下鼻孔引爆超大噴嚏**！

### 6. 📚 雙分頁收藏圖鑑：13 表情 ＋ 12 成就（2-Tab Collection Book & Live Toast）
- 收藏圖鑑升級為雙分頁切換：**`📖` 13 種崩壞表情（`#btn-tab-faces`）** ＋ **`🏆` 12 項成就（`#btn-tab-achievements`）**，標題隨分頁同步切換。
- 成就獎勵 **`🪙 100–300`** 通告費，解鎖時播放 **`'achievement'`** 音效並於上方彈出 **不擋操作的即時解鎖提示條（`.achievement-toast`）**。

| # | Icon | Achievement ID | 繁體中文 | 日本語 | English | 獎勵 / Coins |
| :---: | :---: | :--- | :--- | :--- | :--- | :---: |
| 1 | 🌱 | `first_tiny_seed` | 1mm 挑釁新人 | 1mm挑発デビュー | Ant-Sized Disrespect | `🪙 100` |
| 2 | ✨ | `diet_miracle` | 減肥之神奇跡 | 奇跡のダイエット神 | Diet Miracle Chef | `🪙 200` |
| 3 | 🔥 | `tanaka_bald` | 地中海大曝光 | ヅラ炎上の張本人 | Toupee Arsonist | `🪙 150` |
| 4 | 📱 | `influencer_99k` | 99.9K 公關災難 | 同接99.9Kの悪魔 | 99.9K Live Disaster | `🪙 150` |
| 5 | 🐹 | `hamster_gulp_4` | 終極倉鼠大吞王 | 究極ハムスター丸呑み | Maximum Hamster Gulp | `🪙 200` |
| 6 | ⚡ | `harisen_savior` | 凌空紙扇神救球 | ハリセン神レシーブ | Harisen Clutch Save | `🪙 180` |
| 7 | 🤧 | `sneeze_typhoon` | 乞嗤颱風警報 | くしゃみ台風注意報 | Sneeze Typhoon | `🪙 120` |
| 8 | 🧽 | `squeaky_cleaner` | 鏡頭清潔大使 | カメラレンズ磨き職人 | Squeaky Clean Crew | `🪙 150` |
| 9 | ☂️ | `umbrella_master` | 擋屎遮神護體 | 絶対防御・傘マスター | Umbrella Guardian | `🪙 180` |
| 10 | 🎬 | `director_pet` | 導演心頭愛寵 | ディレクターの秘蔵っ子 | Director’s Favorite | `🪙 220` |
| 11 | 🎭 | `fashion_hippo` | 潮流血汗河馬 | オシャレ番長カバ | Drip Check Passed | `🪙 200` |
| 12 | 🏆 | `s_rank_legend` | 黃金檔 S 級傳說 | ゴールデンSランク伝説 | Prime-Time S Legend | `🪙 300` |

### 7. ✨ 視覺、音效與行動端精雕（Polished UI, Audio & Offline PWA）
- **26 種程序化 Web Audio 音效**：於 v5.0 的 24 種音效外新增 **`clapperboard`** 與 **`achievement`**，配合 17 組三語雙層配音。
- **36 個唯一 DOM ID ＆ `16/16` 自動化驗證**：[`tests/verify-build.mjs`](tests/verify-build.mjs) 擴充至 **16 項完整檢查**。
- **防遮擋佈局打磨**：直向手機彈幕安全軌道上移/調整至 **`[110, 131, 152]`** 完全避開 TV Wipe 與導演大字報；桌機嘴饞氣泡自動翻轉至右側以避開 `1,800kg` 牌匾。
- **高對比與零重複 Emoji**：衣櫃未解鎖按鈕採 **WCAG 高對比配色**；`#btn-pause` 採雙豎線內聯 SVG；`.achievement-toast`、`.hud-fever-pill`（`FEVER` / `108px`）與 `#pause-modal` 開關全面清除重複前綴 Emoji。
- **離線安全內聯 PWA**：`index.html` 內嵌 `data:application/manifest+json` 與行動端 Web-App Meta 標籤（`theme-color`、`apple-mobile-web-app-capable`、`mobile-web-app-capable`）。

---

## 🏆 v5.0 黃金時段特別篇（全數保留）/ v5.0 継続機能 / Retained v5.0 Features (Golden Prime-Time Special)

**v5.0（黃金時段特別篇）** 在 v4.0 完全體（A + B + C）之上，全面導入 **持久通告費與 6 套即時換裝衣櫃**、**NicoNico / TikTok 實時彈幕留言**、**空中紙扇絕殺拍返去（+45ms 微頓幀與震動回饋）**、**最後 12 秒黃金高潮與第 4 話 `SP` 大結局**，以及 **播畢收視率與 MVP 爆笑獎盃報告**！

### 1. 🎭 解鎖式換裝室與持久通告費（`🪙 通告費 / ギャラ / Appearance Coins`）
- **衣櫃入口 (`#btn-wardrobe` / `#wardrobe-modal` / `#btn-close-wardrobe`)**：位於標題列 `.title-secondary-row` 與沙盒底部（`.sandbox-wardrobe-btn`），支援局中開啟自動暫停；6 款精繪 **內聯 SVG 卡片＋即時畫布套裝渲染**（[`src/hippo/ShowtimeOverlayRenderer.ts`](src/hippo/ShowtimeOverlayRenderer.ts)）會完全同步河馬的仰頭、脹頰與震顫物理（`tail_propeller` 轉尻尾期間自動隱藏避免穿模）。
- **本機永久存檔**：與最高分及表情圖鑑一併寫入 `localStorage`（`kaba_taro_save_v1`），保存 `coins`、`unlockedCostumes` 與 `equippedCostume`；換裝時播放 `costume_equip` 雙層配音。

| # | Costume ID | 繁體中文 | 日本語 | English | 價格 / Cost |
| :---: | :--- | :--- | :--- | :--- | :---: |
| 1 | `none` | 素顏河馬仔 | すっぴんカバ | Classic Hippo | 免費 / Free (`0`) |
| 2 | `school_cap` | 幼稚園小黃帽 | 幼稚園の黄色帽 | Kindergarten Cap | `🪙 250` |
| 3 | `chonmage` | 江戶武士髮髻 | 江戸のちょんまげ | Samurai Chonmage | `🪙 450` |
| 4 | `maid_headband` | 秋葉原女僕頭飾 | 秋葉原メイドカチューシャ | Maid Headband | `🪙 650` |
| 5 | `gold_chain` | 暴發戶粗金鏈黑超 | 成金チェーン＆グラサン | Bling Chain & Shades | `🪙 900` |
| 6 | `king_crown` | 收視100%大魔王冠 | 視聴率100%大王冠 | 100% Ratings Crown | `🪙 1,400` |

**通告費賺取規則（Coin Earnings）：**
| 行動 / Action | 獎勵 / Coins |
| :--- | :---: |
| 投餵美食 / 減肥豆芽神對應 / 牙刷 / 黃金哈密瓜 | **`+20 🪙`** |
| 騙吞 `!` 陷阱觸發整人頭獎（Prank Jackpot） | **`+35 🪙`** |
| `!` 陷阱安全滑入左右水池（Pond Safe） | **`+15 🪙`** |
| **空中紙扇拍返去（Harisen Smash）** / 手動 `MEGA GULP`（≥2 層） | **`+50 🪙`** |
| 完成導演大字報指令（Kanpe Mission Clear） | **`+80 🪙`** |
| 通關結算獎勵（Stage Clear，非沙盒模式） | **`+120 🪙`** |

### 2. 📺 實時 NicoNico / TikTok 彈幕留言（Live Danmaku Bullet Comments）
- **3 條上方天空不重疊軌道（`y = 20 / 42 / 64`，上限 `14` 條）**：自動選擇最空曠車道、高速重點彈幕自帶金黃 / 桃粉圓角膠囊底框。
- **11 大即時反應彈幕池（`DanmakuCategory`）**：`idle_chat`（常駐閒聊）、`good_food`、`tiny_seed`、`wig_burned`、`phone_stolen`、`mega_gulp`、`harisen_save`、`sneeze_mess`、`tail_mud`、`mission_clear`、`climax_fever`（全繁中 / 日 / 英三語）。

### 3. ⚡ 空中紙扇絕殺拍返去 ＋ `45ms` 微頓幀與震動（Mid-Air Harisen Smash Save）
- 當美食因假閉嘴或角度彈飛在空中時，會浮現脈動紅金準星與 **`⚡ 拍返去!`** / **`⚡ 叩き返せ!`** / **`⚡ SMASH!`** 提示標籤。
- 直接點擊/輕觸彈飛的空中美食，即可揮出綜藝紙扇**將其反彈拍回河馬大口**，現賺 **`+300pt`**、**`+50 🪙`**、`harisen_save` 雙層吐槽配音＋3 連發高光彈幕！
- **手感升級**：重大喜劇爆點（拍返去、手動 `MEGA GULP`、導演大字報合格、減肥神對應）加入 **`45ms` 微頓幀（hitstop）**（期間粒子與彈幕照常流動）與靜音連動 **`navigator.vibrate`** 震動回饋。

### 4. 🔥 最後 12 秒黃金高潮 ＋ 第 4 話 `SP` 大結局（Final-12s Golden Climax & Stage 4 SP）
- **最後 12 秒黃金衝刺（`CLIMAX_WINDOW_SEC = 12.0`）**：倒數 ≤ 12 秒自動開啟 **掃射金黃攝影棚探照燈**、`.climax-banner` 直播橫幅、**得分 `×1.5`**、**托盤冷卻加速 `1.6×`**，並播放 `climax_rush` 配音與黃金彈幕！
- **第 4 話 `SP` 壓軸特別篇（`stageNumber: 4`）**：標題頁選關列擴充為 **`1 | 2 | 3 | SP`**；限時 **`80s`**、目標 **`8,500pt`**、極速輸送帶 **`82`**、假閉嘴率 **`28%`**、尻尾警報每 **`12.5s`**、游動幅度 **`±225px`**（速度 **`2.05`**）。通關第 3 話可無縫接續第 4 話 `SP`！

### 5. 📊 播畢收視率與 MVP 爆笑獎盃報告（Post-Show TV Ratings & MVP Gag Trophy）
結算視窗 `.modal-card` 新增 `.result-highlights-row`，呈現本場 **最高收視率 (`📺 %`)**、**本場進帳通告費 (`+🪙`)** 與 **10 大 MVP 爆笑獎盃（`MvpGagId`）**：
- `burn_tanaka_wig`（假髮縱火犯 / ヅラ炎上犯 / Toupee Torcher）
- `steal_influencer_phone`（手機吞噬神 / スマホ泥棒 / Phone Hijacker）
- `tiny_seed_snipe`（1mm狙擊王 / 1mm狙撃手 / 1mm Seed Sniper）
- `harisen_air_save`（紙扇救球神 / ハリセンの鬼 / Harisen Ace）
- `hamster_mega_gulp`（倉鼠大吞魔 / 丸呑み番長 / Mega-Gulp King）
- `nostril_sneeze_blast`（篤鼻乞嗤王 / 鼻ツン魔王 / Sneeze Menace）
- `overstuff_gatling`（加特林機槍口 / 機関銃カバ / Gatling Spitter）
- `collateral_bystander`（誤中副車王 / 流れ弾職人 / Collateral Pro）
- `sparkle_heartthrob`（牙白閃盲神 / 歯磨き王子 / Sparkle Idol）
- `rookie_feeder`（新手投餵員 / 新人飼育員 / Rookie Feeder）

---

## 🌟 v4.0 完全體進化（方向 A）/ v4.0 完全版機能 / Retained v4.0 Features (Direction A)

**v4.0（完全體 A + B + C）** 在 v3.0 的物理玩具河馬（方向 B）與綜藝靜音/破牆（方向 C）基礎上，導入 **左右雙邊連坐受害 NPC** 與 **8 大日式綜藝導演大字報（AD カンペ）指令系統**，讓每一次失誤、惡作劇與神操作都升級成全場連環大爆笑的直播綜藝事故！

### 1. 雙邊連坐受害 NPC（[`src/hippo/BystanderRenderer.ts`](src/hippo/BystanderRenderer.ts)）  
**両脇とばっちりリアクションNPC / Bystander Slapstick Victim NPCs**

欄杆兩側新增兩位全程即時連動的程序化動畫配角，**所有投擲道具、山葵噴火、手機炎上、豆芽回擊、超大噴嚏、加特林連射與尻尾泥雨**都會觸發專屬崩壞演出！

#### 🧑‍🌾 左側欄杆：**飼育員田中（Zookeeper Tanaka）** — 6 種動畫姿勢（`TanakaPose`）
| 姿勢 / Pose | 觸發條件 / Trigger | 演出細節（繁中 / 日本語 / EN） |
| :--- | :--- | :--- |
| `idle` | 平常待機 | 手持竹掃把緊張祈禱「今日千祈咪搞嘢… / 今日は平和にね… / Keep it calm...」 |
| `wig_burned` | 投餵 **🟢 核爆山葵 (`wasabi`)** | **燃燒飛天假髮＋閃亮地中海禿頭＋薰黑制服與冒煙掃把！** *(Flaming flying toupee + shiny bald head + charred uniform!)* |
| `sneeze_blown` | **雙戳鼻孔超大噴嚏** 或 **第 5 粒加特林連射** | **整個人倒栽蔥吹飛翻轉（`ズコーッ!`）** *(Upside-down airborne wipeout!)* |
| `bonked` | 任何道具**直接丟中**他 | 誤中副車額外賺 **`+120pt`**＋震屏＋禿頭腫包吐槽 *(Direct throw hit `+120` collateral bonk!)* |
| `mud_splashed` | **尻尾螺旋槳泥雨**（**就算玩家按 `☂️` 成功格擋也會濺中田中！**） | 全身馬賽克泥漿滴落 *(Tail Propeller mud splash — hits Tanaka even when you block with `☂️`!)* |
| `cheering` | 完成導演指令 / `MEGA GULP` 狂吞 | 高舉雙手狂喜歡呼「收視爆燈啦！ / 視聴率爆伸び！ / Ratings gold!」 |

#### 📱 右側欄杆：**直播網紅 6K-Chan（Streamer Influencer）** — 6 種動畫姿勢（`InfluencerPose`）
| 姿勢 / Pose | 觸發條件 / Trigger | 演出細節（繁中 / 日本語 / EN） |
| :--- | :--- | :--- |
| `idle` | 平常待機 | 自拍環形燈直播中，常駐顯示觀眾數 **`6.0K`** 徽章 *(Live streaming with `6.0K` badge!)* |
| `phone_stolen` | 投餵 **📱 6K 讚打卡手機 (`smartphone`)** | **空空如也的自拍夾＋瀑布式爆淚＋觀眾數瞬間飆至 `🔴 99.9K 🔥`！** *(Empty selfie clamp + waterfall tears + `🔴 99.9K 🔥` viral surge!)* |
| `seed_sniped` | 非減肥期投餵 **🌱 1mm 小豆芽 (`tiny_seed`)** 吐回 | **裂開補光環形燈＋焦煙蒲公英爆炸頭＋臉頰紅圈特寫黏著 `1mm` 小豆芽！** *(Cracked ring light + smoking dandelion afro + highlighted `1mm` sprout!)* |
| `bonked` | 任何道具直接丟中她 **或** **第 5 粒加特林連射** | 直接砸中賺 **`+120pt`** 誤中副車＋驚慌護臉 *(Direct throw `+120` or Gatling Spit collateral hit!)* |
| `mud_splashed` | 未格擋 **尻尾螺旋槳泥雨** | 泥漿馬賽克滿身、觀眾數跌至 **`2.4K`**，亮出黃黑 **`⚠️ BAN危機`** 警示橫幅！ *(Mud mosaic + `⚠️ BAN危機` demonetization banner!)* |
| `viral_hype` | 完成導演指令 / `MEGA GULP` 狂吞 | 流量炸裂飆至 **`99.9K`** 狂熱慶祝「破十萬訂閱啦！ / 神回バズり中！ / GOING VIRAL!!」 |

---

### 2. 8 大日式綜藝導演大字報指令（`🎬 導演大字報 / ADカンペ指令`）  
**8つのADカンペ指令ミッション / 8 Japanese Variety Director Kanpe Cue-Card Missions**

- **螺旋裝訂白板大字報（`.kanpe-card`）**：位於舞台左上疊層（`.stage-top-left-stack`），不遮擋 `LIVE 河馬TV` 視窗！開局 **`1.8s`** 舉出第一張指令卡，每張限時 **`12–16s`**（結束顯示結果 `1.8s`，間隔約 **`3.0–3.2s`** 連發下一張，全程支援 `variety` / `endless` / `sandbox` 三大模式）。
- **超高回報與合格蓋章**：達成任務即刻獲得 **`+650 ~ +850pt`** 收視大獎、**`+12` 滿意度**、**`-12` 血汗值**、網紅觀眾數飆上 **`99.9K`**，並狠狠蓋上紅圈**花丸（`💮` Hanamaru）合格大章**＋專屬 `mission_new` / `mission_clear` 雙層配音！
- **保證發牌與閃爍標籤**：需要特定道具的任務會**自動把該道具派發到下方托盤**（絕不卡手），並貼上脈動標籤 **`🎬 導演指定!`**（日語 **`🎬 カンペ指定!`** / 英語 **`🎬 CUE ITEM!`**）。
- **「掟中隔離觀眾」貼心保護**：進行 `pelt_bystander` 任務時會自動暫停水池陷阱棄置圈攔截，讓玩家能把 `!` 陷阱也放心砸向田中或 6K-Chan！

| # | Mission ID | 繁體中文 / 日本語 / English | 達成條件 / Goal | 限時 | 獎勵 / Reward | 指定道具保證 |
| :---: | :--- | :--- | :--- | :---: | :---: | :---: |
| 1 | `burn_tanaka_wig` | **燒飛田中假髮！**<br>田中のヅラ燃やせ！ / Torch Tanaka’s Wig! | 餵「核爆山葵」噴火燒甩田中假髮 | `14s` | **`+750`** | `🟢 wasabi` |
| 2 | `feed_influencer_phone` | **整喊網紅直播！**<br>配信者を泣かせろ！ / Make Streamer Cry! | 餵「6K 讚手機」讓網紅爆喊飙 `99.9K` | `14s` | **`+800`** | `📱 smartphone` |
| 3 | `stuff_cheek_gulp` | **塞爆腮拍下巴！**<br>頬パン丸呑みせよ！ / Stuff & Slap Gulp! | 連塞 2 啖以上美食再拍下巴 `MEGA GULP` | `16s` | **`+850`** | — |
| 4 | `sneeze_blast_npc` | **乞嗤吹飛田中！**<br>くしゃみで吹き飛ばせ！ / Sneeze-Blast Tanaka! | 連篤兩下鼻孔引爆超大噴嚏吹反田中 | `13s` | **`+700`** | — |
| 5 | `tiny_seed_rage` | **1mm 爆射打燈！**<br>1mmで照明狙撃！ / 1mm Seed Snipe! | 餵「1mm 小豆芽」射爆網紅補光燈 | `13s` | **`+650`** | `🌱 tiny_seed` |
| 6 | `pelt_bystander` | **掟中隔離觀眾！**<br>ギャラリー直撃！ / Hit a Bystander! | 把**任何道具**直接丟中田中或 6K-Chan | `12s` | **`+650`** | — |
| 7 | `sour_lemon_face` | **超酸梅乾崩壞！**<br>梅干し（＊）顔！ / Sour Pucker Face! | 餵「超酸檸檬」讓河馬縮成米字嘴 | `13s` | **`+650`** | `🍋 lemon` |
| 8 | `sparkle_dentist` | **閃盲眼少女漫！**<br>キラキラ覚醒せよ！ / Anime Sparkle Time! | 餵「河馬大牙刷」觸發少女漫男神閃光 | `13s` | **`+700`** | `🪥 toothbrush` |

---

### 3. v4.0 桌機 & 手機 HUD 精緻微調 / モバイル＆デスクトップ表示最適化 / v4.0 UI Polish
- **左上疊層防重疊（`.stage-top-left-stack`）**：統合 `.kanpe-card`、`.fever-banner`、`.micro-event-banner` 與 `.screen-wipe-pill`，保留 `144px` 空間絕不擋住 `LIVE 河馬TV`。
- **桌機開遮鈕避讓網紅**：桌機寬螢幕下，非警報狀態的 `.umbrella-btn` 停泊於 **`right: 10px; bottom: 52%`**（網紅 `6.0K` 徽章上方的空池水區）；尻尾警報 `.is-alert` 時彈出至醒目的 **`right: 16px; bottom: 38%`**。
- **手機沙盒抽屜自動讓位**：直向手機展開 `.sandbox-drawer` 時會自動隱藏 `.tv-wipe`（`.hide-for-sandbox`），收合後立即恢復顯示，12 件道具一鍵選取絕不撞框。
- **雙層配音演進至 17 組三語台詞（`GagVoiceEvent`）**：在 v3.0 的 11 組台詞上，v4.0 新增 **`mission_new`**、**`mission_clear`**、**`npc_hit`**（共 14 組），**v5.0** 再新增 **`harisen_save`**、**`climax_rush`**、**`costume_equip`**（共 **17 組**）；自動化驗證腳本 [`tests/verify-build.mjs`](tests/verify-build.mjs) 至 **v6.0** 已擴充至 **`16/16` 全通過**（涵蓋 **36 個不重複 DOM ID**）！

---

## 🎉 v3.0 物理惡搞與第四面牆系統（全數保留）/ v3.0 継続機能 / Retained v3.0 Systems (Directions B & C)

### 方向 B：物理惡搞玩具河馬 / 方向B：物理ドタバタ＆おもちゃカバ / Direction B — Physical Slapstick Toy Hippo

- **👁️ 即時追眼・流口水 vs 驚恐抖頭閃避 ＆ `+220` 整人頭獎（Eye-Tracking & Prank Jackpot）**  
  - 按住美食時雙眼死盯手指狂流口水；一旦換拿 **`!`** 陷阱，立即瞳孔縮成針點、左右瘋狂搖頭（**`イヤイヤ!!`**）並閃避！用美食釣魚再偷換陷阱，或先戳鼻孔轉移注意，即可騙吞賺 **`+220` 整人頭獎（`+35 🪙`）**！
- **🐹 4 層倉鼠脹頰物理・拍下巴 `MEGA GULP` × 第 5 粒加特林吐射（Cheek-Stuffing, Chin-Slap & Gatling Spit）**  
  - 連投美食可把臉頰越塞越腫（最多 **4 層**、膨脹至 **2.3 倍**），點擊下巴按鈕觸發 **`MEGA GULP` 狂吞倍數**（2 層 **`×1.5`** / 3 層 **`×2.1`** / 4 層 **`×3.0`**，另贈 **`+50 🪙`**；超時 `4.6s` 自動吞嚥僅 **`×0.8`**）！硬塞**第 5 粒**會當場炸開觸發**加特林連射吐食物**（同時吹飛田中、砸中 6K-Chan、噴滿鏡頭玻璃）！
- **🪖 4 大常駐視覺混亂道具（Persistent Visual Chaos Props）**  
  - **`watermelon_helmet`**（裂開西瓜皮頭盔）、**`head_bump_bandage`**（3 段式漫畫腫包＋OK 繃）、**`glowing_phone_belly`**（肚內持續發光震動的打卡手機）、**`soot_snout`**（核爆山葵燻黑焦炭鼻）。
- **👃 橡膠鼻伸縮 ＆ 雙戳鼻孔超大噴嚏（Direct Toy Touch）**  
  - 拖拉河馬鼻頭可玩 **Q 彈橡膠伸縮回彈**；戳一下鼻孔皺鼻癢癢（`ムズムズ…!`），**連戳兩下**引爆震屏**超大噴嚏（Giant Sneeze）**（直接把田中倒栽蔥吹飛，並把鼻涕噴滿螢幕玻璃）！

### 方向 C：日式綜藝停頓、雙層配音與打破第四面牆 / 方向C：間・ボイス・第四の壁 / Direction C — Variety Timing, Voice & 4th-Wall Gags

- **📀 刮碟 BGM 靜音「間 / Ma」1.8 秒 ＋ 孤獨烏鴉 ＋ 1mm 裂屏吐回**  
  - 非減肥期餵下 `1mm tiny_seed` 即刻觸發 **`record_scratch`** 切斷 BGM **1.8 秒**，接孤獨烏鴉 **`カァー…`（`crow_caw`）**，再將 **1mm 小豆芽吐回鏡頭砸裂玻璃（`seed_crack`）**，同時狙爆 6K-Chan 補光燈！
- **🔊 26 種 Web Audio 合成音效 × 17 組雙層三語配音（26 SFX & Dual-Layer Voice Callouts）**  
  - 原有 16 種音效＋8 種綜藝喜劇音效（`record_scratch`、`crow_caw`、`mega_gulp`、`spit_gatling`、`sneeze`、`audience_laugh`、`audience_gasp`、`squeak_wipe`）＋ **v6.0 新增 2 種**（`clapperboard`、`achievement`）。
  - **雙層配音（`speakGagVoice`）**：100% 離線 **Formant 卡通人聲咆哮**（`tsukkomi` / `hype` / `deadpan` / `panic`）疊加瀏覽器 **`window.speechSynthesis`**（`zh-HK` / `ja-JP` / `en-US`）唸出 **17 組三語吐槽台詞**（含 v5.0 的 `harisen_save`、`climax_rush`、`costume_equip`），靜音時同步取消語音與震動。
- **🧽 5 種第四面牆鏡頭污漬 — 手指摩擦刮乾淨 `+30`！（4th-Wall Glass Splatters & Squeegee Wipe）**  
  - 5 種緩緩滑落的鏡頭污漬：**`seed_crack`**（豆芽裂屏）、**`melon_juice`**（西瓜汁）、**`sneeze_snot`**（噴嚏鼻涕）、**`cabbage_leaf`**（椰菜葉）、**`mud_blob`**（屁股泥雨）。直接用**手指或滑鼠摩擦**螢幕伴隨 `squeak_wipe` 刮乾淨，每塊賺 **`+30pt`**！
- **🎪 每 13 秒輪換升級微事件（13s Escalating Micro-Events, `6.5s` each）**  
  | 圖示 / ID | 名稱（繁中 / 日本語 / EN） | 效果 / Effect |
  | :---: | :--- | :--- |
  | `🦷` `plover_bird` | **埃及牙醫鳥**<br>カバ歯医者ドリ / Plover Dentist | 黃色小鳥停在鼻頭啄牙，正食物得分 **`×1.5`**！誤砸小鳥會惹牠啄鼻引爆超大噴嚏！ |
  | `🌪️` `wind_gust` | **狂風逆風曲線球**<br>暴風カーブ / Crazy Wind Gust | 強風即時彎折拋物線軌跡（14 點彈道線完全 WYSIWYG），迎風命中賺額外 **`+200pt`**（巨石免疫風力）！ |
  | `🎬` `closeup_frenzy` | **特寫狂塞時間**<br>ドアップ早食い / Closeup Stuffing Frenzy | 河馬鎖定置中特寫、冷卻時間大幅縮短至 `0.12s`，瘋狂連塞脹頰拚 `MEGA GULP ×3.0`！ |

---

## 📱 手機優先架構與防誤縮放 / モバイル＆統一スリングショット / Mobile-First Foundation

- **手機優先 `100dvh` × 桌機 `960×600` 雙視窗**：直向手機採用 **`100dvh` 全螢幕無裁切舞台**（`540w` 等比像素視窗＋大型直立食物卡＋雙行 **收視分 / 過關目標 HUD**），桌機自動切換 **`960×600` 綜藝電視框**。
- **統一「按住上滑 / 拉弓彈射」瞄準（無單擊自動亂射、`1/2/3` 熱鍵已移除）**：按住食物卡**向上滑**或**向下拉彈弓**，透過 **14 點即時拋物線**（含狂風偏移！）與紅心準星投向左右游動的卡巴太郎，正中紅心享 **`🎯 PERFECT ×1.5`**；直接砸中兩側 NPC 則觸發 **`+120` 誤中副車**！
- **左右水池棄置陷阱（`💦 +50` 安全獎勵）**：將標示紅色 **`!`** 的危險陷阱**向左右滑入兩側水池**即可安全棄置賺 **`+50pt`**（`pelt_bystander` 任務期間自動放行，方便直接砸 NPC！）。
- **防雙擊放大 ＆ 防雙指縮放鎖定**：CSS 分層 `touch-action`（畫布/舞台 `none`、按鈕 `manipulation`、清單捲動區 `pan-y`）＋ `src/main.ts` 攔截 `dblclick`、`gesture*`、多指 `touchmove` 與 `ctrl+wheel`（絕不在全域 `touchend` 阻止點擊）。
- **❓ 四格全彩 SVG 玩法教學 (`#btn-how-to-play`)**：首玩自動彈出，內建 4 格內聯 SVG 圖解與動態滑動教練，開啟「教學」或「圖鑑」時自動暫停遊戲。

---

## 🎭 靈感來源 / 元ネタ / Comedy Inspiration

- **中文**：靈感源自經典迷因梗 **「Tiny Seed For My Hippo 😂🌱🦛」** 與 **「Sweating blood?（河馬流血定流汗？）」**！當體重 1,800kg 的暴躁河馬 **卡巴太郎（Kaba-taro）**、倒楣的 **飼育員田中** 與搶流量的 **網紅 6K-Chan** 同框開錄，再加上瘋狂舉牌的綜藝導演大字報……一場失控的血汗直播事故正式登場！
- **日本語**：海外ミーム **「Tiny Seed For My Hippo 😂🌱🦛」** と **「Sweating blood?（血の汗？）」** に着想を得た、昭和〜平成バラエティ×物理ドタバタ2Dアクション！**カバ太郎**・**飼育員田中**・**配信者6K-Chan** を巻き込み、ADカンペの無茶振りを達成して高視聴率を叩き出そう！
- **English**: Inspired by ***"Tiny Seed For My Hippo 😂🌱🦛"*** and ***"Sweating blood?"***, **Feed Kaba-taro v6.0** puts a 1,800kg slapstick hippo — decked out in unlockable costumes with live Danmaku chat scrolling overhead — between two hapless bystanders, Zookeeper Tanaka and streamer 6K-Chan, while an unhinged variety-show director slams down clapperboards and spiral-bound kanpe cue cards leading into the Stage 4 `SP` Golden Climax finale.

---

## 💥 核心玩法流程 / コアフロー / Core Gameplay Flow

```mermaid
flowchart LR
    K["🎬 導演大字報 (8 種)\nKanpe Cue-Card (+650~850, +80🪙)"] --> A["按住上滑 / 拉弓彈射\nHold & Flick / Slingshot"]
    A --> T{"瞄準對象?\nTarget?"}
    T -->|"左右水池棄置"| P1["丟掉 ! 陷阱 → 💦 +50 (+15🪙)"]
    T -->|"兩側 NPC (田中 / 6K-Chan)"| N1["誤中副車 +120!\nCollateral Bonk"]
    T -->|"彈飛空中美食"| H1["⚡ 紙扇拍返去!\n+300 (+50🪙) + 45ms Hitstop"]
    H1 --> M0["🎯 PERFECT ×1.5!"]
    T -->|"河馬張口紅心"| M0
    M0 --> C{"觸發效果?\nOutcome?"}
    C -->|"連塞 1–4 粒美食"| C1["🐹 脹頰 → 拍下巴 MEGA GULP\n(×1.5 / ×2.1 / ×3.0, +50🪙)"]
    C1 -->|"硬塞第 5 粒"| C2["加特林連射!\n吹飛田中 + 砸6K-Chan + 髒屏"]
    C -->|"🟢 山葵 / 📱 手機 / 🌱 豆芽"| N2["燒飛田中假髮 / 網紅爆喊99.9K\n/ 刮碟1.8s + 爆炸頭1mm豆芽"]
    C -->|"👑 黃金哈密瓜"| F1["8s 彩虹 FEVER ×2 (+20🪙)"]
    C2 --> W["🧽 手指擦拭鏡頭 +30/splat!"]
    N2 --> W
    N1 --> KC["💮 導演蓋章 CLEAR!\n+650~850 / +80🪙 / 彈幕爆刷"]
    C1 --> KC
    L["尻尾警報 1.6s"] -->|"☂️ / Space"| L1["格擋 +300 (田中仍中泥雨!)"]
    L -->|"失誤"| L2["雙人泥雨 + ⚠️ BAN危機 + 髒屏"]
    L2 --> W
```

---

## 🍉 全 12 種道具一覽 / 全12アイテム / All 12 Items

> 數值取自 [`src/items/ItemCatalog.ts`](src/items/ItemCatalog.ts) 與 [`src/engine/GameEngine.ts`](src/engine/GameEngine.ts)。標有 **`!`** 之陷阱可滑向左右水池棄置（`💦 +50pt` / `+15 🪙`）、騙吞觸發 **`+220` 整人頭獎（`+35 🪙`）**，或直接丟中兩側 NPC 賺 **`+120` 誤中副車**。美食彈開時更可直接點擊 **空中紙扇拍返去（`+300pt` / `+50 🪙`）**！

| # | Emoji | ID | 繁體中文 | 日本語 | English | 分數 / Score | 飽足 / Full | 血汗 / Sweat | 類型 / Type | 河馬反應 × v4/v5 連動 / Notes |
| :---: | :---: | :--- | :--- | :--- | :--- | :---: | :---: | :---: | :---: | :--- |
| 1 | 🌱 | `tiny_seed` | 1mm小豆芽 | 1mm豆苗 | 1mm Tiny Seed | `+50` *(減肥 `+1000`)* | `+2` | `+18` | 梗 / Gag | `tiny_seed_stare` — 刮碟 1.8s 靜音＋烏鴉＋`seed_crack`；**射爆 6K-Chan 環形燈變爆炸頭 (`seed_sniped`)** |
| 2 | 🍉 | `watermelon` | 冰涼大西瓜 | 特大スイカ | Juicy Watermelon | `+250` | `+18` | `-6` | 美食 / Food | `chewing_happy` — 可脹頰、`melon_juice` 噴汁、歪戴 `watermelon_helmet` |
| 3 | 🥬 | `cabbage` | 爽脆椰菜 | シャキシャキキャベツ | Crisp Cabbage | `+160` | `+12` | `-4` | 美食 / Food | `chewing_happy` — 攝牙罅觸發 `toothbrush` 需求、噴射 `cabbage_leaf` |
| 4 | 🎃 | `pumpkin` | 日本大南瓜 | ほくほくカボチャ | Big Kabocha | `+220` | `+16` | `-5` | 美食 / Food | `chewing_happy` — 易攝牙罅 → 觸發 `toothbrush` 需求、支援脹頰連吞 |
| 5 | 🍙 | `onigiri` | 愛心三角飯糰 | 愛情おにぎり | Love Onigiri | `+190` | `+14` | `-14` | 療癒 / Food | `chewing_happy` — 大幅安撫血汗、支援脹頰連吞 |
| 6 | 🪥 | `toothbrush` | 河馬大牙刷 | カバ用デカ歯ブラシ | Zoo Toothbrush | `+200` *(清垢 `+250` / 平常 `+60`)* | `+15` | `-22` | 護理 / Care | `shoujo_sparkle` — 2.5s 狂刷 `+40pt`/次（可解 `sparkle_dentist` 指令） |
| 7 | 👑 | `golden_melon` | 24K黃金哈密瓜 | 24K黄金メロン | 24K Golden Melon | `+600` | `+30` | `-35` *(實扣 `-32`)* | 傳說 / Fever | `shoujo_sparkle` — 啟動 8s **FEVER ×2**，清除尻尾警報 |
| 8 | 🟢 | `wasabi` | 核爆山葵 | 鬼盛りワサビ | Nuclear Wasabi | `-120` *(水池 `+50`)* | `-14` | `+32` | `!` 陷阱 / Trap | `spicy_fire` — 焦炭鼻 `soot_snout`＋**噴火燒飛田中假髮 (`wig_burned`)** |
| 9 | 🍋 | `lemon` | 超酸檸檬 | 超すっぱレモン | Mega Sour Lemon | `-80` *(水池 `+50`)* | `-10` | `+16` | `!` 陷阱 / Trap | `sour_pucker` — 梅乾臉縮縮＋震屏（可解 `sour_lemon_face` 指令） |
| 10 | 📱 | `smartphone` | 6K讚打卡手機 | 6Kいいねスマホ | 6K-Like Phone | `-150` *(Fever `+200` / 水池 `+50`)* | `-16` | `+25` | `!` 陷阱 / Trap | `phone_burp` — 發光肚皮 `glowing_phone_belly`＋**網紅爆淚 `99.9K` (`phone_stolen`)** |
| 11 | 🪨 | `rock` | 動物園巨石 | 園内のデカ岩 | Zoo Boulder | `-200` *(水池 `+50`)* | `-18` | `+22` | `!` 陷阱 / Trap | `rock_bonk` — 免疫狂風、3 段腫包 `head_bump_bandage`＋紙扇重擊 |
| 12 | 🎈 | `balloon` | 西瓜紋氣球 | スイカ柄風船 | Sus Melon Balloon | `-110` *(水池 `+50`)* | `-12` | `+20` | `!` 陷阱 / Trap | `balloon_shock` — 低重力飄飛、入口即爆（建議滑入水池棄置或砸 NPC） |

---

## 📺 3 大遊戲模式與特色功能 / ゲームモード・機能 / Game Modes & Features

### 遊戲模式 / Modes

| 模式 / Mode | 繁體中文 / 日本語 / English | 內容特色 / Details |
| :--- | :--- | :--- |
| `variety` | **🎬 綜藝闖關模式**<br>バラエティ挑戦 / Variety Show Mode | **4 話遞增挑戰（`1 | 2 | 3 | SP`）** — 含目標收視分、游動標靶、假閉嘴、輸送帶、尻尾警報、最後 12s 黃金衝刺、13s 微事件與 8 大導演大字報！ |
| `endless` | **🔥 無盡血汗模式**<br>無限・血の汗モード / Endless Blood-Sweat | 無時限直播生存，隨時間加速游動、輸送帶、假動作率並縮短尻尾警報（最短 `12s`），賺通告費並衝擊最高分！ |
| `sandbox` | **🧪 惡搞沙盒圖鑑**<br>お遊び実験室 / Sandbox Chaos Lab | 無倒數、不結束！展開「自由投餵道具箱」（手機展開時自動避讓 `LIVE 河馬TV`）並附快捷換裝鈕（`.sandbox-wardrobe-btn`），盡情測試 6 套服裝、NPC 連坐、彈幕、大字報與 13 種表情！ |

**`variety` 關卡一覽（[`src/engine/stages.ts`](src/engine/stages.ts)）：**
- **第 1 話**（`60s` / 目標 `1,500pt`）：新人飼育員早飯地獄 — 游動幅度 `±85px`、靜止托盤、假閉嘴率 `8%`、無尻尾警報。
- **第 2 話**（`65s` / 目標 `3,200pt`）：網紅入侵・迴轉投餵線 — 游動幅度 `±150px`、輸送帶速度 `38`、假閉嘴率 `16%`、尻尾警報每 `21s`。
- **第 3 話**（`75s` / 目標 `5,500pt`）：全國直播・大胃王決賽 — 游動幅度 `±205px`、高速輸送帶 `64`、假閉嘴率 `24%`、尻尾警報每 `15s`！
- **第 4 話 `SP`**（`80s` / 目標 `8,500pt`）：**黃金時段大結局特別篇** — 游動幅度 `±225px`（速度 `2.05`）、渦輪輸送帶 **`82`**、假閉嘴率 **`28%`**、尻尾警報每 **`12.5s`**、減肥需求率 **`30%`**！

### 特色系統 / Extra Features

- **⏸️ 暫停與獨立設定 (`#btn-pause` / `#pause-modal`)**：頂部雙豎線內聯 SVG 暫停鈕、`Escape` 鍵或分頁切換 (`visibilitychange`) / 失焦 (`blur`) 自動暫停，內建 **BGM / SFX / Voice / Danmaku** 4 組獨立持久開關。
- **🎭 換裝室與持久通告費 (`#btn-wardrobe` / `#wardrobe-modal`)**：6 套服裝（`0` ~ `1,400 🪙`）＋ WCAG 高對比未解鎖按鈕，儲存於 `localStorage`（`kaba_taro_save_v1`），局中開啟自動暫停。
- **❓ 四格漫畫玩法教學 (`#btn-how-to-play`)**：首玩自動彈出，內建 4 格全彩內聯 SVG 圖解，開啟期間自動暫停遊戲。
- **📚 雙分頁收藏圖鑑 (`#btn-encyclopedia`)**：**`📖` 13 種崩壞表情（`#btn-tab-faces`）** ＋ **`🏆` 12 項成就（`#btn-tab-achievements`，獎 `100–300 🪙` ＋ 即時提示條）**，開啟時自動暫停。
- **💮 關卡最佳評級印章 ＆ 🔥 技巧集氣 Fever 條**：選關列顯示 `S/A/B/C` 最佳印章；局內 `0–100%` 技能能量條集滿自動觸發 FEVER ×2！
- **📊 播畢收視率與 MVP 獎盃結算**：結算視窗顯示最高收視率 (`📺 %`)、本場通告費 (`+🪙`) 與 10 大 `MvpGagId` 榮譽稱號。
- **📸 截圖抽卡發文 (`#btn-capture-meme`)**：一鍵合成附帶紅底 LIVE 徽章與字幕條的迷因圖片下載分享！
- **🌐 即時三語切換 (`zh` / `ja` / `en`)**：標題、教學、6 套服裝、12 項成就、11 類彈幕、10 大 MVP 獎盃、8 大導演大字報、NPC 台詞與 17 組配音即時切換。

---

## 🎮 操作方式 / 操作方法 / Controls

| 操作 / Input | 繁中 | 日本語 | English |
| :--- | :--- | :--- | :--- |
| **Hold & Swipe UP / Pull-Back Slingshot** | 按住底部食物卡**向上滑動**或**向下拉彈弓**，配合 14 點拋物線（含風偏）拋向河馬或兩側 NPC（直接砸 NPC **`+120`**；`!` 陷阱滑入水池 **`+50` / `+15 🪙`**） | フードカードを**上フリック**／**下に引いて**14点弾道で河馬か両脇NPCへ！（NPC直撃 **`+120`**、`!`罠は左右の池で **`+50` / `+15 🪙`**） | Hold a food card & **swipe UP** or **pull back** using the wind-aware 14-dot arc! Aim at Kaba-taro, bonk NPCs (`+120`), or dump `!` traps in the pond (`+50` / `+15 🪙`) |
| **Mid-Air Harisen Smash (`⚡ 拍返去!`)** | 美食彈開飛在空中時，**直接點擊/輕觸**揮紙扇拍回大口（**`+300pt` / `+50 🪙`**＋`45ms` 微頓幀） | 弾かれた空中フードを**タップ**してハリセンで口へ打ち返す（**`+300pt` / `+50 🪙`**＋`45ms` ヒットストップ） | **Tap bounced mid-air food** to slap it back into Kaba-taro's mouth with a Harisen fan (**`+300pt` / `+50 🪙`** + `45ms` hitstop) |
| **Chin Slap (`MEGA GULP`)** | 塞入 1–4 粒脹頰後點擊下巴 **`GULP!`** 觸發手動狂吞倍數（`×1.5 / ×2.1 / ×3.0`，≥2 層另贈 **`+50 🪙`**） | 頬に1〜4個詰めたらアゴの **`GULP!`** をタップして手動ゴックン倍率（`×1.5 / ×2.1 / ×3.0`、2個以上で **`+50 🪙`**） | Tap the pulsing chin **`GULP!`** badge when cheeks hold 1–4 items for manual multipliers (`×1.5 / ×2.1 / ×3.0`, `+50 🪙` at 2+) |
| **Snout Drag / Nostril Double-Poke *(Title & Play)*** | 拖拉鼻頭玩橡膠伸縮；連戳鼻孔 **2 下**觸發超大噴嚏吹飛田中（**主畫面即可直接互動！**） | 鼻先を引っ張ってゴム伸び；鼻の穴を **2回ツンツン** で田中吹き飛ばし超デカくしゃみ（**タイトル画面でも遊べる！**） | Drag his snout to stretch like rubber; **double-poke** a nostril to sneeze-blast Tanaka (**works right on the title screen!**) |
| **Finger-Rub Screen Wipe** | 鏡頭沾到 5 種污漬時，直接**用手指/滑鼠在螢幕摩擦**刮乾淨（`+30pt`/塊） | 画面が5種類の汚れで塞がったら、**指／マウスでこすって**拭き取り（`+30pt`/個） | **Rub your finger/cursor** across any of the 5 glass splatters to squeegee-wipe clean (`+30pt` each) |
| **Tap Umbrella (`☂️`) / `Space`** | 尻尾警報（`1.6s`）時點擊 **`☂️`** 或按 **`Space`** 格擋（`+300pt`，田中仍會中泥雨） | 尻尾プロペラ警報（`1.6s`）時に **`☂️`** または **`Space`** でガード（`+300pt`、田中は被弾） | Tap **`☂️`** or press **`Space`** during the 1.6s Tail Propeller QTE (`+300pt`; Tanaka still gets splashed!) |
| **Rapid Tap Hippo *(Scrub Window)*** | 牙刷後的 `2.5s` 閃耀期連點河馬狂刷牙（`+40pt`/次） | 歯ブラシ後の `2.5s` キラキラ中に連打で歯磨き（`+40pt`/回） | Rapidly tap Kaba-taro during the `2.5s` Toothbrush Sparkle window (`+40pt`/tap) |
| **`Escape` / Pause Button (`#btn-pause`)** | 按 **`Escape`**、點擊 SVG 暫停鈕，或切分頁/視窗失焦自動暫停，開啟 4 組獨立音效/彈幕設定 | **`Escape`**／SVG一時停止ボタン／タブ切替・フォーカス離脱で自動ポーズし、4種の独立設定を表示 | Press **`Escape`**, tap the inline SVG pause button, or switch tabs / blur window to auto-pause & toggle BGM/SFX/Voice/Danmaku |
| **`M` / Mute Button (`🔊`)** | 按 **`M`** 或頂部喇叭切換靜音（同步取消 `speechSynthesis` 與震動） | **`M`** または上部ボタンで効果音・BGM・ボイス・振動をミュート | Press **`M`** or tap the speaker button to mute SFX, BGM, `speechSynthesis` voice & haptics |

---

## 🛠️ 本地開發與建置 / 開発・ビルド / Local Development

需要 **Node.js 22+** 與 **npm**。本專案 100% 採用程序化 Canvas 2D、內聯 SVG 與 Web Audio 合成音效，**零外部 CDN、零圖片依賴，內建離線安全 `data:application/manifest+json` PWA 清單**。

```bash
# 安裝依賴 / Install dependencies
npm install

# 啟動開發伺服器 / Start Vite dev server
npm run dev

# 型別檢查與正式建置 / Type-check & build to dist/
npm run build

# 執行自動化建置、v6.0 暫停設定、成就、Fever、場記板、彈幕與離線執行驗證（16 項檢查）/ Run verification suite (16 checks)
node tests/verify-build.mjs
```

### 📦 單檔離線打包 / スタンドアロン HTML 出力 / Standalone Single-File Bundle

```bash
npm run build && node tests/verify-build.mjs && node scripts/bundle-standalone.mjs
# 輸出 / Output: /tmp/feed_the_hippo_standalone.html
```

### 🚀 GitHub Pages 自動部署 / Auto-Deploy

[`.github/workflows/deploy.yml`](.github/workflows/deploy.yml) 於每次推送至 `main`（或手動觸發 `workflow_dispatch`）時自動以 Node 22 建置並部署 `./dist` 至 GitHub Pages：

> **Live Pages URL**：`https://jackwong2882.github.io/Feed_The_Hippo/`

---

## 📁 專案結構 / ディレクトリ構成 / Project Structure

```text
Feed_The_Hippo/
├── .github/workflows/deploy.yml   # GitHub Pages 自動部署工作流
├── index.html                     # 進入點（100dvh viewport-fit=cover + 內聯 PWA manifest + mobile meta）
├── scripts/bundle-standalone.mjs  # 單檔離線 HTML 打包腳本
├── src/
│   ├── audio/SoundEngine.ts       # 26 種 Web Audio 合成音效、1.18× 高潮 BGM 加速與雙層怪聲配音
│   ├── effects/GagEffects.ts      # 5 種第四面牆玻璃污漬、刮水擦拭、狂風線條與粒子字效
│   ├── engine/
│   │   ├── GameEngine.ts          # 成就、Fever 能量條、關卡評級、自動暫停、場記板、換裝存檔與大字報
│   │   └── stages.ts              # 4 話（含第 4 話 SP）喜劇密度配重、游動參數與無盡模式曲線
│   ├── hippo/
│   │   ├── BystanderRenderer.ts   # 飼育員田中（6 姿勢）與直播網紅 6K-Chan（6 姿勢）程序化動畫
│   │   ├── HippoRenderer.ts       # 13 種表情、倉鼠脹頰、4 大混亂道具、牙醫鳥與橡膠鼻
│   │   └── ShowtimeOverlayRenderer.ts # 1.2s 場記板開場、6 套服裝、安全軌道彈幕 [110,131,152] 與探照燈
│   ├── i18n/locales.ts            # 繁中/日/英三語文案、12 項成就、6 套服裝、11 類彈幕、10 大 MVP、17 配音
│   ├── items/ItemCatalog.ts       # 12 種道具數值與向量圖示繪製
│   ├── ui/
│   │   ├── HudController.ts       # 暫停設定視窗、雙分頁圖鑑、成就提示條、評級印章、SVG 暫停鈕與四格 SVG
│   │   └── styles.css             # 100dvh 響應式、#pause-modal、.hud-fever-pill、WCAG 高對比衣櫃與氣泡翻轉
│   ├── main.ts                    # 掛載應用與全域防雙擊/雙指縮放攔截器
│   └── types.ts                   # 共用型別契約（12 Achievements / GameSettings / StageRank / 26 SFX）
└── tests/verify-build.mjs         # 16 項建置、36 唯一 DOM ID、v6.0 合約與離線執行模擬驗證
```
