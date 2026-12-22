import { existsSync } from 'node:fs';
import { mkdir, readFile, writeFile, copyFile } from 'node:fs/promises';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import vm from 'node:vm';

const target = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const explicitSource = process.argv[2] ? resolve(process.argv[2]) : null;

if (explicitSource && (explicitSource === target || explicitSource.startsWith(target + '/'))) {
  throw new Error('Source must be the separate game project');
}

const GAMES = [
  { id: 'ksool', dirs: [explicitSource || resolve(target, '../KSool_Gemini')] },
  { id: 'kanju', dirs: [resolve(target, '../KAnju_Claude/web'), resolve(target, '../KSool_Gemini/games/kanju')] },
  { id: 'kdessert', dirs: [resolve(target, '../KDessert_Claude/web'), resolve(target, '../KSool_Gemini/games/kdessert')] },
  { id: 'kgimbap', dirs: [resolve(target, '../KGimbap_Claude/web'), resolve(target, '../KSool_Gemini/games/kgimbap')] },
  { id: 'kfood', dirs: [resolve(target, '../KFood_Claude/web'), resolve(target, '../KSool_Gemini/games/kfood')] },
  { id: 'kdrink', dataSubdir: 'kdrink', assetSubdir: 'kdrink', dirs: [explicitSource || resolve(target, '../KSool_Gemini'), resolve(target, '../KSool_Gemini_wt_kdrink')] }
];

function findSourceDir(dirs, dataSubdir = '') {
  const rel = dataSubdir ? `data/${dataSubdir}/recipes.json` : 'data/recipes.json';
  return dirs.find(d => d && existsSync(resolve(d, rel))) || null;
}

const ksoolSource = findSourceDir(GAMES[0].dirs);
if (!ksoolSource) {
  console.log('[sync-game-data] ../KSool_Gemini not found; using existing synced assets.');
  process.exit(0);
}

async function syncGame(gameId, source, opts = {}) {
  const dataDir = opts.dataSubdir ? resolve(source, 'data', opts.dataSubdir) : resolve(source, 'data');
  const bundle = {};
  for (const name of ['recipes', 'recipe_ingredients', 'ingredients_base', 'ingredients_detail', 'categories']) {
    bundle[name] = JSON.parse(
      (await readFile(resolve(dataDir, `${name}.json`), 'utf8')).replace(/^\uFEFF/, '')
    );
  }
  for (const optName of ['stages', 'theme']) {
    const optPath = resolve(dataDir, `${optName}.json`);
    if (existsSync(optPath)) {
      bundle[optName] = JSON.parse((await readFile(optPath, 'utf8')).replace(/^\uFEFF/, ''));
    }
  }

  const context = { window: { KSool: {} } };
  vm.createContext(context);
  for (const file of ['src/js/core/ProgressionEngine.js', 'src/js/core/RecipeBook.js']) {
    vm.runInContext(await readFile(resolve(source, file), 'utf8'), context);
  }

  const book = new context.window.KSool.RecipeBook();
  book.load(bundle);
  bundle.recipes = book.getAllRecipes();
  bundle.free_starter_ids = book.progression?.freeStarterLeafIds || [202, 206, 205, 701, 301];
  bundle.stages = book.progression?.getAllSteps?.() || [];
  bundle.tycoon_stages = book.progression?.getTycoonStages?.() || [];

  const i18nContext = { window: { KSool: { I18N_LOCALES: {} } } };
  vm.createContext(i18nContext);
  for (const langFile of ['ko.js', 'en.js', 'ja.js', 'zh-CN.js', 'zh-TW.js', 'fr.js', 'es.js', 'extra_locales.js', 'ui_completeness_locales.js', 'tycoon_fix_locales.js', 'drink_expansion_locales.js', 'content_generated.js', 'theme_overrides.js']) {
    const fullPath = resolve(source, 'src/js/i18n', langFile);
    if (existsSync(fullPath)) {
      vm.runInContext(await readFile(fullPath, 'utf8'), i18nContext);
    }
  }

  const linksContext = { window: { KSool: {} } };
  vm.createContext(linksContext);
  for (const cfgFile of ['affiliate_links.js', 'recipe_story_links.js']) {
    const fullPath = resolve(source, 'src/js/config', cfgFile);
    if (existsSync(fullPath)) {
      vm.runInContext(await readFile(fullPath, 'utf8'), linksContext);
    }
  }

  const gameAssetsDir = resolve(target, 'assets/games', gameId);
  await mkdir(gameAssetsDir, { recursive: true });
  const gameDataJs = `window.GAME_DATA = ${JSON.stringify(bundle)};`;
  const gameI18nJs = `window.GAME_I18N = ${JSON.stringify(i18nContext.window.KSool.I18N_LOCALES)};`;
  const gameLinksJs = `window.GAME_LINKS = ${JSON.stringify({
    partners: linksContext.window.KSool.AFFILIATE_PARTNERS || {},
    items: linksContext.window.KSool.AFFILIATE_ITEM_LINKS || {},
    stories: linksContext.window.KSool.RECIPE_STORY_LINKS || {}
  })};`;

  await writeFile(resolve(gameAssetsDir, 'game-data.js'), gameDataJs, 'utf8');
  await writeFile(resolve(gameAssetsDir, 'game-i18n.js'), gameI18nJs, 'utf8');
  await writeFile(resolve(gameAssetsDir, 'game-links.js'), gameLinksJs, 'utf8');
  await copyFile(resolve(source, 'src/js/services/PixelIconRegistry.js'), resolve(gameAssetsDir, 'game-icons.js'));
  const assetMap = opts.assetSubdir
    ? [
        ['app_logo.png', resolve(source, 'assets', opts.assetSubdir, 'icon-192.png')],
        ['favicon-32x32.png', resolve(source, 'assets', opts.assetSubdir, 'favicon-32x32.png')],
        ['favicon.png', resolve(source, 'assets', opts.assetSubdir, 'favicon-32x32.png')],
        ['app_icon_192.png', resolve(source, 'assets', opts.assetSubdir, 'icon-192.png')]
      ]
    : ['app_logo.png', 'favicon-32x32.png', 'favicon.png', 'app_icon_192.png'].map(f => [f, resolve(source, 'assets', f)]);
  for (const [assetFile, srcAsset] of assetMap) {
    const dstAsset = resolve(gameAssetsDir, assetFile);
    if (gameId !== 'ksool' && assetFile === 'app_logo.png' && existsSync(dstAsset)) continue;
    if (existsSync(srcAsset)) await copyFile(srcAsset, dstAsset);
  }

  if (gameId === 'ksool') {
    await writeFile(resolve(target, 'assets/game-data.js'), gameDataJs, 'utf8');
    await writeFile(resolve(target, 'assets/game-i18n.js'), gameI18nJs, 'utf8');
    await writeFile(resolve(target, 'assets/game-links.js'), gameLinksJs, 'utf8');
    await copyFile(resolve(source, 'src/js/services/PixelIconRegistry.js'), resolve(target, 'assets/game-icons.js'));
    for (const assetFile of ['app_logo.png', 'favicon-32x32.png', 'favicon.png', 'app_icon_192.png']) {
      const srcAsset = resolve(source, 'assets', assetFile);
      if (existsSync(srcAsset)) await copyFile(srcAsset, resolve(target, 'assets', assetFile));
    }
  }

  return {
    ingredients: bundle.ingredients_base,
    details: bundle.ingredients_detail,
    recipes: bundle.recipes,
    recipe_ingredients: bundle.recipe_ingredients
  };
}

const catalogs = {};
const summary = [];
for (const game of GAMES) {
  const src = findSourceDir(game.dirs, game.dataSubdir);
  if (!src) {
    console.warn(`[sync-game-data] Skipping ${game.id}: source not found`);
    continue;
  }
  const cat = await syncGame(game.id, src, game);
  catalogs[game.id] = cat;
  summary.push(`${game.id}:${cat.recipes.length}`);
}

if (catalogs.ksool) {
  await writeFile(
    resolve(target, 'server/catalog.mjs'),
    `export default ${JSON.stringify(catalogs.ksool)};`,
    'utf8'
  );
}
await writeFile(
  resolve(target, 'server/catalogs.mjs'),
  `export default ${JSON.stringify(catalogs)};`,
  'utf8'
);

console.log(`Synced games (${summary.join(', ')}), i18n locales, and story/affiliate links.`);
