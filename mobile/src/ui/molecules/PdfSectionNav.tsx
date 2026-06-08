/**
 * PdfSectionNav — PDF 섹션 내비게이션 패널.
 *
 * 섹션 heading + page 매핑을 받아 현재 페이지에 해당하는 섹션을
 * 하이라이트하고, 탭하면 해당 페이지로 점프한다.
 *
 * Web: 왼쪽 사이드바 — slide-in/out (transform 200ms cubic-bezier).
 *       Esc 키로 닫기. 닫힐 때 트리거 버튼으로 포커스 복귀.
 *       배경 backdrop (dim 0.4).
 * Mobile: 하단 compact 리스트 (접었다 펼 수 있는 mini-accordion)
 *
 * @module PdfSectionNav
 * CLIENT COMPONENT — interactive (section jump, collapse toggle)
 */
import { BookOpen, ChevronDown, ChevronRight } from 'lucide-react-native';
import { createElement, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Platform, Pressable, ScrollView, Text, View } from 'react-native';

import { t } from '@/i18n/strings';
import type { Lang } from '@/stores/settings';
import { useSettingsStore } from '@/stores/settings';

import type { SectionAnchor } from './PdfViewer';

export interface PdfSectionNavProps {
  /** Section heading + PDF page number pairs */
  sections: SectionAnchor[];
  /** Current page visible in the viewer (1-based) */
  currentPage: number;
  /** Called when user taps a section — viewer should jump to this page */
  onJump: (page: number) => void;
}

/** Internal — public props plus the resolved language for chrome strings. */
interface SectionNavInnerProps extends PdfSectionNavProps {
  lang: Lang;
}

/**
 * 현재 페이지에 해당하는 섹션 인덱스를 계산.
 * 가장 마지막으로 currentPage 이하인 섹션을 '현재 섹션' 으로 간주.
 */
function useCurrentSectionIdx(sections: SectionAnchor[], currentPage: number): number {
  return useMemo(() => {
    let idx = 0;
    for (let i = 0; i < sections.length; i++) {
      if (sections[i].page <= currentPage) idx = i;
    }
    return idx;
  }, [sections, currentPage]);
}

/**
 * Round 46 — 저신뢰 추정 anchor 판정.
 * `source === 'heuristic'` AND `match_score < 0.5` 인 경우만 true.
 * `source` 가 누락된 레거시 entries 는 false (기존 동작 유지).
 */
function isLowConfidence(s: SectionAnchor): boolean {
  return (
    s.source === 'heuristic' &&
    typeof s.match_score === 'number' &&
    s.match_score < 0.5
  );
}

/**
 * Round 51b — 큐레이터 수동 검수된 anchor 판정.
 * `source === 'manual'` 인 경우 true → "검수됨" 배지 표시.
 * 자동 휴리스틱 (CMap 손상 시 등) 대신 사람이 TOC 보고 직접 입력한 항목.
 */
function isVerified(s: SectionAnchor): boolean {
  return s.source === 'manual';
}

// ─── Web 사이드바 ────────────────────────────────────────────────────

function WebSectionNav({ sections, currentPage, onJump, lang }: SectionNavInnerProps) {
  const [open, setOpen] = useState(false);
  const currentIdx = useCurrentSectionIdx(sections, currentPage);
  const toggleBtnRef = useRef<HTMLButtonElement | null>(null);

  // Esc closes the drawer and returns focus
  useEffect(() => {
    if (!open) return;
    const handler = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOpen(false);
        setTimeout(() => toggleBtnRef.current?.focus(), 50);
      }
    };
    document.addEventListener('keydown', handler);
    return () => document.removeEventListener('keydown', handler);
  }, [open]);

  const close = useCallback(() => {
    setOpen(false);
    setTimeout(() => toggleBtnRef.current?.focus(), 50);
  }, []);

  return createElement(
    'div',
    {
      style: {
        position: 'relative',
        display: 'flex',
        flexDirection: 'row',
        alignItems: 'stretch',
        flexShrink: 0,
      },
    },

    // Toggle button (always visible)
    createElement('button', {
      ref: toggleBtnRef,
      onClick: () => setOpen((v) => !v),
      style: {
        width: 36,
        background: open ? '#ECFDF5' : '#F9FAFB',
        border: '1px solid #E5E7EB',
        borderRight: 'none',
        cursor: 'pointer',
        padding: '8px 4px',
        color: open ? '#047857' : '#6B7280',
        fontSize: 13,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        writingMode: 'vertical-rl',
        letterSpacing: 1,
        fontWeight: 700,
        transition: 'background 0.12s, color 0.12s',
        flexShrink: 0,
        borderRadius: '8px 0 0 8px',
      },
      'aria-label': open ? t(lang, 'pdfnav.a11yCollapse') : t(lang, 'pdfnav.a11yExpand'),
      'aria-expanded': String(open),
      'aria-controls': 'pdf-toc-sidebar',
      title: open ? t(lang, 'pdfnav.titleCollapse') : t(lang, 'pdfnav.titleExpand'),
    }, open ? t(lang, 'pdfnav.tocCollapse') : t(lang, 'pdfnav.tocExpand')),

    // Backdrop
    open
      ? createElement('div', {
          onClick: close,
          'aria-hidden': 'true',
          style: {
            position: 'fixed',
            inset: 0,
            background: 'rgba(0,0,0,0.4)',
            zIndex: 19,
          },
        })
      : null,

    // Sidebar panel — slide in/out via transform
    createElement(
      'div',
      {
        id: 'pdf-toc-sidebar',
        role: 'navigation',
        'aria-label': t(lang, 'pdfnav.a11ySidebar'),
        style: {
          position: 'absolute',
          top: 0,
          left: 36,
          zIndex: 20,
          display: 'flex',
          flexDirection: 'column',
          width: 220,
          maxHeight: 420,
          background: '#F9FAFB',
          border: '1px solid #E5E7EB',
          borderRadius: '0 8px 8px 0',
          boxShadow: '0 4px 16px rgba(0,0,0,0.12)',
          overflow: 'hidden',
          // Spring-style CSS transition: cubic-bezier approximates spring overshoot
          transform: open ? 'translateX(0)' : 'translateX(-100%)',
          transition: open
            ? 'transform 200ms cubic-bezier(0.34, 1.56, 0.64, 1)'
            : 'transform 200ms cubic-bezier(0.4, 0, 0.2, 1)',
          pointerEvents: open ? 'auto' : 'none',
          visibility: open ? 'visible' : 'hidden',
        },
      },
      // Sidebar header
      createElement(
        'div',
        {
          style: {
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            padding: '8px 10px',
            borderBottom: '1px solid #E5E7EB',
            background: '#FFFFFF',
            flexShrink: 0,
          },
        },
        createElement('span', {
          style: {
            fontSize: 11,
            fontWeight: 700,
            color: '#6B7280',
            textTransform: 'uppercase',
            letterSpacing: 1,
          },
        }, t(lang, 'pdfnav.headerCount').replace('{count}', String(sections.length))),
        createElement('button', {
          onClick: close,
          style: {
            background: 'none',
            border: 'none',
            cursor: 'pointer',
            padding: 4,
            borderRadius: 4,
            color: '#6B7280',
            fontSize: 14,
          },
          'aria-label': t(lang, 'pdfnav.a11yClose'),
          title: t(lang, 'pdfnav.titleClose'),
        }, '✕'),
      ),
      // Section list
      createElement(
        'div',
        { style: { flex: 1, overflowY: 'auto', padding: '4px 0' } },
        ...sections.map((s, i) => {
          const isActive = i === currentIdx;
          // Round 51 — hierarchical indent: 1=chapter, 2=section, 3+=subsection.
          // Top-level = bold, deeper levels = lighter weight + smaller font.
          const lvl = Math.max(1, Math.min(5, s.level ?? 2));
          const indentLeft = 10 + Math.max(0, lvl - 1) * 10;
          const headingFontSize = lvl === 1 ? 13 : lvl === 2 ? 12 : 11;
          return createElement('button', {
            key: i,
            onClick: () => { onJump(s.page); close(); },
            style: {
              display: 'flex',
              alignItems: 'flex-start',
              width: '100%',
              padding: `${lvl === 1 ? 8 : 5}px 10px ${lvl === 1 ? 8 : 5}px ${indentLeft}px`,
              background: isActive ? '#ECFDF5' : 'transparent',
              border: 'none',
              borderLeft: isActive ? '3px solid #10B981' : '3px solid transparent',
              cursor: 'pointer',
              textAlign: 'left',
              gap: 6,
              transition: 'background 0.15s',
            },
            'aria-current': isActive ? 'true' : undefined,
            'aria-label': t(lang, 'pdfnav.a11yJump')
              .replace('{heading}', s.heading)
              .replace('{page}', String(s.page)),
          },
          createElement('span', {
            style: {
              fontSize: 10,
              color: '#9CA3AF',
              fontFamily: 'monospace',
              flexShrink: 0,
              marginTop: 2,
              minWidth: 24,
            },
          }, String(s.page)),
          createElement(
            'span',
            {
              style: {
                fontSize: headingFontSize,
                color: isActive ? '#059669' : lvl === 1 ? '#191F28' : '#374151',
                fontWeight: isActive ? 700 : lvl === 1 ? 600 : 400,
                lineHeight: 1.4,
                wordBreak: 'break-all',
                flex: 1,
              },
            },
            s.heading,
            // Round 46 — 저신뢰 휴리스틱 anchor 에 "추정" 배지
            isLowConfidence(s)
              ? createElement(
                  'span',
                  {
                    style: {
                      marginLeft: 6,
                      padding: '1px 5px',
                      fontSize: 9,
                      color: '#6B7280',
                      background: '#F3F4F6',
                      border: '1px solid #E5E7EB',
                      borderRadius: 4,
                      fontWeight: 600,
                      whiteSpace: 'nowrap',
                      verticalAlign: 'middle',
                    },
                    title: t(lang, 'pdfnav.titleEstimated'),
                  },
                  t(lang, 'pdfnav.badgeEstimated'),
                )
              : null,
            // Round 51b — 큐레이터 수동 검수 anchor 에 "검수됨" 배지
            isVerified(s)
              ? createElement(
                  'span',
                  {
                    style: {
                      marginLeft: 6,
                      padding: '1px 5px',
                      fontSize: 9,
                      color: '#047857',
                      background: '#ECFDF5',
                      border: '1px solid #A7F3D0',
                      borderRadius: 4,
                      fontWeight: 600,
                      whiteSpace: 'nowrap',
                      verticalAlign: 'middle',
                    },
                    title: t(lang, 'pdfnav.titleVerified'),
                  },
                  t(lang, 'pdfnav.badgeVerified'),
                )
              : null,
          ),
          );
        }),
      ),
    ),
  );
}

// ─── Native 하단 compact 리스트 ─────────────────────────────────────

function NativeSectionNav({ sections, currentPage, onJump, lang }: SectionNavInnerProps) {
  const [expanded, setExpanded] = useState(false);
  const currentIdx = useCurrentSectionIdx(sections, currentPage);

  const currentSection = sections[currentIdx];

  const handleJump = useCallback(
    (page: number) => {
      onJump(page);
      setExpanded(false);
    },
    [onJump],
  );

  return (
    <View className="bg-white border border-bg-tertiary rounded-2xl overflow-hidden">
      {/* 현재 섹션 표시 (항상 노출) + 펼치기 토글 */}
      <Pressable
        onPress={() => setExpanded((e) => !e)}
        className="flex-row items-center px-4 py-3 active:bg-bg-secondary"
        accessibilityRole="button"
        accessibilityState={{ expanded }}
        accessibilityLabel={t(lang, 'pdfnav.a11yToggle')}
      >
        <BookOpen size={13} color="#0F7575" strokeWidth={2.4} />
        <Text
          className="flex-1 text-accent-700 text-xs font-extrabold ml-2"
          numberOfLines={1}
        >
          {currentSection ? `§ ${currentSection.heading}` : t(lang, 'pdfnav.toc')}
        </Text>
        <Text className="text-fg-tertiary text-2xs mr-2 tabular-nums">
          {t(lang, 'pdfnav.sectionCount').replace('{count}', String(sections.length))}
        </Text>
        {expanded ? (
          <ChevronDown size={13} color="#8B95A1" strokeWidth={2.4} />
        ) : (
          <ChevronRight size={13} color="#8B95A1" strokeWidth={2.4} />
        )}
      </Pressable>

      {/* 확장 섹션 목록 */}
      {expanded ? (
        <ScrollView
          style={{ maxHeight: 280 }}
          className="border-t border-bg-tertiary"
          keyboardShouldPersistTaps="always"
        >
          {sections.map((s, i) => {
            const isActive = i === currentIdx;
            const lowConfidence = isLowConfidence(s);
            const verified = isVerified(s);
            return (
              <Pressable
                key={i}
                onPress={() => handleJump(s.page)}
                className={`flex-row items-start px-4 py-2.5 active:bg-bg-secondary ${
                  isActive ? 'bg-accent-50' : ''
                } ${i < sections.length - 1 ? 'border-b border-bg-tertiary' : ''}`}
                accessibilityRole="button"
                accessibilityLabel={(lowConfidence
                  ? t(lang, 'pdfnav.a11yJumpEstimated')
                  : verified
                    ? t(lang, 'pdfnav.a11yJumpVerified')
                    : t(lang, 'pdfnav.a11yJumpNative')
                )
                  .replace('{heading}', s.heading)
                  .replace('{page}', String(s.page))}
              >
                <Text className="text-fg-tertiary text-2xs font-extrabold w-8 tabular-nums mt-0.5">
                  {s.page}p
                </Text>
                <Text
                  className={`flex-1 text-xs leading-5 ${
                    isActive ? 'text-accent-700 font-extrabold' : 'text-fg-secondary'
                  }`}
                  numberOfLines={2}
                >
                  {s.heading}
                </Text>
                {/* Round 46 — 저신뢰 추정 배지 */}
                {lowConfidence ? (
                  <View className="ml-2 px-1.5 py-0.5 bg-bg-secondary border border-bg-tertiary rounded">
                    <Text className="text-fg-tertiary text-[9px] font-extrabold">
                      {t(lang, 'pdfnav.badgeEstimated')}
                    </Text>
                  </View>
                ) : null}
                {/* Round 51b — 큐레이터 검수됨 배지 */}
                {verified ? (
                  <View className="ml-2 px-1.5 py-0.5 bg-accent-50 border border-accent-200 rounded">
                    <Text className="text-accent-700 text-[9px] font-extrabold">
                      {t(lang, 'pdfnav.badgeVerified')}
                    </Text>
                  </View>
                ) : null}
                {isActive ? (
                  <View className="w-2 h-2 rounded-full bg-accent-500 mt-1.5 ml-2" />
                ) : null}
              </Pressable>
            );
          })}
        </ScrollView>
      ) : null}
    </View>
  );
}

// ─── 공개 컴포넌트 ──────────────────────────────────────────────────

/**
 * PdfSectionNav
 *
 * Web: 좌측 사이드바 — 클릭/Esc 로 slide-in/out 애니메이션
 *       (cubic-bezier spring), backdrop dim, 포커스 복귀.
 * Native: mini-accordion (하단 compact 리스트).
 * 빈 sections 배열이면 렌더링 없음.
 *
 * @example
 * ```tsx
 * <PdfSectionNav
 *   sections={body.section_anchors ?? []}
 *   currentPage={currentPage}
 *   onJump={setCurrentPage}
 * />
 * ```
 */
export function PdfSectionNav({ sections, currentPage, onJump }: PdfSectionNavProps) {
  // Subscribe to language internally; call sites stay unchanged (no lang prop).
  const lang = useSettingsStore((s) => s.lang);

  if (sections.length === 0) return null;

  if (Platform.OS === 'web') {
    return (
      <WebSectionNav
        sections={sections}
        currentPage={currentPage}
        onJump={onJump}
        lang={lang}
      />
    );
  }

  return (
    <NativeSectionNav
      sections={sections}
      currentPage={currentPage}
      onJump={onJump}
      lang={lang}
    />
  );
}
