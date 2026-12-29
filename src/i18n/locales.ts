import type {
  AchievementId,
  CostumeId,
  CravingType,
  DanmakuCategory,
  DirectorMissionKind,
  HippoMood,
  InfluencerPose,
  ItemId,
  Language,
  MvpGagId,
  NpcId,
  TanakaPose,
} from '../types';

export interface ReactionCopy {
  title: string;
  telop: string;
  sub: string;
  mangaFx: string;
  zookeeper: string;
}

export interface GuideStepCopy {
  badge: string;
  title: string;
  body: string;
}

export interface UiText {
  gameTitle: string;
  subtitle: string;
  goalBanner: string;
  howToPlayBtn: string;
  guideTitle: string;
  guideSubtitle: string;
  guideStartBtn: string;
  guideSteps: [GuideStepCopy, GuideStepCopy, GuideStepCopy, GuideStepCopy];
  coachSwipeFood: string;
  coachTossTrap: string;
  tapNeedDragHint: string;
  pondSafeBonus: string;
  pondMissFood: string;
  perfectHit: string;
  targetLabel: string;
  startVariety: string;
  startEndless: string;
  startSandbox: string;
  encyclopediaBtn: string;
  screenshotBtn: string;
  umbrellaBtn: string;
  backToMenu: string;
  nextStage: string;
  retry: string;
  scoreLabel: string;
  timeLabel: string;
  satisfactionLabel: string;
  bloodSweatLabel: string;
  cravingLabels: Record<CravingType, string>;
  stageTitles: Record<number, { name: string; desc: string }>;
  itemNames: Record<ItemId, string>;
}

const UI_TEXT: Record<Language, UiText> = {
  zh: {
    gameTitle: '爆笑！喂河馬大作戰',
    subtitle: '1mm 小豆芽 vs 1,800kg 絕望血汗河馬・卡巴太郎劇場',
    goalBanner: '🎯 按住食物滑動射入河馬大口衝達標分！見到「!」陷阱向左右滑入水池掉走！',
    howToPlayBtn: '❓ 玩法教學',
    guideTitle: '📺 30秒睇明！喂河馬爆笑教學',
    guideSubtitle: '單手按住滑動就玩得！睇準時機同陷阱衝爆收視率！',
    guideStartBtn: '🎮 明晒！立即開波！',
    guideSteps: [
      {
        badge: 'STEP 1',
        title: '👆 按住滑動・瞄準大口拋投',
        body: '單擊食物唔會自動飛㗎！按住底部食物「向上滑動」或「向下拉彈弓」，睇住虛線拋物線射入張開嘅河馬大口！正中紅心仲有 PERFECT ×1.5 加成！',
      },
      {
        badge: 'STEP 2',
        title: '🍉 塞爆腮幫拍下巴・篤鼻孔整蠱',
        body: '連餵美食塞滿腮幫（最多4啖）再拍下巴即爆 MEGA GULP (×2.8)！拎住「!」陷阱佢會閃避——篤鼻孔引佢打乞嗤張口整蠱賺獎金，或滑入水池 (+50)！',
      },
      {
        badge: 'STEP 3',
        title: '💭 睇實心願氣泡・1mm豆芽大反轉',
        body: '平時餵 🌱1mm小豆芽 會激到佢飆血汗（連餵3粒即黑洞暴走）！但當頭頂出現「想減肥🌱」時餵豆芽即爆 +1000 神分！牙污糟咗餵 🪥牙刷 再連點河馬口刷牙加分！',
      },
      {
        badge: 'STEP 4',
        title: '🎬 導演大字報・開遮抹芒',
        body: '跟住「🎬 導演大字報」整蠱河馬同隔離田中／網紅賺獎金！甩尾警報撳「☂️ 開遮」，污芒用手指抹乾淨 (+30)！',
      },
    ],
    coachSwipeFood: '👆 按住食物向上滑動，瞄準大口拋入！',
    coachTossTrap: '⚠️ 陷阱！向左右滑入水池掉走 (+50)！',
    tapNeedDragHint: '👆 按住向上滑動先拋得出㗎！(唔會自動飛)',
    pondSafeBonus: '💦 掉走陷阱 +50!',
    pondMissFood: '💦 跌落水 MISS!',
    perfectHit: '🎯 神準 PERFECT ×1.5!',
    targetLabel: '目標',
    startVariety: '🎬 綜藝闖關模式',
    startEndless: '🔥 無盡血汗模式',
    startSandbox: '🧪 惡搞沙盒圖鑑',
    encyclopediaBtn: '📖 崩壞表情圖鑑',
    screenshotBtn: '📸 截圖抽卡發文',
    umbrellaBtn: '☂️ 開遮擋屎！',
    backToMenu: '↩ 返回主頁',
    nextStage: '▶ 下一關開錄！',
    retry: '↻ 再嚟一Take！',
    scoreLabel: '綜藝收視分',
    timeLabel: '倒數',
    satisfactionLabel: '飽足度',
    bloodSweatLabel: '血汗指數',
    cravingLabels: {
      big_food: '想食大份野！🍉',
      tiny_diet: '忽然想減肥！投1mm小芽！🌱',
      toothbrush: '攝牙罅呀！急需牙刷！🪥',
      any: '張大口咩都吞！',
    },
    stageTitles: {
      1: {
        name: '第1話：新人飼育員嘅早飯地獄',
        desc: '唔好再喂1mm小豆芽啦！睇住佢流血定流汗！',
      },
      2: {
        name: '第2話：網紅入侵！迴轉壽司投餵線',
        desc: '迴轉帶啟動！小心打卡手機同假西瓜氣球！',
      },
      3: {
        name: '第3話：全國直播・大胃王決賽',
        desc: '假閉嘴＋屁股直升機警報！準備好把遮擋住！',
      },
      4: {
        name: '最終回SP：全國收視100%傳說！鬼畜大決戰',
        desc: '超高速迴轉帶＋連環導演大字報＋最後12秒收視×1.5衝刺！',
      },
    },
    itemNames: {
      tiny_seed: '1mm小豆芽',
      watermelon: '冰涼大西瓜',
      cabbage: '爽脆椰菜',
      pumpkin: '日本大南瓜',
      wasabi: '核爆山葵',
      lemon: '超酸檸檬',
      toothbrush: '河馬大牙刷',
      smartphone: '6K讚打卡手機',
      rock: '動物園巨石',
      onigiri: '愛心三角飯糰',
      balloon: '西瓜紋氣球',
      golden_melon: '24K黃金哈密瓜',
    },
  },
  ja: {
    gameTitle: '爆笑！カバ太郎のエサやり劇場',
    subtitle: '1mmの豆苗 vs 1,800kgの血の汗・絶望バラエティ開幕！',
    goalBanner: '🎯 エサを指でスライドして大口へ投げ込め！「!」罠は左右の池へポイ捨て！',
    howToPlayBtn: '❓ 遊び方ガイド',
    guideTitle: '📺 30秒でわかる！カバ太郎の遊び方',
    guideSubtitle: '指一本でスライド投球！罠をかわして視聴率ノルマを達成せよ！',
    guideStartBtn: '🎮 バッチリ！収録スタート！',
    guideSteps: [
      {
        badge: 'STEP 1',
        title: '👆 長押しスライドで狙って投げろ！',
        body: 'タップだけでは飛ばないぞ！エサを押さえて「上にフリック」または「下に引っ張って」点線ガイドで大口を狙え！ど真ん中なら PERFECT ×1.5！',
      },
      {
        badge: 'STEP 2',
        title: '🍉 頬袋パンパン丸呑み＆鼻ツン罠コンボ',
        body: 'ご馳走を最大4個頬に詰めてアゴを叩くと MEGA GULP (×2.8)！「!」罠を持つと避けるが、鼻をつついてくしゃみ・大口を開けさせればドッキリ成功（池ポイ +50 もOK）！',
      },
      {
        badge: 'STEP 3',
        title: '💭 吹き出し注目！1mm豆苗の大逆転',
        body: '普段 🌱1mm豆苗 をやると血の汗MAXで暴走！でも「ダイエット中🌱」の時に投げれば +1000点の神対応！歯が汚れたら 🪥歯ブラシ 投入後に口を連打して磨け！',
      },
      {
        badge: 'STEP 4',
        title: '🎬 監督カンペ・傘＆画面拭き',
        body: '「🎬 カンペ指令」でカバ＆横の田中・配信者を巻き込め！尻尾は「☂️ 傘」、汚れは指で拭いて +30！',
      },
    ],
    coachSwipeFood: '👆 エサを押さえて上へスライドして投げよう！',
    coachTossTrap: '⚠️ 罠だ！左右の池へスライドして捨てろ (+50)！',
    tapNeedDragHint: '👆 タップでは飛びません！押さえて上へスライド！',
    pondSafeBonus: '💦 罠ポイ成功 +50!',
    pondMissFood: '💦 池ポチャ MISS!',
    perfectHit: '🎯 ど真ん中 PERFECT ×1.5!',
    targetLabel: '目標',
    startVariety: '🎬 バラエティ挑戦',
    startEndless: '🔥 無限・血の汗モード',
    startSandbox: '🧪 お遊び実験室',
    encyclopediaBtn: '📖 変顔図鑑',
    screenshotBtn: '📸 スクショ神回保存',
    umbrellaBtn: '☂️ 傘ガード！',
    backToMenu: '↩ タイトルへ',
    nextStage: '▶ 次の収録へ！',
    retry: '↻ もう一回テイク！',
    scoreLabel: '視聴率スコア',
    timeLabel: '残り時間',
    satisfactionLabel: '満腹度',
    bloodSweatLabel: '血の汗指数',
    cravingLabels: {
      big_food: 'デカい飯クレ！🍉',
      tiny_diet: '奇跡のダイエット中！1mm豆苗求ム！🌱',
      toothbrush: '歯に詰まった！歯ブラシ急募！🪥',
      any: '大口全開！何でも来い！',
    },
    stageTitles: {
      1: {
        name: '第1話：新人飼育員のモーニング地獄',
        desc: '1mm豆苗でカバ太郎を怒らせるな！血の汗ダラダラやぞ！',
      },
      2: {
        name: '第2話：インフルエンサー襲来！回転エサレーン',
        desc: '高速レーン稼働！SNSスマホとスイカ風船の罠に注意！',
      },
      3: {
        name: '第3話：全国生放送・大食い選手権決勝',
        desc: 'フェイント閉口＆尻尾プロペラ警報！傘を構えろ！',
      },
      4: {
        name: '最終回SP：全国視聴率100%伝説！鬼畜大決戦',
        desc: '爆速レーン＆連発カンペ＆ラスト12秒 ×1.5スパート！',
      },
    },
    itemNames: {
      tiny_seed: '1mm豆苗',
      watermelon: '特大スイカ',
      cabbage: 'シャキシャキキャベツ',
      pumpkin: 'ほくほくカボチャ',
      wasabi: '鬼盛りワサビ',
      lemon: '超すっぱレモン',
      toothbrush: 'カバ用デカ歯ブラシ',
      smartphone: '6Kいいねスマホ',
      rock: '園内のデカ岩',
      onigiri: '愛情おにぎり',
      balloon: 'スイカ柄風船',
      golden_melon: '24K黄金メロン',
    },
  },
  en: {
    gameTitle: 'FEED KABA-TARO!',
    subtitle: '1mm Tiny Seed vs 1,800kg Sweating-Blood Hippo Showdown',
    goalBanner: '🎯 Hold & flick food into Kaba-taro’s open mouth! Flick "!" traps sideways into the pond!',
    howToPlayBtn: '❓ How to Play',
    guideTitle: '📺 How to Play in 30 Seconds!',
    guideSubtitle: 'One-thumb slingshot toss! Dodge traps & hit the ratings goal!',
    guideStartBtn: '🎮 Got It! Start Show!',
    guideSteps: [
      {
        badge: 'STEP 1',
        title: '👆 Hold & Flick to Aim Your Throw',
        body: 'Tapping alone won’t auto-feed! Hold any food & swipe UP (or pull back like a slingshot) using the dotted arc into his open mouth. Center hits score PERFECT ×1.5!',
      },
      {
        badge: 'STEP 2',
        title: '🍉 Stuff Cheeks & Nostril-Poke Pranks',
        body: 'Feed treats to stuff his cheeks up to 4× & slap his chin for a MEGA GULP (×2.8)! Hold "!" pranks and he dodges—poke his nostrils so he gasps/sneezes open, or toss traps in the pond (+50)!',
      },
      {
        badge: 'STEP 3',
        title: '💭 Craving Bubbles & 1mm Seed Twist',
        body: 'Normally 🌱1mm Seed enrages his Blood-Sweat meter (3 in a row = Black-Hole rage!). BUT during "Diet Craving 🌱" it scores +1000! Dirty teeth? Toss 🪥Toothbrush & tap rapidly to scrub!',
      },
      {
        badge: 'STEP 4',
        title: '🎬 Director Cue Cards, Umbrella & Wipe',
        body: 'Follow "🎬 Cue Cards" to prank Kaba-taro & flanking NPCs for bonuses! Hit "☂️ Umbrella" on tail alerts & rub splatters clean (+30)!',
      },
    ],
    coachSwipeFood: '👆 Hold & swipe food UP into his open mouth!',
    coachTossTrap: '⚠️ Trap! Flick left/right into pond (+50)!',
    tapNeedDragHint: '👆 Hold & swipe UP to aim & throw!',
    pondSafeBonus: '💦 TRAP TOSSED +50!',
    pondMissFood: '💦 SPLASH MISS!',
    perfectHit: '🎯 BULLSEYE PERFECT ×1.5!',
    targetLabel: 'Goal',
    startVariety: '🎬 Variety Show Mode',
    startEndless: '🔥 Endless Blood-Sweat',
    startSandbox: '🧪 Sandbox Chaos Lab',
    encyclopediaBtn: '📖 Meme Face Dex',
    screenshotBtn: '📸 Export Viral Post',
    umbrellaBtn: '☂️ Umbrella!',
    backToMenu: '↩ Back to Menu',
    nextStage: '▶ Next Episode!',
    retry: '↻ One More Take!',
    scoreLabel: 'Ratings Score',
    timeLabel: 'Time',
    satisfactionLabel: 'Fullness',
    bloodSweatLabel: 'Blood-Sweat',
    cravingLabels: {
      big_food: 'CRAVING BIG FOOD! 🍉',
      tiny_diet: 'ON A DIET! Toss the 1mm Seed! 🌱',
      toothbrush: 'FOOD IN TEETH! Toothbrush! 🪥',
      any: 'MOUTH WIDE OPEN! Send it!',
    },
    stageTitles: {
      1: {
        name: 'Ep. 1: Rookie Zookeeper Breakfast Hell',
        desc: 'Stop tossing a 1mm sprout! Is he sweating blood?!',
      },
      2: {
        name: 'Ep. 2: Influencer Invasion Conveyor Belt',
        desc: 'Kaiten tray engaged! Watch out for 6K-like phones & fake melons!',
      },
      3: {
        name: 'Ep. 3: Live TV Championship Finale',
        desc: 'Fake-out jaws & tail helicopter alerts! Ready that umbrella!',
      },
      4: {
        name: 'FINALE SP: 100% Ratings Chaos Showdown',
        desc: 'Turbo belt, rapid Director cues & final 12s ×1.5 climax!',
      },
    },
    itemNames: {
      tiny_seed: '1mm Tiny Seed',
      watermelon: 'Juicy Watermelon',
      cabbage: 'Crisp Cabbage',
      pumpkin: 'Big Kabocha',
      wasabi: 'Nuclear Wasabi',
      lemon: 'Mega Sour Lemon',
      toothbrush: 'Zoo Toothbrush',
      smartphone: '6K-Like Phone',
      rock: 'Zoo Boulder',
      onigiri: 'Love Onigiri',
      balloon: 'Sus Melon Balloon',
      golden_melon: '24K Golden Melon',
    },
  },
};

const REACTIONS: Record<Language, Record<HippoMood, ReactionCopy>> = {
  zh: {
    idle: {
      title: '待機中',
      telop: '卡巴太郎：快啲掟嘢落嚟啦，本大爺肚餓！',
      sub: '體重 1,800kg・脾氣好似火山',
      mangaFx: 'ジーーー…',
      zookeeper: '「各位觀眾準備好未？千萬唔好亂餵奇怪嘢！」',
    },
    mouth_open: {
      title: '無底洞開張',
      telop: '大口已張開！瞄準個黑洞掉入去！',
      sub: '吞吐量：每秒一噸西瓜',
      mangaFx: 'ガバッ！！',
      zookeeper: '「趁佢張開大口快啲投餵啦！」',
    },
    fake_closed: {
      title: '假動作戲耍',
      telop: '嘿嘿！彈開咗！唔啱時候咪亂拋呀！',
      sub: '綜藝效果滿分・飼育員血壓上升',
      mangaFx: 'パタンッ！',
      zookeeper: '「喂！佢突然合埋個嘴陰我呀！」',
    },
    chewing_happy: {
      title: '極品享受',
      telop: '呢啖先似樣嘛！好食到塊面震晒！',
      sub: '血汗即時降溫・幸福感飆升',
      mangaFx: 'モグモグ♪',
      zookeeper: '「好彩呀！佢今日食得勁開心！」',
    },
    tiny_seed_stare: {
      title: '死亡斜視',
      telop: '太細粒啦！！你當我減肥呀？！',
      sub: '放大鏡搵先見到嘅 1mm 小豆芽',
      mangaFx: 'チーン…',
      zookeeper: '「喂！你係咪想俾佢用眼神處決呀？！」',
    },
    spicy_fire: {
      title: '火龍噴鼻',
      telop: '辣到噴火啦！！喂！呢個係血定汗呀？！',
      sub: '鼻孔雙噴射・防毒面具警告',
      mangaFx: 'ブフォーーッ！',
      zookeeper: '「救命呀！邊個偷換咗山葵入便當？！」',
    },
    sour_pucker: {
      title: '皺成梅乾',
      telop: '酸到成個河馬嘴縮入去變成米字！！',
      sub: '顔面神經即時失蹤',
      mangaFx: 'キュゥゥッ！',
      zookeeper: '「佢個嘴縮到細過顆檸檬核啦！」',
    },
    shoujo_sparkle: {
      title: '河馬界男神',
      telop: '牙白到閃盲眼！九十年代少女漫畫化！',
      sub: '齒縫清零・全場女生尖叫',
      mangaFx: 'キラキラ☆',
      zookeeper: '「點解一隻河馬刷完牙會突然咁靚仔？！」',
    },
    phone_burp: {
      title: '吞機社死',
      telop: '公關災難！開記者會鞠躬！',
      sub: '個肚仲幫人自動撳緊 6K 個讚',
      mangaFx: 'ピコーン！',
      zookeeper: '「快啲幫我搵返部手機！未Backup㗎！」',
    },
    rock_bonk: {
      title: '鋼鐵咬合',
      telop: '嘣——！！你掟嚿石頭想謀殺我啲門牙？！',
      sub: '假牙報銷・頭頂飛出小雞',
      mangaFx: 'ガツーン！！',
      zookeeper: '「動物園啲景觀石唔係攞嚟食㗎！！！」',
    },
    balloon_shock: {
      title: '假瓜爆擊',
      telop: '啪！！原來係西瓜紋氣球！嚇到魂魄飛走！',
      sub: '信任徹底破產・雙目圓睜',
      mangaFx: 'パーーーン！！',
      zookeeper: '「邊個咁無良將氣球畫成西瓜呀！」',
    },
    tail_propeller: {
      title: '屎雨警報',
      telop: '屁股直升機啟動！！快開把遮擋住呀！！',
      sub: '高速打格警告・無傘必死',
      mangaFx: 'ブオォォン！',
      zookeeper: '「全員避難！佢轉過身擰緊條尾啦！撳Space！」',
    },
    vacuum_inhale: {
      title: '黑洞暴走',
      telop: '血汗爆錶！卡巴太郎進入黑洞狂吸模式！',
      sub: '連柵欄同攝影師都差啲吸走！',
      mangaFx: 'ズゴゴゴゴ！！',
      zookeeper: '「你激嬲佢啦！快搵大西瓜塞住佢把口！」',
    },
  },
  ja: {
    idle: {
      title: '待機モード',
      telop: 'カバ太郎「腹減ったぞ！デカいメシ放り込め！」',
      sub: '体重1,800kg・機嫌は綱渡り',
      mangaFx: 'ジーーー…',
      zookeeper: '「変なものだけは投げないでくださいね！」',
    },
    mouth_open: {
      title: '大口スタンバイ',
      telop: 'ナイスアーン！この大口にぶち込め！',
      sub: 'スイカ丸飲み対応・受付中',
      mangaFx: 'ガバッ！！',
      zookeeper: '「今です！口が開いてるうちに投入！」',
    },
    fake_closed: {
      title: 'フェイント閉口',
      telop: 'ドヤッ！閉じてましたー！弾かれたー！',
      sub: 'バラエティの神が舞い降りた瞬間',
      mangaFx: 'パタンッ！',
      zookeeper: '「あーっ！ギリギリで閉めるの反則だろ！」',
    },
    chewing_happy: {
      title: '至福のモグモグ',
      telop: 'これやこれ！ほっぺた落ちるうまさやで！',
      sub: '血の汗クールダウン・ご機嫌回復',
      mangaFx: 'モグモグ♪',
      zookeeper: '「よかったぁ〜！最高に幸せそうな顔！」',
    },
    tiny_seed_stare: {
      title: '絶対零度ジト目',
      telop: 'ちっさ！！それ1mmやないかい！',
      sub: '虫眼鏡必須の豆苗・静かなるブチギレ',
      mangaFx: 'チーン…',
      zookeeper: '「おい！完全にナメられてるぞ！目が死んでる！」',
    },
    spicy_fire: {
      title: '鼻炎ジェット',
      telop: '辛ッッ！！血の汗ダラダラやぞ！',
      sub: '鼻の穴からダブル火炎放射',
      mangaFx: 'ブフォーーッ！',
      zookeeper: '「誰だワサビ混ぜたの！消防車呼べ！」',
    },
    sour_pucker: {
      title: '梅干し顔崩壊',
      telop: 'すっぱすぎて鼻が（＊）に吸い込まれた！！',
      sub: '顔面センターへ大集合',
      mangaFx: 'キュゥゥッ！',
      zookeeper: '「カバの顔ってそこまで縮むんですね…」',
    },
    shoujo_sparkle: {
      title: '90年代少女漫画',
      telop: '歯がキラッキラ！突然のイケメン覚醒！',
      sub: 'ローズの背景・全国が恋に落ちた',
      mangaFx: 'キラキラ☆',
      zookeeper: '「歯磨きだけで別のアニメになってますけど！？」',
    },
    phone_burp: {
      title: 'スマホ丸飲み事件',
      telop: 'SNS炎上不可避！謝罪会見じゃ！',
      sub: '胃袋から「いいね6K」が漏れている',
      mangaFx: 'ピコーン！',
      zookeeper: '「クラウドに保存してないのにーーッ！！」',
    },
    rock_bonk: {
      title: '奥歯粉砕ドッキリ',
      telop: 'ゴツッ！岩投げるとか殺意高すぎやろ！',
      sub: 'たんこぶ成長中・頭上にピヨピヨ',
      mangaFx: 'ガツーン！！',
      zookeeper: '「展示用の岩をエサにしないでください！」',
    },
    balloon_shock: {
      title: 'スイカ風船ドッキリ',
      telop: 'パーン！スイカちゃうんかい！心臓止まったわ！',
      sub: '飼育員への信頼度ゼロ達成',
      mangaFx: 'パーーーン！！',
      zookeeper: '「悪質すぎる偽装スイカきたーー！」',
    },
    tail_propeller: {
      title: '尻尾プロペラ警報',
      telop: '尻尾プロペラ警報！今すぐ傘を構えろ！',
      sub: '自主規制モザイク直前・緊急事態',
      mangaFx: 'ブオォォン！',
      zookeeper: '「お尻がこっち向いたぞ！全員Spaceキーで傘だ！」',
    },
    vacuum_inhale: {
      title: 'ブラックホール暴走',
      telop: '血の汗MAX！何でも吸い込む怒りの吸引機！',
      sub: 'カメラマンごと飲み込む勢い',
      mangaFx: 'ズゴゴゴゴ！！',
      zookeeper: '「やばい暴走した！早くメシで鎮めろ！」',
    },
  },
  en: {
    idle: {
      title: 'Waiting for Snacks',
      telop: 'Kaba-taro: Feed the beast already, mortal.',
      sub: '1,800kg of pure side-eye energy',
      mangaFx: 'STARE...',
      zookeeper: '"Keep it tasty! No weird pranks today, okay?"',
    },
    mouth_open: {
      title: 'Cavern Mode',
      telop: 'JAWS OPEN! YEET THE SNACKS RIGHT IN!',
      sub: 'Certified Watermelon Disposal Unit',
      mangaFx: 'CHOMP-READY!',
      zookeeper: '"Now! Aim straight for the giant pink void!"',
    },
    fake_closed: {
      title: 'Snout Fake-Out',
      telop: 'SIKE! Jaw slammed shut! BOING!',
      sub: 'Peak variety-show trolling',
      mangaFx: 'SLAM!',
      zookeeper: '"Whoa, he trolled us on live television!"',
    },
    chewing_happy: {
      title: 'Snack Nirvana',
      telop: 'OH YES! Cheeks wobbling at 120 RPM!',
      sub: 'Blood-sweat dropping, vibes immaculate',
      mangaFx: 'NOM NOM♪',
      zookeeper: '"Phew! That is one very happy water potato!"',
    },
    tiny_seed_stare: {
      title: 'Deadpan Side-Eye',
      telop: 'TOO TINY!! IS THIS FOR ANTS?!',
      sub: '1mm sprout detected under microscope',
      mangaFx: 'CHIN...',
      zookeeper: '"Bro… is he judging my entire bloodline right now?"',
    },
    spicy_fire: {
      title: 'Nostril Flamethrower',
      telop: 'TOO SPICY! Is that blood or sweat?!',
      sub: 'Dual turbo nostril burners engaged',
      mangaFx: 'WHOOOSH!',
      zookeeper: '"Who put nuclear wasabi in the lunchbox?!"',
    },
    sour_pucker: {
      title: 'Umeboshi Implosion',
      telop: 'SO SOUR HIS FACE COLLAPSED INTO (*)!!',
      sub: 'Snout vanished into another dimension',
      mangaFx: 'SCRUNCH!',
      zookeeper: '"Call a doctor, his nose just folded inside out!"',
    },
    shoujo_sparkle: {
      title: 'Shoujo Sparkle Glow-Up',
      telop: 'DAZZLING! 90s anime heartthrob mode ON!',
      sub: 'Fresh mint breath, zero veggies in tusks',
      mangaFx: 'KIRAKIRA☆',
      zookeeper: '"Why is brushing a hippo suddenly giving rom-com anime?!"',
    },
    phone_burp: {
      title: 'Viral Phone Gulp',
      telop: 'PR DISASTER! Press conference bow!',
      sub: 'Still auto-liking posts from his stomach (6K👍)',
      mangaFx: 'PING!',
      zookeeper: '"MY PHOTOS WEREN’T BACKED UP TO THE CLOUD!!"',
    },
    rock_bonk: {
      title: 'Dentist Nightmare',
      telop: 'BONK!! Did you just feed him a BOULDER?!',
      sub: 'Chipped dignity + spinning cartoon chicks',
      mangaFx: 'CLANG!!',
      zookeeper: '"THAT’S ZOO LANDSCAPING, NOT A MEATBALL!"',
    },
    balloon_shock: {
      title: 'Fake Melon Betrayal',
      telop: 'POP!! A disguised melon balloon! Trust issues!',
      sub: 'Pure jump-scare rubber chaos',
      mangaFx: 'KABOOM!',
      zookeeper: '"Top 10 zoo betrayals of all time right there!"',
    },
    tail_propeller: {
      title: 'Tail Helicopter Alert',
      telop: 'Tail Helicopter Incoming! Open the umbrella!',
      sub: 'Pixelated mud storm imminent',
      mangaFx: 'BRRRRRRT!',
      zookeeper: '"HE’S TURNING AROUND! HIT SPACE FOR THE UMBRELLA!"',
    },
    vacuum_inhale: {
      title: 'Black-Hole Meltdown',
      telop: 'BLOOD-SWEAT 100%! VORTEX INHALE ACTIVATED!',
      sub: 'Hiding behind the railing won’t save you',
      mangaFx: 'SUUUUUCK!!',
      zookeeper: '"We pushed him too far! Toss a melon STAT!"',
    },
  },
};

export function getUiText(lang: Language): UiText {
  return UI_TEXT[lang] ?? UI_TEXT.zh;
}

export function getReactionCopy(
  lang: Language,
  mood: HippoMood,
  context?: { tinySeedStreak?: number; isDietBonus?: boolean }
): ReactionCopy {
  const safeLang: Language = lang in REACTIONS ? lang : 'zh';
  const base = REACTIONS[safeLang][mood] ?? REACTIONS[safeLang].idle;

  // God-tier diet bonus supersedes standard tiny-seed or sparkle copy!
  if (context?.isDietBonus) {
    if (safeLang === 'zh') {
      return {
        title: '減肥之神降臨',
        telop: '神操作！！卡巴太郎正減肥・＋1000分！！',
        sub: '全場掌聲雷動・血汗瞬間蒸發！',
        mangaFx: '神ダイエット!!',
        zookeeper: '「竟然估中佢今日想食 1mm 小豆芽輕食餐？！」',
      };
    }
    if (safeLang === 'ja') {
      return {
        title: '神ダイエット達成',
        telop: '神回キター！まさに求めてた1mm豆苗！＋1000点！',
        sub: '血の汗クールダウン・視聴率爆上がり！',
        mangaFx: '神コンボ!!',
        zookeeper: '「嘘だろ！？ダイエット中に豆苗ぶっ刺さった！」',
      };
    }
    return {
      title: 'God-Tier Diet Bonus',
      telop: 'CLUTCH DIET PLAY! +1000 PTS!!',
      sub: 'The 1mm sprout actually hit different!',
      mangaFx: 'LEGENDARY!!',
      zookeeper: '"No way! He ACTUALLY wanted the microscopic diet snack!"',
    };
  }

  // Escalating deadpan rage on consecutive tiny_seed throws
  if (mood === 'tiny_seed_stare') {
    const streak = context?.tinySeedStreak ?? 1;
    if (streak >= 3) {
      if (safeLang === 'zh') {
        return {
          title: '理智斷線 (x3)',
          telop: '連續三粒 1mm？！本大爺要吸爆成個動物園！！',
          sub: '血汗狂噴 100%・黑洞警報拉響',
          mangaFx: 'ブチギレMAX!!',
          zookeeper: '「完蛋啦！！第三粒豆芽！快逃呀！！！」',
        };
      }
      if (safeLang === 'ja') {
        return {
          title: '理性崩壊 (3連発)',
          telop: '3連続1mmは許さん！！全部吸い込んでやる！！',
          sub: '血の汗100%突破・掃除機モード強制発動',
          mangaFx: 'ブチギレMAX!!',
          zookeeper: '「終わった…3粒目でついにラスボス化したぞ！！」',
        };
      }
      return {
        title: 'Pure Rage (3x Streak)',
        telop: 'THREE 1mm SEEDS?! ENGAGING BLACK-HOLE MOUTH!!',
        sub: 'Blood-sweat maxed at 100% — run!',
        mangaFx: 'OVERLOAD!!',
        zookeeper: '"You gave him THREE sprouts?! Call the national guard!"',
      };
    }
    if (streak === 2) {
      if (safeLang === 'zh') {
        return {
          title: '再挑釁 (x2)',
          telop: '又係 1mm？！喂！呢個係血定汗呀？！',
          sub: '額頭青筋暴現・下次必爆走！',
          mangaFx: 'ピキィッ！',
          zookeeper: '「你再掟多一粒佢真係會吞埋你㗎！」',
        };
      }
      if (safeLang === 'ja') {
        return {
          title: '追い豆苗 (2連発)',
          telop: 'また1mmかよ！！なめとんのかワレ！！',
          sub: '血の汗ダラダラ加速・次で爆発するぞ！',
          mangaFx: 'ピキィッ！',
          zookeeper: '「ちょっと！次やったらマジで放送事故になるぞ！」',
        };
      }
      return {
        title: 'Double Disrespect (2x)',
        telop: 'ANOTHER 1mm SEED?! You think this is funny?!',
        sub: 'One more and he inhales the camera crew',
        mangaFx: 'TWITCH!',
        zookeeper: '"Bro stop! His forehead is literally sweating blood!"',
      };
    }
  }

  return base;
}

const ENCYCLOPEDIA_META: Record<
  Language,
  Array<{ mood: HippoMood; badge: string; name: string; description: string; hint: string }>
> = {
  zh: [
    {
      mood: 'idle',
      badge: '#01 N',
      name: '呆萌待機臉',
      description: '趴喺棕色鐵欄度流晒口水等開餐，睇落好乖其實勁計較份量。',
      hint: '進入遊戲主畫面即可解鎖！',
    },
    {
      mood: 'mouth_open',
      badge: '#02 N',
      name: '無底洞大口',
      description: '粉紅色喉嚨完全敞開，彷彿隨時可以將成個街市吞落肚。',
      hint: '喺佢準備好時等佢自動張開個嘴。',
    },
    {
      mood: 'fake_closed',
      badge: '#03 R',
      name: '陰險假閉嘴',
      description: '睇準你出手嘅一瞬間啪一聲合埋嘴，再送你一個得戚冷笑。',
      hint: '喺第2或第3關投餵，睇準佢假動作彈開食物！',
    },
    {
      mood: 'chewing_happy',
      badge: '#04 N',
      name: '滿足震震腮',
      description: '咬住大西瓜同南瓜嗰陣塊面震到似布甸，全場幸福感滿瀉。',
      hint: '餵西瓜、椰菜、南瓜或者愛心飯糰！',
    },
    {
      mood: 'tiny_seed_stare',
      badge: '#05 SR',
      name: '1mm 死亡斜視',
      description: '原圖神還原！「Tiny Seed For My Hippo」——眼神充滿咗對人類文明嘅質疑。',
      hint: '夠膽就將 1mm 小豆芽掉入佢嘴度！',
    },
    {
      mood: 'spicy_fire',
      badge: '#06 SR',
      name: '雙噴火鼻孔',
      description: '辣到成塊面紅過熟番茄，血汗狂飆，兩個鼻孔變成噴射引擎。',
      hint: '掟一嚿核爆山葵入佢嘴度試下？',
    },
    {
      mood: 'sour_pucker',
      badge: '#07 R',
      name: '縮水梅乾嘴',
      description: '成個河馬鼻嘴突然向內摺疊成「＊」字型，連眼珠都轉到打結。',
      hint: '投餵超酸檸檬即可欣賞！',
    },
    {
      mood: 'shoujo_sparkle',
      badge: '#08 SSR',
      name: '河馬界男神',
      description: '一刷乾淨門牙就即刻變身九十年代少女漫畫主角，全場玫瑰花亂飛。',
      hint: '食完瓜菜卡牙罅後，快啲掟河馬大牙刷幫佢刷牙！',
    },
    {
      mood: 'phone_burp',
      badge: '#09 SSR',
      name: '6K讚吞機男',
      description: '誤吞網紅打卡手機，打嗝都會噴出「👍 6K」同心心氣泡，準備開記者會鞠躬！',
      hint: '唔小心將 6K讚打卡手機掉入佢嘴入面。',
    },
    {
      mood: 'rock_bonk',
      badge: '#10 R',
      name: '鋼鐵撞崩頭',
      description: '硬撼動物園巨石，頭頂生出漫畫大肉瘤同埋旋轉小雞。',
      hint: '掟嚿動物園巨石挑戰佢嘅牙齒硬度！',
    },
    {
      mood: 'balloon_shock',
      badge: '#11 SR',
      name: '爆瓜嚇到彈',
      description: '以為係靚西瓜點知「啪」一聲爆出彩紙！信任程度即時歸零。',
      hint: '將偽裝嘅西瓜紋氣球餵入佢大口。',
    },
    {
      mood: 'tail_propeller',
      badge: '#12 SSR',
      name: '屁股直升機',
      description: '傳說中嘅終極大招！180度轉身起動高速旋轉尾巴，全員急需打格仔！',
      hint: '等待關卡倒數觸發「屁股直升機警報」！',
    },
    {
      mood: 'vacuum_inhale',
      badge: '#13 UR',
      name: '血汗黑洞暴走',
      description: '血汗指數爆衝 100%！卡巴太郎進入狂暴吸塵機模式，連柵欄都震緊！',
      hint: '連續餵 3 次 1mm 小豆芽（非減肥模式）或者谷爆血汗條！',
    },
  ],
  ja: [
    {
      mood: 'idle',
      badge: '#01 N',
      name: 'のんびり待機顔',
      description: '茶色い柵に顎を乗せてエサ待ち中。穏やかそうに見えて実はガチ食い勢。',
      hint: 'タイトル画面や待機中に見られる基本の姿。',
    },
    {
      mood: 'mouth_open',
      badge: '#02 N',
      name: '奈落の大口',
      description: 'ピンク色の巨大な喉が全開。吸い込まれそうな安心と恐怖の投入口。',
      hint: 'カバ太郎が口を大きく開けたタイミングを待とう。',
    },
    {
      mood: 'fake_closed',
      badge: '#03 R',
      name: 'ドヤ顔フェイント',
      description: '投げた瞬間にパタンと閉じてニヤリ。バラエティ番組の鉄板ハプニング。',
      hint: 'ステージ2〜3でフェイント閉口に弾かれよう！',
    },
    {
      mood: 'chewing_happy',
      badge: '#04 N',
      name: 'ぷるぷる至福顔',
      description: '大好物のスイカやカボチャを頬張り、血の汗もスッと引くご満悦タイム。',
      hint: 'スイカ・キャベツ・カボチャ・おにぎりを与えよう！',
    },
    {
      mood: 'tiny_seed_stare',
      badge: '#05 SR',
      name: '1mm絶望のジト目',
      description: '元ネタ完全再現！「それ1mmやないかい！」と人類を静かに裁く横目。',
      hint: '勇気を出して「1mm豆苗」を口に放り込め！',
    },
    {
      mood: 'spicy_fire',
      badge: '#06 SR',
      name: '鼻炎ジェット噴射',
      description: '真っ赤な顔で両鼻から豪快に炎を噴射。血の汗もドバドバ大放出！',
      hint: '禁断の「鬼盛りワサビ」を食べさせてみよう。',
    },
    {
      mood: 'sour_pucker',
      badge: '#07 R',
      name: '梅干し（＊）崩壊',
      description: 'デカい鼻面が中央にギュッと縮み、うずまき目で震え上がる衝撃の変顔。',
      hint: '「超すっぱレモン」を命中させる！',
    },
    {
      mood: 'shoujo_sparkle',
      badge: '#08 SSR',
      name: '90年代イケメン覚醒',
      description: '歯をピカピカに磨いた瞬間、薔薇の花が舞う少女漫画ヒーローへ強制変身。',
      hint: 'カボチャ等の後や普段に「カバ用デカ歯ブラシ」を使おう！',
    },
    {
      mood: 'phone_burp',
      badge: '#09 SSR',
      name: '6Kいいね丸飲み',
      description: 'スマホを丸飲みしてゲップから「👍6K」が溢れ出す炎上確定モーメント。',
      hint: 'うっかり「6Kいいねスマホ」を飲み込ませてみよう。',
    },
    {
      mood: 'rock_bonk',
      badge: '#10 R',
      name: 'たんこぶ大惨事',
      description: '岩をガツッと噛んでしまい、ピヨピヨとたんこぶが出現する定番ギャグ顔。',
      hint: '「園内のデカ岩」を投げ込むと発動！',
    },
    {
      mood: 'balloon_shock',
      badge: '#11 SR',
      name: '偽スイカ大爆発',
      description: 'スイカと信じて噛んだらパーン！紙吹雪と絶望に包まれるドッキリ被害顔。',
      hint: '紛れ込んだ「スイカ柄風船」を食べさせる。',
    },
    {
      mood: 'tail_propeller',
      badge: '#12 SSR',
      name: '尻尾プロペラ旋風',
      description: 'くるりと180度ターンして尻尾が高速回転！モザイク必須の大惨事寸前！',
      hint: 'ステージ中の「尻尾プロペラ警報」発生時に観察しよう！',
    },
    {
      mood: 'vacuum_inhale',
      badge: '#13 UR',
      name: '血の汗ブラックホール',
      description: '怒りの血の汗100%！カメラも柵も全部飲み込みそうな最終暴走形態。',
      hint: 'ダイエット時以外に「1mm豆苗」を3連続で投げるか血の汗MAX！',
    },
  ],
  en: [
    {
      mood: 'idle',
      badge: '#01 N',
      name: 'Chill Railing Stare',
      description: 'Resting that massive wet snout over the brown zoo pipe, waiting for tribute.',
      hint: 'Unlocked automatically on the main screen.',
    },
    {
      mood: 'mouth_open',
      badge: '#02 N',
      name: 'The Pink Abyss',
      description: 'A heroic hippo gape ready to swallow melons, pride, and camera lenses.',
      hint: 'Wait for Kaba-taro to open wide during feeding.',
    },
    {
      mood: 'fake_closed',
      badge: '#03 R',
      name: 'Smug Fake-Out',
      description: 'Slams his jaw shut right before your throw lands and smirks like a villain.',
      hint: 'Bounce food off his closed snout in Stage 2 or 3!',
    },
    {
      mood: 'chewing_happy',
      badge: '#04 N',
      name: 'Blissful Cheek Jiggle',
      description: 'Pure chonky serenity while demolishing melons, pumpkins, and cozy onigiri.',
      hint: 'Feed Watermelon, Cabbage, Pumpkin, or Onigiri!',
    },
    {
      mood: 'tiny_seed_stare',
      badge: '#05 SR',
      name: '1mm Deadpan Side-Eye',
      description: 'The legendary meme incarnate: silently roasting your microscopic sprout.',
      hint: 'Dare to toss the 1mm Tiny Seed into his mouth!',
    },
    {
      mood: 'spicy_fire',
      badge: '#06 SR',
      name: 'Turbo Flame Nostrils',
      description: 'Red-faced, sweating blood, and launching twin jets of fiery regret.',
      hint: 'Sneak a scoop of Nuclear Wasabi past his jaws.',
    },
    {
      mood: 'sour_pucker',
      badge: '#07 R',
      name: 'Starfish Umeboshi Face',
      description: 'His whole enormous snout folds inward into a trembling citrus wrinkle.',
      hint: 'Toss a Mega Sour Lemon straight in!',
    },
    {
      mood: 'shoujo_sparkle',
      badge: '#08 SSR',
      name: '90s Anime Heartthrob',
      description: 'Sparkling eyes, rose petals, and diamond tusks after a glorious scrub.',
      hint: 'Use the Zoo Toothbrush (or grab a Golden Melon)!',
    },
    {
      mood: 'phone_burp',
      badge: '#09 SSR',
      name: '6K-Like Phone Gulp',
      description: 'Oops! He swallowed an influencer phone and now burps out viral hearts.',
      hint: 'Feed him the 6K-Like Smartphone trap.',
    },
    {
      mood: 'rock_bonk',
      badge: '#10 R',
      name: 'Cartoon Boulder Bonk',
      description: 'Instant jaw regret with a giant swelling bump and orbiting birds.',
      hint: 'Drop a heavy Zoo Boulder onto his teeth!',
    },
    {
      mood: 'balloon_shock',
      badge: '#11 SR',
      name: 'Balloon Betrayal',
      description: 'Expected juicy watermelon. Got rubber shrapnel and emotional damage.',
      hint: 'Trick him with the Sus Melon Balloon!',
    },
    {
      mood: 'tail_propeller',
      badge: '#12 SSR',
      name: 'Tail Helicopter Hazard',
      description: '180-degree spin! Propeller tail roaring at red-alert RPMs!',
      hint: 'Survive a Tail Helicopter countdown hazard!',
    },
    {
      mood: 'vacuum_inhale',
      badge: '#13 UR',
      name: 'Blood-Sweat Vortex',
      description: '100% fury! Turns his mouth into a screaming black hole aimed at the zoo.',
      hint: 'Feed 3 Tiny Seeds in a row (off-diet) or max Blood-Sweat!',
    },
  ],
};

export function getEncyclopediaMeta(
  lang: Language
): Array<{
  mood: HippoMood;
  badge: string;
  name: string;
  description: string;
  hint: string;
}> {
  return ENCYCLOPEDIA_META[lang] ?? ENCYCLOPEDIA_META.zh;
}

export type GagVoiceEvent =
  | 'tiny_seed'
  | 'diet_bonus'
  | 'mega_gulp'
  | 'overstuff_spit'
  | 'sneeze'
  | 'spicy_fire'
  | 'sour_pucker'
  | 'prank_hit'
  | 'tail_alert'
  | 'screen_dirty'
  | 'screen_clean'
  | 'mission_new'
  | 'mission_clear'
  | 'npc_hit'
  | 'harisen_save'
  | 'climax_rush'
  | 'costume_equip';

const GAG_VOICE_LINES: Record<Language, Record<GagVoiceEvent, string>> = {
  zh: {
    tiny_seed: '太細粒啦喂！',
    diet_bonus: '減肥神對應！',
    mega_gulp: '一啖吞晒爽呀！',
    overstuff_spit: '塞爆嘴噴晒出嚟啦！',
    sneeze: '乞嗤！抹芒啦！',
    spicy_fire: '好辣呀噴火啦！',
    sour_pucker: '酸到縮埋一舊！',
    prank_hit: '整蠱大成功！',
    tail_alert: '快啲開遮擋屎呀！',
    screen_dirty: '抹乾淨個芒啦！',
    screen_clean: '乾淨晒！',
    mission_new: '導演舉牌啦！快做！',
    mission_clear: '收視爆燈！導演滿意！',
    npc_hit: '誤中副車爆笑！',
    harisen_save: '凌空一扇神救球！',
    climax_rush: '最後十二秒衝收視！',
    costume_equip: '換新衫型到爆！',
  },
  ja: {
    tiny_seed: 'ちっさ！！',
    diet_bonus: 'ダイエット神対応！',
    mega_gulp: '丸呑み最高！',
    overstuff_spit: '詰めすぎ噴射ァ！',
    sneeze: 'ハクション！',
    spicy_fire: '辛っらぁー！！',
    sour_pucker: 'すっぱーい！',
    prank_hit: 'ドッキリ大成功！',
    tail_alert: '尻尾くるぞ傘ァ！',
    screen_dirty: '画面拭けー！',
    screen_clean: 'ピッカピカ！',
    mission_new: 'カンペ来たぞ！やれ！',
    mission_clear: '視聴率爆発！神回や！',
    npc_hit: '流れ弾直撃やないかい！',
    harisen_save: 'ナイスハリセン打ち返し！',
    climax_rush: 'ラスト12秒！視聴率1.5倍！',
    costume_equip: 'お着替えバッチリ！',
  },
  en: {
    tiny_seed: 'Way too tiny!!',
    diet_bonus: 'Diet god move!',
    mega_gulp: 'Mega gulp!!',
    overstuff_spit: 'Cheek explosion!!',
    sneeze: 'Achoo!! Wipe it!',
    spicy_fire: 'Spicy fire!!',
    sour_pucker: 'So sour!!',
    prank_hit: 'Prank jackpot!!',
    tail_alert: 'Umbrella now!!',
    screen_dirty: 'Wipe your screen!',
    screen_clean: 'Squeaky clean!',
    mission_new: 'Director cue! Do it!',
    mission_clear: 'Ratings jackpot!!',
    npc_hit: 'Collateral bonk!!',
    harisen_save: 'Mid-air fan smash!',
    climax_rush: 'Final twelve seconds! Go!',
    costume_equip: 'Fresh drip equipped!',
  },
};

export function getGagVoiceLine(lang: Language, event: GagVoiceEvent): string {
  const table = GAG_VOICE_LINES[lang] ?? GAG_VOICE_LINES.zh;
  return table[event] ?? GAG_VOICE_LINES.zh[event];
}

export interface DirectorMissionCopy {
  badge: string;
  title: string;
  instruction: string;
  clearShout: string;
}

const DIRECTOR_MISSIONS: Record<
  Language,
  Record<DirectorMissionKind, DirectorMissionCopy>
> = {
  zh: {
    burn_tanaka_wig: {
      badge: '🎬 急急如律令',
      title: '燒飛田中假髮！',
      instruction: '餵「核爆山葵」噴火燒甩佢！',
      clearShout: '田中地中海出土！收視爆！',
    },
    feed_influencer_phone: {
      badge: '🎬 炎上企劃',
      title: '整喊網紅直播！',
      instruction: '餵「6K讚手機」激到佢喊！',
      clearShout: '網紅爆喊99.9K！公關災難！',
    },
    stuff_cheek_gulp: {
      badge: '🎬 大胃挑戰',
      title: '塞爆腮拍下巴！',
      instruction: '連塞2啖美食再拍下巴大吞！',
      clearShout: '一啖吞晒！全場拍爛手掌！',
    },
    sneeze_blast_npc: {
      badge: '🎬 綜藝整蠱',
      title: '乞嗤吹飛田中！',
      instruction: '連篤兩下鼻孔噴飛飼育員！',
      clearShout: '雙連乞嗤吹反田中！神回！',
    },
    tiny_seed_rage: {
      badge: '🎬 死亡冷場',
      title: '1mm爆射打燈！',
      instruction: '餵「1mm小豆芽」射爆補光燈！',
      clearShout: '空氣突然安靜！電成爆炸頭！',
    },
    pelt_bystander: {
      badge: '🎬 誤中副車',
      title: '掟中隔離觀眾！',
      instruction: '任何道具直接掟落田中或網紅！',
      clearShout: '正中紅心！無辜躺槍爆笑！',
    },
    sour_lemon_face: {
      badge: '🎬 顏藝考驗',
      title: '超酸梅乾崩壞！',
      instruction: '餵「超酸檸檬」縮成米字嘴！',
      clearShout: '面容扭曲！表情包誕生！',
    },
    sparkle_dentist: {
      badge: '🎬 偶像覺醒',
      title: '閃盲眼少女漫！',
      instruction: '餵「河馬大牙刷」變身男神！',
      clearShout: '河馬界男神降臨！尖叫聲！',
    },
  },
  ja: {
    burn_tanaka_wig: {
      badge: '🎬 緊急カンペ',
      title: '田中のヅラ燃やせ！',
      instruction: '「鬼盛りワサビ」で火炎噴射！',
      clearShout: 'ツルピカ発覚！視聴率爆伸び！',
    },
    feed_influencer_phone: {
      badge: '🎬 炎上ドッキリ',
      title: '配信者を泣かせろ！',
      instruction: '「6Kスマホ」丸飲みで号泣！',
      clearShout: '同接99.9K突破！大炎上や！',
    },
    stuff_cheek_gulp: {
      badge: '🎬 大食い指令',
      title: '頬パン丸呑みせよ！',
      instruction: '2個以上詰めてアゴ叩け！',
      clearShout: '豪快丸呑み！神回キター！',
    },
    sneeze_blast_npc: {
      badge: '🎬 強風ギャグ',
      title: 'くしゃみで吹き飛ばせ！',
      instruction: '鼻の穴2連打で田中ズコーッ！',
      clearShout: '田中大回転！最高やないかい！',
    },
    tiny_seed_rage: {
      badge: '🎬 放送事故級',
      title: '1mmで照明狙撃！',
      instruction: '「1mm豆苗」でリング破壊！',
      clearShout: '静寂からのアフロ爆発！草！',
    },
    pelt_bystander: {
      badge: '🎬 流れ弾指令',
      title: 'ギャラリー直撃！',
      instruction: '何でもいいから田中か配信者へ！',
      clearShout: 'とばっちり直撃！ドッカーン！',
    },
    sour_lemon_face: {
      badge: '🎬 変顔指令',
      title: '梅干し（＊）顔！',
      instruction: '「超すっぱレモン」で顔面縮小！',
      clearShout: '芸術的な梅干し顔やで！',
    },
    sparkle_dentist: {
      badge: '🎬 イケメン化',
      title: 'キラキラ覚醒せよ！',
      instruction: '「デカ歯ブラシ」で少女漫画化！',
      clearShout: '誰やねんこの美男子カバ！',
    },
  },
  en: {
    burn_tanaka_wig: {
      badge: '🎬 LIVE CUE',
      title: 'Torch Tanaka’s Wig!',
      instruction: 'Feed Wasabi to burn his toupee!',
      clearShout: 'BALD REVEAL! Ratings explode!',
    },
    feed_influencer_phone: {
      badge: '🎬 DRAMA CUE',
      title: 'Make Streamer Cry!',
      instruction: 'Feed 6K Phone to hijack her live!',
      clearShout: '99.9K viewers! Instant chaos!',
    },
    stuff_cheek_gulp: {
      badge: '🎬 STUNT CUE',
      title: 'Stuff & Slap Gulp!',
      instruction: 'Stuff 2+ foods, then slap chin!',
      clearShout: 'MEGA GULP! Studio goes wild!',
    },
    sneeze_blast_npc: {
      badge: '🎬 PRANK CUE',
      title: 'Sneeze-Blast Tanaka!',
      instruction: 'Double-poke nostrils to launch him!',
      clearShout: 'Yeeted by a hippo sneeze!',
    },
    tiny_seed_rage: {
      badge: '🎬 CRINGE CUE',
      title: '1mm Seed Snipe!',
      instruction: 'Feed 1mm Seed to zap her ring light!',
      clearShout: 'Dead silence + afro boom!',
    },
    pelt_bystander: {
      badge: '🎬 CHAOS CUE',
      title: 'Hit a Bystander!',
      instruction: 'Yeet ANY item at Tanaka or 6K-Chan!',
      clearShout: 'Collateral bonk! Peak TV!',
    },
    sour_lemon_face: {
      badge: '🎬 FACE CUE',
      title: 'Sour Pucker Face!',
      instruction: 'Feed Lemon for (*) implosion!',
      clearShout: 'New meme face unlocked!',
    },
    sparkle_dentist: {
      badge: '🎬 GLOW-UP CUE',
      title: 'Anime Sparkle Time!',
      instruction: 'Feed Toothbrush for 90s glow-up!',
      clearShout: 'Too handsome for this zoo!',
    },
  },
};

export function getDirectorMissionCopy(
  lang: Language,
  kind: DirectorMissionKind
): DirectorMissionCopy {
  const table = DIRECTOR_MISSIONS[lang] ?? DIRECTOR_MISSIONS.zh;
  return table[kind] ?? DIRECTOR_MISSIONS.zh[kind];
}

const TANAKA_SPEECH: Record<Language, Record<TanakaPose, string>> = {
  zh: {
    idle: '今日千祈咪搞嘢…',
    wig_burned: '我個假髮呀！！',
    sneeze_blown: '吹到反肚啦！',
    bonked: '邊個掟我呀！',
    mud_splashed: '又中屎雨呀…',
    cheering: '收視爆燈啦！',
  },
  ja: {
    idle: '今日は平和にね…',
    wig_burned: 'ワシのヅラがぁ！',
    sneeze_blown: 'ズコーッ！！',
    bonked: '誰や投げたの！',
    mud_splashed: 'また泥まみれ…',
    cheering: '視聴率爆伸び！',
  },
  en: {
    idle: 'Keep it calm...',
    wig_burned: 'MY TOUPEE!!',
    sneeze_blown: 'I AM AIRBORNE!',
    bonked: 'OW! Wrong target!',
    mud_splashed: 'Not again...',
    cheering: 'Ratings gold!',
  },
};

const INFLUENCER_SPEECH: Record<Language, Record<InfluencerPose, string>> = {
  zh: {
    idle: '記得俾個讚呀♪',
    phone_stolen: '還返我手機呀！',
    seed_sniped: '我個頭爆咗！',
    bonked: '唔好打頭啦！',
    mud_splashed: '要被黃標啦！',
    viral_hype: '破十萬訂閱啦！',
  },
  ja: {
    idle: 'いいね押してね♪',
    phone_stolen: 'スマホ返してー！',
    seed_sniped: '髪ボンバーやん！',
    bonked: '顔はやめてー！',
    mud_splashed: 'BANされちゃう！',
    viral_hype: '神回バズり中！',
  },
  en: {
    idle: 'Drop a like♪',
    phone_stolen: 'MY PHONE!! 😭',
    seed_sniped: 'MY RING LIGHT!',
    bonked: 'Watch the face!',
    mud_splashed: 'DEMONETIZED!',
    viral_hype: 'GOING VIRAL!!',
  },
};

export function getBystanderSpeech(
  lang: Language,
  npc: NpcId,
  pose: TanakaPose | InfluencerPose
): string {
  const safeLang: Language = lang in TANAKA_SPEECH ? lang : 'zh';
  if (npc === 'tanaka') {
    const table = TANAKA_SPEECH[safeLang];
    return table[pose as TanakaPose] ?? table.idle;
  }
  const table = INFLUENCER_SPEECH[safeLang];
  return table[pose as InfluencerPose] ?? table.idle;
}

const DIRECTOR_CARD_TAG: Record<Language, string> = {
  zh: '🎬 導演指定!',
  ja: '🎬 カンペ指定!',
  en: '🎬 CUE ITEM!',
};

export function getDirectorCardTag(lang: Language): string {
  return DIRECTOR_CARD_TAG[lang] ?? DIRECTOR_CARD_TAG.zh;
}

export interface CostumeMeta {
  id: CostumeId;
  price: number;
  icon: string;
  name: string;
  desc: string;
}

const COSTUME_CATALOG: Record<Language, readonly CostumeMeta[]> = {
  zh: [
    {
      id: 'none',
      price: 0,
      icon: '🦛',
      name: '素顏河馬仔',
      desc: '原汁原味 1,800kg 血汗本色，最純粹嘅死魚眼。',
    },
    {
      id: 'school_cap',
      price: 250,
      icon: '🧢',
      name: '幼稚園小黃帽',
      desc: '扮純真乖學生？轉頭照樣一啖吞晒你部手機！',
    },
    {
      id: 'chonmage',
      price: 450,
      icon: '⚔️',
      name: '江戶武士髮髻',
      desc: '剃青月代配反摺髮髻，肯定穩過田中個假髮！',
    },
    {
      id: 'maid_headband',
      price: 650,
      icon: '🎀',
      name: '秋葉原女僕頭飾',
      desc: '蕾絲頭帶配心形鈴鐺，「主人今日唔准餵 1mm！」',
    },
    {
      id: 'gold_chain',
      price: 900,
      icon: '😎',
      name: '暴發戶粗金鏈黑超',
      desc: '24K 巨型 1800KG 金牌配黑超，血汗都變金色！',
    },
    {
      id: 'king_crown',
      price: 1400,
      icon: '👑',
      name: '收視100%大魔王冠',
      desc: '紅絲絨寶石王冠配貂毛領，全員跪住投餵大西瓜！',
    },
  ],
  ja: [
    {
      id: 'none',
      price: 0,
      icon: '🦛',
      name: 'すっぴんカバ',
      desc: '飾り気ゼロ！1,800kgの血の汗そのまま素顔モード。',
    },
    {
      id: 'school_cap',
      price: 250,
      icon: '🧢',
      name: '幼稚園の黄色帽',
      desc: 'チューリップ名札つき！無邪気な顔してスマホ丸呑み。',
    },
    {
      id: 'chonmage',
      price: 450,
      icon: '⚔️',
      name: '江戸のちょんまげ',
      desc: '月代ツルピカ殿様ヘア！田中のヅラより10倍ズレない。',
    },
    {
      id: 'maid_headband',
      price: 650,
      icon: '🎀',
      name: '秋葉原メイドカチューシャ',
      desc: 'フリル＆鈴チョーカー完備！「お帰りなさい、スイカ！」',
    },
    {
      id: 'gold_chain',
      price: 900,
      icon: '😎',
      name: '成金チェーン＆グラサン',
      desc: '1800KG純金メダル＆黒グラサン！血の汗もバブリー！',
    },
    {
      id: 'king_crown',
      price: 1400,
      icon: '👑',
      name: '視聴率100%大王冠',
      desc: '宝石ギラギラ＆モコモコ襟！全飼育員がひれ伏す王者！',
    },
  ],
  en: [
    {
      id: 'none',
      price: 0,
      icon: '🦛',
      name: 'Classic Hippo',
      desc: 'All-natural 1,800kg water potato with raw side-eye energy.',
    },
    {
      id: 'school_cap',
      price: 250,
      icon: '🧢',
      name: 'Kindergarten Cap',
      desc: 'Cute yellow sunhat & name tag. Still chomps like a truck.',
    },
    {
      id: 'chonmage',
      price: 450,
      icon: '⚔️',
      name: 'Samurai Chonmage',
      desc: 'Glossy Edo topknot. Way sturdier than Tanaka’s toupee.',
    },
    {
      id: 'maid_headband',
      price: 650,
      icon: '🎀',
      name: 'Maid Headband',
      desc: 'Frilly lace & bell choker. "Welcome home, master—got melons?"',
    },
    {
      id: 'gold_chain',
      price: 900,
      icon: '😎',
      name: 'Bling Chain & Shades',
      desc: 'Chunky 1800KG medallion + shades. Certified zoo boss drip.',
    },
    {
      id: 'king_crown',
      price: 1400,
      icon: '👑',
      name: '100% Ratings Crown',
      desc: 'Jewel-studded velvet crown & ermine trim. Kneel & toss melons!',
    },
  ],
};

export function getCostumeCatalog(lang: Language): CostumeMeta[] {
  const catalog = COSTUME_CATALOG[lang] ?? COSTUME_CATALOG.zh;
  return [...catalog];
}

const DANMAKU_COMMENTS: Record<
  Language,
  Record<DanmakuCategory, readonly string[]>
> = {
  zh: {
    idle_chat: [
      '卡巴太郎今日個眼神好殺',
      '開波未呀本大爺肚餓啦',
      '飼育員田中企咁近危險喎',
      '88888888 黃金時段開播！',
      '呢隻河馬戲好過黃金檔',
    ],
    good_food: [
      '呢啖先似樣啦！',
      '正呀大西瓜一啖KO',
      '塞爆腮幫似倉鼠咁得意',
      '88888888 吞得好爽',
      '隔住個芒都聞到甜味',
    ],
    tiny_seed: [
      '1mm係咩玩法',
      '你當河馬係螞蟻咩🤣',
      '笑死 死魚眼望實你',
      '喂！呢個係血定汗呀',
      '放大鏡都搵唔到粒芽',
    ],
    wig_burned: [
      '田中個假髮飛咗🤣',
      '地中海現場直播出土',
      '山葵噴火燒到變光頭',
      '田中保重呀草ｗｗｗ',
      '呢幕一定上明日頭條',
    ],
    phone_stolen: [
      '99.9K神回確定',
      '網紅爆喊啦快啲截圖',
      '未Backup呀陰公😭',
      '個肚仲幫緊手撳讚',
      '直播事故變百萬流量',
    ],
    mega_gulp: [
      '一啖吞晒4件！？',
      '88888888 大胃王冠軍',
      '無底洞啟動草ｗｗｗ',
      '成個街市畀佢食晒',
      '牙都未用就落肚！',
    ],
    harisen_save: [
      '呢扇抽得靚！',
      '神救球！紙扇反彈絕殺',
      '彈開再拍返去型到爆',
      '呢個手速可以直接打奧運',
      '88888888 MVP級反應',
    ],
    sneeze_mess: [
      '乞嗤打到成個芒都係',
      '快啲拎紙巾抹芒啦！',
      '田中畀個鼻風吹到反肚',
      '4D立體直播太寫實啦',
      '喂！導播切鏡呀！',
    ],
    tail_mud: [
      '屎雨警報！快開遮！',
      '屁股直升機又轉啦',
      '即刻打格仔播唔出呀',
      '網紅條裙中招準備黃標',
      '隔住玻璃都驚濺到我',
    ],
    mission_clear: [
      '導演笑到見牙唔見眼',
      '神回確定！加人工啦！',
      '呢個大字報企劃滿分',
      '88888888 花圈蓋章！',
      '收視率直線飆升！',
    ],
    climax_fever: [
      '最後12秒衝爆收視！',
      '成個廠變金色超級勁',
      '88888888 全國直播100%',
      '狂掉食物唔好停呀！',
      '草ｗｗｗ 傳說誕生瞬間',
    ],
  },
  ja: {
    idle_chat: [
      'カバ太郎待機中〜',
      '今週も神回の予感しかない',
      '田中さんその立ち位置危なくない？',
      '88888888 ゴールデン開幕！',
      '目がすでにキレてる件',
    ],
    good_food: [
      'うまそうすぎるｗｗｗ',
      'スイカ丸飲み気持ちいい！',
      '頬袋ハムスター可愛すぎか',
      '88888888 ナイスエサやり！',
      'これこれ！デカいメシ最高',
    ],
    tiny_seed: [
      '草ｗｗｗ',
      '1mmは舐めすぎだろｗｗｗ',
      '絶対零度のジト目きたー',
      '血の汗ドバドバで草',
      '蟻のエサじゃねえんだよ！',
    ],
    wig_burned: [
      '田中のヅラ飛んだｗｗｗ',
      '全国ネットでツルピカ開示',
      'ワサビ火炎放射つよすぎ',
      '毛根おつかれさまでした',
      'これ明日ワイドショー確定',
    ],
    phone_stolen: [
      '同接99.9K突破草',
      'クラウド未保存とか草',
      '配信者ガチ泣きで申し訳ないが笑う',
      '胃袋からいいね鳴ってんの好き',
      '伝説の放送事故キター！',
    ],
    mega_gulp: [
      '全部まとめて丸呑み！？',
      '88888888 胃袋ブラックホール',
      'アゴ叩くの天才すぎるｗｗ',
      '噛まずに飲んだぞ今！',
      '大食い選手権ぶっちぎり優勝',
    ],
    harisen_save: [
      'ナイスハリセン！！',
      '神レシーブで草ｗｗｗ',
      '弾かれたエサ叩き返した！',
      '反射神経バグってるって',
      '88888888 職人技きたー！',
    ],
    sneeze_mess: [
      '画面びしゃびしゃで草',
      '早く拭けえええ！',
      '田中がくしゃみでズコーッ',
      '4DX体験しすぎやろ',
      'カメラさん逃げてー！',
    ],
    tail_mud: [
      '尻尾プロペラ警報発令！',
      'モザイク準備はいいか！？',
      '傘さしてーーー！！',
      'BANされるぞ配信者ｗｗ',
      'お尻こっち向けんなｗ',
    ],
    mission_clear: [
      'ディレクター大満足ｗｗ',
      '花丸スタンプきたー！',
      'カンペ再現度100点満点',
      '88888888 これは神回認定',
      '視聴率グラフ垂直立ち上がり',
    ],
    climax_fever: [
      'ラスト12秒スパート！',
      'スタジオ黄金仕様かよ豪華すぎ',
      '88888888 視聴率100%いけー！',
      '投げまくれえええ！！',
      '草ｗｗｗ 歴史に刻まれた',
    ],
  },
  en: {
    idle_chat: [
      'bro is locked in',
      'why is tanaka standing there lmao',
      'peak prime-time zoo TV',
      'W stream incoming!!',
      'that side-eye means business',
    ],
    good_food: [
      'CHOMP ASMR goes hard',
      'giant melon speedrun!',
      'bro built like a hamster fr',
      'clean toss W feeder',
      '10/10 snack delivery',
    ],
    tiny_seed: [
      '1mm is crazy disrespect',
      'is this for ants?! 💀',
      'bro literally sweating blood',
      'side-eye of pure judgment',
      'microscopic meal ratioed',
    ],
    wig_burned: [
      'NOT TANAKA’S TOUPEE 😭',
      'bald reveal in 4K HD',
      'flaming wig airborne!!',
      'wasabi sent his hairline to orbit',
      'rip tanaka’s dignity',
    ],
    phone_stolen: [
      '99.9K LIVE!! NO WAY',
      'bro ate her whole career',
      'photos weren’t backed up 😭',
      'stomach auto-liking posts',
      'viral moment of the century',
    ],
    mega_gulp: [
      '4-IN-1 MEGA GULP!!',
      'vacuum stomach engaged',
      'bro didn’t even chew',
      '88888888 INSANE COMBO',
      'absolute chonker energy',
    ],
    harisen_save: [
      'INSANE PAPER-FAN SAVE!',
      'mid-air parry goes crazy',
      'uno reverse snack smash!!',
      'clip that reflex omg',
      'W harisen clutch!!',
    ],
    sneeze_mess: [
      'bro sneezed on my screen',
      'WIPE THE LENS QUICK',
      'tanaka got yeeted sideways',
      '4D TV went way too far',
      'camera crew in shambles',
    ],
    tail_mud: [
      'HELICOPTER TAIL ALERT!!',
      'UMBRELLA NOWWW ☂️',
      'demonetized in 3... 2...',
      'pixel blur incoming!!',
      'rip anyone in splash zone',
    ],
    mission_clear: [
      'director hyped rn!!',
      'W cue card execution',
      '100% TV ratings speedrun',
      'hanamaru stamp secured!',
      'promote the zookeeper fr',
    ],
    climax_fever: [
      'FINAL 12 SECONDS GO GO GO',
      'golden lights unlocked!!',
      'spam snacks for 100% ratings',
      'PEAK CHAOS CLIMAX!!',
      'WE JUST HIT LEGENDARY TV',
    ],
  },
};

export function getDanmakuComments(
  lang: Language,
  category: DanmakuCategory
): readonly string[] {
  const table = DANMAKU_COMMENTS[lang] ?? DANMAKU_COMMENTS.zh;
  return table[category] ?? DANMAKU_COMMENTS.zh[category];
}

const MVP_GAG_TITLES: Record<Language, Record<MvpGagId, string>> = {
  zh: {
    burn_tanaka_wig: '假髮縱火犯',
    steal_influencer_phone: '手機吞噬神',
    tiny_seed_snipe: '1mm狙擊王',
    harisen_air_save: '紙扇救球神',
    hamster_mega_gulp: '倉鼠大吞魔',
    nostril_sneeze_blast: '篤鼻乞嗤王',
    overstuff_gatling: '加特林機槍口',
    collateral_bystander: '誤中副車王',
    sparkle_heartthrob: '牙白閃盲神',
    rookie_feeder: '新手投餵員',
  },
  ja: {
    burn_tanaka_wig: 'ヅラ炎上犯',
    steal_influencer_phone: 'スマホ泥棒',
    tiny_seed_snipe: '1mm狙撃手',
    harisen_air_save: 'ハリセンの鬼',
    hamster_mega_gulp: '丸呑み番長',
    nostril_sneeze_blast: '鼻ツン魔王',
    overstuff_gatling: '機関銃カバ',
    collateral_bystander: '流れ弾職人',
    sparkle_heartthrob: '歯磨き王子',
    rookie_feeder: '新人飼育員',
  },
  en: {
    burn_tanaka_wig: 'Toupee Torcher',
    steal_influencer_phone: 'Phone Hijacker',
    tiny_seed_snipe: '1mm Seed Sniper',
    harisen_air_save: 'Harisen Ace',
    hamster_mega_gulp: 'Mega-Gulp King',
    nostril_sneeze_blast: 'Sneeze Menace',
    overstuff_gatling: 'Gatling Spitter',
    collateral_bystander: 'Collateral Pro',
    sparkle_heartthrob: 'Sparkle Idol',
    rookie_feeder: 'Rookie Feeder',
  },
};

export function getMvpGagTitle(lang: Language, gag: MvpGagId): string {
  const table = MVP_GAG_TITLES[lang] ?? MVP_GAG_TITLES.zh;
  return table[gag] ?? MVP_GAG_TITLES.zh[gag];
}

const AIR_SMASH_TAG: Record<Language, string> = {
  zh: '⚡ 拍返去!',
  ja: '⚡ 叩き返せ!',
  en: '⚡ SMASH!',
};

export function getAirSmashTag(lang: Language): string {
  return AIR_SMASH_TAG[lang] ?? AIR_SMASH_TAG.zh;
}

export const ALL_ACHIEVEMENT_IDS: readonly AchievementId[] = [
  'first_tiny_seed',
  'diet_miracle',
  'tanaka_bald',
  'influencer_99k',
  'hamster_gulp_4',
  'harisen_savior',
  'sneeze_typhoon',
  'squeaky_cleaner',
  'umbrella_master',
  'director_pet',
  'fashion_hippo',
  's_rank_legend',
];

export interface AchievementMeta {
  id: AchievementId;
  icon: string;
  rewardCoins: number;
  name: string;
  desc: string;
}

const ACHIEVEMENT_CATALOG: Record<Language, readonly AchievementMeta[]> = {
  zh: [
    {
      id: 'first_tiny_seed',
      icon: '🌱',
      rewardCoins: 100,
      name: '1mm 挑釁新人',
      desc: '首次投餵 1mm 小豆芽，正式惹怒卡巴太郎！',
    },
    {
      id: 'diet_miracle',
      icon: '✨',
      rewardCoins: 200,
      name: '減肥之神奇跡',
      desc: '喺想減肥氣泡期間掟中 1mm 小豆芽 (+1000)！',
    },
    {
      id: 'tanaka_bald',
      icon: '🔥',
      rewardCoins: 150,
      name: '地中海大曝光',
      desc: '餵核爆山葵噴火燒飛飼育員田中個假髮！',
    },
    {
      id: 'influencer_99k',
      icon: '📱',
      rewardCoins: 150,
      name: '99.9K 公關災難',
      desc: '吞咗 6K 讚打卡手機，整喊網紅直播爆人氣！',
    },
    {
      id: 'hamster_gulp_4',
      icon: '🐹',
      rewardCoins: 200,
      name: '終極倉鼠大吞王',
      desc: '腮幫連塞 4 啖再拍下巴，爆出 Mega Gulp ×3.0！',
    },
    {
      id: 'harisen_savior',
      icon: '⚡',
      rewardCoins: 180,
      name: '凌空紙扇神救球',
      desc: '彈開嘅食物凌空拍返入大口，紙扇絕殺！',
    },
    {
      id: 'sneeze_typhoon',
      icon: '🤧',
      rewardCoins: 120,
      name: '乞嗤颱風警報',
      desc: '連篤兩下卡巴太郎鼻孔，引爆驚天大乞嗤！',
    },
    {
      id: 'squeaky_cleaner',
      icon: '🧽',
      rewardCoins: 150,
      name: '鏡頭清潔大使',
      desc: '用手指抹走 3 次鏡頭污漬，仲閃令令！',
    },
    {
      id: 'umbrella_master',
      icon: '☂️',
      rewardCoins: 180,
      name: '擋屎遮神護體',
      desc: '用開遮成功頂住 3 次屁股直升機危機！',
    },
    {
      id: 'director_pet',
      icon: '🎬',
      rewardCoins: 220,
      name: '導演心頭愛寵',
      desc: '累計完成 5 次「導演大字報」綜藝任務！',
    },
    {
      id: 'fashion_hippo',
      icon: '🎭',
      rewardCoins: 200,
      name: '潮流血汗河馬',
      desc: '解鎖並換上任何一款付費綜藝造型服飾！',
    },
    {
      id: 's_rank_legend',
      icon: '🏆',
      rewardCoins: 300,
      name: '黃金檔 S 級傳說',
      desc: '喺任何一關綜藝闖關模式奪得 S 級收視評價！',
    },
  ],
  ja: [
    {
      id: 'first_tiny_seed',
      icon: '🌱',
      rewardCoins: 100,
      name: '1mm挑発デビュー',
      desc: '初めて1mm豆苗を投入して絶望ジト目を拝む！',
    },
    {
      id: 'diet_miracle',
      icon: '✨',
      rewardCoins: 200,
      name: '奇跡のダイエット神',
      desc: 'ダイエット中吹き出しに1mm豆苗を命中 (+1000)！',
    },
    {
      id: 'tanaka_bald',
      icon: '🔥',
      rewardCoins: 150,
      name: 'ヅラ炎上の張本人',
      desc: '鬼盛りワサビの火炎放射で田中のヅラを焼く！',
    },
    {
      id: 'influencer_99k',
      icon: '📱',
      rewardCoins: 150,
      name: '同接99.9Kの悪魔',
      desc: '6Kスマホを丸呑みさせて配信者をガチ泣きさせる！',
    },
    {
      id: 'hamster_gulp_4',
      icon: '🐹',
      rewardCoins: 200,
      name: '究極ハムスター丸呑み',
      desc: '頬袋に4個詰めてアゴ叩き！Mega Gulp ×3.0！',
    },
    {
      id: 'harisen_savior',
      icon: '⚡',
      rewardCoins: 180,
      name: 'ハリセン神レシーブ',
      desc: '弾かれたエサを空中で叩き返す絶品救出劇！',
    },
    {
      id: 'sneeze_typhoon',
      icon: '🤧',
      rewardCoins: 120,
      name: 'くしゃみ台風注意報',
      desc: 'カバ太郎の鼻の穴を2連打して大くしゃみ発動！',
    },
    {
      id: 'squeaky_cleaner',
      icon: '🧽',
      rewardCoins: 150,
      name: 'カメラレンズ磨き職人',
      desc: '画面の汚れを累計3回ピカピカに拭き取る！',
    },
    {
      id: 'umbrella_master',
      icon: '☂️',
      rewardCoins: 180,
      name: '絶対防御・傘マスター',
      desc: '尻尾プロペラ警報を累計3回傘でガード成功！',
    },
    {
      id: 'director_pet',
      icon: '🎬',
      rewardCoins: 220,
      name: 'ディレクターの秘蔵っ子',
      desc: '監督カンペ指令を累計5回クリアして花丸獲得！',
    },
    {
      id: 'fashion_hippo',
      icon: '🎭',
      rewardCoins: 200,
      name: 'オシャレ番長カバ',
      desc: '有料バラエティ衣装を1着アンロックして着用！',
    },
    {
      id: 's_rank_legend',
      icon: '🏆',
      rewardCoins: 300,
      name: 'ゴールデンSランク伝説',
      desc: 'バラエティモードのどれかの話でSランク獲得！',
    },
  ],
  en: [
    {
      id: 'first_tiny_seed',
      icon: '🌱',
      rewardCoins: 100,
      name: 'Ant-Sized Disrespect',
      desc: 'Feed your very first 1mm Tiny Seed and earn the glare.',
    },
    {
      id: 'diet_miracle',
      icon: '✨',
      rewardCoins: 200,
      name: 'Diet Miracle Chef',
      desc: 'Land a 1mm Tiny Seed during Diet Craving (+1000).',
    },
    {
      id: 'tanaka_bald',
      icon: '🔥',
      rewardCoins: 150,
      name: 'Toupee Arsonist',
      desc: 'Torch Zookeeper Tanaka’s wig with Nuclear Wasabi!',
    },
    {
      id: 'influencer_99k',
      icon: '📱',
      rewardCoins: 150,
      name: '99.9K Live Disaster',
      desc: 'Swallow the 6K Smartphone and make the streamer sob!',
    },
    {
      id: 'hamster_gulp_4',
      icon: '🐹',
      rewardCoins: 200,
      name: 'Maximum Hamster Gulp',
      desc: 'Cram 4 foods in cheeks & slap chin for Mega Gulp ×3.0!',
    },
    {
      id: 'harisen_savior',
      icon: '⚡',
      rewardCoins: 180,
      name: 'Harisen Clutch Save',
      desc: 'Pull off a mid-air paper-fan smash back into his jaws!',
    },
    {
      id: 'sneeze_typhoon',
      icon: '🤧',
      rewardCoins: 120,
      name: 'Sneeze Typhoon',
      desc: 'Double-poke Kaba-taro’s nostrils for a mega sneeze!',
    },
    {
      id: 'squeaky_cleaner',
      icon: '🧽',
      rewardCoins: 150,
      name: 'Squeaky Clean Crew',
      desc: 'Wipe 3 juicy splatters clean off the camera lens!',
    },
    {
      id: 'umbrella_master',
      icon: '☂️',
      rewardCoins: 180,
      name: 'Umbrella Guardian',
      desc: 'Block 3 Tail Propeller hazards with the umbrella!',
    },
    {
      id: 'director_pet',
      icon: '🎬',
      rewardCoins: 220,
      name: 'Director’s Favorite',
      desc: 'Clear 5 live Director Kanpe cue-card missions!',
    },
    {
      id: 'fashion_hippo',
      icon: '🎭',
      rewardCoins: 200,
      name: 'Drip Check Passed',
      desc: 'Unlock and equip any paid costume for Kaba-taro!',
    },
    {
      id: 's_rank_legend',
      icon: '🏆',
      rewardCoins: 300,
      name: 'Prime-Time S Legend',
      desc: 'Earn an S Rank on any Variety Show stage!',
    },
  ],
};

export function getAchievementCatalog(lang: Language): AchievementMeta[] {
  const catalog = ACHIEVEMENT_CATALOG[lang] ?? ACHIEVEMENT_CATALOG.zh;
  return [...catalog];
}

export interface RetailUiCopy {
  pauseTitle: string;
  resumeBtn: string;
  restartBtn: string;
  quitBtn: string;
  bgmToggle: string;
  sfxToggle: string;
  voiceToggle: string;
  danmakuToggle: string;
  tabFaces: string;
  tabAchievements: string;
  achievementToastPrefix: string;
  feverLabel: string;
  actionShout: string;
}

const RETAIL_UI_COPY: Record<Language, RetailUiCopy> = {
  zh: {
    pauseTitle: '⏸ 錄影暫停・設定',
    resumeBtn: '▶ 繼續開錄',
    restartBtn: '↻ 本集重錄',
    quitBtn: '↩ 返回主頁',
    bgmToggle: '🎵 背景音樂',
    sfxToggle: '🔊 綜藝音效',
    voiceToggle: '🗣️ 語音吐槽',
    danmakuToggle: '💬 直播彈幕',
    tabFaces: '📖 崩壞表情',
    tabAchievements: '🏆 爆笑成就',
    achievementToastPrefix: '🏆 成就解鎖！',
    feverLabel: '🔥 FEVER 熱血',
    actionShout: 'ACTION!!',
  },
  ja: {
    pauseTitle: '⏸ 収録ポーズ・設定',
    resumeBtn: '▶ 収録を再開',
    restartBtn: '↻ やり直す',
    quitBtn: '↩ タイトルへ',
    bgmToggle: '🎵 BGM',
    sfxToggle: '🔊 効果音',
    voiceToggle: '🗣️ ボイス',
    danmakuToggle: '💬 コメント弾幕',
    tabFaces: '📖 変顔図鑑',
    tabAchievements: '🏆 爆笑実績',
    achievementToastPrefix: '🏆 実績解除！',
    feverLabel: '🔥 FEVER ゲージ',
    actionShout: 'ACTION!!',
  },
  en: {
    pauseTitle: '⏸ PAUSED & SETTINGS',
    resumeBtn: '▶ Resume Show',
    restartBtn: '↻ Restart Take',
    quitBtn: '↩ Quit to Menu',
    bgmToggle: '🎵 Music (BGM)',
    sfxToggle: '🔊 Sound FX',
    voiceToggle: '🗣️ Gag Voice',
    danmakuToggle: '💬 Live Chat',
    tabFaces: '📖 Meme Faces',
    tabAchievements: '🏆 Achievements',
    achievementToastPrefix: '🏆 ACHIEVEMENT!',
    feverLabel: '🔥 FEVER',
    actionShout: 'ACTION!!',
  },
};

export function getRetailUiCopy(lang: Language): RetailUiCopy {
  return RETAIL_UI_COPY[lang] ?? RETAIL_UI_COPY.zh;
}
