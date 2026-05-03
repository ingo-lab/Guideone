#!/usr/bin/env bash
# scripts/analyze-bundle.sh
#
# Round 51 perf — measure the Expo web bundle.
# Uses `expo export` (no extra dep) + shell `gzip -c | wc -c`.
#
# Output:
#   - Top 5 bundles (raw + gzipped)
#   - Total raw / gzipped
#   - Per-route HTML size sample (5 routes)
#   - Updates docs/BUNDLE_ANALYSIS.md
#
# Usage:
#   bash scripts/analyze-bundle.sh           # builds + measures
#   bash scripts/analyze-bundle.sh --no-build # measures existing dist/
#
set -euo pipefail

cd "$(dirname "$0")/.."

REPO_ROOT="$(pwd)"
MOBILE="${REPO_ROOT}/mobile"
DIST="${MOBILE}/dist"
DOC="${REPO_ROOT}/docs/BUNDLE_ANALYSIS.md"

if [[ "${1:-}" != "--no-build" ]]; then
  echo "[analyze-bundle] running expo export…"
  cd "${MOBILE}"
  npx expo export --platform web --output-dir dist >/dev/null 2>&1 || {
    echo "[analyze-bundle] export failed; aborting" >&2
    exit 1
  }
  cd "${REPO_ROOT}"
fi

if [[ ! -d "${DIST}" ]]; then
  echo "[analyze-bundle] dist/ not found at ${DIST}; run without --no-build" >&2
  exit 1
fi

# Total raw / gzip — only JS + CSS files.
TOTAL_RAW=0
TOTAL_GZ=0

# Collect (size, gz, path) tuples for sort.
TMP=$(mktemp)
trap 'rm -f "${TMP}"' EXIT

while IFS= read -r -d '' f; do
  raw=$(wc -c < "${f}")
  gz=$(gzip -c "${f}" | wc -c)
  TOTAL_RAW=$((TOTAL_RAW + raw))
  TOTAL_GZ=$((TOTAL_GZ + gz))
  printf '%d\t%d\t%s\n' "${raw}" "${gz}" "${f#${DIST}/}" >> "${TMP}"
done < <(find "${DIST}/_expo/static" -type f \( -name "*.js" -o -name "*.css" \) -print0 2>/dev/null)

# Format helper (KB/MB)
human() {
  awk -v b="${1}" 'BEGIN {
    if (b > 1048576) printf("%.2f MB", b/1048576);
    else if (b > 1024) printf("%.0f KB", b/1024);
    else printf("%d B", b);
  }'
}

TOP=$(sort -k1 -n -r "${TMP}" | head -20)

# Sample routes (HTML)
# nothing here — routes are read inline below via while-read.

# Write doc
mkdir -p "$(dirname "${DOC}")"
NOW=$(date '+%Y-%m-%d %H:%M')
cat > "${DOC}" <<EOF
# Bundle Analysis — ${NOW}

스크립트: \`scripts/analyze-bundle.sh\`
대상: \`mobile/dist/\` (expo export web)

## Totals

| Metric | Raw | Gzipped |
|---|---|---|
| **All JS + CSS** | $(human ${TOTAL_RAW}) | $(human ${TOTAL_GZ}) |

목표 (Round 51): **< 5 MB raw**, **< 1.5 MB gzipped**

## Top 20 chunks (raw size)

| # | Raw | Gzip | Path |
|---|---|---|---|
EOF

i=1
while IFS=$'\t' read -r raw gz path; do
  echo "| ${i} | $(human ${raw}) | $(human ${gz}) | \`${path}\` |" >> "${DOC}"
  i=$((i+1))
done <<< "${TOP}"

cat >> "${DOC}" <<EOF

## Sample route HTML sizes (5)

| Route | Size |
|---|---|
EOF

count=0
while IFS= read -r -d '' r; do
  if [ "${count}" -ge 5 ]; then break; fi
  size=$(wc -c < "${r}")
  rel="${r#${DIST}/}"
  echo "| \`${rel}\` | $(human ${size}) |" >> "${DOC}"
  count=$((count+1))
done < <(find "${DIST}" -maxdepth 3 -name "*.html" -type f -print0 2>/dev/null)

cat >> "${DOC}" <<EOF

## 비고

- Top 1 chunk = entry bundle.  Metro web 의 lazy() splitting 은 chunk 가
  ~85 KB 보다 작으면 net regression (load runtime overhead가 chunk 절약을 능가).
  pdfjs (566 KB) 만 lazy.
- gzip 압축률 ~80% (texty JS) — 실제 over-the-wire size 는 gzipped 칼럼.
- 추가 절감 후보: lucide-react-native icon tree-shake 불완전 → 사용 icon 만
  import 하면 ~80 KB 가능 (Round 52+).

EOF

echo
echo "[analyze-bundle] wrote ${DOC}"
echo
echo "Totals: raw=$(human ${TOTAL_RAW})  gzip=$(human ${TOTAL_GZ})"
echo
echo "Top 5:"
echo "${TOP}" | head -5 | while IFS=$'\t' read -r raw gz path; do
  printf '  %10s raw  %10s gz  %s\n' "$(human ${raw})" "$(human ${gz})" "${path}"
done
