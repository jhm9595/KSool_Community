(() => {
  'use strict';
  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
  const esc = value => String(value ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const safeHttpsUrl = rawUrl => {
    try {
      const u = new URL(String(rawUrl || '').trim());
      return u.protocol === 'https:' ? u.href : '';
    } catch (_) { return ''; }
  };
  const renderBodyWithSafeHelpLinks = rawText => {
    const escaped = esc(rawText);
    return escaped.replace(/https:\/\/(?:play\.ksool\.minibig\.pw\/|game\.minibig\.pw\/ksool\/)\?help=([A-Za-z0-9_-]{4,500})/g, (full, token) => {
      try {
        const u = new URL(`https://game.minibig.pw/ksool/?help=${token}`);
        if (u.protocol !== 'https:' || u.origin !== 'https://game.minibig.pw') return full;
        return `<a href="${esc(u.href)}" target="_blank" rel="noopener noreferrer" class="text-link" style="font-weight:800;text-decoration:underline;">🆘 친구 SOS 도와주기 ↗</a>`;
      } catch (_) { return full; }
    });
  };
  const GAME_PROFILES = {
    ksool: { id: 'ksool', kicker: 'K-SOOL MIX CLUB', short: { ko: 'K-술', en: 'K-Sool', ja: 'K-酒', 'zh-CN': 'K-酒', 'zh-TW': 'K-酒', fr: 'K-Sool', es: 'K-Sool' } },
    kanju: { id: 'kanju', kicker: 'K-ANJU MIX CLUB', short: { ko: 'K-안주', en: 'K-Anju', ja: 'K-おつまみ', 'zh-CN': 'K-下酒菜', 'zh-TW': 'K-下酒菜', fr: 'K-Anju', es: 'K-Anju' } },
    kdessert: { id: 'kdessert', kicker: 'K-DESSERT MIX CLUB', short: { ko: 'K-디저트', en: 'K-Dessert', ja: 'K-デザート', 'zh-CN': 'K-甜点', 'zh-TW': 'K-甜點', fr: 'K-Dessert', es: 'K-Dessert' } },
    kgimbap: { id: 'kgimbap', kicker: 'K-GIMBAP MIX CLUB', short: { ko: 'K-김밥', en: 'K-Gimbap', ja: 'K-キンパ', 'zh-CN': 'K-紫菜包饭', 'zh-TW': 'K-紫菜包飯', fr: 'K-Gimbap', es: 'K-Gimbap' } },
    kfood: { id: 'kfood', kicker: 'K-FOOD MIX CLUB', short: { ko: 'K-음식', en: 'K-Food', ja: 'K-フード', 'zh-CN': 'K-韩食', 'zh-TW': 'K-韓食', fr: 'K-Food', es: 'K-Food' } },
    kdrink: { id: 'kdrink', kicker: 'K-DRINK MIX CLUB', short: { ko: 'K-음료', en: 'K-Drink', ja: 'K-ドリンク', 'zh-CN': 'K-饮品', 'zh-TW': 'K-飲品', fr: 'K-Drink', es: 'K-Drink' } }
  };
  const detectGameId = () => {
    try {
      const m = location.pathname.match(/^\/(ksool|kanju|kdessert|kgimbap|kfood|kdrink)(?:\/|$)/);
      if (m) return m[1];
      const qp = new URLSearchParams(location.search).get('game');
      if (qp && GAME_PROFILES[qp]) return qp;
    } catch (_) {}
    return 'ksool';
  };
  const GAME_ID = detectGameId();
  const activeGameProfile = GAME_PROFILES[GAME_ID] || GAME_PROFILES.ksool;
  const getSafeOAuthRedirectUrl = () => {
    const allowed = new Set(['https://community.minibig.pw', 'http://localhost:8766', 'http://127.0.0.1:8766']);
    const origin = (typeof location !== 'undefined' && allowed.has(location.origin)) ? location.origin : 'https://community.minibig.pw';
    return `${origin}/${GAME_ID}/`;
  };
  const uiIcon = (type,size=18) => {
    const paths={refresh:'<path d="M20 7v5h-5M4 17v-5h5"/><path d="M5 8a8 8 0 0 1 13-3l2 2M4 17l2 2a8 8 0 0 0 13-3"/>',up:'<path d="M7 10v11H3V10zm0 1 5-8c3 0 2 4 1 6h6c2 0 2 2 1 5l-2 7H7"/>',down:'<path d="M7 14V3H3v11zm0-1 5 8c3 0 2-4 1-6h6c2 0 2-2 1-5l-2-7H7"/>',comment:'<path d="M3 4h18v13H9l-6 4z"/>',flag:'<path d="M5 22V3m0 0c5-4 9 4 15 0v11c-6 4-10-4-15 0"/>',bookmark:'<path d="M6 3h12v18l-6-4-6 4z"/>',search:'<circle cx="10.5" cy="10.5" r="6.5"/><path d="m16 16 5 5"/>',arrowUpRight:'<path d="M6 18 18 6M6 6h12v12"/>',arrowDown:'<path d="M12 4v16m-7-7 7 7 7-7"/>',plus:'<path d="M12 4v16M4 12h16"/>',share:'<path d="M12 15V3m-5 5 5-5 5 5M5 12v8h14v-8"/>',heart:'<path d="M20.5 5.5c-3-3-6-1-8.5 1.5-2.5-2.5-5.5-4.5-8.5-1.5C-1 10 7 17 12 21c5-4 13-11 8.5-15.5z"/>',check:'<path d="m5 12 4 4L20 5"/>',flask:'<path d="M9 3h6m-5 0v7L4 20h16l-6-10V3M8 14h8"/>',close:'<path d="m5 5 14 14M5 19 19 5"/>',trash:'<path d="M3 6h18M9 6V3h6v3M6 6l1 15h10l1-15M10 10v7m4-7v7"/>',sparkles:'<path d="m12 3 3 6 6 3-6 3-3 6-3-6-6-3 6-3z"/>'};
    return `<svg class="ui-icon" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${paths[type]||paths.plus}</svg>`;
  };
  const data = window.GAME_DATA;
  const gameI18n = window.GAME_I18N || {};
  const gameLinks = window.GAME_LINKS || { partners: {}, items: {}, stories: {} };
  const ingredients = new Map(data.ingredients_base.map(i => [i.ingredient_id, i]));
  const details = new Map(data.ingredients_detail.map(i => [i.detail_id, i]));
  const recipes = data.recipes.map(r => ({...r, items:data.recipe_ingredients.filter(i => i.recipe_id === r.recipe_id).sort((a,b) => a.slot_order - b.slot_order)}));
  const byId = new Map(recipes.map(r => [r.recipe_id,r]));
  const icon = (item, size=40) => window.KSool.pixelIcon(item,size,'',{theme:'hd'});
  const SUPPORTED_LANGS = ['ko', 'en', 'ja', 'zh-CN', 'zh-TW', 'fr', 'es'];
  function detectInitialLang() {
    try {
      const qp = new URLSearchParams(location.search).get('lang');
      if (qp && SUPPORTED_LANGS.includes(qp)) {
        try { localStorage.setItem('ksool_lang_v1', qp); localStorage.setItem('ksool_lang', qp); } catch (_) {}
        return qp;
      }
    } catch (_) {}
    try {
      const saved = localStorage.getItem('ksool_lang_v1') || localStorage.getItem('ksool_lang');
      if (saved && SUPPORTED_LANGS.includes(saved)) return saved;
    } catch (_) {}
    try {
      const tz = Intl.DateTimeFormat().resolvedOptions().timeZone || '';
      if (tz === 'Asia/Seoul' || tz === 'Asia/Pyongyang') return 'ko';
      if (tz === 'Asia/Tokyo') return 'ja';
      if (tz === 'Asia/Taipei' || tz === 'Asia/Hong_Kong' || tz === 'Asia/Macau') return 'zh-TW';
      if (tz === 'Asia/Shanghai') return 'zh-CN';
      if (tz === 'Europe/Paris') return 'fr';
      if (tz === 'Europe/Madrid') return 'es';
    } catch (_) {}
    const nav = (navigator.language || '').toLowerCase();
    if (nav.startsWith('ko')) return 'ko';
    if (nav.startsWith('ja')) return 'ja';
    if (nav.startsWith('fr')) return 'fr';
    if (nav.startsWith('es')) return 'es';
    if (nav.startsWith('zh-hant') || nav === 'zh-tw' || nav === 'zh-hk') return 'zh-TW';
    if (nav.startsWith('zh')) return 'zh-CN';
    return 'en';
  }
  let portalLang = detectInitialLang();
  let contentLangFilter = portalLang;
  const LANG_META = {
    all: { code: 'ALL', flag: '🌐', label: { ko: '전체 언어', en: 'All Languages', ja: '全言語', 'zh-CN': '全部语言', 'zh-TW': '全部語言', fr: 'Toutes les langues', es: 'Todos los idiomas' } },
    ko: { code: 'KO', flag: '🇰🇷', label: '한국어' },
    en: { code: 'EN', flag: '🇺🇸', label: 'English' },
    ja: { code: 'JA', flag: '🇯🇵', label: '日本語' },
    'zh-CN': { code: 'ZH-CN', flag: '🇨🇳', label: '简体中文' },
    'zh-TW': { code: 'ZH-TW', flag: '🇹🇼', label: '繁體中文' },
    fr: { code: 'FR', flag: '🇫🇷', label: 'Français' },
    es: { code: 'ES', flag: '🇪🇸', label: 'Español' }
  };
  const getLangFilterLabel = (langKey) => {
    const m = LANG_META[langKey] || LANG_META.ko;
    const text = typeof m.label === 'object' ? (m.label[portalLang] || m.label.en) : m.label;
    return `${m.flag} ${text}`;
  };
  const getLangBadgeCode = (langKey) => (LANG_META[langKey]?.code || String(langKey || 'ko').toUpperCase());
  const PORTAL_UI = {
    ko: {
      brandTitle:'조합소', gameBtn:'K-술', googleSync:'G Google 연동', loginBtn:'👤 로그인', loginModalTitle:'로그인 · 진행도 연동', loginModalDesc:'게임과 동일한 계정으로 로그인하면 해금 도감과 힌트 진행도가 자동 동기화됩니다.', googleBtn:'Google로 계속하기', moreProvidersNote:'추후 다른 로그인 수단이 추가되면 이곳에 함께 표시됩니다.', logout:'로그아웃', loggedOut:'로그아웃되었습니다.', resynced:'Google 계정과 진행도를 다시 동기화했어요.',
      recipes:'조합', tips:'커뮤니티', suggestions:'추천', rankings:'랭킹', updates:'업데이트', blog:'블로그 ↗',
      heroTitle:'조합, 한눈에.', search:'조합 · 재료 검색', write:'글쓰기', proposeCombo:'조합 제안',
      searchTips:'게시글 · 작성자 검색', searchSuggestions:'재료로 추천 조합 검색',
      storyBtn:'🎬 유래 · 레시피 영상 보기', rankTitle:'🏆 인기 조합 & 추천 랭킹', updateTitle:'📢 K-술 업데이트 소식',
      quizDex:'🎯 퀴즈 도감', tycoonDex:'🏪 타이쿤 도감', codeInput:'코드 입력', close:'닫기', importBtn:'가져오기',
      codePlaceholder:'게임(⚙️ 설정 → 진행도 내보내기)의 공유 링크 또는 KSOOL_SYNC_V1 코드',
      viewGrouped:'🔓 해금/미해금', viewStage:'🗺️ 스테이지별',
      sortNumber:'도감 번호순', sortRecommended:'추천 공략순', sortSimple:'재료가 적은 순',
      unlockedSection:'🔓 해금한 조합', lockedSection:'🔒 아직 해금하지 않은 조합',
      noUnlocked:'아직 해금된 조합이 없습니다. 게임에서 조합에 성공하거나 상단 Google 연동을 눌러 진행도를 불러오세요.',
      stageHiddenNotice:'🔒 아직 해금하지 않은 상위 스테이지 {n}개는 스포일러 방지를 위해 숨겨져 있습니다. 게임에서 해금 후 동기화하면 공개됩니다.',
      lockedModeHint:'🔒 {mode} 모드 해금 시 공개', modeQuiz:'퀴즈', modeTycoon:'타이쿤',
      orderBadge:'순서대로', countUnit:'개',
      savedRecipesTitle:'🔖 저장한 조합', savedPostsTitle:'💬 저장한 글',
      emptySavedTitle:'다시 보고 싶은 발견을 모아두세요', emptySavedDesc:'공략 카드의 책갈피 버튼을 눌러 저장할 수 있어요.',
      emptySearchTitle:'아직 일치하는 발견이 없어요', emptySearchDesc:'다른 검색어나 필터로 찾아보세요.',
      colKind:'분류', colTitle:'제목', colAuthor:'작성자', colVotes:'추천',
      kindExp:'새 조합', kindTip:'플레이 팁', kindExpFull:'새 조합 제안', exampleTag:'예시',
      gameSugBadge:'🎮 게임 추천', userSugBadge:'조합 추천',
      tycoonRankTitle:'🏆 주점 타이쿤 글로벌 Top 100', tycoonRankSub:'(게임 내 Top 10 · 사이트 전체 100위 조회)',
      modeTimeAttack:'⏱️ 타임어택', modeInfinite:'♾️ 무한모드',
      rankSearchPlaceholder:'내 주모 닉네임으로 순위 찾기 (예: 미니빅)',
      colRank:'순위', colPlayer:'주모', colServed:'서빙', colEarnings:'매출', colCombo:'최대 콤보', colWave:'웨이브',
      topPostsTitle:'💬 인기 커뮤니티 팁', rankEmpty:'랭킹 데이터를 불러오는 중이거나 아직 등록된 기록이 없습니다.',
      savedToast:'저장 완료', unsavedToast:'저장 취소', copiedToast:'링크 복사 완료',
      cats:{ '전체':'전체', '기초 재료':'기초 재료', 'K-음료':'K-음료', '과일·편의점':'과일·편의점', '소맥·폭탄주':'소맥·폭탄주', '막걸리':'막걸리', '특산 명주':'특산 명주', '플레이 팁':'플레이 팁', '새 조합 제안':'새 조합 제안', '기초합성':'기초합성' },
      stagesTycoon:{ 1:'길거리 무알콜 노점', 2:'이모네 포장마차', 3:'골목 전통 주점', 4:'크래프트 비어 펍', 5:'스카이라인 라운지 바', 6:'사이버펑크 미래도시 바' },
      stagesQuiz:{ 1:'기초 조합 (No.01~21)', 2:'소주·맥주 조합 (No.22~62)', 3:'전통주 조합 (No.63~90)', 4:'비율 조합 (No.91~110)', 5:'황금비율 조합 (No.111~122)', 6:'브랜드·특산 조합 (No.123~135)' },
      affiliateTitle:'🛍️ 추천 홈술 아이템 · 제휴 후원', affiliateVisit:'보러가기 ↗'
    },
    en: {
      brandTitle:'Mix Club', gameBtn:'K-Sool', googleSync:'G Google Sync', loginBtn:'👤 Sign in', loginModalTitle:'Sign In & Sync', loginModalDesc:'Sign in with your game account to sync unlocked recipes and hint progress.', googleBtn:'Continue with Google', moreProvidersNote:'Additional sign-in providers will appear here when added.', logout:'Log out', loggedOut:'Signed out.', resynced:'Synced progress with Google.',
      recipes:'Recipes', tips:'Community', suggestions:'Combos', rankings:'Rankings', updates:'Updates', blog:'Blog ↗',
      heroTitle:'K-Drinks at a Glance.', search:'Search recipes or ingredients', write:'Post', proposeCombo:'Suggest Combo',
      searchTips:'Search posts or authors', searchSuggestions:'Search combos by ingredient',
      storyBtn:'🎬 Story, Origin & Video Guide', rankTitle:'🏆 Top Combos & Rankings', updateTitle:'📢 K-Sool Updates & Patch Notes',
      quizDex:'🎯 Quiz Dex', tycoonDex:'🏪 Tycoon Dex', codeInput:'Enter Code', close:'Close', importBtn:'Import',
      codePlaceholder:'Paste share link or KSOOL_SYNC_V1 code from game Settings',
      viewGrouped:'🔓 Unlocked/Locked', viewStage:'🗺️ By Stage',
      sortNumber:'By No.', sortRecommended:'Recommended', sortSimple:'Fewest Ingredients',
      unlockedSection:'🔓 Unlocked Recipes', lockedSection:'🔒 Locked Recipes',
      noUnlocked:'No unlocked recipes yet. Mix drinks in the game or sync with Google above.',
      stageHiddenNotice:'🔒 {n} higher stage(s) are hidden to prevent spoilers. Unlock them in the game and sync to reveal.',
      lockedModeHint:'🔒 Unlock in {mode} mode', modeQuiz:'Quiz', modeTycoon:'Tycoon',
      orderBadge:'In Order', countUnit:'',
      savedRecipesTitle:'🔖 Saved Recipes', savedPostsTitle:'💬 Saved Posts',
      emptySavedTitle:'Save your favorite recipes here', emptySavedDesc:'Tap the bookmark button on any recipe card.',
      emptySearchTitle:'No matching results', emptySearchDesc:'Try another keyword or filter.',
      colKind:'Type', colTitle:'Title', colAuthor:'Author', colVotes:'Votes',
      kindExp:'New Combo', kindTip:'Play Tip', kindExpFull:'New Combo Idea', exampleTag:'Example',
      gameSugBadge:'🎮 Game Pick', userSugBadge:'User Combo',
      tycoonRankTitle:'🏆 Bar Tycoon Global Top 100', tycoonRankSub:'(In-game Top 10 · Site shows Top 100)',
      modeTimeAttack:'⏱️ Time Attack', modeInfinite:'♾️ Endless',
      rankSearchPlaceholder:'Find your rank by nickname',
      colRank:'Rank', colPlayer:'Player', colServed:'Served', colEarnings:'Revenue', colCombo:'Max Combo', colWave:'Wave',
      topPostsTitle:'💬 Top Community Tips', rankEmpty:'Loading rankings or no records yet.',
      savedToast:'Saved', unsavedToast:'Removed', copiedToast:'Link copied',
      cats:{ '전체':'All', '기초 재료':'Base', 'K-음료':'K-Drinks', '과일·편의점':'Fruit & Store', '소맥·폭탄주':'Somaek & Bomb', '막걸리':'Makgeolli', '특산 명주':'Specialty', '플레이 팁':'Play Tips', '새 조합 제안':'New Combos', '기초합성':'Base Mix' },
      stagesTycoon:{ 1:'Street Mocktail Stall', 2:'Auntie Pojangmacha', 3:'Alley Traditional Tavern', 4:'Craft Beer Pub', 5:'Skyline Lounge Bar', 6:'Cyberpunk Future Bar' },
      stagesQuiz:{ 1:'Base Mixes (No.01~21)', 2:'Soju & Beer (No.22~62)', 3:'Traditional Brews (No.63~90)', 4:'Ratio Mixes (No.91~110)', 5:'Golden Ratios (No.111~122)', 6:'Brands & Specialties (No.123~135)' },
      affiliateTitle:'🛍️ Recommended Home-Bar Items & Partners', affiliateVisit:'Visit ↗'
    },
    ja: {
      brandTitle:'調合所', gameBtn:'K-酒', googleSync:'G Google連携', loginBtn:'👤 ログイン', loginModalTitle:'ログイン・進捗連携', loginModalDesc:'ゲームと同じアカウントでログインすると図鑑とヒントの進捗が自動同期されます。', googleBtn:'Googleで続ける', moreProvidersNote:'今後ほかのログイン方法が追加されるとここに表示されます。', logout:'ログアウト', loggedOut:'ログアウトしました。', resynced:'Googleアカウントと進行度を同期しました。',
      recipes:'レシピ', tips:'コミュニティ', suggestions:'おすすめ', rankings:'ランキング', updates:'お知らせ', blog:'ブログ ↗',
      heroTitle:'韓国お酒レシピ一覧', search:'レシピ・材料を検索', write:'投稿', proposeCombo:'調合を提案',
      searchTips:'投稿・投稿者を検索', searchSuggestions:'材料でおすすめを検索',
      storyBtn:'🎬 由来・作り方動画を見る', rankTitle:'🏆 人気レシピ＆ランキング', updateTitle:'📢 K-酒 アップデート情報',
      quizDex:'🎯 クイズ図鑑', tycoonDex:'🏪 タイクーン図鑑', codeInput:'コード入力', close:'閉じる', importBtn:'読み込む',
      codePlaceholder:'ゲーム設定の共有リンクまたは KSOOL_SYNC_V1 コード',
      viewGrouped:'🔓 解放/未解放', viewStage:'🗺️ ステージ別',
      sortNumber:'図鑑番号順', sortRecommended:'おすすめ順', sortSimple:'材料が少ない順',
      unlockedSection:'🔓 解放済みレシピ', lockedSection:'🔒 未解放のレシピ',
      noUnlocked:'まだ解放されたレシピがありません。ゲームで調合するか上のGoogle連携で同期してください。',
      stageHiddenNotice:'🔒 未解放の上位ステージ{n}件はネタバレ防止のため非表示です。ゲームで解放後に同期すると表示されます。',
      lockedModeHint:'🔒 {mode}モード解放で表示', modeQuiz:'クイズ', modeTycoon:'タイクーン',
      orderBadge:'順番通り', countUnit:'件',
      savedRecipesTitle:'🔖 保存したレシピ', savedPostsTitle:'💬 保存した投稿',
      emptySavedTitle:'お気に入りのレシピを保存しよう', emptySavedDesc:'レシピカードのしおりボタンで保存できます。',
      emptySearchTitle:'一致する結果がありません', emptySearchDesc:'別のキーワードやフィルターでお試しください。',
      colKind:'分類', colTitle:'タイトル', colAuthor:'投稿者', colVotes:'いいね',
      kindExp:'新調合', kindTip:'攻略ヒント', kindExpFull:'新調合の提案', exampleTag:'例',
      gameSugBadge:'🎮 ゲームおすすめ', userSugBadge:'ユーザー提案',
      tycoonRankTitle:'🏆 居酒屋タイクーン 世界Top 100', tycoonRankSub:'(ゲーム内Top 10・サイトでは100位まで表示)',
      modeTimeAttack:'⏱️ タイムアタック', modeInfinite:'♾️ 無限モード',
      rankSearchPlaceholder:'ニックネームで順位を検索',
      colRank:'順位', colPlayer:'店主', colServed:'提供', colEarnings:'売上', colCombo:'最大コンボ', colWave:'ウェーブ',
      topPostsTitle:'💬 人気のコミュニティヒント', rankEmpty:'ランキングを読み込み中、または記録がありません。',
      savedToast:'保存しました', unsavedToast:'保存を解除しました', copiedToast:'リンクをコピーしました',
      cats:{ '전체':'すべて', '기초 재료':'基礎材料', 'K-음료':'K-ドリンク', '과일·편의점':'フルーツ・コンビニ', '소맥·폭탄주':'爆弾酒', '막걸리':'マッコリ', '특산 명주':'特産銘酒', '플레이 팁':'攻略ヒント', '새 조합 제안':'新調合提案', '기초합성':'基礎調合' },
      stagesTycoon:{ 1:'路上のノンアル屋台', 2:'おばちゃんの屋台', 3:'路地裏の伝統居酒屋', 4:'クラフトビアパブ', 5:'スカイラインラウンジバー', 6:'サイバーパンク未来バー' },
      stagesQuiz:{ 1:'基礎調合 (No.01~21)', 2:'焼酎・ビール (No.22~62)', 3:'伝統酒 (No.63~90)', 4:'比率調合 (No.91~110)', 5:'黄金比率 (No.111~122)', 6:'ブランド・特産 (No.123~135)' },
      affiliateTitle:'🛍️ おすすめ家飲みアイテム・提携ショップ', affiliateVisit:'ショップを見る ↗'
    },
    'zh-CN': {
      brandTitle:'调酒所', gameBtn:'K-酒', googleSync:'G 绑定Google', loginBtn:'👤 登录', loginModalTitle:'登录与进度同步', loginModalDesc:'使用与游戏相同的账号登录，即可自动同步图鉴与提示进度。', googleBtn:'使用 Google 继续', moreProvidersNote:'后续新增的其他登录方式也将在此展示。', logout:'退出', loggedOut:'已退出登录。', resynced:'已重新同步 Google 进度。',
      recipes:'配方', tips:'社区', suggestions:'推荐', rankings:'排行榜', updates:'更新公告', blog:'博客 ↗',
      heroTitle:'韩国调酒配方一览', search:'搜索配方或材料', write:'发帖', proposeCombo:'推荐组合',
      searchTips:'搜索帖子或作者', searchSuggestions:'按材料搜索推荐组合',
      storyBtn:'🎬 查看由来与视频教程', rankTitle:'🏆 人气配方排行榜', updateTitle:'📢 K-酒 更新公告',
      quizDex:'🎯 问答图鉴', tycoonDex:'🏪 大亨图鉴', codeInput:'输入代码', close:'关闭', importBtn:'导入',
      codePlaceholder:'粘贴游戏设置中的分享链接或 KSOOL_SYNC_V1 代码',
      viewGrouped:'🔓 已解锁/未解锁', viewStage:'🗺️ 按阶段',
      sortNumber:'按图鉴编号', sortRecommended:'按推荐攻略', sortSimple:'按材料最少',
      unlockedSection:'🔓 已解锁配方', lockedSection:'🔒 尚未解锁的配方',
      noUnlocked:'暂无已解锁配方。请在游戏内调制或点击上方绑定 Google 同步进度。',
      stageHiddenNotice:'🔒 为防剧透，已隐藏 {n} 个未解锁的后续阶段。在游戏内解锁并同步后即可显示。',
      lockedModeHint:'🔒 {mode}模式解锁后公开', modeQuiz:'问答', modeTycoon:'大亨',
      orderBadge:'按顺序', countUnit:'个',
      savedRecipesTitle:'🔖 已收藏配方', savedPostsTitle:'💬 已收藏帖子',
      emptySavedTitle:'在这里收藏想再看的配方', emptySavedDesc:'点击配方卡片上的书签按钮即可收藏。',
      emptySearchTitle:'没有找到匹配的结果', emptySearchDesc:'请尝试其他关键词或筛选条件。',
      colKind:'分类', colTitle:'标题', colAuthor:'作者', colVotes:'点赞',
      kindExp:'新组合', kindTip:'玩法技巧', kindExpFull:'新组合推荐', exampleTag:'示例',
      gameSugBadge:'🎮 游戏推荐', userSugBadge:'玩家推荐',
      tycoonRankTitle:'🏆 酒馆大亨全球 Top 100', tycoonRankSub:'(游戏内展示 Top 10 · 本站可查前 100 名)',
      modeTimeAttack:'⏱️ 限时挑战', modeInfinite:'♾️ 无尽模式',
      rankSearchPlaceholder:'输入昵称查找我的排名',
      colRank:'排名', colPlayer:'掌柜', colServed:'上酒', colEarnings:'营收', colCombo:'最高连击', colWave:'波次',
      topPostsTitle:'💬 热门社区攻略', rankEmpty:'正在加载排行榜或暂无记录。',
      savedToast:'已收藏', unsavedToast:'已取消收藏', copiedToast:'已复制链接',
      cats:{ '전체':'全部', '기초 재료':'基础材料', 'K-음료':'K-饮品', '과일·편의점':'水果·便利店', '소맥·폭탄주':'烧啤·炸弹酒', '막걸리':'马格利', '특산 명주':'特产名酒', '플레이 팁':'玩法技巧', '새 조합 제안':'新组合推荐', '기초합성':'基础合成' },
      stagesTycoon:{ 1:'街头无醇小摊', 2:'姨母布帐马车', 3:'胡同传统酒馆', 4:'精酿啤酒屋', 5:'天际线酒廊', 6:'赛博朋克未来酒吧' },
      stagesQuiz:{ 1:'基础组合 (No.01~21)', 2:'烧酒·啤酒 (No.22~62)', 3:'传统酒 (No.63~90)', 4:'比例调酒 (No.91~110)', 5:'黄金比例 (No.111~122)', 6:'品牌·特产 (No.123~135)' },
      affiliateTitle:'🛍️ 推荐居家微醺好物 · 合作赞助', affiliateVisit:'去看看 ↗'
    },
    'zh-TW': {
      brandTitle:'調酒所', gameBtn:'K-酒', googleSync:'G 綁定Google', loginBtn:'👤 登入', loginModalTitle:'登入與進度同步', loginModalDesc:'使用與遊戲相同的帳號登入，即可自動同步圖鑑與提示進度。', googleBtn:'使用 Google 繼續', moreProvidersNote:'後續新增的其他登入方式也將在此顯示。', logout:'登出', loggedOut:'已登出。', resynced:'已重新同步 Google 進度。',
      recipes:'配方', tips:'社群', suggestions:'推薦', rankings:'排行榜', updates:'更新公告', blog:'部落格 ↗',
      heroTitle:'韓國調酒配方一覽', search:'搜尋配方或材料', write:'發文', proposeCombo:'推薦組合',
      searchTips:'搜尋貼文或作者', searchSuggestions:'依材料搜尋推薦組合',
      storyBtn:'🎬 查看由來與影片教學', rankTitle:'🏆 人氣配方排行榜', updateTitle:'📢 K-酒 更新公告',
      quizDex:'🎯 問答圖鑑', tycoonDex:'🏪 大亨圖鑑', codeInput:'輸入代碼', close:'關閉', importBtn:'匯入',
      codePlaceholder:'貼上遊戲設定中的分享連結或 KSOOL_SYNC_V1 代碼',
      viewGrouped:'🔓 已解鎖/未解鎖', viewStage:'🗺️ 按階段',
      sortNumber:'按圖鑑編號', sortRecommended:'按推薦攻略', sortSimple:'按材料最少',
      unlockedSection:'🔓 已解鎖配方', lockedSection:'🔒 尚未解鎖的配方',
      noUnlocked:'尚無已解鎖配方。請在遊戲內調製或點擊上方綁定 Google 同步進度。',
      stageHiddenNotice:'🔒 為防劇透，已隱藏 {n} 個未解鎖的後續階段。在遊戲內解鎖並同步後即可顯示。',
      lockedModeHint:'🔒 {mode}模式解鎖後公開', modeQuiz:'問答', modeTycoon:'大亨',
      orderBadge:'按順序', countUnit:'個',
      savedRecipesTitle:'🔖 已收藏配方', savedPostsTitle:'💬 已收藏貼文',
      emptySavedTitle:'在這裡收藏想再看的配方', emptySavedDesc:'點擊配方卡片上的書籤按鈕即可收藏。',
      emptySearchTitle:'沒有找到相符的結果', emptySearchDesc:'請嘗試其他關鍵字或篩選條件。',
      colKind:'分類', colTitle:'標題', colAuthor:'作者', colVotes:'按讚',
      kindExp:'新組合', kindTip:'玩法技巧', kindExpFull:'新組合推薦', exampleTag:'範例',
      gameSugBadge:'🎮 遊戲推薦', userSugBadge:'玩家推薦',
      tycoonRankTitle:'🏆 酒館大亨全球 Top 100', tycoonRankSub:'(遊戲內顯示 Top 10 · 本站可查前 100 名)',
      modeTimeAttack:'⏱️ 限時挑戰', modeInfinite:'♾️ 無盡模式',
      rankSearchPlaceholder:'輸入暱稱尋找我的排名',
      colRank:'排名', colPlayer:'掌櫃', colServed:'上酒', colEarnings:'營收', colCombo:'最高連擊', colWave:'波次',
      topPostsTitle:'💬 熱門社群攻略', rankEmpty:'正在載入排行榜或尚無紀錄。',
      savedToast:'已收藏', unsavedToast:'已取消收藏', copiedToast:'已複製連結',
      cats:{ '전체':'全部', '기초 재료':'基礎材料', 'K-음료':'K-飲品', '과일·편의점':'水果·便利店', '소맥·폭탄주':'燒啤·炸彈酒', '막걸리':'馬格利', '특산 명주':'特產名酒', '玩法技巧':'玩法技巧', '플레이 팁':'玩法技巧', '새 조합 제안':'新組合推薦', '기초합성':'基礎合成' },
      stagesTycoon:{ 1:'街頭無醇小攤', 2:'姨母布帳馬車', 3:'巷弄傳統酒館', 4:'精釀啤酒屋', 5:'天際線酒廊', 6:'賽博龐克未來酒吧' },
      stagesQuiz:{ 1:'基礎組合 (No.01~21)', 2:'燒酒·啤酒 (No.22~62)', 3:'傳統酒 (No.63~90)', 4:'比例調酒 (No.91~110)', 5:'黃金比例 (No.111~122)', 6:'品牌·特產 (No.123~135)' },
      affiliateTitle:'🛍️ 推薦居家微醺好物 · 合作贊助', affiliateVisit:'去看看 ↗'
    },
    fr: {
      brandTitle:'Mix Club', gameBtn:'K-Sool', googleSync:'G Synchro Google', loginBtn:'👤 Connexion', loginModalTitle:'Connexion & Synchro', loginModalDesc:'Connectez-vous avec votre compte de jeu pour synchroniser vos recettes et indices.', googleBtn:'Continuer avec Google', moreProvidersNote:'Les autres modes de connexion apparaîtront ici.', logout:'Déconnexion', loggedOut:'Déconnecté.', resynced:'Progression synchronisée avec Google.',
      recipes:'Recettes', tips:'Communauté', suggestions:'Combos', rankings:'Classement', updates:'Nouveautés', blog:'Blog ↗',
      heroTitle:'Recettes K-Sool.', search:'Rechercher recettes ou ingrédients', write:'Publier', proposeCombo:'Proposer un combo',
      searchTips:'Rechercher des articles ou auteurs', searchSuggestions:'Rechercher par ingrédient',
      storyBtn:'🎬 Histoire & Guide Vidéo', rankTitle:'🏆 Top Combos & Classement', updateTitle:'📢 Mises à jour K-Sool',
      quizDex:'🎯 Quiz Dex', tycoonDex:'🏪 Tycoon Dex', codeInput:'Entrer un code', close:'Fermer', importBtn:'Importer',
      codePlaceholder:'Collez le lien ou code KSOOL_SYNC_V1 depuis le jeu',
      viewGrouped:'🔓 Débloqués/Verrouillés', viewStage:'🗺️ Par étape',
      sortNumber:'Par n°', sortRecommended:'Recommandés', sortSimple:'Moins d’ingrédients',
      unlockedSection:'🔓 Recettes débloquées', lockedSection:'🔒 Recettes verrouillées',
      noUnlocked:'Aucune recette débloquée pour le moment. Jouez ou synchronisez votre compte Google.',
      stageHiddenNotice:'🔒 {n} étape(s) supérieure(s) masquée(s) pour éviter les spoilers.',
      lockedModeHint:'🔒 Débloquer en mode {mode}', modeQuiz:'Quiz', modeTycoon:'Tycoon',
      orderBadge:'Dans l’ordre', countUnit:'',
      savedRecipesTitle:'🔖 Recettes enregistrées', savedPostsTitle:'💬 Articles enregistrés',
      emptySavedTitle:'Enregistrez vos recettes favorites', emptySavedDesc:'Appuyez sur le signet d’une carte pour la sauvegarder.',
      emptySearchTitle:'Aucun résultat', emptySearchDesc:'Essayez un autre mot-clé ou filtre.',
      colKind:'Type', colTitle:'Titre', colAuthor:'Auteur', colVotes:'Votes',
      kindExp:'Nouveau combo', kindTip:'Astuce', kindExpFull:'Idée de combo', exampleTag:'Exemple',
      gameSugBadge:'🎮 Choix du jeu', userSugBadge:'Combo joueur',
      tycoonRankTitle:'🏆 Bar Tycoon Top 100 Mondial', tycoonRankSub:'(Top 10 en jeu · Top 100 ici)',
      modeTimeAttack:'⏱️ Contre-la-montre', modeInfinite:'♾️ Infini',
      rankSearchPlaceholder:'Rechercher votre pseudo',
      colRank:'Rang', colPlayer:'Joueur', colServed:'Servis', colEarnings:'Revenus', colCombo:'Combo max', colWave:'Vague',
      topPostsTitle:'💬 Astuces populaires', rankEmpty:'Chargement du classement ou aucun record.',
      savedToast:'Enregistré', unsavedToast:'Retiré', copiedToast:'Lien copié',
      cats:{ '전체':'Tout', '기초 재료':'Base', 'K-음료':'K-Boissons', '과일·편의점':'Fruits & Épicerie', '소맥·폭탄주':'Somaek & Bombes', '막걸리':'Makgeolli', '특산 명주':'Spécialités', '플레이 팁':'Astuces', '새 조합 제안':'Nouveaux combos', '기초합성':'Mélange de base' },
      stagesTycoon:{ 1:'Stand sans alcool', 2:'Pojangmacha', 3:'Taverne traditionnelle', 4:'Pub artisanal', 5:'Skyline Lounge', 6:'Bar futuriste' },
      stagesQuiz:{ 1:'Bases (No.01~21)', 2:'Soju & Bière (No.22~62)', 3:'Traditionnels (No.63~90)', 4:'Proportions (No.91~110)', 5:'Ratios d’or (No.111~122)', 6:'Spécialités (No.123~135)' },
      affiliateTitle:'🛍️ Boutique & Partenaires recommandés', affiliateVisit:'Découvrir ↗'
    },
    es: {
      brandTitle:'Mix Club', gameBtn:'K-Sool', googleSync:'G Synchro Google', loginBtn:'👤 Iniciar sesión', loginModalTitle:'Iniciar sesión y sincronizar', loginModalDesc:'Inicia sesión con tu cuenta del juego para sincronizar recetas y pistas.', googleBtn:'Continuar con Google', moreProvidersNote:'Otros métodos de acceso aparecerán aquí.', logout:'Cerrar sesión', loggedOut:'Sesión cerrada.', resynced:'Progreso sincronizado con Google.',
      recipes:'Recetas', tips:'Comunidad', suggestions:'Combos', rankings:'Ranking', updates:'Novedades', blog:'Blog ↗',
      heroTitle:'Recetas K-Sool.', search:'Buscar recetas o ingredientes', write:'Publicar', proposeCombo:'Sugerir combo',
      searchTips:'Buscar publicaciones o autores', searchSuggestions:'Buscar combos por ingrediente',
      storyBtn:'🎬 Historia y guía en video', rankTitle:'🏆 Top Combos y Ranking', updateTitle:'📢 Actualizaciones K-Sool',
      quizDex:'🎯 Quiz Dex', tycoonDex:'🏪 Tycoon Dex', codeInput:'Ingresar código', close:'Cerrar', importBtn:'Importar',
      codePlaceholder:'Pega el enlace o código KSOOL_SYNC_V1 del juego',
      viewGrouped:'🔓 Desbloqueados/Bloqueados', viewStage:'🗺️ Por etapa',
      sortNumber:'Por n.º', sortRecommended:'Recomendados', sortSimple:'Menos ingredientes',
      unlockedSection:'🔓 Recetas desbloqueadas', lockedSection:'🔒 Recetas bloqueadas',
      noUnlocked:'Aún no hay recetas desbloqueadas. Mezcla en el juego o sincroniza con Google.',
      stageHiddenNotice:'🔒 {n} etapa(s) superior(es) oculta(s) para evitar spoilers.',
      lockedModeHint:'🔒 Desbloquear en modo {mode}', modeQuiz:'Quiz', modeTycoon:'Tycoon',
      orderBadge:'En orden', countUnit:'',
      savedRecipesTitle:'🔖 Recetas guardadas', savedPostsTitle:'💬 Publicaciones guardadas',
      emptySavedTitle:'Guarda tus recetas favoritas', emptySavedDesc:'Pulsa el marcador en cualquier receta para guardarla.',
      emptySearchTitle:'Sin resultados', emptySearchDesc:'Prueba con otra palabra clave o filtro.',
      colKind:'Tipo', colTitle:'Título', colAuthor:'Autor', colVotes:'Votos',
      kindExp:'Nuevo combo', kindTip:'Consejo', kindExpFull:'Idea de combo', exampleTag:'Ejemplo',
      gameSugBadge:'🎮 Sugerencia del juego', userSugBadge:'Combo de jugador',
      tycoonRankTitle:'🏆 Bar Tycoon Top 100 Mundial', tycoonRankSub:'(Top 10 en juego · Top 100 aquí)',
      modeTimeAttack:'⏱️ Contrarreloj', modeInfinite:'♾️ Infinito',
      rankSearchPlaceholder:'Buscar tu apodo en el ranking',
      colRank:'Puesto', colPlayer:'Jugador', colServed:'Servidos', colEarnings:'Ingresos', colCombo:'Combo máx.', colWave:'Oleada',
      topPostsTitle:'💬 Consejos populares', rankEmpty:'Cargando ranking o aún sin registros.',
      savedToast:'Guardado', unsavedToast:'Eliminado', copiedToast:'Enlace copiado',
      cats:{ '전체':'Todo', '기초 재료':'Base', 'K-음료':'K-Bebidas', '과일·편의점':'Frutas y tienda', '소맥·폭탄주':'Somaek y bombas', '막걸리':'Makgeolli', '특산 명주':'Especialidades', '플레이 팁':'Consejos', '새 조합 제안':'Nuevos combos', '기초합성':'Mezcla base' },
      stagesTycoon:{ 1:'Puesto sin alcohol', 2:'Pojangmacha', 3:'Taberna tradicional', 4:'Pub artesanal', 5:'Skyline Lounge', 6:'Bar futurista' },
      stagesQuiz:{ 1:'Bases (No.01~21)', 2:'Soju y cerveza (No.22~62)', 3:'Tradicionales (No.63~90)', 4:'Proporciones (No.91~110)', 5:'Ratios de oro (No.111~122)', 6:'Especialidades (No.123~135)' },
      affiliateTitle:'🛍️ Tienda y socios recomendados', affiliateVisit:'Ver ↗'
    }
  };
  const pt = k => (PORTAL_UI[portalLang] && PORTAL_UI[portalLang][k]) || PORTAL_UI.en[k] || k;
  const catLabel = c => gameI18n[portalLang]?.categories?.[c] || (PORTAL_UI[portalLang]?.cats?.[c]) || gameI18n.en?.categories?.[c] || (PORTAL_UI.en?.cats?.[c]) || c;
  const isDefaultKSoolStages = Array.isArray(data.stages) && data.stages.some(s => s.title === '길거리 무알콜 노점');
  const stageTitle = (step) => {
    const isTycoon = syncedProgress.mode === 'tycoon';
    const dict = PORTAL_UI[portalLang] || PORTAL_UI.en;
    const map = isTycoon ? dict.stagesTycoon : dict.stagesQuiz;
    const dataStage = Array.isArray(data.stages) ? data.stages.find(s => Number(s.step_id) === Number(step)) : null;
    const dataTycoon = Array.isArray(data.tycoon_stages) ? data.tycoon_stages.find(s => Number(s.stageNum) === Number(step)) : null;
    const raw = (isDefaultKSoolStages || !dataStage)
      ? ((map && map[step]) || (isTycoon ? dataTycoon?.name : dataStage?.title) || `Stage ${step}`)
      : ((isTycoon ? (dataTycoon?.titles?.[portalLang] || dataTycoon?.name) : (dataStage?.titles?.[portalLang] || dataStage?.title)) || `Stage ${step}`);
    if (isTycoon) return raw;
    const base = raw.replace(/\s*\(No\.[^)]+\)/, '');
    const nums = data.recipes.filter(r => (Number(r.step_id) || 1) === step).map(r => Number(r.recipe_number)).filter(n => n > 0);
    if (!nums.length) return base;
    const min = String(Math.min(...nums)).padStart(2, '0');
    const max = String(Math.max(...nums)).padStart(2, '0');
    return `${base} (No.${min}~${max})`;
  };
  const name = i => {
    const koFallback = i?.display_name || i?.name || 'Unknown';
    if (!i || portalLang === 'ko') return koFallback;
    const entities = gameI18n[portalLang]?.entities || {};
    const enEntities = gameI18n.en?.entities || {};
    const key = i.detail_id != null ? `det:${i.detail_id}` : i.recipe_id != null ? `rec:${i.recipe_id}` : i.ingredient_id != null ? `ing:${i.ingredient_id}` : null;
    return (key && (entities[key] || enEntities[key])) || koFallback;
  };
  const recipeDesc = r => {
    if (!r) return '';
    if (portalLang === 'ko') return r.description || '';
    const id = String(r.recipe_id);
    return gameI18n[portalLang]?.recipeTexts?.[id]?.description || gameI18n.en?.recipeTexts?.[id]?.description || r.description || '';
  };
  const recipeHint = r => {
    if (!r) return '';
    if (portalLang === 'ko') return r.unlock_hint || r.description || '';
    const id = String(r.recipe_id);
    return gameI18n[portalLang]?.recipeTexts?.[id]?.hint || gameI18n.en?.recipeTexts?.[id]?.hint || r.unlock_hint || r.description || '';
  };
  const ingredientFor = item => details.get(item.detail_id || item.detail_ingredient_id) || ingredients.get(item.ingredient_id);
  const colors = ['#d5f88a','#ffdb69','#bce8f0','#f5b9d1','#d3bffc','#ffb78b','#aeddc1','#c5d5fc','#f1e58a'];
  const storageKey = GAME_ID === 'ksool' ? 'ksool-external-community-draft-v1' : `ksool-external-community-draft-v1-${GAME_ID}`;
  let stored = {};
  try { stored = JSON.parse(localStorage.getItem(storageKey) || '{}') || {}; } catch (_) {}
  let posts = [];
  let suggestions = [], serverConnected=false, refreshQueue=Promise.resolve();
  const api = async (path, options={}) => {
    const response=await fetch('/api'+path,{credentials:'same-origin',...options,headers:{'Content-Type':'application/json','X-KSool-Game':GAME_ID,...options.headers}});
    const result=await response.json();if(!response.ok)throw new Error(result.error||'연결 실패');return result;
  };
  function syncCommunity(){const next=refreshQueue.then(loadCommunity);refreshQueue=next.catch(()=>{});return next;}
  async function loadCommunity(){
    try{
      const prevSnap = JSON.stringify({ posts, suggestions, serverConnected });
      const [feed,combos]=await Promise.all([api('/posts'),api('/suggestions')]);
      const nextPosts=[...(feed.posts||[])];
      const nextSuggestions=(combos.suggestions||[]).map(s=>({...s,myVote:combos.userVotes[s.suggestion_key]||null}));
      let before=feed.nextBefore;
      while(before){const page=await api('/posts?before='+encodeURIComponent(before));nextPosts.push(...page.posts);before=page.nextBefore;}
      before=combos.nextBefore;
      while(before){const page=await api('/suggestions?before='+encodeURIComponent(before));nextSuggestions.push(...page.suggestions.map(s=>({...s,myVote:page.userVotes[s.suggestion_key]||null})));before=page.nextBefore;}
      posts=nextPosts;
      suggestions=nextSuggestions;
      serverConnected=true;
      $('#connection-status').textContent='● 커뮤니티 연결됨';
      if (JSON.stringify({ posts, suggestions, serverConnected }) !== prevSnap) render();
    }
    catch(error){serverConnected=false;$('#connection-status').textContent='○ 서버 연결 실패';toast('커뮤니티 연결 실패 · 새로고침해 주세요');}
  }
  const bookmarks = new Set(Array.isArray(stored.bookmarks) ? stored.bookmarks.filter(i => typeof i === 'string') : []);
  const helpful = new Set(Array.isArray(stored.helpful) ? stored.helpful.filter(i => typeof i === 'string') : []);
  const progressStorageKey = GAME_ID === 'ksool' ? 'ksool-community-progress-v1' : `ksool-community-progress-v1-${GAME_ID}`;
  const FREE_STARTER_INGREDIENTS = Array.isArray(data.free_starter_ids) && data.free_starter_ids.length ? data.free_starter_ids : [202, 206, 205, 701, 301];
  const normalizeRecIds = (arr) => (Array.isArray(arr) ? [...new Set(arr.map(v => Number(String(v).replace(/^rec:/, ''))).filter(n => byId.has(n)))] : []);
  const normalizeIngIds = (arr) => (Array.isArray(arr) ? arr.map(v => Number(String(v).replace(/^ing:/, ''))).filter(n => Number.isInteger(n) && n > 0) : []);
  function decodeSyncInput(rawInput) {
    const text = String(rawInput || '').trim();
    if (!text) return null;
    let token = text;
    if (/^https?:\/\//i.test(text) || text.includes('sync=')) {
      try {
        const u = new URL(text.startsWith('http') ? text : `https://ksool.minibig.pw/${text.replace(/^[/?#]+/, '')}`);
        token = u.searchParams.get('sync') || token;
      } catch (_) {
        const m = text.match(/[?&#]sync=([^&#\s]+)/);
        if (m) token = decodeURIComponent(m[1]);
      }
    }
    if (token.startsWith('KSOOL_SYNC_V1:')) token = token.slice('KSOOL_SYNC_V1:'.length).trim();
    try {
      const norm = token.replace(/-/g, '+').replace(/_/g, '/');
      const pad = norm.length % 4 ? '='.repeat(4 - (norm.length % 4)) : '';
      const bin = atob(norm + pad);
      const bytes = new Uint8Array(bin.length);
      for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
      const payload = JSON.parse(new TextDecoder().decode(bytes));
      if (!payload || payload.v !== 1) return null;
      return {
        tycoon: normalizeRecIds(payload.tycoon?.unlockedRecipeIds),
        quiz: normalizeRecIds(payload.quiz?.unlockedRecipeIds),
        tycoonIngredients: normalizeIngIds([...(payload.tycoon?.unlockedIngredientIds || []), ...(payload.tycoon?.purchasedIngredientIds || [])]),
        quizIngredients: normalizeIngIds([...(payload.quiz?.unlockedIngredientIds || []), ...(payload.quiz?.purchasedIngredientIds || [])]),
        ts: payload.ts || Date.now()
      };
    } catch (_) { return null; }
  }
  let syncedProgress = (() => {
    try {
      const raw = JSON.parse(localStorage.getItem(progressStorageKey) || 'null');
      if (raw && typeof raw === 'object') {
        return {
          mode: raw.mode === 'tycoon' ? 'tycoon' : 'quiz',
          tycoon: normalizeRecIds(raw.tycoon),
          quiz: normalizeRecIds(raw.quiz),
          tycoonIngredients: normalizeIngIds(raw.tycoonIngredients),
          quizIngredients: normalizeIngIds(raw.quizIngredients)
        };
      }
    } catch (_) {}
    return { mode: 'quiz', tycoon: [], quiz: [], tycoonIngredients: [], quizIngredients: [] };
  })();
  const saveSyncedProgress = () => { try { localStorage.setItem(progressStorageKey, JSON.stringify(syncedProgress)); } catch (_) {} };
  const SUPABASE_URL = 'https://jyjxvwxlwkoedxwkkysj.supabase.co';
  const SUPABASE_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Imp5anh2d3hsd2tvZWR4d2treXNqIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTM0NzY5NDUsImV4cCI6MjEwOTA1Mjk0NX0.wfaRfya2PV4Ykawd6md4fXrO91_TWnyGyusSRa-2fJ8';
  const sbClient = typeof window !== 'undefined' && window.supabase?.createClient
    ? window.supabase.createClient(SUPABASE_URL, SUPABASE_KEY, { auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true } })
    : null;
  let sbUser = null;
  let adminAccessToken = null;
  let isAdminUser = false;
  let isSuperAdmin = false;
  let adminPermissions = [];
  let activeAdminTab = 'reports';
  let affSearchQuery = '';
  let affFilterLocale = 'all';
  let affFilterStatus = 'all';
  let adminData = { reports: [], posts: [], suggestions: [], updates: [], affiliates: [], roles: [], gameSuggestions: [] };
  let dbUpdates = [];
  let affiliatePartners = [];
  let gameSuggestions = [];
  let tycoonRankings = { TIME_ATTACK: [], INFINITE: [] };
  let activeRankMode = 'TIME_ATTACK';
  let rankSearchQuery = (() => { try { return localStorage.getItem('ksool_tycoon_player_name') || ''; } catch (_) { return ''; } })();

  const canAdmin = (perm) => isSuperAdmin || adminPermissions.includes(perm);
  const adminApi = async (path, options = {}) => {
    if (!adminAccessToken && sbClient) {
      const { data } = await sbClient.auth.getSession();
      adminAccessToken = data?.session?.access_token || null;
    }
    if (!adminAccessToken) throw new Error('관리자 인증 토큰이 없습니다.');
    return api(path, { ...options, headers: { ...(options.headers || {}), Authorization: `Bearer ${adminAccessToken}` } });
  };
  async function checkAdminStatus(token) {
    if (!token && sbClient) {
      try {
        const { data } = await sbClient.auth.getSession();
        token = data?.session?.access_token || null;
      } catch (_) {}
    }
    adminAccessToken = token || null;
    if (!adminAccessToken) { isAdminUser = false; isSuperAdmin = false; adminPermissions = []; const btn = $('#admin-nav-btn'); if (btn) btn.hidden = true; return; }
    try {
      const res = await adminApi('/admin/me');
      isAdminUser = Boolean(res?.isAdmin);
      isSuperAdmin = Boolean(res?.isSuperAdmin);
      adminPermissions = Array.isArray(res?.permissions) ? res.permissions : [];
      if (isAdminUser && !canAdmin(activeAdminTab) && activeAdminTab !== 'roles' && activeAdminTab !== 'analytics') {
        activeAdminTab = ['reports','suggestions','updates','affiliates','roles'].find(t => t === 'roles' ? isSuperAdmin : canAdmin(t === 'reports' ? 'posts' : t)) || 'reports';
      }
    } catch (_) { isAdminUser = false; isSuperAdmin = false; adminPermissions = []; }
    const btn = $('#admin-nav-btn');
    if (btn) btn.hidden = !isAdminUser;
    if (isAdminUser && activeTab === 'admin') loadAdminData();
    else render();
  }
  async function loadAdminData() {
    if (!isAdminUser || !adminAccessToken) return;
    try {
      const overview = await adminApi('/admin/overview');
      adminData.reports = overview.reports || [];
      adminData.posts = overview.posts || [];
      adminData.suggestions = overview.suggestions || [];
      adminData.updates = overview.updates || [];
      adminData.affiliates = overview.affiliates || [];
      adminData.roles = overview.roles || [];
      if (sbClient && canAdmin('suggestions')) {
        const gsRes = await sbClient.from('ksool_suggestions').select('*').order('upvotes', { ascending: false }).limit(100);
        if (Array.isArray(gsRes.data)) adminData.gameSuggestions = gsRes.data;
      }
      render();
    } catch (e) { toast(e.message || '관리자 데이터 로드 실패'); }
  }

  function mergeProgressRow(row) {
    if (!row) return;
    // A cloud row is a snapshot, not a delta. Do not retain another account's records.
    syncedProgress.tycoon = normalizeRecIds(row.tycoon_state?.unlockedRecipeIds ?? row.tycoon_unlocked);
    syncedProgress.quiz = normalizeRecIds(row.quiz_state?.unlockedRecipeIds ?? row.quiz_unlocked);
    syncedProgress.tycoonIngredients = normalizeIngIds([...(row.tycoon_state?.unlockedIngredientIds || []), ...(row.tycoon_state?.purchasedIngredientIds || [])]);
    syncedProgress.quizIngredients = normalizeIngIds([...(row.quiz_state?.unlockedIngredientIds || []), ...(row.quiz_state?.purchasedIngredientIds || [])]);
    syncedProgress.tycoonImages = normalizeRecIds(row.tycoon_state?.unlockedImageRecipeIds);
    syncedProgress.quizImages = normalizeRecIds(row.quiz_state?.unlockedImageRecipeIds);
    syncedProgress.tycoonDescs = normalizeRecIds(row.tycoon_state?.unlockedDescRecipeIds);
    syncedProgress.quizDescs = normalizeRecIds(row.quiz_state?.unlockedDescRecipeIds);
    syncedProgress.tycoonHints = (row.tycoon_state?.hintProgressByRecipe && typeof row.tycoon_state.hintProgressByRecipe === 'object') ? row.tycoon_state.hintProgressByRecipe : {};
    syncedProgress.quizHints = (row.quiz_state?.hintProgressByRecipe && typeof row.quiz_state.hintProgressByRecipe === 'object') ? row.quiz_state.hintProgressByRecipe : {};
    saveSyncedProgress();
  }

  let progressRequest = false;
  let progressSyncStarted = false;
  let lastGameMessageAt = 0;
  let followGameMode = true;
  let currentGameMode = null;
  let progressEpoch = 0;
  const gameOrigin = 'https://game.minibig.pw';
  let progressRequestId = crypto.randomUUID();
  let progressReceiver = window.KSoolProgressProtocol.createReceiver(progressRequestId);
  const hasLiveGame = () => lastGameMessageAt > 0 && Date.now() - lastGameMessageAt < 15000;
  let progressStatus = '저장된 기록 · 실시간 게임 연결 대기';
  async function refreshCloudProgress() {
    if (!sbClient || !sbUser || progressRequest || document.hidden || hasLiveGame()) return;
    progressRequest = true;
    const userId = sbUser.id;
    const requestEpoch = progressEpoch;
    const prevSnapshot = JSON.stringify(syncedProgress);
    const prevStatus = progressStatus;
    try {
      const { data: row, error } = await sbClient.from('ksool_user_progress')
        .select('tycoon_state,quiz_state,tycoon_unlocked,quiz_unlocked').eq('user_id', userId).maybeSingle();
      if (userId !== sbUser?.id || hasLiveGame() || requestEpoch !== progressEpoch) return;
      if (error) throw error;
      if (row) mergeProgressRow(row);
      progressStatus = row ? '클라우드 저장 기록 · 5초마다 확인 (게임 저장 후 반영)' : '클라우드 기록 없음 · 게임에서 같은 계정으로 저장해 주세요';
    } catch (_) { progressStatus = '클라우드 갱신 실패 · 기존 기록 표시 중'; }
    finally {
      progressRequest = false;
      if (JSON.stringify(syncedProgress) !== prevSnapshot || progressStatus !== prevStatus) {
        render();
      }
    }
  }
  async function syncFromSupabaseUser() {
    if (!sbClient) return;
    if (progressSyncStarted) return refreshCloudProgress();
    progressSyncStarted = true;
    const { data } = await sbClient.auth.getSession();
    sbUser = data?.session?.user || null;
    await checkAdminStatus(data?.session?.access_token);
    await refreshCloudProgress();
    sbClient.auth.onAuthStateChange((_event, session) => {
      const nextUser = session?.user || null;
      const changed = nextUser?.id !== sbUser?.id;
      sbUser = nextUser;
      setTimeout(() => checkAdminStatus(session?.access_token), 0);
      if (changed && !hasLiveGame()) {
        progressEpoch++;
        syncedProgress = { mode: syncedProgress.mode, tycoon: [], quiz: [], tycoonIngredients: [], quizIngredients: [] };
        saveSyncedProgress();
        progressStatus = '계정 변경 · 기록 확인 중';
        // Run outside the auth callback to avoid locking the auth client.
        setTimeout(() => { refreshCloudProgress(); render(); }, 0);
      }
    });
    setInterval(refreshCloudProgress, 5000);
    window.addEventListener('focus', refreshCloudProgress);
    document.addEventListener('visibilitychange', refreshCloudProgress);
  }

  async function loadRemoteGameData() {
    try {
      const prevSnap = JSON.stringify({ dbUpdates, affiliatePartners, gameSuggestions, tycoonRankings });
      const headers = { apikey: SUPABASE_KEY, Authorization: `Bearer ${SUPABASE_KEY}` };
      const [sugRes, taRes, infRes, updRes, affRes] = await Promise.all([
        fetch(`${SUPABASE_URL}/rest/v1/ksool_suggestions?select=*&is_applied=eq.false&order=upvotes.desc&limit=100`, { headers }),
        fetch(`${SUPABASE_URL}/rest/v1/ksool_tycoon_leaderboard?mode=eq.TIME_ATTACK&select=*&order=served_count.desc,total_earnings.desc&limit=100`, { headers }),
        fetch(`${SUPABASE_URL}/rest/v1/ksool_tycoon_leaderboard?mode=eq.INFINITE&select=*&order=served_count.desc,total_earnings.desc&limit=100`, { headers }),
        api('/updates').catch(() => ({ updates: [] })),
        api('/affiliates').catch(() => ({ partners: [] }))
      ]);
      if (Array.isArray(updRes?.updates)) dbUpdates = updRes.updates;
      if (Array.isArray(affRes?.partners)) affiliatePartners = affRes.partners;
      if (sugRes.ok) {
        const rows = await sugRes.json();
        if (Array.isArray(rows)) {
          gameSuggestions = rows.filter(r => r && r.suggestion_key && Array.isArray(r.items)).map(r => ({ ...r, fromGame: true }));
        }
      }
      if (taRes.ok) {
        const rows = await taRes.json();
        if (Array.isArray(rows)) tycoonRankings.TIME_ATTACK = rows;
      }
      if (infRes.ok) {
        const rows = await infRes.json();
        if (Array.isArray(rows)) tycoonRankings.INFINITE = rows;
      }
      if (JSON.stringify({ dbUpdates, affiliatePartners, gameSuggestions, tycoonRankings }) !== prevSnap) render();
    } catch (_) {}
  }

  function getAvailableIngredients() {
    const isTycoon = syncedProgress.mode === 'tycoon';
    const unlockedRecs = new Set(isTycoon ? syncedProgress.tycoon : syncedProgress.quiz);
    const savedIngs = isTycoon ? syncedProgress.tycoonIngredients : syncedProgress.quizIngredients;
    const available = new Set([...FREE_STARTER_INGREDIENTS, ...savedIngs]);
    for (const ing of data.ingredients_base) {
      if (ing.unlock_recipe_id && unlockedRecs.has(Number(ing.unlock_recipe_id))) {
        available.add(Number(ing.ingredient_id));
      }
    }
    return available;
  }

  const isRecipeUnlocked = (recipeId) => {
    const list = syncedProgress.mode === 'tycoon' ? syncedProgress.tycoon : syncedProgress.quiz;
    return list.includes(Number(recipeId));
  };
  const isImageUnlocked = (recipeId) => {
    if (isRecipeUnlocked(recipeId)) return true;
    const list = syncedProgress.mode === 'tycoon' ? syncedProgress.tycoonImages : syncedProgress.quizImages;
    return Array.isArray(list) && list.includes(Number(recipeId));
  };
  const isDescUnlocked = (recipeId) => {
    if (isRecipeUnlocked(recipeId)) return true;
    const list = syncedProgress.mode === 'tycoon' ? syncedProgress.tycoonDescs : syncedProgress.quizDescs;
    return Array.isArray(list) && list.includes(Number(recipeId));
  };
  const getBaseballHintStage = (recipeId) => {
    if (isRecipeUnlocked(recipeId)) return 3;
    const map = syncedProgress.mode === 'tycoon' ? syncedProgress.tycoonHints : syncedProgress.quizHints;
    const st = map && map[String(Number(recipeId))];
    const arr = Array.isArray(st?.stageCleared) ? st.stageCleared : [];
    return arr.filter(Boolean).length;
  };
  const isItemsUnlocked = (items, availableSet = getAvailableIngredients()) => {
    return Array.isArray(items) && items.every(it => availableSet.has(Number(it.ingredient_id)));
  };
  const getDefaultNickname = () => {
    const saved = localStorage.getItem('community-nickname');
    if (saved) return saved;
    if (sbUser) return (sbUser.user_metadata?.full_name || sbUser.email?.split('@')[0] || '').slice(0, 16);
    return '';
  };

  function requestGameProgress() {
    $('#game-frame')?.contentWindow?.postMessage({type: 'KSOOL_PROGRESS_REQUEST', version: 1, requestId: progressRequestId}, gameOrigin);
  }
  $('#game-frame')?.addEventListener('load', () => {
    progressRequestId = crypto.randomUUID();
    progressReceiver = window.KSoolProgressProtocol.createReceiver(progressRequestId);
    lastGameMessageAt = 0;
    progressEpoch++;
    progressStatus = '게임창 연결 대기 · 마지막 수신 기록 표시';
    requestGameProgress();
    render();
  });
  window.addEventListener('message', event => {
    if (event.origin !== gameOrigin || event.source !== $('#game-frame')?.contentWindow) return;
    const msg = event.data;
    if (!progressReceiver.accept(msg)) return;
    const next = {
      mode: followGameMode ? msg.mode : syncedProgress.mode,
      tycoon: normalizeRecIds(msg.tycoon.unlockedRecipeIds),
      quiz: normalizeRecIds(msg.quiz.unlockedRecipeIds),
      tycoonIngredients: normalizeIngIds([...msg.tycoon.unlockedIngredientIds, ...msg.tycoon.purchasedIngredientIds]),
      quizIngredients: normalizeIngIds([...msg.quiz.unlockedIngredientIds, ...msg.quiz.purchasedIngredientIds])
    };
    const changed = JSON.stringify(next) !== JSON.stringify(syncedProgress) || !hasLiveGame();
    syncedProgress = next;
    currentGameMode = msg.mode;
    lastGameMessageAt = Date.now();
    progressEpoch++;
    progressStatus = '게임창 연결됨 · 현재 플레이 기록';
    event.source.postMessage({type:'KSOOL_PROGRESS_ACK', version:1, requestId:progressRequestId, sequence:msg.sequence}, gameOrigin);
    if (changed) { saveSyncedProgress(); render(); }
  });
  setInterval(() => {
    if (!hasLiveGame()) {
      if (lastGameMessageAt) {
        lastGameMessageAt = 0;
        progressStatus = '게임창 연결 끊김 · 마지막 수신 기록 표시';
        render();
      }
      requestGameProgress();
    }
  }, 5000);
  (() => {
    try {
      const sp = new URLSearchParams(location.search);
      const syncToken = sp.get('sync');
      if (syncToken) {
        const parsed = decodeSyncInput(syncToken);
        if (parsed) {
          progressEpoch++;
          syncedProgress.tycoon = parsed.tycoon;
          syncedProgress.quiz = parsed.quiz;
          syncedProgress.tycoonIngredients = parsed.tycoonIngredients || [];
          syncedProgress.quizIngredients = parsed.quizIngredients || [];
          if (!parsed.quiz.length && parsed.tycoon.length) syncedProgress.mode = 'tycoon';
          saveSyncedProgress();
          sp.delete('sync');
          const next = location.pathname + (sp.toString() ? `?${sp.toString()}` : '') + location.hash;
          history.replaceState(null, '', next);
        }
      }
    } catch (_) {}
  })();
  const examples = [
    {id:'starter',kind:'tip',lang:'ko',title:'비율은 숫자 그대로',body:'×2는 두 개. 카드에 적힌 개수대로 넣으세요.',author:'조합소 안내',recipeId:1,example:true},
    {id:'detail',kind:'tip',lang:'ko',title:'안 되면 상세 재료 확인',body:'브랜드·지역 재료가 필요한 조합도 있어요. 재료 이름을 확인하세요.',author:'조합소 안내',recipeId:null,example:true},
    {id:'spoiler',kind:'tip',lang:'ko',title:'다시 볼 조합은 책갈피',body:'카드 오른쪽 위 책갈피를 누르면 한곳에 모아볼 수 있어요.',author:'조합소 안내',recipeId:null,example:true},
    {id:'starter-en',kind:'tip',lang:'en',title:'Ratios match exact counts',body:'×2 means two units. Add the exact number shown on the recipe card.',author:'Mix Club Guide',recipeId:1,example:true},
    {id:'detail-en',kind:'tip',lang:'en',title:'Check specialty sub-ingredients',body:'Some recipes require specific brands or regional drinks. Check the ingredient label carefully.',author:'Mix Club Guide',recipeId:null,example:true},
    {id:'starter-ja',kind:'tip',lang:'ja',title:'比率はそのままの個数で',body:'×2は2個です。カードに書かれた個数通りに入れてください。',author:'調合所ガイド',recipeId:1,example:true},
    {id:'starter-zh-cn',kind:'tip',lang:'zh-CN',title:'比例直接对应数量',body:'×2代表放入两份，请按照配方卡片上的数字添加材料。',author:'调酒所指南',recipeId:1,example:true},
    {id:'starter-zh-tw',kind:'tip',lang:'zh-TW',title:'比例直接對應數量',body:'×2代表放入兩份，請按照配方卡片上的數字加入材料。',author:'調酒所指南',recipeId:1,example:true}
  ];
  let sharedPost = null;
  const STAGE_META = {
    1: { code: 'STAGE 1', title: '길거리 무알콜 노점' },
    2: { code: 'STAGE 2', title: '이모네 포장마차' },
    3: { code: 'STAGE 3', title: '골목 전통 주점' },
    4: { code: 'STAGE 4', title: '크래프트 비어 펍' },
    5: { code: 'STAGE 5', title: '스카이라인 라운지 바' },
    6: { code: 'STAGE 6', title: '사이버펑크 미래도시 바' }
  };
  let activeViewMode = (() => {
    try { return localStorage.getItem('ksool-recipe-view-mode') === 'stage' ? 'stage' : 'grouped'; } catch (_) { return 'grouped'; }
  })();
  let showManualCodeInput = false;
  const sectionOpenState = new Map();
  const isSectionOpen = (id, defaultOpen) => (sectionOpenState.has(id) ? sectionOpenState.get(id) : defaultOpen);
  let activeTab = 'updates', activeCategory = '전체', activeUnlockFilter = 'all', query = '', sort = 'number', limit = 16, showAnswers = true;
  const revealedSpoilers = new Set();
  let toastTimer;
  const officialRecipeKeyMap = new Map(
    recipes.map(r => [r.items.map(i => `${i.ingredient_id}:${i.detail_ingredient_id||i.detail_id||0}@${i.ratio}`).sort().join('+'), r])
  );
  function validatePost(p) {
    if (!p || typeof p !== 'object' || !['tip','experiment'].includes(p.kind) || typeof p.id !== 'string' || p.id.length > 80 || typeof p.title !== 'string' || !p.title.trim() || p.title.length > 70 || typeof p.body !== 'string' || !p.body.trim() || p.body.length > 1500 || typeof p.author !== 'string' || !p.author.trim() || p.author.length > 16) return false;
    if (p.recipeId != null && !data.recipes.some(r => r.recipe_id === p.recipeId)) return false;
    if (p.kind === 'experiment') {
      if (!Array.isArray(p.items) || p.items.length < 2 || p.items.length > 4) return false;
      const keys = new Set();
      let sum = 0;
      for (const i of p.items) {
        if (!i || !data.ingredients_base.some(b => b.ingredient_id === i.ingredient_id) || !Number.isInteger(i.ratio) || i.ratio < 1 || i.ratio > 10 || keys.has(`${i.ingredient_id}:${i.detail_id||0}`)) return false;
        keys.add(`${i.ingredient_id}:${i.detail_id||0}`);
        sum += i.ratio;
      }
      if (sum > 10) return false;
    }
    return true;
  }
  function persist() {
    try { localStorage.setItem(storageKey,JSON.stringify({bookmarks:[...bookmarks]})); return true; }
    catch (_) { toast('저장 공간이 부족해요. 이번 변경은 새로고침하면 사라질 수 있어요.'); return false; }
  }
  function toast(message) {
    $('#toast').textContent = message;
    $('#toast').classList.add('visible');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => $('#toast').classList.remove('visible'),4000);
  }
  function allPosts() {
    const combined = [...posts,...examples];
    if (sharedPost && !combined.some(p => p.id === sharedPost.id)) combined.unshift(sharedPost);
    return combined;
  }
  function formula(items,withIcons=false) {
    return items.map(i => `${withIcons ? icon(ingredientFor(i),28) : ''}${esc(name(ingredientFor(i)))} <b>×${i.ratio}</b>`).join(' <span class="formula-plus">＋</span> ');
  }
  function mergedSuggestions() {
    const map = new Map();
    for (const s of suggestions) {
      map.set(s.suggestion_key, { ...s, fromCommunity: true });
    }
    for (const gs of gameSuggestions) {
      const existing = map.get(gs.suggestion_key);
      if (existing) {
        existing.upvotes = Math.max(existing.upvotes || 0, gs.upvotes || 0);
        existing.downvotes = Math.max(existing.downvotes || 0, gs.downvotes || 0);
        existing.fromGame = true;
      } else {
        map.set(gs.suggestion_key, { ...gs, myVote: null, fromGame: true });
      }
    }
    return [...map.values()].sort((a, b) => ((b.upvotes || 0) - (b.downvotes || 0)) - ((a.upvotes || 0) - (a.downvotes || 0)));
  }
  function filterRecipes() {
    let result = recipes.filter(r => {
      if (activeTab === 'saved' && !bookmarks.has(`r:${r.recipe_id}`)) return false;
      const unlocked = isRecipeUnlocked(r.recipe_id);
      if (activeTab === 'recipes') {
        if (activeUnlockFilter === 'unlocked' && !unlocked) return false;
        if (activeUnlockFilter === 'locked' && unlocked) return false;
      }
      const category = r.category || '';
      if (GAME_ID !== 'ksool') {
        if (activeCategory !== '전체' && category !== activeCategory) return false;
      } else {
        if (activeCategory === '기초 재료' && category !== '기초합성') return false;
        if (activeCategory === 'K-음료' && category !== 'K-음료') return false;
        if (activeCategory === '막걸리' && !category.includes('막걸리')) return false;
        if (activeCategory === '소맥·폭탄주' && !category.includes('폭탄주')) return false;
        if (activeCategory === '과일·편의점' && !category.includes('편의점')) return false;
        if (activeCategory === '특산 명주' && category !== '특산명주') return false;
      }
      if (!query.trim()) return true;
      const searchable = unlocked
        ? `${name(r)} ${r.formatted_number} ${category} ${r.items.map(i => name(ingredientFor(i))).join(' ')}`
        : `${name(r)} ${r.formatted_number} ${category}`;
      return searchable.toLowerCase().includes(query.toLowerCase());
    });
    if (sort === 'number') result.sort((a,b) => a.recipe_number - b.recipe_number);
    else if (sort === 'simple') result.sort((a,b) => a.items.length - b.items.length || a.recipe_number - b.recipe_number);
    else {
      const featured = [1,2,51,38,80,31,9,27,83]; // Stable recipe IDs survive display-name changes.
      const priority = r => {const i=featured.indexOf(r.recipe_id);return i < 0 ? 100 + r.recipe_number : i;};
      result.sort((a,b) => priority(a)-priority(b));
    }
    return result;
  }
  function cardColorForCategory(cat) {
    const c = String(cat || '');
    if (c === '기초합성') return '#fef3c7';
    if (c === 'K-음료' || c.includes('음료')) return '#dff5f2';
    if (c.includes('편의점')) return '#e2f3e7';
    if (c.includes('소맥') || c.includes('폭탄')) return '#fde7dc';
    if (c.includes('막걸리')) return '#e3effb';
    if (c.includes('특산') || c.includes('명주')) return '#ede8fa';
    return '#fef3c7';
  }
  function recipeCard(r,index) {
    const saved = bookmarks.has(`r:${r.recipe_id}`);
    const modeName = syncedProgress.mode === 'tycoon' ? pt('modeTycoon') : pt('modeQuiz');
    if (!isRecipeUnlocked(r.recipe_id)) {
      return `<article class="recipe-card is-locked" style="--card-color:#ece8dc;"><div class="compact-card-head"><span class="compact-recipe-icon" style="display:grid;place-items:center;width:28px;height:28px;border:1.5px solid var(--ink);background:#fffdf5;font-size:14px;">🔒</span><div class="compact-card-title"><span class="card-number">${esc(r.formatted_number)}</span><h3>${esc(name(r))}</h3></div><button class="bookmark ${saved?'is-saved':''}" data-bookmark="r:${r.recipe_id}" aria-label="${esc(name(r))}" aria-pressed="${saved}">${uiIcon('bookmark',16)}</button></div><div class="inline-formula" style="justify-content:center; padding:8px; color:var(--muted); font-size:11px; font-weight:750; text-align:center;">${esc(pt('lockedModeHint').replace('{mode}', modeName))}</div><div class="compact-card-footer"><span class="compact-category">${esc(catLabel(r.category))}</span></div></article>`;
    }
    return `<article class="recipe-card" data-recipe="${r.recipe_id}" style="--card-color:${cardColorForCategory(r.category)};cursor:pointer;"><div class="compact-card-head"><span class="compact-recipe-icon">${icon(r,40)}</span><div class="compact-card-title"><span class="card-number">${esc(r.formatted_number)}</span><h3>${esc(name(r))}</h3></div><button class="bookmark ${saved?'is-saved':''}" data-bookmark="r:${r.recipe_id}" aria-label="${esc(name(r))}" aria-pressed="${saved}">${uiIcon('bookmark',16)}</button></div><div class="inline-formula">${r.items.map((i,n)=>`<span class="formula-item">${r.requires_order?`<span class="ingredient-order">${n+1}</span>`:''}<span class="formula-image">${icon(ingredientFor(i),30)}<b>×${i.ratio}</b></span><span class="ingredient-name">${esc(name(ingredientFor(i)))}</span></span>`).join('<span class="formula-plus">+</span>')}</div><div class="compact-card-footer"><span class="compact-category">${esc(catLabel(r.category))}</span>${r.requires_order?`<span class="order-badge">${esc(pt('orderBadge'))}</span>`:''}<button data-share-recipe="${r.recipe_id}" aria-label="${esc(name(r))}">${uiIcon('share',15)}</button></div></article>`;
  }
  function voteControls(p){
    const target=p.suggestion_key?`s:${p.suggestion_key}`:`p:${p.id}`;
    return `<span class="vote-controls">${['UP','DOWN'].map(type=>`<button data-vote-target="${esc(target)}" data-vote-type="${type}" aria-label="${type==='UP'?'👍':'👎'}" aria-pressed="${p.myVote===type}">${uiIcon(type==='UP'?'up':'down',15)}<span>${type==='UP'?(p.upvotes||0):(p.downvotes||0)}</span></button>`).join('')}</span>`;
  }
  function suggestionCard(s,index){
    const badge = s.fromGame ? pt('gameSugBadge') : pt('userSugBadge');
    const langCode = getLangBadgeCode(s.lang || 'ko');
    return `<article class="suggestion-card" style="--card-color:${colors[index%colors.length]}"><div class="suggestion-badge"><span>${esc(badge)}</span><span class="lang-chip">${esc(langCode)}</span></div><div class="card-formula">${formula(s.items,true)}</div><div class="suggestion-actions">${voteControls(s)}<button data-copy-combo="${esc(s.suggestion_key)}" aria-label="Share">${uiIcon('share',16)}</button></div></article>`;
  }
  function boardMarkup(rows) {
    if (!rows.length) return '';
    return `<div class="community-board"><div class="board-head"><span>${esc(pt('colKind'))}</span><span>${esc(pt('colTitle'))}</span><span>${esc(pt('colAuthor'))}</span></div>${rows.map(p => `<article class="board-row"><span class="board-kind ${p.kind === 'experiment' ? 'is-exp' : ''}">${esc(p.kind === 'experiment' ? pt('kindExp') : pt('kindTip'))}</span><button class="board-title" data-comments="${esc(p.id)}"><span class="lang-chip">${esc(getLangBadgeCode(p.lang || 'ko'))}</span> ${esc(p.title)} <small>[${p.commentCount || 0}]${p.example ? ` · ${esc(pt('exampleTag'))}` : ''}</small></button><span class="board-author">${esc(p.author)}</span></article>`).join('')}</div>`;
  }
  function postCard(p) {
    const avail = getAvailableIngredients();
    const hasLockedIngredient = p.kind === 'experiment' && Array.isArray(p.items) && !isItemsUnlocked(p.items, avail);
    const revealed = revealedSpoilers.has(p.id);
    const formulaHtml = p.kind === 'experiment'
      ? (hasLockedIngredient && !revealed
        ? `<div class="spoiler-shield"><span>🔒 미해금 재료가 포함된 실험 조합입니다.</span><button type="button" data-reveal-spoiler="${esc(p.id)}">스포일러 확인</button></div>`
        : `<div class="card-formula">${formula(p.items,true)}</div><p class="detail-note">실험 · 정답 미확인</p>`)
      : '';
    return `<article class="tip-card" data-post-card="${esc(p.id)}"><div class="tip-card-top"><span class="tip-kind">${esc(p.kind === 'experiment' ? pt('kindExpFull') : pt('kindTip'))}</span><span class="lang-chip">${esc(getLangBadgeCode(p.lang || 'ko'))}</span><span>${p.example ? esc(pt('exampleTag')) : p === sharedPost ? '공유' : p.isMine?'내 글':'공유 글'}</span></div><h3 data-post-title="${esc(p.id)}">${esc(p.title)}</h3><p data-post-body="${esc(p.id)}">${renderBodyWithSafeHelpLinks(p.body)}</p>${formulaHtml}<div class="tip-footer"><span class="tip-author"><span class="tip-avatar">${esc(p.author.slice(0,1))}</span>${esc(p.author)}</span><div class="tip-card-actions">${p.example?'':`${voteControls(p)}${p.isMine ? `<button data-delete-post="${esc(p.id)}" aria-label="내 팁 삭제">${uiIcon('trash',17)}</button>` : ''}<button data-comments="${esc(p.id)}" aria-label="댓글">${uiIcon('comment',17)}<span>${p.commentCount||0}</span></button><button data-report="${esc(p.id)}" aria-label="글 신고">${uiIcon('flag',15)}</button>`}</div></div>${p.recipeId ? `<button class="text-link" data-recipe="${p.recipeId}">조합 ↗</button>` : ''}</article>`;
  }
  function applyPortalLangUi() {
    document.documentElement.lang = portalLang;
    const sel = $('#portal-lang-select');
    if (sel) sel.value = portalLang;
    const gameSwitcher = $('#game-switcher');
    if (gameSwitcher) {
      gameSwitcher.value = GAME_ID;
      if (!gameSwitcher.dataset.bound) {
        gameSwitcher.dataset.bound = '1';
        gameSwitcher.onchange = () => {
          const next = gameSwitcher.value;
          if (GAME_PROFILES[next] && next !== GAME_ID) {
            try {
              if (typeof window.gtag === 'function') {
                window.gtag('event', 'select_content', {
                  content_type: 'community_game_switch',
                  item_id: next,
                  app_section: 'community',
                  game_id: GAME_ID
                });
              }
            } catch (_) {}
            location.href = `/${next}/${location.search || ''}`;
          }
        };
      }
    }
    const shortGameName = activeGameProfile.short[portalLang] || activeGameProfile.short.en || 'K-Sool';
    const brandTitleEl = $('#brand-title');
    if (brandTitleEl) brandTitleEl.textContent = GAME_ID === 'ksool' ? pt('brandTitle') : `${shortGameName} ${pt('brandTitle')}`;
    const brandLinkEl = $('.brand');
    if (brandLinkEl) brandLinkEl.setAttribute('aria-label', `${shortGameName} ${pt('brandTitle')}`);
    const brandLogoEl = $('.brand-logo-img');
    if (brandLogoEl) brandLogoEl.alt = shortGameName;
    const gameBtnLabel = $('#game-dock-btn-label');
    if (gameBtnLabel) gameBtnLabel.textContent = shortGameName;
    const dockTitleEl = $('.game-dock-toolbar strong');
    if (dockTitleEl) dockTitleEl.textContent = shortGameName;
    const dockAsideEl = $('#game-dock');
    if (dockAsideEl) dockAsideEl.setAttribute('aria-label', `${shortGameName} ${portalLang === 'ko' ? '모바일 게임' : 'Mobile Game'}`);
    const dockFrameEl = $('#game-frame');
    if (dockFrameEl) dockFrameEl.title = `${shortGameName} ${portalLang === 'ko' ? '게임 — 모바일 화면' : 'Game — Mobile View'}`;
    const kickerEl = $('.compact-banner .banner-kicker');
    if (kickerEl) kickerEl.textContent = activeGameProfile.kicker;
    const seriesLink = $('footer a[href*="minibig.pw/series/"]');
    if (seriesLink) {
      seriesLink.href = `https://minibig.pw/series/${GAME_ID}.html`;
      seriesLink.textContent = portalLang === 'ko' ? `${shortGameName} 소개` : `${shortGameName} Guide`;
    }
    if (GAME_ID !== 'ksool') {
      document.title = `${shortGameName} ${pt('brandTitle')} — Minibig Studio`;
    }
    const gameToggleBtn = $('#toggle-game-dock');
    const gameDockEl = $('#game-dock');
    if (gameToggleBtn) {
      const isAdminTab = activeTab === 'admin';
      gameToggleBtn.hidden = isAdminTab;
      if (isAdminTab && gameDockEl && !gameDockEl.hidden) {
        gameDockEl.hidden = true;
        document.body.classList.remove('game-dock-open');
        gameToggleBtn.setAttribute('aria-expanded', 'false');
      }
    }
    const logoutBtn = $('#header-logout-btn');
    if (logoutBtn) {
      logoutBtn.title = pt('logout');
      logoutBtn.setAttribute('aria-label', pt('logout'));
    }
    $$('[data-nav]').forEach(b => {
      const k = b.dataset.nav;
      if (k !== 'saved' && PORTAL_UI[portalLang]?.[k]) b.textContent = pt(k);
    });
    const blogLink = $('.nav-blog-link');
    if (blogLink) blogLink.textContent = pt('blog');
    const bannerEl = $('.compact-banner');
    if (bannerEl) bannerEl.hidden = activeTab !== 'recipes';
    const h1 = $('.compact-banner h1');
    if (h1) h1.textContent = (GAME_ID !== 'ksool' && portalLang !== 'ko') ? `${shortGameName} Recipes.` : pt('heroTitle');
    const toolbarEl = $('.compact-toolbar');
    const showToolbar = !['rankings', 'updates', 'admin'].includes(activeTab);
    if (toolbarEl) toolbarEl.hidden = !showToolbar;
    const composeBtnEl = $('[data-compose]');
    const showCommunityActions = ['tips', 'suggestions'].includes(activeTab);
    if (composeBtnEl) {
      composeBtnEl.hidden = !showCommunityActions;
      if (showCommunityActions) {
        composeBtnEl.innerHTML = `${uiIcon('plus')} ${esc(activeTab === 'suggestions' ? pt('proposeCombo') : pt('write'))}`;
      }
    }
    const searchEl = $('#search');
    if (searchEl) {
      searchEl.placeholder = activeTab === 'tips' ? pt('searchTips') : activeTab === 'suggestions' ? pt('searchSuggestions') : pt('search');
    }
  }
  const UPDATE_LOGS = [
    {
      version: 'v3.2',
      date: '2026-12-22',
      title: {
        ko: '[운영자 패치노트] K-음식 밥상(65종) 커뮤니티 합류 & 5종 시리즈 통합',
        en: '[Patch Notes] K-Food Table (65 Recipes) Joins the 5-Game Community Portal',
        ja: '[パッチノート] K-フード食卓（65種）コミュニティ追加＆5作品統合',
        'zh-CN': '[更新日志] K-韩食餐桌（65种）加入社区站，全5款系列整合',
        'zh-TW': '[更新日誌] K-韓食餐桌（65種）加入社群站，全5款系列整合',
        fr: '[Notes de mise à jour] K-Food Table (65 recettes) rejoint le portail des 5 jeux',
        es: '[Notas de parche] K-Food Table (65 recetas) se suma al portal de 5 juegos'
      },
      body: {
        ko: '• 미니빅 스튜디오 5번째 K-푸드 시리즈 K-음식(65종, 121종 재료) 도감과 스테이지 공략을 커뮤니티 사이트(/kfood/)에서 바로 볼 수 있습니다.\n• K-술(99종)·K-안주(75종)·K-디저트(79종)·K-김밥(79종)·K-음식(65종) 각 게임별 커스텀 캘리그라피 로고와 동적 카테고리 필터를 적용했습니다.\n• 비주류 음료 36종은 전체이용가 K-Drink 에디션으로 분리됨에 따라 K-술 도감을 최신 99종 기준으로 재정비했습니다.',
        en: '• Added K-Food Table (65 recipes, 121 ingredients) to the community portal (/kfood/) alongside K-Sool, K-Anju, K-Dessert, and K-Gimbap.\n• Applied matching calligraphy logos and dynamic per-game category filters across all 5 titles.\n• Aligned the K-Sool catalog to 99 recipes following the separation of 36 non-alcoholic drinks into K-Drink.',
        ja: '• 第5作「K-フード食卓（65種・材料121種）」の図鑑とステージ攻略をコミュニティサイト（/kfood/）に追加しました。\n• 全5作品に統一カリグラフィーロゴとゲーム別カテゴリフィルターを適用しました。\n• ノンアルコールドリンク36種のK-Drink分離に合わせ、K-酒図鑑を最新99種に整備しました。',
        'zh-CN': '• 社区站新增第 5 款作品「K-韩食餐桌（65种配方、121种材料）」图鉴与关卡攻略（/kfood/）。\n• 为全部 5 款游戏统一应用手写书法 Logo 及各游戏专属分类筛选。\n• 随 36 款无醇饮品独立至 K-Drink，K-酒图鉴同步整理为最新 99 种。',
        'zh-TW': '• 社群站新增第 5 款作品「K-韓食餐桌（65種配方、121種材料）」圖鑑與關卡攻略（/kfood/）。\n• 為全部 5 款遊戲統一套用手寫書法 Logo 及各遊戲專屬分類篩選。\n• 隨 36 款無醇飲品獨立至 K-Drink，K-酒圖鑑同步整理為最新 99 種。',
        fr: '• Ajout de K-Food Table (65 recettes, 121 ingrédients) sur le portail (/kfood/) aux côtés des 4 autres jeux.\n• Logos calligraphiques assortis et filtres de catégories dynamiques sur les 5 titres.\n• Catalogue K-Sool réaligné sur 99 recettes suite au transfert des 36 boissons sans alcool vers K-Drink.',
        es: '• Se añadió K-Food Table (65 recetas, 121 ingredientes) al portal (/kfood/) junto a los otros 4 juegos.\n• Logos caligráficos a juego y filtros de categorías dinámicos para los 5 títulos.\n• Catálogo de K-Sool alineado a 99 recetas tras mover las 36 bebidas sin alcohol a K-Drink.'
      }
    },
    {
      version: 'v3.1',
      date: '2026-12-20',
      title: {
        ko: '[운영자 패치노트] K-음료 36종 · 재료 12종 대규모 추가 (총 135종)',
        en: '[Patch Notes] 36 New K-Drinks & 12 Ingredients Added (135 Total)',
        ja: '[パッチノート] K-ドリンク36種・材料12種を大幅追加（全135種）',
        'zh-CN': '[更新日志] 重磅新增 36 款 K-饮品与 12 种材料（共 135 种）',
        'zh-TW': '[更新日誌] 重磅新增 36 款 K-飲品與 12 種材料（共 135 種）',
        fr: '[Notes de mise à jour] 36 nouvelles K-Boissons & 12 ingrédients (135 au total)',
        es: '[Notas de parche] 36 nuevas K-Bebidas y 12 ingredientes (135 en total)'
      },
      body: {
        ko: '• K-술 도감에 전통차·카페·편의점 계열 K-음료 36종과 신규 재료 12종(총 84종)이 추가되어 전체 레시피가 135종으로 확장되었습니다.\n• 수정과(5가지)·쌍화차(6가지) 등 다재료 조합에 맞춰 4~6단계 최대 6종류 재료 조합과 도감 분류(K-음료) 필터를 지원합니다.\n• 신규 레시피 편입에 따라 도감 번호(No.01~No.135)와 단계 구성, 꿀 상점 배치(1단계)를 최신 게임 데이터에 맞춰 동기화했습니다.',
        en: '• Added 36 K-Drinks (traditional teas, cafe & convenience-store drinks) and 12 new ingredients (84 total), expanding the catalog to 135 recipes.\n• Added the K-Drinks category filter and support for 5–6 ingredient recipes such as Sujeonggwa (5) and Ssanghwacha (6).\n• Synced updated recipe numbering (No.01–No.135), stage progression, and Stage 1 Honey shop placement.',
        ja: '• 伝統茶・カフェ・コンビニ系のK-ドリンク36種と新材料12種（全84種）を追加し、図鑑が全135種に拡大しました。\n• 水正果（5種）・双和茶（6種）など最大6材料レシピと「K-ドリンク」カテゴリフィルターに対応しました。\n• 図鑑番号（No.01〜No.135）、ステージ構成、ハチミツのステージ1配置を最新データに同期しました。',
        'zh-CN': '• 新增 36 款韩国传统茶与咖啡/便利店饮品（K-饮品）及 12 种新材料（共 84 种），图鉴扩展至 135 种。\n• 新增 K-饮品分类筛选，并支持水正果（5种）、双和茶（6种）等最多 6 种材料配方。\n• 同步最新编号（No.01~No.135）、阶段分布及蜂蜜移至第 1 阶段商店的调整。',
        'zh-TW': '• 新增 36 款韓國傳統茶與咖啡/便利商店飲品（K-飲品）及 12 種新材料（共 84 種），圖鑑擴展至 135 種。\n• 新增 K-飲品分類篩選，並支援水正果（5種）、雙和茶（6種）等最多 6 種材料配方。\n• 同步最新編號（No.01~No.135）、階段分布及蜂蜜移至第 1 階段商店的調整。',
        fr: '• Ajout de 36 K-Boissons (thés traditionnels, café et supérette) et 12 ingrédients (84 au total), portant le catalogue à 135 recettes.\n• Nouveau filtre K-Boissons et prise en charge des recettes à 5–6 ingrédients (Sujeonggwa, Ssanghwacha).\n• Synchronisation des numéros (No.01–No.135), étapes et déplacement du miel en boutique Étape 1.',
        es: '• Añadidas 36 K-Bebidas (tés tradicionales, café y tienda) y 12 ingredientes nuevos (84 en total), ampliando el catálogo a 135 recetas.\n• Nuevo filtro K-Bebidas y soporte para recetas de 5–6 ingredientes como Sujeonggwa (5) y Ssanghwacha (6).\n• Sincronizados la numeración (No.01–No.135), las etapas y la miel en la tienda de Etapa 1.'
      }
    },
    {
      version: 'v3.0',
      date: '2026-12-20',
      title: {
        ko: '[운영자 패치노트] K-푸드 4종 커뮤니티 통합 지원 & 오늘의 주문·패스포트 추가',
        en: '[Patch Notes] All 4 K-Food Games on Community Portal & Daily Order / Passport Update',
        ja: '[パッチノート] K-Food 4作品コミュニティ統合＆デイリー注文・パスポート追加',
        'zh-CN': '[更新日志] 社区站支持全4款 K-Food 游戏 & 新增每日订单与护照功能',
        'zh-TW': '[更新日誌] 社群站支援全4款 K-Food 遊戲 & 新增每日訂單與護照功能',
        fr: '[Notes de mise à jour] Les 4 jeux K-Food sur le portail & Commande du jour / Passeport',
        es: '[Notas de parche] Los 4 juegos K-Food en el portal & Pedido del día / Pasaporte'
      },
      body: {
        ko: '• 커뮤니티 사이트 4종 게임 통합 지원\n  - K-술(135종)뿐 아니라 K-안주(75종)·K-디저트(79종)·K-김밥(79종) 도감과 스테이지 공략도 상단 게임 선택 메뉴에서 바로 전환해 볼 수 있습니다.\n• 게임 4종 오늘의 주문 · 패스포트 · 출석 스트릭 추가\n  - 전 시리즈에 오늘의 주문(Daily Order), 시리즈 패스포트, 출석 스트릭 및 무료 힌트 보상 흐름이 추가되었으며, 초보 스포일러 방지를 위해 레시피 3종 이상 해금 후 오늘의 주문이 열리도록 다듬었습니다.\n• iOS Safari 오디오 잠금 해제 & 스튜디오 글로벌 허브 개선\n  - iOS Safari 터치 시 사운드 활성화가 안정적으로 동작하도록 개선하고, 미니빅 스튜디오 영문 허브·인터랙티브 가이드·K-푸드 퀴즈를 반영했습니다.',
        en: '• All 4 K-Food Games Now Supported on the Community Portal\n  - Switch effortlessly between K-Sool (135), K-Anju (75), K-Dessert (79), and K-Gimbap (79) recipe catalogs and stage guides from the header game switcher.\n• Daily Order, Series Passport & Streak Rewards Across All 4 Titles\n  - Added Daily Order puzzles, Series Passport, attendance streaks, and free hint rewards across the series—with spoiler-free unlocking after discovering 3 recipes.\n• iOS Safari Audio Fix & Global Hub Polish\n  - Improved touch audio unlocking on iOS Safari and launched the global EN hub, interactive guides, and K-Food quiz on minibig.pw.',
        ja: '• コミュニティサイトで4作品すべての図鑑に対応\n  - K-酒（135種）に加え、K-おつまみ（75種）・K-デザート（79種）・K-キンパ（79種）の図鑑とステージ攻略を上部メニューから切り替えられます。\n• 全4作品に「今日の注文」・パスポート・連続ログイン報酬を追加\n  - デイリー注文やシリーズパスポート、無料ヒント報酬を追加し、ネタバレ防止のため3レシピ以上解放後に今日の注文が開くよう調整しました。\n• iOS Safariサウンド改善＆グローバルハブ拡充\n  - iOS Safariでのタッチ時音声解除を改善し、minibig.pwの英語ハブ・インタラクティブガイド・K-Foodクイズを公開しました。',
        'zh-CN': '• 社区站全面支持 4 款 K-Food 游戏图鉴\n  - 除 K-酒（135种）外，现可通过顶部游戏切换菜单直接查看 K-下酒菜（75种）、K-甜点（79种）与 K-紫菜包饭（79种）的配方图鉴与关卡攻略。\n• 全系列新增每日订单、护照与连续签到奖励\n  - 4款游戏同步上线每日订单、系列护照、连击签到与免费提示奖励，并在解锁3个以上配方后才开启每日订单以防剧透。\n• iOS Safari 音频优化与全球英文中心上线\n  - 修复 iOS Safari 触控声音解锁问题，并在 minibig.pw 推出全球英文中心、互动指南与 K-Food 趣味测试。',
        'zh-TW': '• 社群站全面支援 4 款 K-Food 遊戲圖鑑\n  - 除 K-酒（135種）外，現可透過頂部遊戲切換選單直接查看 K-下酒菜（75種）、K-甜點（79種）與 K-紫菜包飯（79種）的配方圖鑑與關卡攻略。\n• 全系列新增每日訂單、護照與連續簽到獎勵\n  - 4款遊戲同步上線每日訂單、系列護照、連擊簽到與免費提示獎勵，並在解鎖3個以上配方後才開啟每日訂單以防劇透。\n• iOS Safari 音訊最佳化與全球英文中心上線\n  - 修正 iOS Safari 觸控聲音解鎖問題，並在 minibig.pw 推出全球英文中心、互動指南與 K-Food 趣味測驗。',
        fr: '• Prise en charge des 4 jeux K-Food sur le portail communautaire\n  - Passez facilement de K-Sool (135) à K-Anju (75), K-Dessert (79) et K-Gimbap (79) depuis le sélecteur en haut de page.\n• Commande du jour, Passeport & séries sur les 4 titres\n  - Ajout des commandes du jour, du passeport de série, des séries quotidiennes et des indices gratuits (débloqués après 3 recettes sans spoiler).\n• Audio iOS Safari & portail mondial\n  - Déblocage audio tactile amélioré sur iOS Safari et lancement du hub EN, des guides interactifs et du quiz K-Food sur minibig.pw.',
        es: '• Los 4 juegos K-Food disponibles en el portal comunitario\n  - Cambia fácilmente entre K-Sool (135), K-Anju (75), K-Dessert (79) y K-Gimbap (79) desde el selector superior.\n• Pedido del día, Pasaporte y rachas en los 4 títulos\n  - Se añadieron pedidos diarios, pasaporte de la serie, rachas y pistas gratuitas (desbloqueadas tras descubrir 3 recetas sin spoilers).\n• Mejora de audio en iOS Safari y hub global\n  - Mejorado el desbloqueo de sonido táctil en iOS Safari y lanzado el hub en inglés, guías interactivas y quiz K-Food en minibig.pw.'
      }
    },
    {
      version: 'v2.9',
      date: '2026-12-10',
      title: {
        ko: '[운영자 공지] 미니빅 스튜디오 포털 · 게임 소개 · 가이드 전면 개편',
        en: '[Operator Notice] Minibig Studio Portal, Series Pages & Guide Overhaul',
        ja: '[運営お知らせ] Minibig Studioポータル・ゲーム紹介・ガイド刷新',
        'zh-CN': '[运营公告] Minibig Studio 门户、游戏介绍与指南全面升级',
        'zh-TW': '[營運公告] Minibig Studio 入口、遊戲介紹與指南全面升級',
        fr: '[Annonce] Refonte du portail Minibig Studio et des guides',
        es: '[Aviso] Renovación del portal Minibig Studio y sus guías'
      },
      body: {
        ko: '• 미니빅 스튜디오 공식 포털(minibig.pw)에 K-Sool · K-안주 · K-디저트 · K-김밥 4종 게임 소개 페이지를 신설했습니다.\n• 게임 내 실제 데이터·도트 GIF·타이쿤 수치를 바탕으로 에디토리얼 가이드를 정비하고, 레시피 번호(No.01~No.99)와 외부 링크를 정리했습니다.\n• 게시판과 추천 탭은 실제 플레이어 참여가 모일 때까지 정비 모드로 전환하고 업데이트 소식과 조합 공략 중심으로 운영합니다.',
        en: '• Added dedicated game overview pages for K-Sool, K-Anju, K-Dessert, and K-Gimbap on minibig.pw.\n• Updated editorial guides with real in-game data, mixing/cooking GIFs, unified 99-recipe numbering (No.01–No.99), and cleaned up external links.\n• Streamlined this portal around operator patch notes and recipe guides while community discussions grow.'
      }
    },
    {
      version: 'v2.8',
      date: '2026-12-08',
      title: {
        ko: '[운영자 패치노트] 레몬청 레시피 추가 & 레몬 토닉워터 정비 (총 99종)',
        en: '[Patch Notes] Added Lemon Cheong Recipe & Lemon Tonic Water Update (99 Total)',
        ja: '[パッチノート] レモン清レシピ追加＆レモントニックウォーター整備（全99種）',
        'zh-CN': '[更新日志] 新增柠檬清配方并优化柠檬汤力水（共99种）',
        'zh-TW': '[更新日誌] 新增檸檬清配方並最佳化檸檬通寧水（共99種）',
        fr: '[Notes de mise à jour] Ajout du Lemon Cheong & ajustement Tonic Citron (99 recettes)',
        es: '[Notas de parche] Nuevo Lemon Cheong y ajuste de Tónica de Limón (99 recetas)'
      },
      body: {
        ko: '• 1단계 기초합성에 레몬청(레몬+설탕) 레시피를 새로 추가해 전체 도감이 99종이 되었습니다.\n• 레몬에이드 조합식을 레몬청 기반으로 개편하고, 토닉워터 명칭을 레몬 토닉워터로 명확히 수정했습니다.\n• 설정 화면의 커뮤니티 이동 링크 및 타이쿤 튜토리얼 완료 흐름을 함께 점검했습니다.',
        en: '• Added Lemon Cheong (Lemon + Sugar) to Stage 1 base crafting, bringing the full recipe book to 99 items.\n• Updated Lemonade to craft from Lemon Cheong and clarified Lemon Tonic Water naming.'
      }
    },
    {
      version: 'v2.7',
      date: '2026-12-04',
      title: {
        ko: '[운영자 패치노트] K-김밥 분식 출시 & 조리/제조 순서 규칙 적용',
        en: '[Patch Notes] K-Gimbap Snack Bar Launch & Ingredient Order Rules',
        ja: '[パッチノート] K-キンパ粉食リリース＆調理順序ルール導入',
        'zh-CN': '[更新日志] K-紫菜包饭上线 & 加入顺序规则',
        'zh-TW': '[更新日誌] K-紫菜包飯上線 & 加入順序規則',
        fr: '[Notes de mise à jour] Lancement de K-Gimbap & règle d\'ordre des ingrédients',
        es: '[Notas de parche] Lanzamiento de K-Gimbap y regla de orden de ingredientes'
      },
      body: {
        ko: '• 미니빅 스튜디오 4번째 K-푸드 게임 K-김밥 분식(79종)을 공개했습니다.\n• K-Sool(고진감래주·과하주 등)과 K-안주·K-김밥에 재료 투입 순서를 구분하는 순서 규칙 UI를 적용했습니다.',
        en: '• Launched Minibig Studio\'s 4th K-Food title, K-Gimbap Snack Bar (79 recipes).\n• Added ingredient-order rule guidance for order-sensitive recipes across the K-Food series.'
      }
    },
    {
      version: 'v2.6',
      date: '2026-11-25',
      title: {
        ko: '후원하기 기능 추가 & 7개 국어 확장·커뮤니티/미니게임 개선',
        en: 'Support Feature, 7-Language Expansion & Community/Mini-Game Upgrades',
        ja: 'サポート機能追加＆7言語対応・コミュニティ/ミニゲーム改善',
        'zh-CN': '新增赞助支持功能、扩展至7种语言及社区/小游戏优化',
        'zh-TW': '新增贊助支持功能、擴展至7種語言及社群/小遊戲最佳化',
        fr: 'Fonctionnalité de soutien, 7 langues & améliorations communauté/mini-jeux',
        es: 'Función de apoyo, 7 idiomas y mejoras en comunidad y minijuegos'
      },
      body: {
        ko: '• 후원하기 & 추천 홈술 아이템 기능 추가\n  - 게임과 공식 사이트에서 국가·언어별 추천 홈술 아이템 및 제휴 스토어를 통해 K-술 개발을 응원하고 후원하실 수 있습니다.\n  - 각 제휴 링크는 해당 스토어의 공식 제휴 안내 문구와 함께 제공되며, 더 나은 업데이트와 서비스 운영에 소중히 사용됩니다.\n• 7개 국어 지원 확대 (프랑스어 · 스페인어 추가)\n  - 기존 5개 국어에 프랑스어(fr)·스페인어(es)가 추가되어 게임과 공식 사이트 모두 7개 국어로 이용할 수 있습니다.\n• 커뮤니티 · 추천 조합 언어별 필터링 지원\n  - 커뮤니티 글과 추천 조합을 작성 언어별로 나눠 볼 수 있도록 개선되었습니다.\n• 술자리 미니게임 & 모바일 UI/사운드 개선\n  - 배스킨라빈스 31 순차 점등·효과음, 병뚜껑 게임 벌칙/조작 개선, 사운드 볼륨 통합 및 모바일 화면·아코디언 전환 애니메이션을 다듬었습니다.',
        en: '• Support K-Sool & Recommended Home-Drinking Items\n  - Support K-Sool development by visiting curated regional stores and recommended home-drinking items directly from the game and official site.\n  - Each link is displayed with its official affiliate disclosure and helps keep updates and servers running.\n• Expanded to 7 Languages (French & Spanish Added)\n  - French (fr) and Spanish (es) are now supported alongside Korean, English, Japanese, and Chinese across both the game and portal.\n• Language Filtering for Community Posts & Combos\n  - Filter community tips and combo suggestions by post language.\n• Party Mini-Games & Mobile UI/Audio Polish\n  - Sequential slot lighting and sound effects in Baskin-Robbins 31, refined bottle-cap game controls/penalties, unified audio volume, and smoother mobile modals/accordions.',
        ja: '• サポート＆おすすめ家飲みアイテム機能を追加\n  - ゲームおよび公式サイトから、地域・言語別のおすすめ家飲みアイテムや提携ショップを通じてK-Soolの開発を応援・サポートできるようになりました。\n  - 各リンクには公式のアフィリエイト表記を併記しており、今後のアップデートや運営に大切に活用いたします。\n• 7言語対応へ拡大（フランス語・スペイン語を追加）\n  - 従来の5言語に加え、フランス語（fr）・スペイン語（es）に対応し、ゲームと公式サイトの両方で7言語を利用できます。\n• コミュニティ・おすすめ投稿の言語別フィルター対応\n  - コミュニティ投稿やおすすめレシピを言語ごとに絞り込んで閲覧できるようになりました。\n• 飲み会ミニゲーム＆モバイルUI/サウンド改善\n  - サーティワン31の順次点灯・効果音、王冠ゲームの罰ゲーム/操作改善、サウンド音量統合、モバイル表示・アニメーションを最適化しました。',
        'zh-CN': '• 新增赞助支持与推荐居家微醺好物功能\n  - 现在可以在游戏和官方网站中，通过按地区与语言精选的推荐好物及合作商店来支持 K-Sool 的开发。\n  - 每个链接均附带官方联盟披露说明，您的支持将用于持续优化更新与服务运营。\n• 扩展至 7 种语言（新增法语、西班牙语）\n  - 在原有5种语言基础上新增法语（fr）与西班牙语（es），游戏与官方网站同步支持。\n• 社区与推荐组合支持按语言筛选\n  - 支持按发布语言筛选查看社区攻略与推荐配方。\n• 酒桌小游戏与移动端 UI/音效优化\n  - 新增 31 游戏顺序亮灯与音效、优化瓶盖游戏惩罚与操作体验、统一音频音量管理并打磨移动端弹窗与动画效果。',
        'zh-TW': '• 新增贊助支持與推薦居家微醺好物功能\n  - 現在可以在遊戲與官方網站中，透過依地區與語言精選的推薦好物及合作商店來支持 K-Sool 的開發。\n  - 每個連結均附有官方聯盟揭露說明，您的支持將用於持續優化更新與服務營運。\n• 擴展至 7 種語言（新增法語、西班牙語）\n  - 在原有5種語言基礎上新增法語（fr）與西班牙語（es），遊戲與官方網站同步支援。\n• 社群與推薦組合支援依語言篩選\n  - 支援依發布語言篩選檢視社群攻略與推薦配方。\n• 酒桌小遊戲與行動端 UI/音效最佳化\n  - 新增 31 遊戲依序亮燈與音效、最佳化瓶蓋遊戲懲罰與操作體驗、統一音訊音量管理並打磨行動端彈窗與動畫效果。',
        fr: '• Soutenir K-Sool & sélection d\'articles maison\n  - Soutenez le développement de K-Sool via une sélection d\'articles et de boutiques partenaires adaptées à votre langue et région, depuis le jeu et le site officiel.\n  - Chaque lien affiche la mention d\'affiliation officielle correspondante et contribue aux futures mises à jour.\n• Extension à 7 langues (français et espagnol ajoutés)\n  - Le français (fr) et l\'espagnol (es) rejoignent les 5 langues existantes sur le jeu et le site officiel.\n• Filtrage par langue dans la communauté\n  - Filtrez les astuces et suggestions de combos par langue.\n• Mini-jeux de soirée & améliorations UI/audio sur mobile\n  - Animation séquentielle et effets sonores pour Baskin-Robbins 31, réglages des jeux de capsule, audio unifié et transitions plus fluides sur mobile.',
        es: '• Apoya a K-Sool y descubre artículos recomendados\n  - Apoya el desarrollo de K-Sool desde el juego y el sitio oficial explorando tiendas colaboradoras y artículos recomendados según tu idioma y región.\n  - Cada enlace incluye su aviso oficial de afiliación y ayuda a mantener las actualizaciones y el servicio.\n• Ampliación a 7 idiomas (francés y español añadidos)\n  - El francés (fr) y el español (es) se suman a los 5 idiomas anteriores tanto en el juego como en el sitio oficial.\n• Filtro por idioma en la comunidad\n  - Filtra publicaciones y combos recomendados según el idioma de publicación.\n• Mejoras en minijuegos de fiesta y UI/audio móvil\n  - Iluminación secuencial y efectos sonoros en Baskin-Robbins 31, mejoras de control y penalizaciones en juegos de chapas, volumen unificado y transiciones móviles más fluidas.'
      }
    },
    {
      version: 'v2.5',
      date: '2026-11-21',
      title: {
        ko: '신규 편의점·커피 꿀조합 8종 추가 & 공략 포털 개편 (총 98종)',
        en: '8 New Store & Coffee Combos + Portal Upgrade (98 Recipes)',
        ja: 'コンビニ・コーヒー系の新作8種追加＆攻略ポータル刷新（全98種）',
        'zh-CN': '新增8款便利店与咖啡特调 & 攻略站全面升级（共98种）',
        'zh-TW': '新增8款便利商店與咖啡特調 & 攻略站全面升級（共98種）'
      },
      body: {
        ko: '• 신규 레시피 8종 추가 (총 98종 도감)\n  - 에스프레소 · 블루레모네이드 · 아이스 카페라떼 · 바나나우유 커피라떼 · 바나나우유 커피주 · 블루 크림소다주 · 알갱이 젤리 소주 · 배유자 소주\n• 조합 트리 & 도감 순서 정비\n  - 이온음료 2종(땀흘리스웨트 / 파워풀에이드) 및 에스프레소 기반 파생 조합 분리\n• 공략 사이트 개편\n  - Google 진행도 동기화 · 미해금 스테이지 스포일러 보호 · 타이쿤 글로벌 Top 100 랭킹 · 전체 5개 국어 UI 지원',
        en: '• 8 New Recipes (98 Total)\n  - Espresso, Blue Pouch Lemonade, Iced Cafe Latte, Banana Milk Coffee Latte, Banana Milk Coffee Cocktail, Blue Cream Soda Soju, Peach Jelly Soju, Pear Yuja Soju\n• Crafting Tree Refinement\n  - Separated ion-drink & espresso crafting paths for clearer progression\n• Portal Upgrade\n  - Google progress sync, stage spoiler protection, Global Top 100 Tycoon rankings, and full 5-language UI',
        ja: '• 新作レシピ8種追加（全98種）\n  - エスプレッソ、ブルーレモネード、アイスカフェラテ、バナナミルクコーヒー系など\n• 調合ツリー＆図鑑順序を整理\n  - イオン飲料2種およびエスプレッソ派生ルートを分離\n• 攻略サイト刷新\n  - Google進行度同期・未解放ステージのネタバレ保護・タイクーン世界Top 100・5言語UI対応',
        'zh-CN': '• 新增8款配方（共98种）\n  - 意式浓缩咖啡、蓝柠檬冰袋饮、冰拿铁、香蕉牛奶咖啡等\n• 优化调酒树与图鉴顺序\n  - 区分两款离子饮品及意式浓缩衍生路线\n• 攻略站全面升级\n  - 上线 Google 进度同步、未解锁阶段防剧透、全球 Top 100 排行榜与5语言界面',
        'zh-TW': '• 新增8款配方（共98種）\n  - 義式濃縮咖啡、藍檸檬冰袋飲、冰拿鐵、香蕉牛奶咖啡等\n• 最佳化調酒樹與圖鑑順序\n  - 區分兩款離子飲品及義式濃縮衍生路線\n• 攻略站全面升級\n  - 上線 Google 進度同步、未解鎖階段防劇透、全球 Top 100 排行榜與5語言介面'
      }
    },
    { version: 'v2.4', date: '2026-11-14', title: { ko: '글로벌 다국어 & 문화 가이드 확장', en: 'Global Languages & Korean Drinking Game Guides', ja: '多言語対応＆飲み会ゲーム文化ガイド追加', 'zh-CN': '多语言支持与韩国酒桌游戏文化指南', 'zh-TW': '多語言支援與韓國酒桌遊戲文化指南' }, body: { ko: '영어·일본어·중국어(간체/번체) 지원, 미니게임 우측 상단 문화/도구 설명(i), 레시피별 스토리·제휴 링크 구조가 추가되었습니다.', en: 'Added English, Japanese, Simplified & Traditional Chinese support, top-right info guides for all 10 party mini-games, and recipe story/video links.' } },
    { version: 'v2.3', date: '2026-11-14', title: { ko: '조합 퀴즈 전용 문제 선택 팝업 개편', en: 'Dedicated Mix Quiz Stage Selector', ja: '調合クイズ専用のステージ選択ポップアップ', 'zh-CN': '调酒问答专属关卡选择弹窗', 'zh-TW': '調酒問答專屬關卡選擇彈窗' }, body: { ko: '84개 퀴즈 진행도 바, 도전 가능/완료 필터, 다음 미해결 원클릭 점프를 지원합니다.', en: 'Track your 84-recipe quiz progress with filter pills and one-tap jump to the next unsolved puzzle.' } },
    { version: 'v2.2', date: '2026-11-12', title: { ko: '친구 SOS 풀이 독립 페이지 출시', en: 'Friend SOS Standalone Solver', ja: 'フレンドSOS独立ページ公開', 'zh-CN': '好友求助独立解题页面上线', 'zh-TW': '好友求助獨立解題頁面上線' }, body: { ko: '링크만으로 친구의 막힌 술 조합 퀴즈를 도와줄 수 있는 초경량 SOS 풀이 화면이 추가되었습니다.', en: 'Share a compact link so friends can help solve tricky drink ratios without spoilers.' } }
  ];
  function rankingsMarkup() {
    const topPosts = [...posts].sort((a,b) => ((b.upvotes||0)-(b.downvotes||0)) - ((a.upvotes||0)-(a.downvotes||0))).slice(0, 6);
    const rankList = tycoonRankings[activeRankMode] || [];
    const findName = (rankSearchQuery || getDefaultNickname() || '').trim().toLowerCase();
    const myRankIndex = findName ? rankList.findIndex(r => String(r.player_name || '').toLowerCase().includes(findName)) : -1;
    const myRankRow = myRankIndex >= 0 ? rankList[myRankIndex] : null;
    return `
      <div class="rankings-board">
        <section class="neo-panel">
          <div class="neo-panel-head">
            <h3>${esc(pt('tycoonRankTitle'))} <small style="font-size:11px;font-weight:700;color:var(--muted);">${esc(pt('tycoonRankSub'))}</small></h3>
            <div class="rank-mode-tabs">
              <button type="button" data-rank-mode="TIME_ATTACK" class="${activeRankMode==='TIME_ATTACK'?'is-active':''}">${esc(pt('modeTimeAttack'))}</button>
              <button type="button" data-rank-mode="INFINITE" class="${activeRankMode==='INFINITE'?'is-active':''}">${esc(pt('modeInfinite'))}</button>
            </div>
          </div>
          <div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap;margin-bottom:12px;">
            <input id="rank-my-search" type="search" value="${esc(rankSearchQuery)}" placeholder="${esc(pt('rankSearchPlaceholder'))}" style="flex:1;min-width:200px;padding:7px 10px;border:2px solid var(--ink);font-size:12px;background:#fff;">
            ${myRankRow ? `<div style="padding:6px 12px;border:2px solid var(--ink);background:var(--green);font-size:12px;font-weight:850;">🎯 <b>#${myRankIndex + 1}</b> · ${esc(myRankRow.player_name)} (${myRankRow.served_count} / ${Number(myRankRow.total_earnings || 0).toLocaleString()})</div>` : ''}
          </div>
          ${rankList.length ? `
            <div class="rank-table-wrap" style="max-height:460px;overflow-y:auto;">
              <table class="rank-table">
                <thead><tr><th>${esc(pt('colRank'))}</th><th>${esc(pt('colPlayer'))}</th><th>${esc(pt('colServed'))}</th><th>${esc(pt('colEarnings'))}</th><th>${esc(pt('colCombo'))}</th><th>${esc(pt('colWave'))}</th></tr></thead>
                <tbody>
                  ${rankList.slice(0, 100).map((row, idx) => {
                    const isMine = findName && String(row.player_name || '').toLowerCase().includes(findName);
                    return `
                    <tr class="${isMine ? 'is-mine-rank' : idx < 3 ? 'is-top3' : ''}" style="${isMine ? 'background:#d5f88a;font-weight:900;' : ''}">
                      <td><span class="rank-badge-num">${idx + 1}</span></td>
                      <td>${esc(row.badge_emoji || '🍶')} <strong>${esc(row.player_name || 'Anonymous')}</strong>${isMine ? ' <span style="font-size:10px;border:1px solid var(--ink);background:#fff;padding:1px 4px;">ME</span>' : ''}</td>
                      <td>${Number(row.served_count || 0)}</td>
                      <td>${Number(row.total_earnings || 0).toLocaleString()}</td>
                      <td>${Number(row.max_combo || 0)}</td>
                      <td>W${Number(row.max_wave || 1)}</td>
                    </tr>`;
                  }).join('')}
                </tbody>
              </table>
            </div>
          ` : `<p style="margin:0;color:var(--muted);font-size:12px;">${esc(pt('rankEmpty'))}</p>`}
        </section>
        ${topPosts.length ? `<section class="neo-panel"><div class="neo-panel-head"><h3>${esc(pt('topPostsTitle'))}</h3></div><div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(260px,1fr));gap:12px;">${topPosts.map(postCard).join('')}</div></section>` : ''}
      </div>
    `;
  }
  function updatesMarkup() {
    const shortGameName = activeGameProfile.short[portalLang] || activeGameProfile.short.en || 'K-Sool';
    const updatesHeading = GAME_ID === 'ksool'
      ? pt('updateTitle')
      : (portalLang === 'ko' ? `📢 ${shortGameName} · 미니빅 업데이트 소식` : `📢 ${shortGameName} & Minibig Updates`);
    const customList = dbUpdates.map(u => `<article class="neo-panel"><div style="display:flex; align-items:center; gap:8px; margin-bottom:6px;"><span style="background:var(--coral); color:var(--ink); border:1.5px solid var(--ink); padding:2px 8px; font-size:11px; font-weight:800;">${esc(u.version)}</span><small style="color:var(--muted);">${esc(u.date)}</small></div><h4 style="margin:0 0 6px; font-size:15px; font-weight:850;">${esc(u.title)}</h4><p style="margin:0; font-size:12px; line-height:1.6; white-space:pre-wrap;">${esc(u.body)}</p></article>`).join('');
    return `
      <div class="updates-board" style="grid-column:1/-1; display:flex; flex-direction:column; gap:14px;">
        <div class="neo-panel" style="padding:12px 16px;">
          <h3 style="margin:0; font-size:16px; font-weight:900;">${esc(updatesHeading)}</h3>
        </div>
        ${customList}
        ${UPDATE_LOGS.map(u => {
          const title = u.title[portalLang] || u.title.en || u.title.ko;
          const body = u.body[portalLang] || u.body.en || u.body.ko;
          return `<article class="neo-panel"><div style="display:flex; align-items:center; gap:8px; margin-bottom:6px;"><span style="background:var(--ink); color:#fff; padding:2px 8px; font-size:11px; font-weight:800;">${esc(u.version)}</span><small style="color:var(--muted);">${esc(u.date)}</small></div><h4 style="margin:0 0 6px; font-size:15px; font-weight:850;">${esc(title)}</h4><p style="margin:0; font-size:12px; line-height:1.7; white-space:pre-wrap;">${esc(body)}</p></article>`;
        }).join('')}
      </div>
    `;
  }
  function adminMarkup() {
    if (!isAdminUser) {
      return `<div class="neo-panel" style="grid-column:1/-1;"><h3>⚙️ 관리자 전용 페이지</h3><p style="font-size:12px;color:var(--muted);">관리자 권한이 부여된 Google 계정으로 로그인하면 커뮤니티·추천 조합·공지를 관리할 수 있습니다.</p></div>`;
    }
    const subTabs = [
      canAdmin('posts') ? { id: 'reports', label: `🚨 신고/글 (${adminData.reports.length})` } : null,
      canAdmin('suggestions') ? { id: 'suggestions', label: `🧪 추천 조합 (${adminData.gameSuggestions.length + adminData.suggestions.length})` } : null,
      canAdmin('updates') ? { id: 'updates', label: `📢 공지 관리 (${adminData.updates.length})` } : null,
      (canAdmin('affiliates') || canAdmin('updates')) ? { id: 'affiliates', label: `🤝 제휴 후원 (${adminData.affiliates.length})` } : null,
      isSuperAdmin ? { id: 'rankings', label: `🏆 랭킹 기록 (${(tycoonRankings.TIME_ATTACK || []).length + (tycoonRankings.INFINITE || []).length})` } : null,
      isSuperAdmin ? { id: 'analytics', label: '📊 GA4 통계' } : null,
      isSuperAdmin ? { id: 'roles', label: `👥 운영자 권한 (${adminData.roles.length})` } : null
    ].filter(Boolean);
    let bodyHtml = '';
    if (activeAdminTab === 'reports' && canAdmin('posts')) {
      bodyHtml = `
        <section class="neo-panel">
          <div class="neo-panel-head"><h3>🚨 신고 접수된 글</h3></div>
          <div class="admin-list">
            ${adminData.reports.length ? adminData.reports.map(r => `
              <div class="admin-row">
                <div class="admin-row-main">
                  <strong>[${esc(r.report_count)}건] ${esc(r.title)} <small>(${esc(r.author)})</small></strong>
                  <p>사유: ${esc(r.reasons)} · 내용: ${esc(String(r.body).slice(0, 90))}</p>
                </div>
                <div class="admin-row-actions">
                  <button type="button" class="admin-btn" data-admin-dismiss-report="${esc(r.post_id)}">무혐의</button>
                  <button type="button" class="admin-btn is-danger" data-admin-delete-post="${esc(r.post_id)}">글 삭제</button>
                </div>
              </div>
            `).join('') : '<p style="margin:0;font-size:12px;color:var(--muted);">신고된 글이 없습니다.</p>'}
          </div>
        </section>
        <section class="neo-panel">
          <div class="neo-panel-head"><h3>💬 최근 커뮤니티 게시글 (${adminData.posts.length})</h3></div>
          <div class="admin-list">
            ${adminData.posts.map(p => `
              <div class="admin-row">
                <div class="admin-row-main">
                  <strong>${esc(p.title)} <small>by ${esc(p.author)} · 댓글 ${p.commentCount || 0}</small></strong>
                  <p>${esc(String(p.body).slice(0, 100))}</p>
                </div>
                <div class="admin-row-actions">
                  <button type="button" class="admin-btn" data-comments="${esc(p.id)}">댓글 보기</button>
                  <button type="button" class="admin-btn is-danger" data-admin-delete-post="${esc(p.id)}">삭제</button>
                </div>
              </div>
            `).join('')}
          </div>
        </section>
      `;
    } else if (activeAdminTab === 'suggestions' && canAdmin('suggestions')) {
      bodyHtml = `
        <section class="neo-panel">
          <div class="neo-panel-head"><h3>🎮 게임 내 추천 조합 (Supabase ksool_suggestions)</h3></div>
          <div class="admin-list">
            ${adminData.gameSuggestions.length ? adminData.gameSuggestions.map(s => `
              <div class="admin-row">
                <div class="admin-row-main">
                  <strong>${formula(s.items || [], false)}</strong>
                  <small>👍 ${s.upvotes || 0} / 👎 ${s.downvotes || 0} · 상태: ${s.is_applied ? '✅ 도감 반영됨' : '대기 중'}</small>
                </div>
                <div class="admin-row-actions">
                  ${canAdmin('prompt_gen') ? `<button type="button" class="admin-btn" data-admin-prompt-items='${esc(JSON.stringify(s.items || []))}'>🤖 Agent 프롬프트</button>` : ''}
                  <button type="button" class="admin-btn ${s.is_applied ? '' : 'is-ok'}" data-admin-gsug-apply="${esc(s.suggestion_key)}" data-applied="${s.is_applied ? '1' : '0'}">${s.is_applied ? '반영 해제' : '⚡ 도감 반영'}</button>
                  <button type="button" class="admin-btn is-danger" data-admin-gsug-delete="${esc(s.suggestion_key)}">삭제</button>
                </div>
              </div>
            `).join('') : '<p style="margin:0;font-size:12px;color:var(--muted);">게임 내 추천 조합이 없습니다.</p>'}
          </div>
        </section>
        <section class="neo-panel">
          <div class="neo-panel-head"><h3>💬 커뮤니티 추천 조합</h3></div>
          <div class="admin-list">
            ${adminData.suggestions.length ? adminData.suggestions.map(s => `
              <div class="admin-row">
                <div class="admin-row-main">
                  <strong>${formula(s.items || [], false)}</strong>
                  <small>👍 ${s.upvotes || 0} / 👎 ${s.downvotes || 0} · 상태: ${s.is_applied ? '✅ 적용됨' : '노출 중'}</small>
                </div>
                <div class="admin-row-actions">
                  ${canAdmin('prompt_gen') ? `<button type="button" class="admin-btn" data-admin-prompt-items='${esc(JSON.stringify(s.items || []))}'>🤖 Agent 프롬프트</button>` : ''}
                  <button type="button" class="admin-btn ${s.is_applied ? '' : 'is-ok'}" data-admin-csug-apply="${esc(s.suggestion_key)}" data-applied="${s.is_applied ? '1' : '0'}">${s.is_applied ? '적용 해제' : '적용 완료'}</button>
                  <button type="button" class="admin-btn is-danger" data-admin-csug-delete="${esc(s.suggestion_key)}">삭제</button>
                </div>
              </div>
            `).join('') : '<p style="margin:0;font-size:12px;color:var(--muted);">커뮤니티 추천 조합이 없습니다.</p>'}
          </div>
        </section>
      `;
    } else if (activeAdminTab === 'updates' && canAdmin('updates')) {
      bodyHtml = `
        <section class="neo-panel">
          <div class="neo-panel-head"><h3>📢 업데이트 공지 작성</h3></div>
          <form id="admin-update-form" class="admin-update-form">
            <div class="admin-update-row">
              <input name="version" placeholder="v2.5" maxlength="20" required>
              <input name="date" value="${new Date().toISOString().slice(0, 10)}" maxlength="20" required>
              <input name="title" placeholder="공지 제목" maxlength="100" required>
            </div>
            <textarea name="body" rows="3" placeholder="공지 내용을 입력하세요" maxlength="1500" required></textarea>
            <button type="submit" class="button coral" style="justify-self:start;min-height:36px;">공지 등록</button>
          </form>
          <div class="admin-list">
            ${adminData.updates.length ? adminData.updates.map(u => `
              <div class="admin-row">
                <div class="admin-row-main">
                  <strong>[${esc(u.version)}] ${esc(u.title)} <small>${esc(u.date)}</small></strong>
                  <p>${esc(u.body)}</p>
                </div>
                <div class="admin-row-actions">
                  <button type="button" class="admin-btn is-danger" data-admin-delete-update="${esc(u.id)}">삭제</button>
                </div>
              </div>
            `).join('') : '<p style="margin:0;font-size:12px;color:var(--muted);">등록된 공지가 없습니다.</p>'}
          </div>
        </section>
      `;
    } else if (activeAdminTab === 'affiliates' && (canAdmin('affiliates') || canAdmin('updates'))) {
      const q = affSearchQuery.trim().toLowerCase();
      const filteredAff = (adminData.affiliates || []).filter(p => {
        if (affFilterStatus === 'on' && !p.enabled) return false;
        if (affFilterStatus === 'off' && p.enabled) return false;
        if (affFilterLocale !== 'all' && !(p.locales || []).includes(affFilterLocale)) return false;
        if (q) {
          const hay = `${p.id} ${p.url} ${Object.values(p.name || {}).join(' ')} ${Object.values(p.desc || {}).join(' ')}`.toLowerCase();
          if (!hay.includes(q)) return false;
        }
        return true;
      });
      bodyHtml = `
        <section class="neo-panel">
          <div class="neo-panel-head">
            <h3>🤝 언어별 제휴 후원 플랫폼 조회 (${filteredAff.length} / ${adminData.affiliates.length})</h3>
            <button type="button" id="admin-aff-open-modal-btn" class="button coral" style="min-height:36px;padding:7px 14px;">${uiIcon('plus', 16)} 제휴 등록</button>
          </div>
          <div class="admin-update-form" style="background:#f3f0e7;border-style:solid;margin-bottom:14px;">
            <div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center;">
              <input id="admin-aff-search" type="search" value="${esc(affSearchQuery)}" placeholder="ID, 플랫폼명, URL로 검색..." style="flex:1;min-width:200px;padding:8px 10px;border:2px solid var(--ink);background:#fff;font-size:12px;">
              <select id="admin-aff-status" aria-label="노출 상태 필터" style="padding:8px 10px;border:2px solid var(--ink);background:#fff;font-size:12px;font-weight:800;min-height:38px;">
                <option value="all" ${affFilterStatus === 'all' ? 'selected' : ''}>전체 상태</option>
                <option value="on" ${affFilterStatus === 'on' ? 'selected' : ''}>● ON (노출 중)</option>
                <option value="off" ${affFilterStatus === 'off' ? 'selected' : ''}>○ OFF (숨김)</option>
              </select>
            </div>
            <div style="display:flex;gap:6px;flex-wrap:wrap;align-items:center;">
              ${['all', '*', ...SUPPORTED_LANGS].map(l => `<button type="button" data-aff-filter-lang="${esc(l)}" class="admin-btn ${affFilterLocale === l ? 'is-ok' : ''}" style="font-size:11px;">${l === 'all' ? '전체 언어' : l === '*' ? '*(공통)' : esc(l)}</button>`).join('')}
            </div>
          </div>
          <div class="admin-list">
            ${filteredAff.length ? filteredAff.map(p => `
              <form class="admin-row admin-aff-item" data-aff-id="${esc(p.id)}" style="flex-direction:column;align-items:stretch;gap:8px;">
                <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;">
                  <strong>${esc(p.icon)} ${esc(p.name?.[portalLang] || p.name?.ko || p.name?.en || p.id)} <code>(${esc(p.id)})</code></strong>
                  <div class="admin-row-actions">
                    <button type="button" class="admin-btn ${p.enabled ? 'is-ok' : ''}" data-admin-aff-toggle="${esc(p.id)}" data-enabled="${p.enabled ? '1' : '0'}">${p.enabled ? '● ON (노출 중)' : '○ OFF (숨김)'}</button>
                    <button type="submit" class="admin-btn is-ok">수정 저장</button>
                    <button type="button" class="admin-btn is-danger" data-admin-aff-delete="${esc(p.id)}">삭제</button>
                  </div>
                </div>
                <div class="admin-update-row">
                  <label style="display:grid;gap:3px;font-size:10px;font-weight:850;color:var(--muted);">노출 순서<input name="order" type="number" value="${Number(p.order) || 0}" aria-label="정렬 순서" required></label>
                  <label style="display:grid;gap:3px;font-size:10px;font-weight:850;color:var(--muted);">아이콘<input name="icon" value="${esc(p.icon || '🛍️')}" aria-label="아이콘" required></label>
                  <label style="display:grid;gap:3px;font-size:10px;font-weight:850;color:var(--muted);">제휴 URL<input name="url" type="url" value="${esc(p.url)}" aria-label="제휴 URL" required></label>
                </div>
                <div style="display:flex;gap:10px;flex-wrap:wrap;font-size:11px;font-weight:800;">
                  ${['*', ...SUPPORTED_LANGS].map(l => `<label style="display:inline-flex;align-items:center;gap:4px;"><input type="checkbox" name="locales" value="${esc(l)}" ${(p.locales || []).includes(l) ? 'checked' : ''}> ${l === '*' ? '*(전체)' : esc(l)}</label>`).join('')}
                </div>
              </form>
            `).join('') : '<p style="margin:0;font-size:12px;color:var(--muted);">조건에 맞는 제휴 플랫폼이 없습니다.</p>'}
          </div>
        </section>
      `;
    } else if (activeAdminTab === 'rankings' && isSuperAdmin) {
      const rankSection = (mode, title) => {
        const rows = tycoonRankings[mode] || [];
        return `
        <section class="neo-panel">
          <div class="neo-panel-head"><h3>${title} (${rows.length})</h3></div>
          <div class="admin-list">
            ${rows.length ? rows.map((r, i) => `
              <div class="admin-row">
                <div class="admin-row-main">
                  <strong>${i + 1}위 · ${esc(r.badge_emoji || '')} ${esc(r.player_name || '')}</strong>
                  <small>서빙 ${Number(r.served_count) || 0} · 매출 ${(Number(r.total_earnings) || 0).toLocaleString()} · 최대 콤보 ${Number(r.max_combo) || 0} · W${Number(r.max_wave) || 1} · ${esc(String(r.created_at || '').slice(0, 10))}</small>
                </div>
                <div class="admin-row-actions">
                  <button type="button" class="admin-btn is-danger" data-admin-rank-delete="${esc(String(r.id))}" data-rank-label="${esc(r.player_name || '')} (서빙 ${Number(r.served_count) || 0})">삭제</button>
                </div>
              </div>
            `).join('') : '<p style="margin:0;font-size:12px;color:var(--muted);">등록된 기록이 없습니다.</p>'}
          </div>
        </section>`;
      };
      bodyHtml = rankSection('TIME_ATTACK', '⏱️ 타임어택 기록') + rankSection('INFINITE', '♾️ 무한모드 기록');
    } else if (activeAdminTab === 'analytics' && isSuperAdmin) {
      bodyHtml = `<div id="ga-charts-mount"></div>`;
    } else if (activeAdminTab === 'roles' && isSuperAdmin) {
      bodyHtml = `
        <section class="neo-panel">
          <div class="neo-panel-head"><h3>👥 부분 권한 운영자 지정 (최고 관리자 전용)</h3></div>
          <p style="margin:0 0 10px;font-size:12px;color:var(--muted);">최고 관리자 권한은 Cloud Run 비밀 환경변수(<code>ADMIN_EMAILS</code>)로만 제어되며, 아래에서 다른 Google 계정에 필요한 일부 관리 권한만 위임할 수 있습니다.</p>
          <form id="admin-role-form" class="admin-update-form">
            <input name="email" type="email" placeholder="권한을 부여할 Google 이메일 (예: helper@gmail.com)" required>
            <div style="display:flex;gap:12px;flex-wrap:wrap;font-size:12px;font-weight:700;">
              <label style="display:flex;align-items:center;gap:5px;"><input type="checkbox" name="perm" value="posts" checked> 🚨 신고/글/댓글 관리</label>
              <label style="display:flex;align-items:center;gap:5px;"><input type="checkbox" name="perm" value="suggestions"> 🧪 추천 조합 관리</label>
              <label style="display:flex;align-items:center;gap:5px;"><input type="checkbox" name="perm" value="prompt_gen"> 🤖 Agent 프롬프트 생성</label>
              <label style="display:flex;align-items:center;gap:5px;"><input type="checkbox" name="perm" value="updates"> 📢 공지 작성</label>
              <label style="display:flex;align-items:center;gap:5px;"><input type="checkbox" name="perm" value="affiliates"> 🤝 제휴 후원 관리</label>
            </div>
            <button type="submit" class="button coral" style="justify-self:start;min-height:36px;">운영자 권한 저장</button>
          </form>
          <div class="admin-list">
            ${adminData.roles.length ? adminData.roles.map(r => `
              <div class="admin-row">
                <div class="admin-row-main">
                  <strong>${esc(r.email)}</strong>
                  <small>부여된 권한: ${esc((r.permissions || []).join(', '))}</small>
                </div>
                <div class="admin-row-actions">
                  <button type="button" class="admin-btn is-danger" data-admin-delete-role="${esc(r.email)}">권한 회수</button>
                </div>
              </div>
            `).join('') : '<p style="margin:0;font-size:12px;color:var(--muted);">등록된 부분 권한 운영자가 없습니다.</p>'}
          </div>
        </section>
      `;
    }
    return `
      <div class="admin-board">
        <div class="admin-subtabs">
          ${subTabs.map(t => `<button type="button" data-admin-subtab="${t.id}" class="${activeAdminTab===t.id?'is-active':''}">${t.label}</button>`).join('')}
          ${activeAdminTab === 'analytics' ? '' : '<button type="button" id="admin-refresh-btn" class="admin-btn" style="margin-left:auto;">↻ 새로고침</button>'}
        </div>
        ${bodyHtml}
      </div>
    `;
  }
  function bindAdminActions(root) {
    $$('[data-admin-subtab]', root).forEach(b => b.onclick = () => { activeAdminTab = b.dataset.adminSubtab; render(); });
    const refreshBtn = $('#admin-refresh-btn', root);
    if (refreshBtn) refreshBtn.onclick = () => loadAdminData();
    $$('[data-admin-dismiss-report]', root).forEach(b => b.onclick = async () => {
      try { await adminApi(`/admin/reports/${encodeURIComponent(b.dataset.adminDismissReport)}/dismiss`, { method: 'POST' }); toast('신고 해제 완료'); await loadAdminData(); } catch (e) { toast(e.message); }
    });
    $$('[data-admin-delete-post]', root).forEach(b => b.onclick = async () => {
      try { await adminApi(`/admin/posts/${encodeURIComponent(b.dataset.adminDeletePost)}`, { method: 'DELETE' }); toast('게시글 삭제 완료'); await syncCommunity(); await loadAdminData(); } catch (e) { toast(e.message); }
    });
    $$('[data-admin-csug-apply]', root).forEach(b => b.onclick = async () => {
      try { await adminApi(`/admin/suggestions/${encodeURIComponent(b.dataset.adminCsugApply)}`, { method: 'PATCH', body: JSON.stringify({ is_applied: b.dataset.applied !== '1' }) }); toast('상태 변경 완료'); await syncCommunity(); await loadAdminData(); } catch (e) { toast(e.message); }
    });
    $$('[data-admin-csug-delete]', root).forEach(b => b.onclick = async () => {
      try { await adminApi(`/admin/suggestions/${encodeURIComponent(b.dataset.adminCsugDelete)}`, { method: 'DELETE' }); toast('추천 조합 삭제 완료'); await syncCommunity(); await loadAdminData(); } catch (e) { toast(e.message); }
    });
    $$('[data-admin-prompt-items]', root).forEach(b => b.onclick = async () => {
      b.disabled = true;
      const orig = b.textContent;
      b.textContent = '생성 중...';
      try {
        const items = JSON.parse(b.dataset.adminPromptItems || '[]');
        const res = await adminApi('/admin/generate-recipe-prompt', { method: 'POST', body: JSON.stringify({ items }) });
        $('#recipe-detail').innerHTML = `
          <h2 style="font-size:20px;margin:6px 0 10px;">🤖 개발 Agent 도감 편입 프롬프트 <small style="font-size:11px;color:var(--muted);">(${res.mode === 'gemini' ? 'Google Gemini AI 생성' : '구조화 템플릿 생성'})</small></h2>
          <p style="font-size:12px;color:var(--muted);margin:0 0 10px;">아래 프롬프트를 복사해 개발 Agent에게 전달하면 <code>data/recipes.json</code>, <code>ProgressionEngine.js</code>, 아이콘 SVG, 다국어 파일까지 한 번에 반영됩니다.</p>
          <textarea id="generated-agent-prompt" rows="16" style="width:100%;font-family:ui-monospace,Consolas,monospace;font-size:11px;padding:10px;border:2px solid var(--ink);background:#fffdf5;">${esc(res.prompt)}</textarea>
          <div class="detail-actions">
            <button type="button" id="copy-agent-prompt-btn" class="button coral" style="width:100%;justify-content:center;">📋 프롬프트 복사하기</button>
          </div>
        `;
        $('#copy-agent-prompt-btn').onclick = () => shareLink(res.prompt, 'Agent 프롬프트');
        openDialog($('#recipe-dialog'));
      } catch (e) { toast(e.message); }
      finally { b.disabled = false; b.textContent = orig; }
    });
    $$('[data-admin-gsug-apply]', root).forEach(b => b.onclick = async () => {
      if (!sbClient) return;
      const { error } = await sbClient.from('ksool_suggestions').update({ is_applied: b.dataset.applied !== '1' }).eq('suggestion_key', b.dataset.adminGsugApply);
      if (error) { toast(error.message); return; }
      toast('게임 추천 조합 상태 변경 완료'); await loadRemoteGameData(); await loadAdminData();
    });
    $$('[data-admin-gsug-delete]', root).forEach(b => b.onclick = async () => {
      if (!sbClient) return;
      const { error } = await sbClient.from('ksool_suggestions').delete().eq('suggestion_key', b.dataset.adminGsugDelete);
      if (error) { toast(error.message); return; }
      toast('게임 추천 조합 삭제 완료'); await loadRemoteGameData(); await loadAdminData();
    });
    $$('[data-admin-rank-delete]', root).forEach(b => b.onclick = async () => {
      if (!sbClient) return;
      const rankId = Number(b.dataset.adminRankDelete);
      if (!Number.isFinite(rankId)) return;
      if (!confirm(`랭킹 기록 "${b.dataset.rankLabel}"을(를) 삭제할까요? 되돌릴 수 없습니다.`)) return;
      b.disabled = true;
      const { data: gone, error } = await sbClient.from('ksool_tycoon_leaderboard').delete().eq('id', rankId).select('id');
      if (error) { toast(error.message); b.disabled = false; return; }
      if (!gone || !gone.length) { toast('삭제 권한이 없거나 이미 지워진 기록입니다'); b.disabled = false; return; }
      toast('랭킹 기록 삭제 완료'); await loadRemoteGameData(); render();
    });
    $$('[data-admin-delete-update]', root).forEach(b => b.onclick = async () => {
      try { await adminApi(`/admin/updates/${encodeURIComponent(b.dataset.adminDeleteUpdate)}`, { method: 'DELETE' }); toast('공지 삭제 완료'); await loadRemoteGameData(); await loadAdminData(); } catch (e) { toast(e.message); }
    });
    const updForm = $('#admin-update-form', root);
    if (updForm) {
      updForm.onsubmit = async e => {
        e.preventDefault();
        const f = new FormData(updForm);
        try {
          await adminApi('/admin/updates', { method: 'POST', body: JSON.stringify({ version: f.get('version').trim(), date: f.get('date').trim(), title: f.get('title').trim(), body: f.get('body').trim() }) });
          toast('공지 등록 완료'); await loadRemoteGameData(); await loadAdminData();
        } catch (err) { toast(err.message); }
      };
    }
    const roleForm = $('#admin-role-form', root);
    if (roleForm) {
      roleForm.onsubmit = async e => {
        e.preventDefault();
        const f = new FormData(roleForm);
        const permissions = f.getAll('perm');
        try {
          await adminApi('/admin/roles', { method: 'POST', body: JSON.stringify({ email: f.get('email').trim(), permissions }) });
          toast('운영자 권한 저장 완료'); await loadAdminData();
        } catch (err) { toast(err.message); }
      };
    }
    $$('[data-admin-delete-role]', root).forEach(b => b.onclick = async () => {
      try { await adminApi(`/admin/roles/${encodeURIComponent(b.dataset.adminDeleteRole)}`, { method: 'DELETE' }); toast('권한 회수 완료'); await loadAdminData(); } catch (e) { toast(e.message); }
    });
    const affOpenBtn = $('#admin-aff-open-modal-btn', root);
    if (affOpenBtn) {
      affOpenBtn.onclick = () => {
        $('#recipe-detail').innerHTML = `
          <h2 style="font-size:21px;margin:4px 0 8px;font-weight:950;">🤝 새 제휴 후원 플랫폼 등록</h2>
          <p style="margin:0 0 12px;font-size:12px;color:var(--muted);line-height:1.5;">노출 언어(<code>ko, en, ja, zh-CN, zh-TW, fr, es</code>), 정렬 순서(<code>order</code>), URL 및 공정위 대가성 고지 문구를 입력해 등록하세요.</p>
          <form id="admin-affiliate-add-form" class="admin-update-form" style="margin-bottom:0;">
            <div class="admin-update-row">
              <input name="id" placeholder="ID (예: coupang)" maxlength="40" required>
              <input name="icon" placeholder="아이콘 (🛍️)" value="🛍️" maxlength="8" required>
              <input name="order" type="number" placeholder="정렬 순서 (예: 30)" value="30" required>
            </div>
            <input name="url" type="url" placeholder="https://..." maxlength="500" required>
            <div style="display:flex;gap:10px;flex-wrap:wrap;font-size:12px;font-weight:800;">
              ${['*', ...SUPPORTED_LANGS].map(l => `<label style="display:inline-flex;align-items:center;gap:4px;"><input type="checkbox" name="locales" value="${esc(l)}" ${l === 'ko' ? 'checked' : ''}> ${l === '*' ? '*(전체)' : esc(l)}</label>`).join('')}
            </div>
            <div class="admin-update-row">
              <input name="name_ko" placeholder="이름 (ko)" maxlength="80">
              <input name="badge_ko" placeholder="배지 (ko)" maxlength="40">
              <input name="desc_ko" placeholder="설명 (ko)" maxlength="200">
            </div>
            <input name="disclosure_ko" placeholder="대가성 고지 문구 (ko · 공정위 필수)" maxlength="300">
            <div class="admin-update-row">
              <input name="name_en" placeholder="Name (en)" maxlength="80">
              <input name="badge_en" placeholder="Badge (en)" maxlength="40">
              <input name="desc_en" placeholder="Desc (en)" maxlength="200">
            </div>
            <input name="disclosure_en" placeholder="Affiliate disclosure (en)" maxlength="300">
            <button type="submit" class="button coral" style="justify-self:start;min-height:38px;">저장하기</button>
          </form>
        `;
        const modalForm = $('#admin-affiliate-add-form', $('#recipe-detail'));
        if (modalForm) {
          modalForm.onsubmit = async e => {
            e.preventDefault();
            const f = new FormData(modalForm);
            const payload = {
              id: f.get('id').trim(),
              icon: f.get('icon').trim() || '🛍️',
              order: Number(f.get('order')) || 100,
              url: f.get('url').trim(),
              locales: f.getAll('locales'),
              enabled: true,
              name: { ko: f.get('name_ko')?.trim(), en: f.get('name_en')?.trim() },
              badge: { ko: f.get('badge_ko')?.trim(), en: f.get('badge_en')?.trim() },
              desc: { ko: f.get('desc_ko')?.trim(), en: f.get('desc_en')?.trim() },
              disclosure: { ko: f.get('disclosure_ko')?.trim(), en: f.get('disclosure_en')?.trim() }
            };
            try {
              await adminApi('/admin/affiliates', { method: 'POST', body: JSON.stringify(payload) });
              closeDialog($('#recipe-dialog'));
              toast('제휴 플랫폼 등록 완료');
              await loadRemoteGameData();
              await loadAdminData();
            } catch (err) { toast(err.message); }
          };
        }
        openDialog($('#recipe-dialog'));
      };
    }
    const affSearchEl = $('#admin-aff-search', root);
    if (affSearchEl) {
      affSearchEl.oninput = e => {
        affSearchQuery = e.target.value;
        const pos = e.target.selectionStart;
        render();
        const nextEl = $('#admin-aff-search');
        if (nextEl) { nextEl.focus(); try { nextEl.setSelectionRange(pos, pos); } catch (_) {} }
      };
    }
    const affStatusEl = $('#admin-aff-status', root);
    if (affStatusEl) {
      affStatusEl.onchange = e => { affFilterStatus = e.target.value; render(); };
    }
    $$('[data-aff-filter-lang]', root).forEach(b => {
      b.onclick = () => { affFilterLocale = b.dataset.affFilterLang || 'all'; render(); };
    });
    $$('.admin-aff-item', root).forEach(form => {
      form.onsubmit = async e => {
        e.preventDefault();
        const id = form.dataset.affId;
        const f = new FormData(form);
        try {
          await adminApi(`/admin/affiliates/${encodeURIComponent(id)}`, {
            method: 'PUT',
            body: JSON.stringify({
              order: Number(f.get('order')) || 0,
              icon: f.get('icon').trim() || '🛍️',
              url: f.get('url').trim(),
              locales: f.getAll('locales')
            })
          });
          toast('제휴 설정 수정 완료');
          await loadRemoteGameData();
          await loadAdminData();
        } catch (err) { toast(err.message); }
      };
    });
    $$('[data-admin-aff-toggle]', root).forEach(b => b.onclick = async () => {
      const id = b.dataset.adminAffToggle;
      const nextEnabled = b.dataset.enabled !== '1';
      try {
        await adminApi(`/admin/affiliates/${encodeURIComponent(id)}`, {
          method: 'PUT',
          body: JSON.stringify({ enabled: nextEnabled })
        });
        toast(nextEnabled ? '제휴 노출 ON' : '제휴 노출 OFF');
        await loadRemoteGameData();
        await loadAdminData();
      } catch (err) { toast(err.message); }
    });
    $$('[data-admin-aff-delete]', root).forEach(b => b.onclick = async () => {
      try {
        await adminApi(`/admin/affiliates/${encodeURIComponent(b.dataset.adminAffDelete)}`, { method: 'DELETE' });
        toast('제휴 플랫폼 삭제 완료');
        await loadRemoteGameData();
        await loadAdminData();
      } catch (err) { toast(err.message); }
    });
  }
  const AUTH_PROVIDERS = [
    {
      id: 'google',
      icon: '<svg width="16" height="16" viewBox="0 0 24 24" aria-hidden="true"><path fill="#4285F4" d="M23.5 12.3c0-.8-.1-1.6-.2-2.3H12v4.5h6.5c-.3 1.5-1.1 2.8-2.4 3.6v3h3.9c2.3-2.1 3.5-5.2 3.5-8.8z"/><path fill="#34A853" d="M12 24c3.2 0 6-1.1 8-3l-3.9-3c-1.1.7-2.5 1.2-4.1 1.2-3.1 0-5.8-2.1-6.8-5H1.2v3.1C3.2 21.3 7.3 24 12 24z"/><path fill="#FBBC05" d="M5.2 14.2c-.2-.7-.4-1.4-.4-2.2s.1-1.5.4-2.2V6.7H1.2C.4 8.3 0 10.1 0 12s.4 3.7 1.2 5.3l4-3.1z"/><path fill="#EA4335" d="M12 4.8c1.8 0 3.3.6 4.6 1.8l3.4-3.4C17.9 1.2 15.2 0 12 0 7.3 0 3.2 2.7 1.2 6.7l4 3.1c1-2.9 3.7-5 6.8-5z"/></svg>',
      labelKey: 'googleBtn',
      cls: 'is-google'
    }
  ];
  function openAuthDialog() {
    const dialog = $('#auth-dialog');
    const body = $('#auth-dialog-body');
    if (!dialog || !body || !sbClient) return;
    body.innerHTML = `
      <h2 style="margin:0 0 8px;font-size:21px;font-weight:950;">${esc(pt('loginModalTitle'))}</h2>
      <p style="margin:0 0 12px;font-size:12px;line-height:1.6;color:var(--muted);">${esc(pt('loginModalDesc'))}</p>
      <div class="auth-provider-list">
        ${AUTH_PROVIDERS.map(p => `<button type="button" class="auth-provider-btn ${esc(p.cls)}" data-auth-provider="${esc(p.id)}">${p.icon}<span>${esc(pt(p.labelKey))}</span></button>`).join('')}
      </div>
      <p style="margin:10px 0 0;font-size:11px;color:var(--muted);text-align:center;">${esc(pt('moreProvidersNote'))}</p>
    `;
    $$('[data-auth-provider]', body).forEach(b => {
      b.onclick = async () => {
        b.disabled = true;
        try {
          const { error } = await sbClient.auth.signInWithOAuth({
            provider: b.dataset.authProvider,
            options: { redirectTo: getSafeOAuthRedirectUrl() }
          });
          if (error) toast(`${b.dataset.authProvider} OAuth error: ${error.message}`);
        } finally {
          b.disabled = false;
        }
      };
    });
    openDialog(dialog);
  }
  function renderHeaderAuthButton() {
    const group = $('#header-auth-group');
    const btn = $('#header-auth-btn');
    const logoutBtn = $('#header-logout-btn');
    if (!btn) return;
    if (!sbClient) { if (group) group.hidden = true; btn.hidden = true; if (logoutBtn) logoutBtn.hidden = true; return; }
    if (group) group.hidden = false;
    btn.hidden = false;
    if (sbUser) {
      if (group) group.classList.add('is-signed-in');
      btn.classList.add('is-signed-in');
      btn.textContent = `☁️ ${(sbUser.user_metadata?.full_name || sbUser.email?.split('@')[0] || 'Google').slice(0, 10)}`;
      btn.onclick = () => { syncFromSupabaseUser(); toast(pt('resynced')); };
      if (logoutBtn) {
        logoutBtn.hidden = false;
        logoutBtn.title = pt('logout');
        logoutBtn.setAttribute('aria-label', pt('logout'));
        logoutBtn.onclick = async () => {
          logoutBtn.disabled = true;
          try {
            await sbClient.auth.signOut();
            sbUser = null;
            isAdminUser = false;
            isSuperAdmin = false;
            adminPermissions = [];
            adminAccessToken = null;
            const adminNav = $('#admin-nav-btn');
            if (adminNav) adminNav.hidden = true;
            if (activeTab === 'admin') activeTab = 'recipes';
            syncedProgress = { mode: syncedProgress.mode, quiz: [], tycoon: [], quizIngredients: [], tycoonIngredients: [] };
            saveSyncedProgress();
            renderHeaderAuthButton();
            render();
            toast(pt('loggedOut'));
          } catch (e) {
            toast(e?.message || 'Logout failed');
          } finally {
            logoutBtn.disabled = false;
          }
        };
      }
    } else {
      if (group) group.classList.remove('is-signed-in');
      btn.classList.remove('is-signed-in');
      btn.textContent = pt('loginBtn');
      if (logoutBtn) logoutBtn.hidden = true;
      btn.onclick = () => openAuthDialog();
    }
  }
  function progressSyncMarkup() {
    const isQuiz = syncedProgress.mode !== 'tycoon';
    const total = Math.max(1, recipes.length);
    const quizCount = syncedProgress.quiz.length;
    const tycoonCount = syncedProgress.tycoon.length;
    const quizPct = Math.round((quizCount / total) * 100);
    const tycoonPct = Math.round((tycoonCount / total) * 100);
    return `
      <div id="progress-sync-bar" class="progress-sync-bar">
        <div class="sync-cards-row">
          <div class="sync-cards-grid">
            <button type="button" data-progress-mode="quiz" class="sync-stat-card ${isQuiz ? 'is-active' : ''}" aria-pressed="${isQuiz}">
              <div class="sync-stat-head">
                <span class="sync-stat-title">${esc(pt('quizDex'))}</span>
                <span class="sync-stat-count"><b>${quizCount}</b>/${total} <em>(${quizPct}%)</em></span>
              </div>
              <span class="sync-stat-meter" aria-hidden="true"><span class="sync-stat-fill" style="width:${quizPct}%"></span></span>
            </button>
            <button type="button" data-progress-mode="tycoon" class="sync-stat-card ${!isQuiz ? 'is-active' : ''}" aria-pressed="${!isQuiz}">
              <div class="sync-stat-head">
                <span class="sync-stat-title">${esc(pt('tycoonDex'))}</span>
                <span class="sync-stat-count"><b>${tycoonCount}</b>/${total} <em>(${tycoonPct}%)</em></span>
              </div>
              <span class="sync-stat-meter" aria-hidden="true"><span class="sync-stat-fill" style="width:${tycoonPct}%"></span></span>
            </button>
          </div>
          ${!sbUser ? `<button type="button" id="toggle-manual-code-btn" class="sync-code-icon-btn ${showManualCodeInput ? 'is-open' : ''}" title="${esc(pt('codeInput'))}" aria-label="${esc(pt('codeInput'))}" aria-expanded="${showManualCodeInput}">${showManualCodeInput ? '✕' : '🔑'}</button>` : ''}
        </div>
        ${(!sbUser && showManualCodeInput) ? `
          <div class="sync-manual-form">
            <input id="community-sync-input" type="text" placeholder="${esc(pt('codePlaceholder'))}">
            <button type="button" id="community-sync-import-btn" class="button coral" style="min-height:32px;padding:5px 12px;">${esc(pt('importBtn'))}</button>
          </div>
        ` : ''}
      </div>
    `;
  }
  function bindProgressSyncBar(root) {
    const bar = $('#progress-sync-bar', root);
    if (!bar) return;
    $$('[data-progress-mode]', bar).forEach(b => b.onclick = () => {
      followGameMode = false;
      syncedProgress.mode = b.dataset.progressMode === 'tycoon' ? 'tycoon' : 'quiz';
      saveSyncedProgress();
      render();
    });
    const toggleCodeBtn = $('#toggle-manual-code-btn', bar);
    if (toggleCodeBtn) toggleCodeBtn.onclick = () => { showManualCodeInput = !showManualCodeInput; render(); };
    const importBtn = $('#community-sync-import-btn', bar);
    const importInput = $('#community-sync-input', bar);
    if (importBtn && importInput) {
      importBtn.onclick = () => {
        const parsed = decodeSyncInput(importInput.value);
        if (!parsed) { toast('올바른 공유 링크 또는 KSOOL_SYNC_V1 코드를 입력해 주세요.'); return; }
        progressEpoch++;
        syncedProgress.tycoon = parsed.tycoon;
        syncedProgress.quiz = parsed.quiz;
        syncedProgress.tycoonIngredients = parsed.tycoonIngredients || [];
        syncedProgress.quizIngredients = parsed.quizIngredients || [];
        if (!parsed.quiz.length && parsed.tycoon.length) syncedProgress.mode = 'tycoon';
        showManualCodeInput = false;
        saveSyncedProgress();
        toast(`✅ 내 기록을 가져왔습니다! (퀴즈 ${parsed.quiz.length}개 · 타이쿤 ${parsed.tycoon.length}개)`);
        render();
      };
    }
  }
  function lockedCompactRow(r) {
    const imgOk = isImageUnlocked(r.recipe_id);
    const descOk = isDescUnlocked(r.recipe_id);
    const bb = getBaseballHintStage(r.recipe_id);
    const badges = [
      imgOk ? '🖼️' : '',
      descOk ? '📝' : '',
      bb > 0 ? `⚾${bb}/3` : ''
    ].filter(Boolean).join(' ');
    return `<button type="button" class="locked-compact-row" data-recipe="${r.recipe_id}" style="cursor:pointer;text-align:left;width:100%;"><span class="locked-compact-num">${esc(r.formatted_number)}</span><span class="locked-compact-name">${imgOk ? icon(r, 18) : '🔒'} ${esc(name(r))}</span>${badges ? `<small style="margin-left:auto;font-size:10px;font-weight:800;color:var(--ink);">${badges}</small>` : ''}</button>`;
  }
  function renderGroupedRecipes(matches) {
    const unlocked = matches.filter(r => isRecipeUnlocked(r.recipe_id));
    const locked = matches.filter(r => !isRecipeUnlocked(r.recipe_id));
    let html = '';
    html += `<section class="recipe-section-clean">
      <div class="recipe-section-head"><h3>${esc(pt('unlockedSection'))}</h3><span class="recipe-section-count">${unlocked.length}</span></div>
      ${unlocked.length
        ? `<div class="recipe-section-grid">${unlocked.map((r, i) => recipeCard(r, i)).join('')}</div>`
        : `<p style="margin:8px 0 0;font-size:12px;color:var(--muted);">${esc(pt('noUnlocked'))}</p>`}
    </section>`;
    if (locked.length) {
      const openByDefault = unlocked.length === 0 || Boolean(query.trim());
      const isOpen = isSectionOpen('locked', openByDefault);
      html += `<details class="stage-accordion" data-section-id="locked" ${isOpen ? 'open' : ''}>
        <summary><span class="stage-code">LOCKED</span><span class="stage-title">${esc(pt('lockedSection'))}</span><span class="stage-progress">${locked.length}${esc(pt('countUnit'))}</span></summary>
        <div class="stage-body"><div class="locked-compact-grid">${locked.map(lockedCompactRow).join('')}</div></div>
      </details>`;
    }
    return html;
  }
  function getMaxUnlockedStep() {
    let maxStep = 1;
    const byStep = new Map();
    for (const r of data.recipes) {
      const s = Math.min(6, Math.max(1, Number(r.step_id) || 1));
      if (!byStep.has(s)) byStep.set(s, []);
      byStep.get(s).push(r);
      if (isRecipeUnlocked(r.recipe_id) && s > maxStep) maxStep = s;
    }
    for (let s = 1; s < 6; s++) {
      const stepList = byStep.get(s) || [];
      if (stepList.length && stepList.every(r => isRecipeUnlocked(r.recipe_id))) {
        maxStep = Math.max(maxStep, s + 1);
      }
    }
    return maxStep;
  }
  function renderStageRecipes(matches) {
    const maxUnlockedStep = getMaxUnlockedStep();
    const groups = new Map();
    for (let s = 1; s <= 6; s++) groups.set(s, []);
    for (const r of matches) {
      const step = Math.min(6, Math.max(1, Number(r.step_id) || 1));
      groups.get(step).push(r);
    }
    const sections = [];
    let hiddenStageCount = 0;
    for (const [step, list] of groups.entries()) {
      if (!list.length) continue;
      if (step > maxUnlockedStep) {
        hiddenStageCount += 1;
        continue;
      }
      const meta = STAGE_META[step] || { code: `STAGE ${step}`, title: `Stage ${step}` };
      const unlocked = list.filter(r => isRecipeUnlocked(r.recipe_id));
      const locked = list.filter(r => !isRecipeUnlocked(r.recipe_id));
      const defaultOpen = Boolean(query.trim()) || (unlocked.length > 0 && unlocked.length < list.length) || (step === 1 && unlocked.length === 0);
      const isOpen = isSectionOpen(`stage-${step}`, defaultOpen);
      sections.push(`
        <details class="stage-accordion" data-section-id="stage-${step}" ${isOpen ? 'open' : ''}>
          <summary>
            <span class="stage-code">${esc(meta.code)}</span>
            <span class="stage-title">${esc(stageTitle(step))}</span>
            <span class="stage-progress">${unlocked.length} / ${list.length}</span>
          </summary>
          <div class="stage-body">
            ${unlocked.length ? `<div class="recipe-section-grid">${unlocked.map((r, i) => recipeCard(r, i)).join('')}</div>` : ''}
            ${locked.length ? `<div class="locked-compact-grid">${locked.map(lockedCompactRow).join('')}</div>` : ''}
          </div>
        </details>
      `);
    }
    if (hiddenStageCount > 0) {
      sections.push(`<div class="stage-locked-notice" style="padding:12px 14px;border:2px dashed var(--ink);background:var(--paper-soft);font-size:12px;font-weight:700;color:var(--muted);">${esc(pt('stageHiddenNotice').replace('{n}', String(hiddenStageCount)))}</div>`);
    }
    return sections.join('');
  }
  function searchToolbarMarkup(placeholder, withActions = false, composeLabel = pt('write')) {
    return `
      <div class="compact-toolbar">
        <div class="search-row"><label class="search-box">${uiIcon('search',18)}<span class="visually-hidden">${esc(placeholder)}</span><input id="search" type="search" value="${esc(query)}" placeholder="${esc(placeholder)}" autocomplete="off"></label></div>
        ${withActions ? `<button class="button coral" data-compose aria-label="${esc(composeLabel)}">${uiIcon('plus')} ${esc(composeLabel)}</button>` : ''}
      </div>
    `;
  }
  function bindToolbarEvents(root, onSearchInput) {
    const searchEl = $('#search', root);
    if (searchEl) {
      searchEl.oninput = e => { query = e.target.value; limit = 16; onSearchInput(); };
    }
    $$('[data-compose]', root).forEach(b => b.onclick = () => openCompose(null, activeTab === 'suggestions' ? 'experiment' : 'tip'));
  }
  function renderCatalogGridOnly(root) {
    const grid = $('#recipe-grid', root);
    if (!grid) return;
    const matches = filterRecipes();
    const postsMatches = activeTab === 'saved'
      ? allPosts().filter(p => bookmarks.has(`t:${p.id}`) && `${p.title} ${p.body} ${p.author}`.toLowerCase().includes(query.toLowerCase()))
      : [];
    const savedHtml = [
      matches.length ? `<section class="recipe-section-clean"><div class="recipe-section-head"><h3>${esc(pt('savedRecipesTitle'))}</h3><span class="recipe-section-count">${matches.length}</span></div><div class="recipe-section-grid">${matches.map((r, i) => recipeCard(r, i)).join('')}</div></section>` : '',
      postsMatches.length ? `<section class="recipe-section-clean" style="margin-top:16px;"><div class="recipe-section-head"><h3>${esc(pt('savedPostsTitle'))}</h3><span class="recipe-section-count">${postsMatches.length}</span></div><div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(260px,1fr));gap:12px;">${postsMatches.map(postCard).join('')}</div></section>` : ''
    ].filter(Boolean).join('');
    const markup = activeTab === 'recipes'
      ? (matches.length ? (activeViewMode === 'stage' ? renderStageRecipes(matches) : renderGroupedRecipes(matches)) : '')
      : savedHtml;
    grid.innerHTML = markup || `<div class="empty-state"><span>✧</span><h3>${esc(activeTab==='saved' ? pt('emptySavedTitle') : pt('emptySearchTitle'))}</h3><p>${esc(activeTab==='saved' ? pt('emptySavedDesc') : pt('emptySearchDesc'))}</p></div>`;
    bindCardActions(grid);
    $$('details[data-section-id]', grid).forEach(d => {
      const summary = $('summary', d);
      const body = $('.stage-body', d);
      if (!summary || !body || typeof body.animate !== 'function') {
        d.addEventListener('toggle', () => sectionOpenState.set(d.dataset.sectionId, d.open));
        return;
      }
      summary.addEventListener('click', (e) => {
        e.preventDefault();
        if (d._anim) d._anim.cancel();
        const pad = window.innerWidth <= 960 ? '10px' : '12px';
        if (d.open && !d.classList.contains('is-closing')) {
          sectionOpenState.set(d.dataset.sectionId, false);
          d.classList.add('is-closing');
          const startH = body.offsetHeight;
          body.style.overflow = 'hidden';
          const anim = body.animate([
            { height: `${startH}px`, paddingTop: pad, paddingBottom: pad, opacity: 1 },
            { height: '0px', paddingTop: '0px', paddingBottom: '0px', opacity: 0 }
          ], { duration: 240, easing: 'cubic-bezier(0.22, 1, 0.36, 1)' });
          d._anim = anim;
          anim.onfinish = () => {
            d.open = false;
            d.classList.remove('is-closing');
            body.style.overflow = '';
            d._anim = null;
          };
          anim.oncancel = () => {
            d.classList.remove('is-closing');
            body.style.overflow = '';
            d._anim = null;
          };
        } else {
          sectionOpenState.set(d.dataset.sectionId, true);
          d.classList.remove('is-closing');
          d.open = true;
          const endH = body.offsetHeight;
          body.style.overflow = 'hidden';
          const anim = body.animate([
            { height: '0px', paddingTop: '0px', paddingBottom: '0px', opacity: 0 },
            { height: `${endH}px`, paddingTop: pad, paddingBottom: pad, opacity: 1 }
          ], { duration: 260, easing: 'cubic-bezier(0.22, 1, 0.36, 1)' });
          d._anim = anim;
          anim.onfinish = () => {
            body.style.overflow = '';
            d._anim = null;
          };
          anim.oncancel = () => {
            body.style.overflow = '';
            d._anim = null;
          };
        }
      });
    });
  }
  function contentLangBarMarkup(items) {
    const counts = { all: items.length, ko: 0, en: 0, ja: 0, 'zh-CN': 0, 'zh-TW': 0, fr: 0, es: 0 };
    for (const it of items) {
      const l = SUPPORTED_LANGS.includes(it.lang) ? it.lang : 'ko';
      counts[l] = (counts[l] || 0) + 1;
    }
    const keys = ['all', ...SUPPORTED_LANGS];
    return `
      <div class="content-lang-bar" role="group" aria-label="Language filter">
        ${keys.map(k => `<button type="button" data-content-lang="${esc(k)}" class="content-lang-pill ${contentLangFilter === k ? 'is-active' : ''}" aria-pressed="${contentLangFilter === k}">${esc(getLangFilterLabel(k))} <span class="lang-count">${counts[k] || 0}</span></button>`).join('')}
      </div>
    `;
  }
  function bindContentLangBar(root, onChange) {
    $$('[data-content-lang]', root).forEach(b => {
      b.onclick = () => {
        contentLangFilter = b.dataset.contentLang || 'all';
        $$('[data-content-lang]', root).forEach(x => {
          const isAct = x.dataset.contentLang === contentLangFilter;
          x.classList.toggle('is-active', isAct);
          x.setAttribute('aria-pressed', String(isAct));
        });
        onChange();
      };
    });
  }
  function renderCommunityGridOnly(root) {
    const grid = $('#recipe-grid', root);
    if (!grid) return;
    const catPosts = allPosts().filter(p => (activeCategory === '전체' || (activeCategory === '플레이 팁' ? p.kind === 'tip' : p.kind === 'experiment')) && `${p.title} ${p.body} ${p.author}`.toLowerCase().includes(query.toLowerCase()));
    const langMount = $('#community-lang-bar-mount', root);
    if (langMount) {
      langMount.innerHTML = contentLangBarMarkup(catPosts);
      bindContentLangBar(langMount, () => renderCommunityGridOnly(root));
    }
    const matchingPosts = contentLangFilter === 'all'
      ? catPosts
      : catPosts.filter(p => (p.lang || 'ko') === contentLangFilter);
    grid.innerHTML = boardMarkup(matchingPosts) || `<div class="empty-state"><span>✧</span><h3>${esc(pt('emptySearchTitle'))}</h3><p>${esc(pt('emptySearchDesc'))}</p></div>`;
    bindCardActions(grid);
  }
  function renderSuggestionsGridOnly(root) {
    const grid = $('#recipe-grid', root);
    if (!grid) return;
    const avail = getAvailableIngredients();
    const allMergedSug = mergedSuggestions();
    const safeSug = allMergedSug.filter(s => isItemsUnlocked(s.items, avail));
    const hiddenSugCount = allMergedSug.length - safeSug.length;
    const queryFiltered = safeSug.filter(s => s.items.map(i => name(ingredientFor(i))).join(' ').toLowerCase().includes(query.toLowerCase()));
    const langMount = $('#suggestions-lang-bar-mount', root);
    if (langMount) {
      langMount.innerHTML = contentLangBarMarkup(queryFiltered);
      bindContentLangBar(langMount, () => renderSuggestionsGridOnly(root));
    }
    const matchingSuggestions = contentLangFilter === 'all'
      ? queryFiltered
      : queryFiltered.filter(s => (s.lang || 'ko') === contentLangFilter);
    const spoilerBanner = hiddenSugCount > 0
      ? `<div class="spoiler-shield" style="grid-column:1/-1;"><span>🔒 아직 해금하지 않은 재료가 포함된 추천 조합 <b>${hiddenSugCount}개</b>는 스포일러 방지를 위해 숨겨져 있습니다.</span><a href="https://game.minibig.pw/ksool/" target="_blank" rel="noopener noreferrer" style="font-weight:850;color:var(--ink);">게임에서 재료 해금하기 ↗</a></div>`
      : '';
    grid.innerHTML = spoilerBanner + (matchingSuggestions.map(suggestionCard).join('') || `<div class="empty-state"><span>✧</span><h3>${esc(pt('emptySearchTitle'))}</h3><p>${esc(pt('emptySearchDesc'))}</p></div>`);
    bindCardActions(grid);
  }
  function pickAffText(map, fallback = '') {
    if (!map || typeof map !== 'object') return fallback;
    return map[portalLang] || map.en || map.ko || Object.values(map)[0] || fallback;
  }
  function renderAffiliatePartners() {
    const sec = $('#affiliate-partners-section');
    if (!sec) return;
    // Pause affiliate blocks on community portal during AdSense review
    sec.hidden = true;
    sec.innerHTML = '';
    return;
    if (activeTab === 'admin') {
      sec.hidden = true;
      return;
    }
    const visible = (affiliatePartners || [])
      .filter(p => p && p.enabled === true && Array.isArray(p.locales) && (p.locales.includes(portalLang) || p.locales.includes('*')))
      .sort((a, b) => (Number(a.order) || 0) - (Number(b.order) || 0));
    if (!visible.length) {
      sec.hidden = true;
      sec.innerHTML = '';
      return;
    }
    sec.hidden = false;
    sec.innerHTML = `
      <div class="neo-panel affiliate-shell">
        <div class="neo-panel-head" style="margin-bottom:10px;">
          <h3>${esc(pt('affiliateTitle'))}</h3>
        </div>
        <div class="affiliate-grid">
          ${visible.map(p => {
            const pName = pickAffText(p.name, p.id);
            const pBadge = pickAffText(p.badge, '');
            const pDesc = pickAffText(p.desc, '');
            const pDisclosure = pickAffText(p.disclosure, '');
            const safeUrl = safeHttpsUrl(p.url);
            if (!safeUrl) return '';
            return `
              <div class="affiliate-item-wrap">
                <a class="affiliate-card" href="${esc(safeUrl)}" target="_blank" rel="noopener noreferrer sponsored" data-affiliate-id="${esc(p.id)}" data-affiliate-name="${esc(pName)}">
                  <div class="affiliate-card-top">
                    <span class="affiliate-icon">${esc(p.icon || '🛍️')}</span>
                    <div class="affiliate-meta">
                      <strong>${esc(pName)}</strong>
                      ${pBadge ? `<span class="affiliate-badge">${esc(pBadge)}</span>` : ''}
                    </div>
                    <span class="affiliate-cta">${esc(pt('affiliateVisit'))}</span>
                  </div>
                  ${pDesc ? `<p class="affiliate-desc">${esc(pDesc)}</p>` : ''}
                </a>
                ${pDisclosure ? `<p class="affiliate-disclosure">${esc(pDisclosure)}</p>` : ''}
              </div>
            `;
          }).join('')}
        </div>
      </div>
    `;
    $$('[data-affiliate-id]', sec).forEach(link => {
      link.addEventListener('click', () => {
        try {
          if (typeof window.gtag === 'function') {
            window.gtag('event', 'select_content', {
              content_type: 'affiliate_partner',
              item_id: link.dataset.affiliateId,
              item_name: link.dataset.affiliateName || link.dataset.affiliateId,
              ad_type: 'affiliate_buy',
              app_section: 'community',
              game_id: GAME_ID
            });
          }
        } catch (_) {}
      });
    });
  }
  function render() {
    applyPortalLangUi();
    renderHeaderAuthButton();
    renderAffiliatePartners();
    $$('[data-tab]').forEach(b => b.classList.toggle('selected', b.dataset.tab === activeTab));
    $$('[data-nav]').forEach(b => b.classList.toggle('nav-active', b.dataset.nav === activeTab));
    $('#saved-count').textContent = bookmarks.size;
    if ($('#tip-count')) $('#tip-count').textContent = allPosts().length;
    if (!$('#post-recipe').dataset.ready) {
      $('#post-recipe').innerHTML = '<option value="">선택하지 않음</option>' + recipes.map(r => `<option value="${r.recipe_id}">${esc(r.formatted_number)} · ${esc(name(r))}</option>`).join('');
      $('#post-recipe').dataset.ready = '1';
    }
    const root = $('#view-root');
    if (!root) return;

    if (activeTab === 'admin') {
      const existingMount = $('#ga-charts-mount', root);
      if (activeAdminTab === 'analytics' && isSuperAdmin && existingMount && window._ksoolAdminChartsEl && existingMount.contains(window._ksoolAdminChartsEl)) {
        if (adminAccessToken && window._ksoolAdminChartsEl.getAttribute('token') !== adminAccessToken) {
          window._ksoolAdminChartsEl.setAttribute('token', adminAccessToken);
        }
        return;
      }
      root.innerHTML = `<div id="recipe-grid" class="recipe-grid">${adminMarkup()}</div>`;
      const mount = $('#ga-charts-mount', root);
      if (mount && activeAdminTab === 'analytics' && isSuperAdmin) {
        if (!window._ksoolAdminChartsEl) {
          window._ksoolAdminChartsEl = document.createElement('ksool-admin-charts');
          window._ksoolAdminChartsEl.setAttribute('endpoint', 'https://jyjxvwxlwkoedxwkkysj.supabase.co/functions/v1/ga-report');
        }
        if (adminAccessToken) window._ksoolAdminChartsEl.setAttribute('token', adminAccessToken);
        mount.appendChild(window._ksoolAdminChartsEl);
      }
      bindAdminActions(root);
      bindCardActions(root);
      return;
    }
    if (activeTab === 'rankings') {
      root.innerHTML = `<div id="recipe-grid" class="recipe-grid">${rankingsMarkup()}</div>`;
      $$('[data-rank-mode]', root).forEach(b => b.onclick = () => { activeRankMode = b.dataset.rankMode; render(); });
      const rankSearchEl = $('#rank-my-search', root);
      if (rankSearchEl) {
        rankSearchEl.oninput = e => {
          rankSearchQuery = e.target.value;
          const pos = e.target.selectionStart;
          render();
          const nextEl = $('#rank-my-search');
          if (nextEl) { nextEl.focus(); try { nextEl.setSelectionRange(pos, pos); } catch (_) {} }
        };
      }
      bindCardActions(root);
      return;
    }
    if (activeTab === 'updates') {
      root.innerHTML = `<div id="recipe-grid" class="recipe-grid">${updatesMarkup()}</div>`;
      return;
    }
    if (activeTab === 'tips') {
      const cats = ['전체', '플레이 팁', '새 조합 제안'];
      root.innerHTML = `
        ${searchToolbarMarkup(pt('searchTips'), true, pt('write'))}
        <div id="community-lang-bar-mount" style="margin-top:10px;"></div>
        <div class="catalog-shell">
          <div class="catalog-tabs-bar">
            <div id="category-filters" class="category-filters">${cats.map(c => `<button data-category="${esc(c)}" class="${c===activeCategory?'active':''}" aria-pressed="${c===activeCategory}">${esc(catLabel(c))}</button>`).join('')}</div>
          </div>
          <div class="catalog-body">
            <div id="recipe-grid" class="recipe-grid community-view"></div>
          </div>
        </div>
      `;
      bindToolbarEvents(root, () => renderCommunityGridOnly(root));
      $$('[data-category]', root).forEach(b => b.onclick = () => {
        activeCategory = b.dataset.category;
        $$('[data-category]', root).forEach(x => {
          const isAct = x.dataset.category === activeCategory;
          x.classList.toggle('active', isAct);
          x.setAttribute('aria-pressed', String(isAct));
        });
        renderCommunityGridOnly(root);
      });
      renderCommunityGridOnly(root);
      return;
    }
    if (activeTab === 'suggestions') {
      root.innerHTML = `
        ${searchToolbarMarkup(pt('searchSuggestions'), true, pt('proposeCombo'))}
        <div id="suggestions-lang-bar-mount" style="margin-top:10px;"></div>
        <div class="catalog-body" style="margin-top:10px;">
          <div id="recipe-grid" class="recipe-grid suggestions-view"></div>
        </div>
      `;
      bindToolbarEvents(root, () => renderSuggestionsGridOnly(root));
      renderSuggestionsGridOnly(root);
      return;
    }

    // Default: 'recipes' or 'saved'
    const hasKDrinkCat = recipes.some(r => r.category === 'K-음료');
    const cats = GAME_ID === 'ksool'
      ? ['전체', '기초 재료', ...(hasKDrinkCat ? ['K-음료'] : []), '과일·편의점', '소맥·폭탄주', '막걸리', '특산 명주']
      : ['전체', ...new Set(recipes.map(r => r.category).filter(Boolean))];
    root.innerHTML = `
      ${progressSyncMarkup()}
      <div class="recipes-filter-bar">
        <div class="search-row"><label class="search-box">${uiIcon('search',18)}<span class="visually-hidden">${esc(pt('search'))}</span><input id="search" type="search" value="${esc(query)}" placeholder="${esc(pt('search'))}" autocomplete="off"></label></div>
        ${activeTab === 'recipes' ? `
          <div class="filter-right-controls">
            <div id="recipe-view-toggle" class="view-mode-toggle">
              <button type="button" data-view-mode="grouped" class="${activeViewMode==='grouped'?'is-active':''}">${esc(pt('viewGrouped'))}</button>
              <button type="button" data-view-mode="stage" class="${activeViewMode==='stage'?'is-active':''}">${esc(pt('viewStage'))}</button>
            </div>
            <label class="sort-control"><span class="visually-hidden">Sort</span><select id="sort"><option value="number" ${sort==='number'?'selected':''}>${esc(pt('sortNumber'))}</option><option value="recommended" ${sort==='recommended'?'selected':''}>${esc(pt('sortRecommended'))}</option><option value="simple" ${sort==='simple'?'selected':''}>${esc(pt('sortSimple'))}</option></select></label>
          </div>
        ` : ''}
      </div>
      <div class="catalog-shell">
        <div class="catalog-tabs-bar">
          <div id="category-filters" class="category-filters">${cats.map(c => `<button data-category="${esc(c)}" class="${c===activeCategory?'active':''}" aria-pressed="${c===activeCategory}">${esc(catLabel(c))}</button>`).join('')}</div>
        </div>
        <div class="catalog-body">
          <div id="recipe-grid" class="recipe-grid ${['recipes','saved'].includes(activeTab)?'is-sectioned':''}"></div>
        </div>
      </div>
    `;
    bindToolbarEvents(root, () => renderCatalogGridOnly(root));
    bindProgressSyncBar(root);
    $$('[data-category]', root).forEach(b => b.onclick = () => {
      activeCategory = b.dataset.category;
      $$('[data-category]', root).forEach(x => {
        const isAct = x.dataset.category === activeCategory;
        x.classList.toggle('active', isAct);
        x.setAttribute('aria-pressed', String(isAct));
      });
      renderCatalogGridOnly(root);
    });
    $$('[data-view-mode]', root).forEach(b => b.onclick = () => {
      activeViewMode = b.dataset.viewMode === 'stage' ? 'stage' : 'grouped';
      try { localStorage.setItem('ksool-recipe-view-mode', activeViewMode); } catch (_) {}
      $$('[data-view-mode]', root).forEach(x => x.classList.toggle('is-active', x.dataset.viewMode === activeViewMode));
      renderCatalogGridOnly(root);
    });
    const sortEl = $('#sort', root);
    if (sortEl) sortEl.onchange = e => { sort = e.target.value; renderCatalogGridOnly(root); };
    renderCatalogGridOnly(root);
  }
  function bindCardActions(root) {
    bindRemoteActions(root);
    $$('[data-reveal-spoiler]',root).forEach(b=>b.onclick=()=>{revealedSpoilers.add(b.dataset.revealSpoiler);render();});
    $$('[data-share-recipe]',root).forEach(b=>b.onclick=(e)=>{e.stopPropagation();const r=byId.get(Number(b.dataset.shareRecipe));shareLink(new URL(`#recipe=${r.recipe_id}`,location.href).href,`${name(r)} · 조합소`);});
    $$('[data-recipe]',root).forEach(b => b.onclick = (e) => {
      const innerBtn = e.target.closest('button');
      if (innerBtn && innerBtn !== b) return;
      navigateRecipe(Number(b.dataset.recipe));
    });
    $$('[data-bookmark]',root).forEach(b => b.onclick = (e) => {
      e.stopPropagation();
      const key=b.dataset.bookmark, saved=bookmarks.has(key);
      saved ? bookmarks.delete(key) : bookmarks.add(key);
      const ok=persist();
      if ($('#saved-count')) $('#saved-count').textContent = bookmarks.size;
      $$('[data-bookmark]', document).filter(el => el.dataset.bookmark === key).forEach(el => {
        el.classList.toggle('is-saved', !saved);
        el.setAttribute('aria-pressed', String(!saved));
      });
      if (activeTab === 'saved') renderCatalogGridOnly($('#view-root'));
      if (ok) toast(saved ? pt('unsavedToast') : pt('savedToast'));
    });
    $$('[data-share-post]',root).forEach(b => b.onclick = () => sharePost(b.dataset.sharePost));
  }
  function bindRemoteActions(root){
    $$('[data-vote-target]',root).forEach(b=>b.onclick=async()=>{b.disabled=true;try{const target=b.dataset.voteTarget;let body;if(target.startsWith('s:')){const key=target.slice(2);const sugObj=mergedSuggestions().find(s=>s.suggestion_key===key);body=sugObj&&!sugObj.fromCommunity?{suggestion_key:key,items:sugObj.items,lang:sugObj.lang||portalLang,type:b.dataset.voteType}:{suggestion_key:key,type:b.dataset.voteType};}else{body={post_id:target.slice(2),type:b.dataset.voteType};}await api('/votes',{method:'PUT',body:JSON.stringify(body)});await syncCommunity();$$('[data-vote-target]',document).filter(el=>el.dataset.voteTarget===target).forEach(el=>{const s=target.startsWith('s:')?mergedSuggestions().find(s=>s.suggestion_key===target.slice(2)):posts.find(p=>p.id===target.slice(2));if(s){el.setAttribute('aria-pressed',String(s.myVote===el.dataset.voteType));$('span',el).textContent=el.dataset.voteType==='UP'?s.upvotes:s.downvotes;}});}catch(e){toast(e.message);}finally{b.disabled=false;}});
    $$('[data-delete-post]',root).forEach(b=>b.onclick=async()=>{try{await api('/posts/'+encodeURIComponent(b.dataset.deletePost),{method:'DELETE'});if(root.id==='recipe-detail')$('#recipe-dialog').close();await syncCommunity();}catch(e){toast(e.message);}});
    $$('[data-comments]',root).forEach(b=>b.onclick=()=>openPost(b.dataset.comments).catch(e=>toast(e.message)));
    $$('[data-report]',root).forEach(b=>b.onclick=async()=>{try{await api('/reports',{method:'POST',body:JSON.stringify({post_id:b.dataset.report,reason:'커뮤니티 검토 요청'})});toast('신고 접수');}catch(e){toast(e.message);}});
    $$('[data-copy-combo]',root).forEach(b=>b.onclick=()=>{const url=new URL(location.href);url.hash=new URLSearchParams({suggestion:b.dataset.copyCombo}).toString();shareLink(url.href,'조합 추천 · 조합소');});
  }
  function switchTab(tab,scroll=true) {activeTab=tab;if(tab==='tips')history.replaceState(null,'','#community');else if(tab==='suggestions')history.replaceState(null,'','#recommendations');else if(tab==='rankings')history.replaceState(null,'','#rankings');else if(tab==='updates')history.replaceState(null,'','#updates');else if(tab==='admin')history.replaceState(null,'','#admin');else history.replaceState(null,'',location.pathname+location.search);if(['tips','suggestions','rankings','updates'].includes(tab)){syncCommunity();loadRemoteGameData();}if(tab==='admin'){loadAdminData();}activeCategory='전체';limit=16;render();if(scroll)$('#browse').scrollIntoView({behavior:'smooth',block:'start'});}
  function openDialog(dialog) {
    $$('dialog[open]').forEach(d => { if (d !== dialog) { d.classList.remove('is-closing'); d.close(); } });
    dialog.classList.remove('is-closing');
    if(!dialog.open)dialog.showModal();
  }
  function closeDialog(dialog) {
    if (!dialog || !dialog.open || dialog.classList.contains('is-closing')) return;
    dialog.classList.add('is-closing');
    setTimeout(() => {
      dialog.classList.remove('is-closing');
      if (dialog.open) dialog.close();
    }, 180);
  }
  function navigateRecipe(id) {
    if(location.hash === `#recipe=${id}`)openRecipe(id);else location.hash=`recipe=${id}`;
  }
  function openRecipe(id) {
    const r=byId.get(id);if(!r)return;
    const related=allPosts().filter(p=>p.recipeId===id);
    const storyMap = GAME_ID === 'ksool' ? (gameLinks.stories?.[`rec:${id}`] || {}) : {};
    const storyUrl = safeHttpsUrl(storyMap[portalLang] || storyMap.en || storyMap.ko || '');
    const storyHtml = storyUrl
      ? `<a class="button sky" href="${esc(storyUrl)}" target="_blank" rel="noopener noreferrer" style="width:100%; justify-content:center; margin-top:10px; text-decoration:none;">${esc(pt('storyBtn'))} ↗</a>`
      : '';
    const playGameUrl = `https://game.minibig.pw/${GAME_ID}/`;
    const playGameLabel = `🎮 ${esc(activeGameProfile.short[portalLang] || activeGameProfile.short.en || 'K-Sool')} ${portalLang === 'ko' ? '플레이' : 'Play'}`;
    if (!isRecipeUnlocked(id)) {
      const modeName = syncedProgress.mode === 'tycoon' ? pt('modeTycoon') : pt('modeQuiz');
      const imgOk = isImageUnlocked(id);
      const descOk = isDescUnlocked(id);
      const bbStage = getBaseballHintStage(id);
      const partialHints = [
        imgOk ? '🖼️ 그림 해금' : '',
        descOk ? '📝 설명 해금' : '',
        bbStage > 0 ? `⚾ 야구 힌트 ${bbStage}/3` : ''
      ].filter(Boolean);
      const partialFormulaHtml = bbStage >= 2
        ? `<div class="detail-formula">${r.items.map((i, idx) => `<span class="detail-ingredient">${r.requires_order ? `<span class="detail-step">${idx + 1}</span>` : ''}${icon(ingredientFor(i), 26)}<span class="detail-ing-name">${esc(name(ingredientFor(i)))}</span>${bbStage >= 3 ? `<b class="detail-ratio">×${i.ratio}</b>` : `<b class="detail-ratio">?</b>`}</span>`).join('<span class="detail-plus">＋</span>')}</div>`
        : (bbStage === 1 ? `<p class="detail-note" style="margin:6px 0;">⚾ 1단계 힌트: 총 <b>${r.items.length}종류</b>의 재료가 들어갑니다.</p>` : '');
      $('#recipe-detail').innerHTML=`<div class="detail-hero"><div class="detail-icon" style="display:grid;place-items:center;width:72px;height:72px;background:${imgOk ? cardColorForCategory(r.category) : '#e4e4e7'};font-size:2rem;">${imgOk ? icon(r, 56) : '🔒'}</div><div><small>${esc(r.formatted_number)} · ${esc(catLabel(r.category))}</small><h2>${esc(name(r))}</h2>${partialHints.length ? `<div style="display:flex;gap:6px;flex-wrap:wrap;margin-top:6px;">${partialHints.map(h => `<span style="font-size:10px;font-weight:850;padding:2px 6px;border:1.5px solid var(--ink);background:var(--green);">${h}</span>`).join('')}</div>` : ''}</div></div>${descOk ? `<div class="neo-panel" style="background:#fef3c7;margin:10px 0;padding:10px 12px;font-size:12px;line-height:1.6;"><b>📝 해금된 설명 힌트</b><br>${esc(recipeHint(r))}</div>` : ''}${partialFormulaHtml}<div class="neo-panel" style="background:#f3f0e7; margin:10px 0; padding:10px 12px; font-size:12px; line-height:1.6;"><b>🔒 ${bbStage >= 3 ? '게임에서 직접 조합하면 도감이 완성됩니다!' : '미해금 레시피입니다.'}</b><br>${esc(modeName)} 모드에서 조합에 성공하거나 힌트를 더 열면 이 화면에 반영됩니다.</div>${storyHtml}<div class="detail-actions"><a class="button purple" href="${playGameUrl}" target="_blank" rel="noopener noreferrer">${playGameLabel} ${uiIcon('arrowUpRight',16)}</a><button id="write-related" aria-label="팁 남기기">${uiIcon('plus',18)}</button></div>${related.length?`<h3 class="detail-subheading">관련 커뮤니티 팁 ${related.length}</h3>${related.map(p=>`<div class="detail-tips"><h4>${esc(p.title)}</h4><p>${renderBodyWithSafeHelpLinks(p.body)}</p></div>`).join('')}`:''}`;
      bindCardActions($('#recipe-detail'));
      $('#write-related').onclick=()=>openCompose(id);
      openDialog($('#recipe-dialog'));
      return;
    }
    const locDesc = recipeDesc(r);
    const locHint = recipeHint(r);
    const detailDesc = locDesc && locDesc !== locHint ? `<p class="detail-description">${esc(locDesc)}</p>` : '';
    $('#recipe-detail').innerHTML=`<div class="detail-hero"><div class="detail-icon" style="background:${cardColorForCategory(r.category)};">${icon(r,64)}</div><div><small>${esc(r.formatted_number)} · ${esc(catLabel(r.category))}</small><h2>${esc(name(r))}</h2></div></div>${detailDesc}<div class="detail-formula">${r.items.map((i,index)=>`<span class="detail-ingredient">${r.requires_order?`<span class="detail-step">${index+1}</span>`:''}${icon(ingredientFor(i),28)}<span class="detail-ing-name">${esc(name(ingredientFor(i)))}</span><b class="detail-ratio">×${i.ratio}</b></span>`).join('<span class="detail-plus">＋</span>')}</div>${r.requires_order?`<p class="detail-note">${esc(pt('orderBadge'))}</p>`:''}${storyHtml}<div class="detail-actions"><a class="button purple" href="${playGameUrl}" target="_blank" rel="noopener noreferrer">${playGameLabel} ${uiIcon('arrowUpRight',16)}</a><button data-bookmark="r:${id}" aria-label="공략 저장" aria-pressed="${bookmarks.has(`r:${id}`)}">${uiIcon('bookmark',18)}</button><button id="share-recipe" aria-label="공략 링크 공유">${uiIcon('share',18)}</button><button id="write-related" aria-label="팁 남기기">${uiIcon('plus',18)}</button></div>${related.length?`<h3 class="detail-subheading">팁 ${related.length}</h3>${related.map(p=>`<div class="detail-tips"><h4>${esc(p.title)}</h4><p>${renderBodyWithSafeHelpLinks(p.body)}</p></div>`).join('')}`:''}`;
    bindCardActions($('#recipe-detail'));
    $('#share-recipe').onclick=()=>shareLink(new URL(`#recipe=${id}`,location.href).href,`${name(r)} 조합 공략 · 조합소`);
    $('#write-related').onclick=()=>openCompose(id);
    openDialog($('#recipe-dialog'));
  }
  async function openPost(id) {
    const post=allPosts().find(p=>p.id===id);if(!post)return;
    $('#recipe-detail').innerHTML=`<h2 style="font-size:25px;margin:23px 0;line-height:1.5">${esc(post.title)}</h2>${postCard(post)}`;
    if(!post.example){
      const data=await api(`/posts/${encodeURIComponent(id)}/comments`);
      $('#recipe-detail').innerHTML+=`<div class="comments-list">${data.comments.map(c=>`<div style="display:flex;justify-content:space-between;align-items:flex-start;gap:8px;"><div><b>${esc(c.author)} <span class="lang-chip">${esc(getLangBadgeCode(c.lang || 'ko'))}</span></b><p data-comment-body="${esc(c.id)}">${renderBodyWithSafeHelpLinks(c.body)}</p></div>${isAdminUser?`<button type="button" class="admin-btn is-danger" data-admin-delete-comment="${esc(c.id)}">삭제</button>`:''}</div>`).join('')}</div><form id="comment-form" class="comment-form"><input name="author" maxlength="16" placeholder="닉네임" aria-label="댓글 닉네임" value="${esc(getDefaultNickname())}" required><input name="body" maxlength="500" placeholder="댓글" aria-label="댓글 내용" required><button class="button coral" aria-label="댓글 등록">${uiIcon('plus',16)}</button></form>`;
      $$('[data-admin-delete-comment]', $('#recipe-detail')).forEach(b => b.onclick = async () => {
        try { await adminApi(`/admin/comments/${encodeURIComponent(b.dataset.adminDeleteComment)}`, { method: 'DELETE' }); toast('댓글 삭제 완료'); await syncCommunity(); await openPost(id); } catch (e) { toast(e.message); }
      });
      $('#comment-form').onsubmit=async event=>{event.preventDefault();const f=new FormData(event.target);try{await api(`/posts/${id}/comments`,{method:'POST',body:JSON.stringify({author:f.get('author').trim(),body:f.get('body').trim(),lang:portalLang})});await syncCommunity();await openPost(id);}catch(e){toast(e.message);}};
    }
    bindCardActions($('#recipe-detail'));openDialog($('#recipe-dialog'));
  }
  async function shareLink(url,title) {
    try {
      if(navigator.clipboard?.writeText){await navigator.clipboard.writeText(url);toast('링크 복사 완료');}
      else window.prompt('이 링크를 복사해 공유하세요.',url);
    }catch(e){if(e.name!=='AbortError')window.prompt('이 링크를 복사해 공유하세요.',url);}
  }
  function sharePost(id) {
    const p=allPosts().find(p=>p.id===id);if(!p)return;
    const url=new URL(location.href);url.hash=new URLSearchParams(p.example?{note:id}:{thread:id}).toString();
    shareLink(url.href,`${p.title} · 조합소`);
  }
  function openCompose(recipeId=null, defaultKind='tip') {
    $('#compose-error').textContent='';
    const kindSelect = $('#post-kind');
    if (kindSelect) {
      kindSelect.value = defaultKind === 'experiment' ? 'experiment' : 'tip';
      kindSelect.dispatchEvent(new Event('change'));
    }
    const langField = $('#post-lang');
    if (langField) {
      langField.value = SUPPORTED_LANGS.includes(contentLangFilter) ? contentLangFilter : portalLang;
    }
    const authorInput = $('#compose-form [name=author]');
    if (authorInput && !authorInput.value) authorInput.value = getDefaultNickname();
    if(recipeId)$('#post-recipe').value=String(recipeId);
    openDialog($('#compose-dialog'));
  }
  function addCompositionRow() {
    if($$('.composition-row').length>=6){toast('게임 룰: 재료는 최대 6종류까지 넣을 수 있어요.');return;}
    const avail = getAvailableIngredients();
    const row=document.createElement('div');row.className='composition-row';
    row.innerHTML=`<select class="base-select" aria-label="조합 재료" required><option value="">재료 선택</option>${data.ingredients_base.filter(i=>avail.has(i.ingredient_id)).map(i=>`<option value="${i.ingredient_id}">${esc(name(i))}</option>`).join('')}</select><select class="detail-select" aria-label="상세 재료"><option value="">기본</option></select><input type="number" aria-label="재료 개수" min="1" max="10" value="1" required><button type="button" aria-label="이 재료 삭제">×</button>`;
    $('.base-select',row).onchange=()=>{const id=Number($('.base-select',row).value);$('.detail-select',row).innerHTML='<option value="">기본</option>'+data.ingredients_detail.filter(d=>d.base_ingredient_id===id).map(d=>`<option value="${d.detail_id}">${esc(name(d))}</option>`).join('');};
    $('button',row).onclick=()=>row.remove();$('#composition-rows').append(row);
  }
  async function parseLink() {
    if(location.hash.length>20000){toast('공유 링크가 너무 길어요.');return;}
    if(location.hash==='#community'){activeTab='tips';render();return;}
    if(location.hash==='#recommendations'){activeTab='suggestions';render();return;}
    if(location.hash==='#rankings'){activeTab='rankings';render();return;}
    if(location.hash==='#updates'){activeTab='updates';render();return;}
    if(location.hash==='#admin'){activeTab='admin';loadAdminData();render();return;}
    const params=new URLSearchParams(location.hash.slice(1));
    if(params.has('suggestion')){activeTab='suggestions';query='';render();const target=[...document.querySelectorAll('[data-copy-combo]')].find(el=>el.dataset.copyCombo===params.get('suggestion'));if(target){target.closest('article').classList.add('shared-highlight');target.closest('article').scrollIntoView({block:'center'});}}else if(params.has('recipe')){
      const id=Number(params.get('recipe'));
      if(byId.has(id))openRecipe(id);else toast('이 조합을 찾지 못했어요.');
    }else if(params.has('thread')){try{const {post}=await api('/posts/'+encodeURIComponent(params.get('thread')));if(!posts.some(p=>p.id===post.id))posts.unshift(post);activeTab='tips';render();await openPost(post.id);}catch(e){toast(e.message);}}else if(params.has('note'))openPost(params.get('note'));
    else if(params.has('post')){
      try{
        const p=JSON.parse(params.get('post'));
        if(!validatePost(p))throw new Error('invalid');
        sharedPost={id:p.id,kind:p.kind,title:p.title,body:p.body,author:p.author,recipeId:p.recipeId,...(p.kind==='experiment'?{items:p.items}:{})};
        activeTab='tips';activeCategory='전체';query='';render();openPost(p.id);
      }catch(_){toast('올바른 공유 글을 찾지 못했어요.');}
    }
  }
  $('#recipe-total').textContent=recipes.length;
  syncFromSupabaseUser();
  loadRemoteGameData();
  $('#hero-recipe-icon').innerHTML=icon(byId.get(1) || recipes[0],48);
  $$('[data-art]').forEach((el, idx)=>el.innerHTML=icon(ingredients.get(Number(el.dataset.art)) || data.ingredients_base[idx] || data.ingredients_base[0],34));
  $$('[data-ui-icon]').forEach(el=>el.innerHTML=uiIcon(el.dataset.uiIcon));
  $$('[data-nav]').forEach(b=>b.onclick=()=>switchTab(b.dataset.nav));
  $$('[data-tab]').forEach(b=>b.onclick=()=>switchTab(b.dataset.tab,false));
  $$('[data-open-tip]').forEach(b=>b.onclick=()=>openPost(b.dataset.openTip));
  $$('[data-compose]').forEach(b=>b.onclick=()=>openCompose());
  $$('.dialog-close').forEach(b=>b.onclick=()=>closeDialog(b.closest('dialog')));
  $$('dialog').forEach(d=>d.addEventListener('click',e=>{if(e.target===d){const r=d.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)closeDialog(d);}}));
  $('#post-kind').onchange=e=>{$('#experiment-fields').hidden=e.target.value!=='experiment';if(e.target.value==='experiment'&&!$$('.composition-row').length){addCompositionRow();addCompositionRow();}$$('#composition-rows select, #composition-rows input').forEach(field=>field.disabled=e.target.value!=='experiment');};
  $('#add-composition-row').onclick=addCompositionRow;
  $('#compose-form').onsubmit=async e=>{
    e.preventDefault();
    const form=e.target;
    const f=new FormData(form);
    const chosenLang = SUPPORTED_LANGS.includes(f.get('lang')) ? f.get('lang') : portalLang;
    const entry={id:crypto.randomUUID ? crypto.randomUUID() : `post-${Date.now()}`,kind:f.get('kind'),lang:chosenLang,title:f.get('title').trim(),body:f.get('body').trim(),author:f.get('author').trim(),recipeId:f.get('recipe')?Number(f.get('recipe')):null};
    if (entry.kind === 'experiment') {
      entry.items = $$('.composition-row').map(row => ({
        ingredient_id: Number($('.base-select', row).value),
        detail_id: $('.detail-select', row).value ? Number($('.detail-select', row).value) : null,
        ratio: Number($('input', row).value)
      }));
      const key = entry.items.map(i => `${i.ingredient_id}:${i.detail_id || 0}@${i.ratio}`).sort().join('+');
      const dupOfficial = officialRecipeKeyMap.get(key);
      if (dupOfficial) {
        $('#compose-error').textContent = `이미 공식 도감에 존재하는 조합입니다 (${dupOfficial.formatted_number} ${name(dupOfficial)}).`;
        return;
      }
    }
    if(!validatePost(entry)){$('#compose-error').textContent=entry.kind==='experiment'?'게임 룰: 중복 없는 2~4종류 재료, 각 1~10개(총합 최대 10개)와 제목·내용을 확인해주세요.':'공백만 입력할 수 없어요. 제목·닉네임·내용을 확인해주세요.';return;}
    const submit=$('[type=submit]',form);submit.disabled=true;
    try{
      await api('/posts',{method:'POST',body:JSON.stringify(entry)});
      try{localStorage.setItem('community-nickname',entry.author);}catch(_){}
      contentLangFilter = chosenLang;
      await syncCommunity();
    }
    catch(error){$('#compose-error').textContent=error.message;submit.disabled=false;return;}
    submit.disabled=false;
    form.reset();$('#experiment-fields').hidden=true;$('#composition-rows').innerHTML='';
    $('#compose-dialog').close();activeTab='tips';query='';switchTab('tips');
    toast('공유 완료');
  };
  document.addEventListener('keydown',e=>{if(e.key==='/'&&!['INPUT','TEXTAREA','SELECT'].includes(e.target.tagName)&&!$('dialog[open]')){const s=$('#search');if(s){e.preventDefault();s.focus();$('#browse').scrollIntoView({behavior:'smooth'});}}});
  window.addEventListener('hashchange',()=>{if(location.hash==='#home'){window.scrollTo({top:0,behavior:'smooth'});return;}parseLink();});
  render();
  api('/session').then(()=>syncCommunity()).then(()=>parseLink()).catch(()=>{serverConnected=false;$('#connection-status').textContent='○ 서버 연결 실패';});
  const langSelect = $('#portal-lang-select');
  if (langSelect) {
    langSelect.value = portalLang;
    langSelect.onchange = e => {
      const next = e.target.value;
      if (SUPPORTED_LANGS.includes(next)) {
        portalLang = next;
        contentLangFilter = next;
        try { localStorage.setItem('ksool_lang_v1', next); localStorage.setItem('ksool_lang', next); } catch (_) {}
        render();
      }
    };
  }
  document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible'&&['tips','suggestions'].includes(activeTab)&&!$('dialog[open]'))syncCommunity();});
})();
