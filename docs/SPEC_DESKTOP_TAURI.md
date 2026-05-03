# Desktop (Tauri 2) — Spec

> 작성: 2026-05-02 · Round 32 spec (구현 별도 라운드) · 우선순위: M5

## 왜 Tauri 2 (Electron 아님)

| 항목 | Tauri 2 | Electron |
|---|---|---|
| 번들 크기 | ~10 MB | ~150 MB |
| 메모리 | 50-100 MB | 200-400 MB |
| 시작 시간 | < 1초 | 2-4초 |
| WebView | 시스템 (WKWebView/WebView2/WebKitGTK) | 번들 Chromium |
| Native 통합 | Rust + tauri command | Node.js + IPC |

GuideOne은 Expo Web 정적 export 가 이미 작동하므로, 그 bundle 을 Tauri WebView 로 wrap 하면 desktop 즉시 가동.

## 스택

```
desktop/
├── src-tauri/             ← Rust + tauri config
│   ├── Cargo.toml
│   ├── tauri.conf.json
│   └── src/main.rs
├── package.json           ← scripts: tauri dev / tauri build
└── (mobile/dist 를 frontend dist 로 사용)
```

## tauri.conf.json 핵심

```json
{
  "build": {
    "frontendDist": "../mobile/dist",
    "devUrl": "http://localhost:8081"
  },
  "app": {
    "windows": [{
      "title": "GuideOne",
      "width": 1280, "height": 800,
      "minWidth": 800, "minHeight": 600,
      "resizable": true,
      "fileDropEnabled": false
    }],
    "security": {
      "csp": "default-src 'self'; img-src 'self' data: https:; connect-src 'self' https://eutils.ncbi.nlm.nih.gov https://*.supabase.co"
    }
  },
  "bundle": {
    "active": true,
    "targets": ["dmg", "msi", "appimage", "deb"],
    "identifier": "com.ingo.guideone",
    "icon": ["icons/icon.icns", "icons/icon.ico", "icons/icon.png"]
  }
}
```

## Desktop-only 기능

```
1. 단축키
   - ⌘K / Ctrl+K → 검색 모달
   - ⌘B / Ctrl+B → 즐겨찾기
   - ⌘1~6 → 탭 전환
   - ⌘Shift+G → 글로벌 단축키 (백그라운드 → 검색)

2. 사이드바 navigation (모바일 = 탭바, 데스크톱 = 사이드바)
   - DesktopShell 컴포넌트가 Platform.OS === 'web' && window.__TAURI__ 감지
   - 탭바 hide → 320px 좌측 sidebar

3. 다중 창
   - 가이드라인 + 계산기 동시 열기
   - tauri command로 새 창 spawn

4. 시스템 통합
   - 파일 시스템 — PDF 다운로드 후 로컬 폴더에 저장 옵션
   - 시스템 알림 — 가이드라인 개정 알림 (백그라운드 polling)
   - 메뉴바 (macOS top bar / Windows alt menu)

5. 클립보드 보안
   - PHI 패턴 감지 시 경고
   - 자동 클립보드 클리어 (메모 export 후)
```

## 빌드 명령

```bash
# 개발
npm run tauri dev

# 프로덕션 빌드 (현재 OS 만)
npm run tauri build
# → desktop/src-tauri/target/release/bundle/

# 멀티 플랫폼 (GitHub Actions)
- macOS: dmg + universal arm64+x64
- Windows: msi (x64) + exe installer
- Linux: AppImage + deb
```

## 코드 분기 최소화

```ts
// mobile/src/lib/platform.ts
export const isDesktop = Platform.OS === 'web' && typeof window !== 'undefined' && '__TAURI__' in window;
export const isWeb = Platform.OS === 'web' && !isDesktop;
export const isMobile = Platform.OS !== 'web';
```

UI 분기는 `<DesktopShell>` 컴포넌트 한 곳만:
```tsx
// app/_layout.tsx
return isDesktop ? <DesktopShell><Slot /></DesktopShell> : <Slot />;
```

## 자동 업데이트

- Tauri updater plugin 사용
- GitHub Releases 에 매 minor version 마다 sign 된 dmg/msi 게시
- 앱 시작 시 update.json 확인 → 새 버전 알림 → 사용자 동의 후 다운로드

## 출시 체크리스트

- [ ] Apple Developer ID + Notarization (macOS)
- [ ] Windows Authenticode 서명 인증서
- [ ] Linux AppImage 정적 빌드
- [ ] tauri.conf.json security CSP 검증
- [ ] systemTray 아이콘 (선택)
- [ ] 자동 업데이트 endpoint
- [ ] 첫 실행 onboarding (모바일과 동일 흐름 재사용)

## 미결 결정

1. 단일 시스템 트레이 vs 일반 앱 — 의료 도구라 일반 앱이 자연스러움
2. 모바일 데이터 sync — Phase 1 Supabase 도입 후 자동 동기화
3. Native PDF 뷰어 vs WebView iframe — Tauri는 PDFKit/PDF.js 통합 가능 (v2)
