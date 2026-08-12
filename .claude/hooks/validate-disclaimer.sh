#!/usr/bin/env bash
# PostToolUse hook — F120/F121 의료 면책 footer 누락 자동 검증
#
# 동작:
# - Edit / Write 도구로 mobile/app/**/*.tsx 또는 components/**/*.tsx 수정 시
# - 파일 내용에 'DisclaimerFooter' import 또는 disclaimer 텍스트 토큰 패턴이 있는지 확인
# - 누락 시 stderr 로 경고 (block X — 사용자가 의도적으로 component 안 쓰는 경우 있음)
#
# 개인정보 가드: 로컬 grep 만 실행. 외부 전송 / 네트워크 호출 X.

set -uo pipefail

PROJECT_DIR="${CLAUDE_PROJECT_DIR:-$(pwd)}"

# 입력 JSON 에서 변경 파일 경로 추출 (Edit / Write 둘 다 file_path 한 개)
INPUT="$(cat)"
TOOL=$(echo "$INPUT" | python3 -c "import json,sys; d=json.load(sys.stdin); print(d.get('tool_name',''))" 2>/dev/null || echo "")
FILE=$(echo "$INPUT" | python3 -c "import json,sys; d=json.load(sys.stdin); print(d.get('tool_input',{}).get('file_path',''))" 2>/dev/null || echo "")

# 적용 범위: 카드 / 보험 / 점수 detail screen + 임상 인접 루트 화면.
# R2026-07 수정: 루트 임상 화면(logbook/call-log/checklist-reader/review-queue 등)이
# app/cards|insurance|scores|legal/ 밖에 있어 이전 case 가 못 잡던 버그 수정
# (컴플라이언스 감사 P0: 4개 화면 면책 누락). 비임상 화면은 아래 allowlist 로 제외.
case "$FILE" in
  # 명백한 비임상 루트 화면 — 면책 불요, 조기 통과 (오탐 방지)
  *"app/faq.tsx" | *"app/settings"*".tsx" | *"app/profile"*".tsx" | *"app/index.tsx" \
  | *"app/data-export.tsx" | *"app/onboarding"*".tsx" | *"app/(tabs)/_layout.tsx")
    exit 0
    ;;
  # 가드 대상: 카드/보험/점수/약관 디렉토리 + 임상 인접 루트·하위 화면
  *"app/cards/"*".tsx" | *"app/insurance/"*".tsx" | *"app/scores/"*".tsx" | *"app/legal/"*".tsx" \
  | *"app/calc/"*".tsx" | *"app/checklist/"*".tsx" | *"app/rounds/"*".tsx" \
  | *"app/logbook.tsx" | *"app/call-log.tsx" | *"app/checklist-reader.tsx" \
  | *"app/review-queue.tsx" | *"app/dday.tsx" | *"app/mnemonics.tsx" | *"app/abbreviations.tsx")
    ;;
  *)
    exit 0  # not a screen we guard
    ;;
esac

if [ ! -f "$FILE" ]; then
  exit 0
fi

# 면책 패턴 — 한국어 / 영어 / 컴포넌트명 어느 하나라도 있어야 함
if grep -qE 'DisclaimerFooter|disclaimer\.(card|insurance|score)_footer|진료 판단은 의료진|clinician.*responsibility|원무과|심평원' "$FILE"; then
  exit 0
fi

# 면책 누락 — 경고 (block 은 안 함)
cat <<EOF >&2
⚠️  [validate-disclaimer] 면책 footer 누락 의심: $FILE

이 파일은 카드 / 보험 / 점수 / 약관 detail screen 으로 보이는데,
DisclaimerFooter 또는 disclaimer 텍스트 패턴이 발견되지 않았어요.

F120 (모든 카드 면책 footer 강제 표시) 위반 가능. 다음 중 하나 추가:
  · <DisclaimerFooter /> 컴포넌트 (권장)
  · 또는 t('disclaimer.card_footer') / t('disclaimer.insurance_footer') 텍스트
  · sticky bottom 의 "교육·참고용 · 진료 판단은 의료진의 책임입니다"

이 파일이 의도적으로 disclaimer 없이 동작 (예: 진단/치료 무관) 한다면 무시.
EOF

exit 0
