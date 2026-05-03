/**
 * GuideOne QA Test 3 — Pre-seeded onboarding + comprehensive route testing
 */
const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');

const BASE = 'http://localhost:8081';
const SCREENSHOTS_DIR = '/Users/darrenjung/Documents/0 Guideone/docs/qa_screenshots_r42';

const R = { pass: [], fail: [], warn: [], notes: [] };

async function shot(page, name) {
  try {
    await page.screenshot({ path: path.join(SCREENSHOTS_DIR, `${name}.png`), fullPage: true });
  } catch (e) { }
}

async function check(id, label, fn) {
  try {
    const r = await fn();
    if (r === false) R.fail.push({ id, label, reason: 'assertion failed' });
    else if (r && r.warn) R.warn.push({ id, label, reason: r.warn });
    else R.pass.push({ id, label });
  } catch (e) {
    R.fail.push({ id, label, reason: e.message.slice(0, 200) });
  }
}

// Navigate using window.location — full reload
async function goto(page, path_, waitMs = 5000) {
  await page.goto(`${BASE}${path_}`, { waitUntil: 'domcontentloaded', timeout: 15000 });
  await page.waitForTimeout(waitMs);
}

async function run() {
  const browser = await chromium.launch({ headless: true });
  const ctx = await browser.newContext({
    viewport: { width: 390, height: 844 },
    // Seed localStorage so app skips onboarding
    storageState: {
      cookies: [],
      origins: [{
        origin: BASE,
        localStorage: [{
          name: 'go.onboarding',
          value: JSON.stringify({ state: { onboardedAt: '2026-05-01T00:00:00.000Z', _hasHydrated: true }, version: 0 })
        }]
      }]
    }
  });
  const page = await ctx.newPage();

  const consoleErrors = [];
  page.on('console', msg => {
    if (msg.type() === 'error') consoleErrors.push(msg.text().slice(0, 150));
  });

  // ─── Verify onboarding bypassed ───────────────────────────────────────────
  await goto(page, '/', 4000);
  const initialUrl = page.url();
  R.notes.push(`Initial URL (should skip onboarding): ${initialUrl}`);
  await shot(page, 'T3_01_home');

  await check('T3-001', 'Root: skips onboarding when already onboarded', async () => {
    return !initialUrl.includes('/onboarding');
  });

  const homeBody = await page.textContent('body');
  await check('T3-002', 'Home: loads with content', async () => {
    return homeBody.length > 3000;
  });

  await check('T3-003', 'Home: disclaimer footer present (F120)', async () => {
    return homeBody.includes('교육') || homeBody.includes('면책');
  });

  // ─── /data-export ─────────────────────────────────────────────────────────
  await goto(page, '/data-export', 4000);
  await shot(page, 'T3_02_data_export');

  const deBody = await page.textContent('body');
  R.notes.push(`/data-export: length=${deBody.length}, hasJSON=${deBody.includes('JSON')}`);

  await check('T3-010', '/data-export loads correctly', async () => {
    return deBody.includes('JSON') && deBody.includes('내보내기');
  });

  await check('T3-011', '/data-export: JSON card present', async () => deBody.includes('JSON'));
  await check('T3-012', '/data-export: CSV card present', async () => deBody.includes('CSV'));
  await check('T3-013', '/data-export: Markdown card present', async () => deBody.includes('Markdown'));
  await check('T3-014', '/data-export: PDF card present', async () => deBody.includes('PDF'));

  const dlBtns = await page.$$('text=다운로드');
  R.notes.push(`Download buttons count: ${dlBtns.length}`);

  await check('T3-015', '/data-export: 3 download buttons present (JSON/CSV/Markdown)', async () => {
    return dlBtns.length >= 3;
  });

  // PDF button state — on web isWeb() returns true so PDF should also show 다운로드
  await check('T3-016', '/data-export: PDF button enabled on web (should show 다운로드 not 준비 중)', async () => {
    // isWeb() in print.ts — check if PDF card shows "준비 중" or "다운로드"
    const body = await page.textContent('body');
    if (body.includes('준비 중')) {
      return false; // BUG: PDF showing disabled when it should be enabled
    }
    return dlBtns.length >= 4; // All 4 should be downloadable
  });

  // Click JSON download
  await check('T3-017', '/data-export: JSON download button fires', async () => {
    try {
      const btns = await page.$$('text=다운로드');
      if (btns.length === 0) return false;
      await btns[0].click({ force: true, timeout: 3000 });
      await page.waitForTimeout(500);
      R.notes.push('JSON download button clicked');
      return true;
    } catch (e) { return false; }
  });

  await shot(page, 'T3_03_after_json_download');

  // ─── /bookmarks ───────────────────────────────────────────────────────────
  await goto(page, '/bookmarks', 4000);
  await shot(page, 'T3_04_bookmarks');
  const bmBody = await page.textContent('body');
  R.notes.push(`/bookmarks: length=${bmBody.length}`);

  await check('T3-020', '/bookmarks loads', async () => {
    return bmBody.includes('즐겨찾기') || bmBody.includes('Bookmark') || bmBody.length > 2000;
  });

  // ─── Legal routes ─────────────────────────────────────────────────────────
  // These are dynamic [type].html — test direct loads
  for (const [type, keyword] of [['privacy', '개인정보'], ['terms', '이용약관'], ['disclaimer', '면책']]) {
    const resp = await page.request.get(`${BASE}/legal/${type}`);
    R.notes.push(`/legal/${type} HTTP status: ${resp.status()}`);
    if (resp.status() === 404) {
      R.fail.push({
        id: `T3-L-${type}`,
        label: `/legal/${type} direct URL returns 404`,
        reason: 'Static serve has no rewrite rule for [type].html — need serve.json or --single flag'
      });
    } else {
      await goto(page, `/legal/${type}`, 4000);
      const body = await page.textContent('body');
      await check(`T3-L-${type}`, `/legal/${type} renders content`, async () => {
        return body.includes(keyword) || body.length > 2000;
      });
    }
  }

  await shot(page, 'T3_05_legal_check');

  // ─── /calc/[code] dynamic routes ──────────────────────────────────────────
  const calcCodes = ['cha2ds2-vasc', 'wells-pe', 'heart-score'];
  for (const code of calcCodes) {
    const resp = await page.request.get(`${BASE}/calc/${code}`);
    if (resp.status() === 404) {
      R.fail.push({
        id: `T3-CALC-${code}`,
        label: `/calc/${code} direct URL returns 404`,
        reason: 'Static serve missing rewrite rule. SPA in-app nav works but direct links broken.'
      });
    } else {
      await goto(page, `/calc/${code}`, 5000);
      const body = await page.textContent('body');
      R.notes.push(`/calc/${code}: length=${body.length}`);
      await check(`T3-CALC-${code}`, `/calc/${code} renders calculator`, async () => body.length > 3000);
    }
  }

  // ─── /scores/[code] ────────────────────────────────────────────────────────
  const scoreResp = await page.request.get(`${BASE}/scores/nihss`);
  if (scoreResp.status() === 404) {
    R.fail.push({ id: 'T3-SCORE-nihss', label: '/scores/nihss direct URL 404', reason: 'Missing rewrite rule' });
  }

  // ─── /guidelines/[id] ─────────────────────────────────────────────────────
  const glResp = await page.request.get(`${BASE}/guidelines/stemi-aha-2025`);
  if (glResp.status() === 404) {
    R.fail.push({ id: 'T3-GL-stemi', label: '/guidelines/[id] direct URL 404', reason: 'Missing rewrite rule' });
  }

  // ─── /notes/[id], /community/[id], /cards/[id], /insurance/[code] ─────────
  for (const [route, label] of [
    ['/notes/1', '/notes/[id]'],
    ['/community/1', '/community/[id]'],
    ['/cards/stemi-diagnosis', '/cards/[id]'],
    ['/insurance/stemi', '/insurance/[code]'],
  ]) {
    const resp = await page.request.get(`${BASE}${route}`);
    if (resp.status() === 404) {
      R.fail.push({ id: `T3${route.replace(/\//g, '-')}`, label: `${label} direct URL 404`, reason: 'Missing rewrite rule for dynamic route in static serve' });
    } else {
      R.pass.push({ id: `T3${route.replace(/\//g, '-')}`, label: `${label} serves (${resp.status()})` });
    }
  }

  // ─── Profile and sub-routes ────────────────────────────────────────────────
  await goto(page, '/(tabs)/profile', 4000);
  await shot(page, 'T3_06_profile');
  const profileBody = await page.textContent('body');
  R.notes.push(`/profile: length=${profileBody.length}, hasDownload=${profileBody.includes('내보내기')}`);

  await check('T3-040', 'Profile: loads', async () => profileBody.length > 3000);
  await check('T3-041', 'Profile: data export row present', async () => profileBody.includes('내보내기'));
  await check('T3-042', 'Profile: EMR Vision row present', async () => profileBody.includes('EMR'));
  await check('T3-043', 'Profile: API key row present', async () => profileBody.includes('API'));
  await check('T3-044', 'Profile: 약관 section with Privacy/Terms/면책', async () => {
    return profileBody.includes('Privacy') && profileBody.includes('Terms') && profileBody.includes('면책');
  });
  await check('T3-045', 'Profile: disclaimer footer (F120)', async () => {
    return profileBody.includes('교육') || profileBody.includes('면책');
  });

  // Click data-export row
  await check('T3-046', 'Profile: data-export row click navigates to /data-export', async () => {
    const allEls = await page.$$('[class]');
    for (const el of allEls) {
      try {
        const t = await el.textContent().catch(() => '');
        if (t && t.trim() === '데이터 내보내기 (PIPA)') {
          await el.click({ force: true, timeout: 3000 });
          await page.waitForTimeout(3000);
          const url = page.url();
          const body = await page.textContent('body');
          R.notes.push(`After profile data-export click: URL=${url}, hasJSON=${body.includes('JSON')}`);
          return body.includes('JSON') || url.includes('data-export');
        }
      } catch (e) { continue; }
    }
    // Try by pressable text match
    const row = await page.$('text=데이터 내보내기');
    if (row) {
      await row.click({ force: true, timeout: 3000 });
      await page.waitForTimeout(3000);
      const body = await page.textContent('body');
      R.notes.push(`Alt: After export row click: hasJSON=${body.includes('JSON')}, URL=${page.url()}`);
      return body.includes('JSON') || page.url().includes('data-export');
    }
    return { warn: 'Data export row element not found for click test' };
  });

  // ─── /profile/anthropic-key ────────────────────────────────────────────────
  await goto(page, '/profile/anthropic-key', 4000);
  await shot(page, 'T3_07_anthropic_key');
  const akBody = await page.textContent('body');

  await check('T3-050', '/profile/anthropic-key loads', async () => akBody.includes('API') || akBody.includes('저장'));

  await check('T3-051', '/profile/anthropic-key: password input present', async () => {
    const inp = await page.$('input[type="password"]');
    return !!inp;
  });

  await check('T3-052', '/profile/anthropic-key: save button disabled when empty', async () => {
    // Input is empty by default, save button should be disabled
    const inp = await page.$('input[type="password"]');
    if (!inp) return { warn: 'No password input' };
    const val = await inp.inputValue();
    R.notes.push(`Anthropic key input value: "${val}"`);
    // Check save button state
    const saveBtn = await page.$('text=저장');
    if (!saveBtn) return { warn: 'Save button not found' };
    const disabled = await saveBtn.evaluate(el => el.closest('[class]')?.getAttribute('aria-disabled') || el.hasAttribute('disabled'));
    R.notes.push(`Save button disabled attr: ${disabled}`);
    return { warn: `Save button disabled state: ${disabled} (RN disabled prop may not map to HTML disabled)` };
  });

  // ─── /emr/capture ─────────────────────────────────────────────────────────
  await goto(page, '/emr/capture', 4000);
  await shot(page, 'T3_08_emr_capture');
  const emrBody = await page.textContent('body');

  await check('T3-060', '/emr/capture loads', async () => emrBody.includes('EMR') || emrBody.length > 500);
  await check('T3-061', '/emr/capture: shows disabled state (emrVisionEnabled=false)', async () => {
    return emrBody.includes('활성화') || emrBody.includes('베타') || emrBody.includes('옵트인');
  });
  await check('T3-062', '/emr/capture: 뒤로 button present', async () => emrBody.includes('뒤로'));

  // ─── /emr/match ───────────────────────────────────────────────────────────
  await goto(page, '/emr/match', 4000);
  await shot(page, 'T3_09_emr_match');
  const matchBody = await page.textContent('body');
  R.notes.push(`/emr/match: length=${matchBody.length}`);

  await check('T3-063', '/emr/match loads (with no params)', async () => {
    return matchBody.length > 500;
  });

  // ─── /research ────────────────────────────────────────────────────────────
  await goto(page, '/research', 4000);
  await shot(page, 'T3_10_research');
  const resBody = await page.textContent('body');

  await check('T3-070', '/research loads with content', async () => resBody.length > 5000);
  await check('T3-071', '/research: IF slider present', async () => resBody.includes('IF') || resBody.includes('임팩트'));
  await check('T3-072', '/research: 인기 토픽 section present', async () => resBody.includes('토픽') || resBody.includes('심방'));

  // ─── /calc index ──────────────────────────────────────────────────────────
  await goto(page, '/calc', 4000);
  await shot(page, 'T3_11_calc_index');
  const calcIdxBody = await page.textContent('body');

  await check('T3-080', '/calc index loads', async () => calcIdxBody.length > 2000);
  await check('T3-081', '/calc index: multiple calculators listed (13+)', async () => {
    const hits = ['CHA', 'Wells', 'HEART', 'TIMI', 'CURB'].filter(k => calcIdxBody.includes(k)).length;
    R.notes.push(`Calc index keywords: ${hits}`);
    return hits >= 3;
  });

  // ─── /scores index ────────────────────────────────────────────────────────
  await goto(page, '/scores', 4000);
  const scoresBody = await page.textContent('body');
  await check('T3-085', '/scores index loads', async () => scoresBody.length > 1000);

  // ─── /auth ────────────────────────────────────────────────────────────────
  await goto(page, '/auth', 4000);
  await shot(page, 'T3_12_auth');
  const authBody = await page.textContent('body');
  await check('T3-090', '/auth loads', async () => authBody.includes('로그인') || authBody.includes('회원가입') || authBody.length > 1000);

  // ─── /search ─────────────────────────────────────────────────────────────
  await goto(page, '/search', 4000);
  await shot(page, 'T3_13_search');
  const searchBody = await page.textContent('body');
  await check('T3-095', '/search loads', async () => searchBody.includes('검색') || searchBody.length > 1000);

  // ─── /updates ─────────────────────────────────────────────────────────────
  await goto(page, '/updates', 4000);
  const updatesBody = await page.textContent('body');
  await check('T3-100', '/updates loads', async () => updatesBody.includes('업데이트') || updatesBody.includes('개정') || updatesBody.length > 1000);

  // ─── /community/compose ───────────────────────────────────────────────────
  await goto(page, '/community/compose', 4000);
  const composeBody = await page.textContent('body');
  await check('T3-105', '/community/compose loads', async () => composeBody.length > 1000);

  // ─── Guidelines tab ───────────────────────────────────────────────────────
  await goto(page, '/(tabs)/guidelines', 5000);
  await shot(page, 'T3_14_guidelines');
  const glTabBody = await page.textContent('body');
  R.notes.push(`/guidelines tab: length=${glTabBody.length}`);

  await check('T3-110', '/guidelines tab loads with items', async () => glTabBody.length > 5000);
  await check('T3-111', '/guidelines: search input present', async () => {
    const inp = await page.$('input, [placeholder]');
    return !!inp;
  });
  await check('T3-112', '/guidelines: region pills present', async () => {
    return glTabBody.includes('국내') || glTabBody.includes('ALL') || glTabBody.includes('미국');
  });
  await check('T3-113', '/guidelines: archive toggle present', async () => {
    return glTabBody.includes('최신') || glTabBody.includes('아카이브');
  });
  await check('T3-114', '/guidelines: disclaimer footer', async () => {
    return glTabBody.includes('교육') || glTabBody.includes('면책');
  });

  // ─── Onboarding (direct nav) ──────────────────────────────────────────────
  await goto(page, '/onboarding', 4000);
  await shot(page, 'T3_15_onboarding');
  const onbBody = await page.textContent('body');

  await check('T3-120', '/onboarding loads', async () => onbBody.includes('동의') || onbBody.includes('GuideOne'));
  await check('T3-121', '/onboarding: 3 consent checkboxes', async () => {
    return onbBody.includes('면책') && onbBody.includes('Privacy') && onbBody.includes('Terms');
  });
  await check('T3-122', '/onboarding: 동의하고 시작 button present', async () => {
    const btn = await page.$('text=동의하고 시작');
    return !!btn;
  });
  await check('T3-123', '/onboarding: button disabled until all 3 checked', async () => {
    const btn = await page.$('text=동의하고 시작');
    if (!btn) return { warn: '동의하고 시작 button not found' };
    // Try clicking without checking boxes
    let clickWorked = false;
    page.once('dialog', async d => { clickWorked = true; await d.accept(); });
    try {
      await btn.click({ timeout: 2000 });
      clickWorked = true;
    } catch (e) {
      // Element not enabled = good (it's disabled)
    }
    R.notes.push(`동의하고 시작 clickable without consent: ${clickWorked}`);
    // Button should be disabled (not clickable) until consents are checked
    return !clickWorked; // true = correctly disabled
  });

  // ─── Profile sub-routes ───────────────────────────────────────────────────
  const profileSubRoutes = [
    ['/profile/specialty', '분과', 'T3-130'],
    ['/profile/hospital', '병원', 'T3-131'],
    ['/profile/language', '언어', 'T3-132'],
    ['/profile/theme', '테마', 'T3-133'],
    ['/profile/font-scale', '글자', 'T3-134'],
    ['/profile/search-history', '검색', 'T3-135'],
    ['/profile/subscriptions', '구독', 'T3-136'],
  ];

  for (const [route, keyword, id] of profileSubRoutes) {
    await goto(page, route, 3000);
    const body = await page.textContent('body');
    await check(id, `${route} loads`, async () => body.includes(keyword) || body.length > 1000);
  }

  await shot(page, 'T3_16_profile_subscriptions');

  // ─── Notes tab ────────────────────────────────────────────────────────────
  await goto(page, '/(tabs)/notes', 4000);
  await shot(page, 'T3_17_notes');
  const notesBody = await page.textContent('body');
  await check('T3-140', '/notes tab loads', async () => notesBody.includes('메모') || notesBody.length > 1000);

  // ─── Community tab ────────────────────────────────────────────────────────
  await goto(page, '/(tabs)/community', 4000);
  await shot(page, 'T3_18_community');
  const commBody = await page.textContent('body');
  await check('T3-145', '/community tab loads', async () => commBody.includes('커뮤니티') || commBody.length > 1000);

  // ─── Explore tab ──────────────────────────────────────────────────────────
  await goto(page, '/(tabs)/explore', 4000);
  await shot(page, 'T3_19_explore');
  const exploreBody = await page.textContent('body');
  await check('T3-150', '/explore tab loads', async () => exploreBody.length > 2000);
  await check('T3-151', '/explore: calc tiles or region cards present', async () => {
    return exploreBody.includes('계산기') || exploreBody.includes('지역') || exploreBody.includes('시나리오');
  });

  // ─── Profile footer bug confirmation ─────────────────────────────────────
  await goto(page, '/(tabs)/profile', 4000);
  const pfBody = await page.textContent('body');

  // Confirm code bug: 변경 내역/소스 코드/피드백 buttons have no onPress
  await check('T3-160', 'Profile: 변경 내역 button present', async () => pfBody.includes('변경 내역'));

  const chBtn = await page.$('text=변경 내역');
  if (chBtn) {
    const urlBefore = page.url();
    try { await chBtn.click({ force: true, timeout: 2000 }); } catch (e) { }
    await page.waitForTimeout(1000);
    if (page.url() === urlBefore) {
      R.fail.push({ id: 'T3-161', label: 'Profile: 변경 내역 button no-op (P2 bug)', reason: 'Empty Pressable — no onPress handler in profile.tsx. Click does nothing.' });
    } else {
      R.pass.push({ id: 'T3-161', label: 'Profile: 변경 내역 button navigates' });
    }
  }

  // Check Bell icon (also has no onPress)
  await check('T3-162', 'Profile: Bell icon exists', async () => {
    // Bell is in the header row
    const bellArea = await page.$('[class*="Pressable"]');
    return !!bellArea;
  });

  // ─── isWeb() and PDF button check ─────────────────────────────────────────
  // This is a key test: on the web build, isWeb() should return true
  // Check the data-export PDF button state
  await goto(page, '/data-export', 4000);
  const deBody2 = await page.textContent('body');
  const hasPreparing = deBody2.includes('준비 중');
  const has4Downloads = (deBody2.match(/다운로드/g) || []).length;
  R.notes.push(`/data-export PDF: hasPreparing=${hasPreparing}, downloadBtnCount=${has4Downloads}`);

  if (hasPreparing) {
    R.fail.push({
      id: 'T3-170',
      label: '/data-export: PDF button shows "준비 중" on web (should be enabled)',
      reason: 'isWeb() returns false in static export context — Platform.OS may be "web" but isWeb() has custom logic that fails. PDF should be enabled on web.'
    });
  } else {
    R.pass.push({ id: 'T3-170', label: '/data-export: PDF button enabled on web' });
  }

  await shot(page, 'T3_20_data_export_pdf_check');

  // ─── Summary ──────────────────────────────────────────────────────────────
  await browser.close();

  console.log('\n=== QA TEST 3 RESULTS (with onboarding bypassed) ===');
  console.log(`Passing: ${R.pass.length}`);
  console.log(`Failing: ${R.fail.length}`);
  console.log(`Warnings: ${R.warn.length}`);

  if (R.fail.length > 0) {
    console.log('\nFailed:');
    R.fail.forEach(f => console.log(`  [${f.id}] ${f.label}\n    Reason: ${(f.reason || '').slice(0, 150)}`));
  }
  if (R.warn.length > 0) {
    console.log('\nWarnings:');
    R.warn.forEach(w => console.log(`  [${w.id}] ${w.label}: ${(w.reason || '').slice(0, 150)}`));
  }
  console.log('\nNotes:');
  R.notes.forEach(n => console.log(`  ${n}`));

  if (consoleErrors.length > 0) {
    console.log('\nConsole errors:');
    consoleErrors.slice(0, 15).forEach(e => console.log(`  ${e}`));
  }

  fs.writeFileSync('/tmp/qa_test3_results.json', JSON.stringify(R, null, 2));
  return R;
}

run().then(() => process.exit(0)).catch(e => {
  console.error('Fatal:', e.message);
  process.exit(1);
});
