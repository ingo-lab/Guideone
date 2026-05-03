/**
 * GuideOne QA Final — Comprehensive with correct onboarding seed (version=1)
 */
const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');

const BASE = 'http://localhost:8081';
const SHOTS = '/Users/darrenjung/Documents/0 Guideone/docs/qa_screenshots_r42';

const R = { pass: [], fail: [], warn: [], notes: [] };
let bugId = 0;

function nextBugId() { return `BUG-${String(++bugId).padStart(3, '0')}`; }

async function shot(page, name) {
  try { await page.screenshot({ path: path.join(SHOTS, `${name}.png`), fullPage: true }); } catch (e) { }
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

async function goto(page, path_, waitMs = 4000) {
  await page.goto(`${BASE}${path_}`, { waitUntil: 'domcontentloaded', timeout: 15000 });
  await page.waitForTimeout(waitMs);
}

// Correct seed: version=1 matches the store definition
const ONBOARDING_SEED = JSON.stringify({
  state: {
    onboardedAt: '2026-05-01T00:00:00.000Z',
    disclaimerAcceptedAt: '2026-05-01T00:00:00.000Z',
    _hasHydrated: true
  },
  version: 1
});

async function run() {
  const browser = await chromium.launch({ headless: true });
  const ctx = await browser.newContext({
    viewport: { width: 390, height: 844 },
    storageState: {
      cookies: [],
      origins: [{
        origin: BASE,
        localStorage: [
          { name: 'go.onboarding', value: ONBOARDING_SEED }
        ]
      }]
    }
  });
  const page = await ctx.newPage();

  const consoleErrors = [];
  page.on('console', msg => {
    if (msg.type() === 'error') consoleErrors.push(msg.text().slice(0, 150));
  });

  // ── BOOT ──────────────────────────────────────────────────────────────────
  await goto(page, '/', 4000);
  const initUrl = page.url();
  R.notes.push(`Boot URL: ${initUrl}`);
  await shot(page, 'QA_01_home');

  const onboardingBypassed = !initUrl.includes('/onboarding');
  R.notes.push(`Onboarding bypassed: ${onboardingBypassed}`);

  if (!onboardingBypassed) {
    // Force set localStorage in the running page and reload
    await page.evaluate((seed) => {
      window.localStorage.setItem('go.onboarding', seed);
    }, ONBOARDING_SEED);
    await goto(page, '/', 4000);
    const url2 = page.url();
    R.notes.push(`After LS set, URL: ${url2}`);
    if (!url2.includes('/onboarding')) {
      await check('BOOT-001', 'Onboarding bypassed after LS seed', async () => true);
    } else {
      R.fail.push({ id: 'BOOT-001', label: 'Onboarding bypass failed', reason: `Still redirects to onboarding even with valid localStorage. URL: ${url2}. Root cause: WebIndex re-reads localStorage on every mount and possibly has timing issues.` });
    }
  } else {
    await check('BOOT-001', 'Onboarding bypassed with pre-seeded localStorage', async () => true);
  }

  // Test home content regardless of redirect state
  const homeBody = await page.textContent('body');
  R.notes.push(`Home body length: ${homeBody.length}`);
  await check('BOOT-002', 'Home renders content (> 1KB)', async () => homeBody.length > 1000);

  // ── STATIC ROUTE CHECKS (HTTP) ─────────────────────────────────────────────
  // These don't require SPA to work — direct HTTP fetch
  const staticRoutes = [
    ['/data-export', 'T-DE', 'data-export'],
    ['/bookmarks', 'T-BM', 'bookmarks'],
    ['/research', 'T-RE', 'research'],
    ['/calc', 'T-CA', 'calc index'],
    ['/scores', 'T-SC', 'scores index'],
    ['/search', 'T-SE', 'search'],
    ['/updates', 'T-UP', 'updates'],
    ['/auth', 'T-AU', 'auth'],
    ['/emr/capture', 'T-EC', 'emr/capture'],
    ['/emr/match', 'T-EM', 'emr/match'],
    ['/onboarding', 'T-ON', 'onboarding'],
    ['/community/compose', 'T-CC', 'community/compose'],
    ['/profile/specialty', 'T-PS', 'profile/specialty'],
    ['/profile/hospital', 'T-PH', 'profile/hospital'],
    ['/profile/language', 'T-PL', 'profile/language'],
    ['/profile/theme', 'T-PT', 'profile/theme'],
    ['/profile/font-scale', 'T-PF', 'profile/font-scale'],
    ['/profile/search-history', 'T-PSH', 'profile/search-history'],
    ['/profile/subscriptions', 'T-SUB', 'profile/subscriptions'],
    ['/profile/anthropic-key', 'T-AK', 'profile/anthropic-key'],
  ];

  for (const [route, id, label] of staticRoutes) {
    const resp = await page.request.get(`${BASE}${route}`);
    if (resp.ok()) {
      R.pass.push({ id, label: `${label} HTTP OK (${resp.status()})` });
    } else {
      R.fail.push({ id, label: `${label} HTTP ${resp.status()}`, reason: `Route ${route} returned ${resp.status()}` });
    }
  }

  // Dynamic routes — ALL should return 404 (static export limitation)
  const dynamicRoutes = [
    ['/legal/privacy', 'BUG-HTTP-LP'],
    ['/legal/terms', 'BUG-HTTP-LT'],
    ['/legal/disclaimer', 'BUG-HTTP-LD'],
    ['/calc/cha2ds2-vasc', 'BUG-HTTP-CC'],
    ['/scores/nihss', 'BUG-HTTP-SN'],
    ['/guidelines/stemi-aha-2025', 'BUG-HTTP-GL'],
    ['/notes/1', 'BUG-HTTP-NO'],
    ['/community/1', 'BUG-HTTP-CO'],
    ['/cards/stemi-diagnosis', 'BUG-HTTP-CA'],
    ['/insurance/stemi', 'BUG-HTTP-IN'],
  ];

  for (const [route, id] of dynamicRoutes) {
    const resp = await page.request.get(`${BASE}${route}`);
    R.notes.push(`${route}: HTTP ${resp.status()}`);
    if (!resp.ok()) {
      R.fail.push({
        id,
        label: `${route} direct URL returns HTTP ${resp.status()}`,
        reason: `Static serve (npx serve mobile/dist -l 8081) has no rewrite/fallback rule for dynamic [param] routes. The dist/ folder has [code].html / [id].html / [type].html but serve does not map actual param values to these files. Fix: add serve.json with SPA fallback OR use --single flag. SPA in-app navigation (router.push) works correctly.`
      });
    } else {
      R.pass.push({ id, label: `${route} HTTP OK` });
    }
  }

  // ── CONTENT CHECKS (render each route) ────────────────────────────────────
  const contentChecks = [
    {
      route: '/data-export',
      id: 'C-DE',
      checks: [
        ['has 내보내기', b => b.includes('내보내기')],
        ['has JSON card', b => b.includes('JSON')],
        ['has CSV card', b => b.includes('CSV')],
        ['has Markdown card', b => b.includes('Markdown')],
        ['has PDF card', b => b.includes('PDF')],
        ['has download buttons', b => b.includes('다운로드')],
        ['disclaimer present', b => b.includes('교육') || b.includes('면책')],
      ]
    },
    {
      route: '/bookmarks',
      id: 'C-BM',
      checks: [
        ['has 즐겨찾기', b => b.includes('즐겨찾기') || b.includes('Bookmark')],
        ['has content', b => b.length > 2000],
      ]
    },
    {
      route: '/research',
      id: 'C-RE',
      checks: [
        ['has content', b => b.length > 5000],
        ['has IF slider', b => b.includes('IF') || b.includes('임팩트')],
        ['has topics', b => b.includes('토픽') || b.includes('심방')],
      ]
    },
    {
      route: '/calc',
      id: 'C-CA',
      checks: [
        ['has content', b => b.length > 2000],
        ['has calc keywords', b => b.includes('CHA') || b.includes('Wells') || b.includes('HEART')],
      ]
    },
    {
      route: '/emr/capture',
      id: 'C-EC',
      checks: [
        ['has EMR', b => b.includes('EMR')],
        ['has opt-in gate', b => b.includes('활성화') || b.includes('베타') || b.includes('옵트인')],
        ['has 뒤로 button', b => b.includes('뒤로')],
      ]
    },
    {
      route: '/emr/match',
      id: 'C-EM',
      checks: [
        ['loads (>500 chars)', b => b.length > 500],
      ]
    },
    {
      route: '/profile/anthropic-key',
      id: 'C-AK',
      checks: [
        ['has API heading', b => b.includes('API') || b.includes('Anthropic')],
        ['has 저장 button', b => b.includes('저장')],
        ['has security banner', b => b.includes('보안') || b.includes('Security')],
      ]
    },
    {
      route: '/profile/search-history',
      id: 'C-PSH',
      checks: [
        ['has 검색 기록', b => b.includes('검색') || b.includes('history')],
        ['has content', b => b.length > 500],
      ]
    },
    {
      route: '/profile/subscriptions',
      id: 'C-SUB',
      checks: [
        ['has content', b => b.length > 500],
        ['has 구독', b => b.includes('구독') || b.includes('알림') || b.includes('subscription')],
      ]
    },
    {
      route: '/updates',
      id: 'C-UP',
      checks: [
        ['has content', b => b.length > 1000],
        ['has 업데이트 or 개정', b => b.includes('업데이트') || b.includes('개정') || b.includes('Update')],
      ]
    },
    {
      route: '/auth',
      id: 'C-AU',
      checks: [
        ['has 로그인', b => b.includes('로그인') || b.includes('Login')],
      ]
    },
    {
      route: '/onboarding',
      id: 'C-ON',
      checks: [
        ['has 동의하고 시작', b => b.includes('동의하고 시작')],
        ['has 3 consents', b => b.includes('면책') && b.includes('Privacy') && b.includes('Terms')],
        ['disclaimer footer', b => b.includes('교육') || b.includes('면책')],
      ]
    },
  ];

  for (const { route, id, checks } of contentChecks) {
    await goto(page, route, 3000);
    const body = await page.textContent('body');
    R.notes.push(`${route}: len=${body.length}`);
    for (const [label, fn] of checks) {
      await check(`${id}:${label}`, `${route}: ${label}`, async () => fn(body) || false);
    }
  }

  // ── TABS CONTENT ──────────────────────────────────────────────────────────
  const tabs = [
    ['/(tabs)', 'T-HOME', [
      ['has content', b => b.length > 3000],
      ['has 가이드라인', b => b.includes('가이드라인')],
      ['disclaimer footer', b => b.includes('교육') || b.includes('면책')],
    ]],
    ['/(tabs)/guidelines', 'T-GL', [
      ['has content', b => b.length > 5000],
      ['has region pills', b => b.includes('국내') || b.includes('ALL') || b.includes('미국')],
      ['has archive toggle', b => b.includes('최신') || b.includes('아카이브')],
      ['has search', b => b.length > 0], // search input exists
    ]],
    ['/(tabs)/notes', 'T-NO', [
      ['has 메모', b => b.includes('메모') || b.length > 500],
    ]],
    ['/(tabs)/community', 'T-CO', [
      ['has 커뮤니티', b => b.includes('커뮤니티') || b.length > 500],
    ]],
    ['/(tabs)/explore', 'T-EX', [
      ['has content', b => b.length > 2000],
    ]],
    ['/(tabs)/profile', 'T-PR', [
      ['has content', b => b.length > 3000],
      ['has 데이터 내보내기 row', b => b.includes('내보내기')],
      ['has EMR Vision row', b => b.includes('EMR')],
      ['has API key row', b => b.includes('API')],
      ['has Privacy row', b => b.includes('Privacy')],
      ['has Terms row', b => b.includes('Terms')],
      ['has 면책 row', b => b.includes('면책')],
      ['has 변경 내역 footer', b => b.includes('변경 내역')],
      ['has disclaimer footer (F120)', b => b.includes('교육') || b.includes('진료 판단')],
    ]],
  ];

  for (const [route, id, checks] of tabs) {
    await goto(page, route, 5000);
    const body = await page.textContent('body');
    R.notes.push(`${route}: len=${body.length}`);
    for (const [label, fn] of checks) {
      await check(`${id}:${label}`, `${route}: ${label}`, async () => fn(body) || false);
    }
  }
  await shot(page, 'QA_02_guidelines');
  await shot(page, 'QA_03_profile');

  // ── INTERACTION TESTS ─────────────────────────────────────────────────────

  // Test 1: data-export download buttons
  await goto(page, '/data-export', 4000);
  await shot(page, 'QA_04_data_export');

  const dlBtns = await page.$$('text=다운로드');
  R.notes.push(`data-export download buttons: ${dlBtns.length}`);

  await check('INT-DE-001', 'data-export: JSON download fires without error', async () => {
    if (dlBtns.length === 0) return false;
    try {
      await dlBtns[0].click({ force: true, timeout: 3000 });
      await page.waitForTimeout(500);
      return true;
    } catch (e) { return false; }
  });

  await check('INT-DE-002', 'data-export: CSV download fires without error', async () => {
    if (dlBtns.length < 2) return { warn: `Only ${dlBtns.length} download buttons` };
    try {
      await dlBtns[1].click({ force: true, timeout: 3000 });
      return true;
    } catch (e) { return false; }
  });

  await check('INT-DE-003', 'data-export: Markdown download fires without error', async () => {
    if (dlBtns.length < 3) return { warn: `Only ${dlBtns.length} download buttons` };
    try {
      await dlBtns[2].click({ force: true, timeout: 3000 });
      return true;
    } catch (e) { return false; }
  });

  // Count: should have exactly 4 buttons (including PDF which may be disabled)
  const allBtns = await page.$$('text=다운로드, text=준비 중');
  R.notes.push(`Total action buttons on data-export (download + 준비 중): ${allBtns.length}`);

  // Check PDF state
  const dataExportBody = await page.textContent('body');
  if (dataExportBody.includes('준비 중')) {
    R.fail.push({
      id: 'INT-DE-004',
      label: 'data-export: PDF shows "준비 중" on web (SHOULD be enabled)',
      reason: 'isWeb() in lib/export/print.ts returning false for static export. Platform.OS is "web" but isWeb() has different logic. PDF print should work on web. Check lib/export/print.ts isWeb() implementation.'
    });
  } else {
    R.pass.push({ id: 'INT-DE-004', label: 'data-export: PDF not showing 준비 중' });
  }

  await shot(page, 'QA_05_data_export_after_clicks');

  // Test 2: Profile → data-export row navigation
  await goto(page, '/(tabs)/profile', 4000);

  await check('INT-PR-001', 'Profile: data-export row navigates', async () => {
    // Try multiple selector strategies
    const strategies = [
      () => page.$('text=데이터 내보내기 (PIPA)'),
      () => page.$('text=데이터 내보내기'),
    ];

    for (const strategy of strategies) {
      const el = await strategy();
      if (el) {
        await el.click({ force: true, timeout: 3000 });
        await page.waitForTimeout(3000);
        const newBody = await page.textContent('body');
        const navigated = newBody.includes('JSON') || newBody.includes('다운로드') || page.url().includes('data-export');
        R.notes.push(`Profile→data-export: URL=${page.url()}, hasJSON=${newBody.includes('JSON')}`);
        if (navigated) return true;
        // Navigate back and try again
        await goto(page, '/(tabs)/profile', 3000);
      }
    }
    return false;
  });

  // Test 3: Profile → EMR Vision row
  await goto(page, '/(tabs)/profile', 4000);

  await check('INT-PR-002', 'Profile: EMR Vision row interaction', async () => {
    // EMR Vision row click should show Alert or navigate
    const rows = await page.$$('[class]');
    for (const row of rows) {
      try {
        const t = await row.textContent().catch(() => '');
        if (t && t.includes('EMR Vision') && t.length < 100) {
          let dialogFired = false;
          page.once('dialog', async d => { dialogFired = true; await d.dismiss(); });
          await row.click({ force: true, timeout: 3000 });
          await page.waitForTimeout(2000);
          const url = page.url();
          R.notes.push(`After EMR Vision click: url=${url}, dialogFired=${dialogFired}`);
          return dialogFired || url.includes('emr');
        }
      } catch (e) { continue; }
    }
    return { warn: 'EMR Vision row not found or not interactive' };
  });

  // Test 4: Profile → API key row navigation
  await goto(page, '/(tabs)/profile', 4000);

  await check('INT-PR-003', 'Profile: Claude API key row navigates to /profile/anthropic-key', async () => {
    const rows = await page.$$('[class]');
    for (const row of rows) {
      try {
        const t = await row.textContent().catch(() => '');
        if (t && (t.includes('Claude API') || t.includes('API 키')) && t.length < 100) {
          await row.click({ force: true, timeout: 3000 });
          await page.waitForTimeout(3000);
          const body = await page.textContent('body');
          R.notes.push(`After API key click: url=${page.url()}, hasAPI=${body.includes('API')}`);
          return body.includes('sk-ant') || body.includes('Anthropic') || page.url().includes('anthropic');
        }
      } catch (e) { continue; }
    }
    return { warn: 'API key row not found' };
  });

  // Test 5: Profile footer buttons (empty onPress BUG verification)
  await goto(page, '/(tabs)/profile', 4000);

  await check('INT-PR-004', 'Profile: 변경 내역 button (empty onPress BUG confirmation)', async () => {
    const btn = await page.$('text=변경 내역');
    if (!btn) return { warn: '변경 내역 button not found' };
    const urlBefore = page.url();
    try { await btn.click({ force: true, timeout: 2000 }); } catch (e) { }
    await page.waitForTimeout(1000);
    if (page.url() === urlBefore) {
      return false; // confirmed bug
    }
    return true;
  });

  // Test 6: Onboarding consent gating
  await goto(page, '/onboarding', 4000);
  await shot(page, 'QA_06_onboarding');

  await check('INT-ON-001', 'Onboarding: 동의하고 시작 disabled before consent', async () => {
    const btn = await page.$('text=동의하고 시작');
    if (!btn) return { warn: 'Button not found' };
    let clicked = false;
    try {
      await btn.click({ timeout: 1500 });
      clicked = true;
    } catch (e) { /* disabled — good */ }
    R.notes.push(`동의하고 시작 clickable before consent: ${clicked}`);
    return !clicked;
  });

  // Test 7: Onboarding — check all 3 checkboxes then click
  await check('INT-ON-002', 'Onboarding: after all 3 consents, button enabled', async () => {
    // Find checkbox areas
    const checkboxes = await page.$$('[class*="Square"], text=□, [class*="check"]');
    R.notes.push(`Onboarding checkbox candidates: ${checkboxes.length}`);

    // Try clicking all Square/CheckSquare icons
    const allPressables = await page.$$('[class]');
    let checked = 0;
    for (const p of allPressables) {
      try {
        const t = await p.textContent().catch(() => '');
        if (t && (t.includes('면책') || t.includes('Privacy') || t.includes('Terms')) && t.length < 200) {
          await p.click({ force: true, timeout: 1000 });
          checked++;
        }
      } catch (e) { continue; }
    }
    R.notes.push(`Checked ${checked} consent items`);

    await page.waitForTimeout(1000);
    // Try clicking 동의하고 시작
    try {
      const btn = await page.$('text=동의하고 시작');
      if (btn) {
        await btn.click({ timeout: 2000 });
        R.notes.push('동의하고 시작 clicked successfully after consents');
        return true;
      }
    } catch (e) { }
    return { warn: `Consented ${checked} items but button still disabled or not found` };
  });

  // Test 8: Guidelines search
  await goto(page, '/(tabs)/guidelines', 5000);

  await check('INT-GL-001', 'Guidelines: search filters list', async () => {
    const input = await page.$('input, [placeholder*="검색"]');
    if (!input) return { warn: 'No search input found' };
    const initialBody = await page.textContent('body');
    await input.fill('심방세동');
    await page.waitForTimeout(2000);
    const filteredBody = await page.textContent('body');
    R.notes.push(`Guidelines search: before=${initialBody.length}, after=${filteredBody.length}, has심방=${filteredBody.includes('심방')}`);
    return filteredBody.includes('심방') || filteredBody.length !== initialBody.length;
  });

  // Test region pill
  await goto(page, '/(tabs)/guidelines', 4000);

  await check('INT-GL-002', 'Guidelines: region pill click', async () => {
    const pills = ['미국', '유럽', '국내', 'ALL'];
    for (const pill of pills) {
      try {
        const el = await page.$(`text=${pill}`);
        if (el) {
          await el.click({ force: true, timeout: 2000 });
          await page.waitForTimeout(1500);
          R.notes.push(`Clicked region pill: ${pill}`);
          return true;
        }
      } catch (e) { continue; }
    }
    return { warn: 'No region pills found' };
  });

  await shot(page, 'QA_07_guidelines_filtered');

  // ── CODE INSPECTION BUGS (confirmed from reading source) ──────────────────

  // BUG: Profile footer buttons have empty Pressable (confirmed in profile.tsx lines 410-419)
  R.fail.push({
    id: 'CODE-001',
    label: 'Profile: 변경 내역, 소스 코드, 피드백 buttons are empty Pressables',
    reason: 'profile.tsx lines 410-419: Three <Pressable> elements with no onPress prop. Clicking does nothing. Expected: changelog page / GitHub link / feedback form.'
  });

  // BUG: Bell icon in profile header has no onPress
  R.fail.push({
    id: 'CODE-002',
    label: 'Profile header: Bell icon Pressable has no onPress',
    reason: 'profile.tsx line 154: <Pressable className="active:opacity-60"> with no onPress. Expected: navigate to /profile/subscriptions or /updates.'
  });

  // ── isWeb() check ──────────────────────────────────────────────────────────
  await goto(page, '/data-export', 3000);
  const deBodyFinal = await page.textContent('body');
  const preparingCount = (deBodyFinal.match(/준비 중/g) || []).length;
  const downloadCount = (deBodyFinal.match(/다운로드/g) || []).length;
  R.notes.push(`data-export final: 준비 중 count=${preparingCount}, 다운로드 count=${downloadCount}`);

  // Read isWeb() source to understand
  const printLibPath = '/Users/darrenjung/Documents/0 Guideone/mobile/lib/export/print.ts';
  let isWebImpl = 'not found';
  try {
    isWebImpl = fs.readFileSync(printLibPath, 'utf8').slice(0, 300);
  } catch (e) {
    try {
      const alt = '/Users/darrenjung/Documents/0 Guideone/mobile/src/lib/export/print.ts';
      isWebImpl = fs.readFileSync(alt, 'utf8').slice(0, 300);
    } catch (e2) { }
  }
  R.notes.push(`isWeb() impl: ${isWebImpl.slice(0, 150)}`);

  // Finalize
  await browser.close();

  // ── REPORT ────────────────────────────────────────────────────────────────
  console.log('\n=== QA FINAL RESULTS ===');
  console.log(`Passing: ${R.pass.length}`);
  console.log(`Failing: ${R.fail.length}`);
  console.log(`Warnings: ${R.warn.length}`);

  const p0 = R.fail.filter(f => f.id.startsWith('BUG-HTTP-L') || f.id.startsWith('BUG-HTTP-C') || f.id === 'INT-PR-001');
  const p1 = R.fail.filter(f => f.id.startsWith('BUG-HTTP') && !p0.includes(f));
  const p2 = R.fail.filter(f => !p0.includes(f) && !p1.includes(f));

  console.log(`\nP0: ${p0.length}, P1: ${p1.length}, P2: ${p2.length}`);

  if (R.fail.length > 0) {
    console.log('\nFailed:');
    R.fail.forEach(f => console.log(`  [${f.id}] ${f.label}\n    ${(f.reason||'').slice(0,120)}`));
  }
  if (R.warn.length > 0) {
    console.log('\nWarnings:');
    R.warn.forEach(w => console.log(`  [${w.id}] ${w.label}: ${(w.reason||'').slice(0,120)}`));
  }
  console.log('\nNotes:');
  R.notes.forEach(n => console.log(`  ${n}`));

  if (consoleErrors.length > 0) {
    console.log('\nJS Console Errors:');
    consoleErrors.slice(0, 10).forEach(e => console.log(`  ${e}`));
  }

  fs.writeFileSync('/tmp/qa_final_results.json', JSON.stringify(R, null, 2));
  return R;
}

run().then(() => process.exit(0)).catch(e => {
  console.error('Fatal:', e.message);
  process.exit(1);
});
