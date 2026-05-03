/**
 * PdfSectionNav — PDF 섹션 내비게이션 패널.
 *
 * 섹션 heading + page 매핑을 받아 현재 페이지에 해당하는 섹션을
 * 하이라이트하고, 탭하면 해당 페이지로 점프한다.
 *
 * Web: 왼쪽 사이드바 (collapsible)
 * Mobile: 하단 compact 리스트 (접었다 펼 수 있는 mini-accordion)
 *
 * @module PdfSectionNav
 * CLIENT COMPONENT — interactive (section jump, collapse toggle)
 */
import { BookOpen, ChevronDown, ChevronRight } from 'lucide-react-native';
import { useCallback, useMemo, useState } from 'react';
import { Platform, Pressable, ScrollView, Text, View } from 'react-native';

import type { SectionAnchor } from './PdfViewer';

export interface PdfSectionNavProps {
  /** Section heading + PDF page number pairs */
  sections: SectionAnchor[];
  /** Current page visible in the viewer (1-based) */
  currentPage: number;
  /** Called when user taps a section — viewer should jump to this page */
  onJump: (page: number) => void;
}

/**
 * 현재 페이지에 해당하는 섹션 인덱스를 계산.
 * 가장 마지막으로 currentPage 이하인 섹션을 '현재 섹션' 으로 간주.
 */
function useCurrentSectionIdx(sections: SectionAnchor[], currentPage: number): number {
  return useMemo(() => {
    let idx = 0;
    for (let i = 0; i < sections.length; i++) {
      if (sections[i].page <= currentPage) {
        idx = i;
      }
    }
    return idx;
  }, [sections, currentPage]);
}

// ─── Web 사이드바 ────────────────────────────────────────────────────

function WebSectionNav({ sections, currentPage, onJump }: PdfSectionNavProps) {
  const [collapsed, setCollapsed] = useState(false);
  const currentIdx = useCurrentSectionIdx(sections, currentPage);

  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        width: collapsed ? 36 : 220,
        minHeight: 400,
        background: '#F9FAFB',
        borderRight: '1px solid #E5E7EB',
        transition: 'width 0.2s ease',
        flexShrink: 0,
      }}
    >
      {/* 헤더 + 접기 버튼 */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          padding: '8px 10px',
          borderBottom: '1px solid #E5E7EB',
          background: '#FFFFFF',
        }}
      >
        {!collapsed ? (
          <span
            style={{
              fontSize: 11,
              fontWeight: 700,
              color: '#6B7280',
              textTransform: 'uppercase',
              letterSpacing: 1,
            }}
          >
            목차
          </span>
        ) : null}
        <button
          onClick={() => setCollapsed((c) => !c)}
          style={{
            background: 'none',
            border: 'none',
            cursor: 'pointer',
            padding: 4,
            borderRadius: 4,
            color: '#6B7280',
            fontSize: 14,
            marginLeft: collapsed ? 'auto' : 0,
          }}
          aria-label={collapsed ? '목차 펼치기' : '목차 접기'}
          title={collapsed ? '목차 펼치기' : '목차 접기'}
        >
          {collapsed ? '›' : '‹'}
        </button>
      </div>

      {/* 섹션 목록 */}
      {!collapsed ? (
        <div
          style={{
            flex: 1,
            overflowY: 'auto',
            padding: '4px 0',
          }}
        >
          {sections.map((s, i) => {
            const isActive = i === currentIdx;
            return (
              <button
                key={i}
                onClick={() => onJump(s.page)}
                style={{
                  display: 'flex',
                  alignItems: 'flex-start',
                  width: '100%',
                  padding: '6px 10px',
                  background: isActive ? '#ECFDF5' : 'transparent',
                  border: 'none',
                  borderLeft: isActive ? '3px solid #10B981' : '3px solid transparent',
                  cursor: 'pointer',
                  textAlign: 'left',
                  gap: 6,
                  transition: 'background 0.15s',
                }}
                aria-current={isActive ? 'true' : undefined}
                aria-label={`${s.heading} (${s.page}페이지)로 이동`}
              >
                <span
                  style={{
                    fontSize: 10,
                    color: '#9CA3AF',
                    fontFamily: 'monospace',
                    flexShrink: 0,
                    marginTop: 2,
                    minWidth: 24,
                  }}
                >
                  {s.page}
                </span>
                <span
                  style={{
                    fontSize: 12,
                    color: isActive ? '#059669' : '#374151',
                    fontWeight: isActive ? 700 : 400,
                    lineHeight: 1.4,
                    wordBreak: 'break-all',
                  }}
                >
                  {s.heading}
                </span>
              </button>
            );
          })}
        </div>
      ) : null}
    </div>
  );
}

// ─── Native 하단 compact 리스트 ─────────────────────────────────────

function NativeSectionNav({ sections, currentPage, onJump }: PdfSectionNavProps) {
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
        accessibilityLabel="섹션 목차 펼치기/접기"
      >
        <BookOpen size={13} color="#0F7575" strokeWidth={2.4} />
        <Text
          className="flex-1 text-accent-700 text-xs font-extrabold ml-2"
          numberOfLines={1}
        >
          {currentSection ? `§ ${currentSection.heading}` : '목차'}
        </Text>
        <Text className="text-fg-tertiary text-2xs mr-2 tabular-nums">
          {sections.length}개 섹션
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
            return (
              <Pressable
                key={i}
                onPress={() => handleJump(s.page)}
                className={`flex-row items-start px-4 py-2.5 active:bg-bg-secondary ${
                  isActive ? 'bg-accent-50' : ''
                } ${i < sections.length - 1 ? 'border-b border-bg-tertiary' : ''}`}
                accessibilityRole="button"
                accessibilityLabel={`${s.heading} ${s.page}페이지로 이동`}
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
 * 섹션 앵커 목록을 사이드바(web) 또는 미니-아코디언(native)으로 표시.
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
  if (sections.length === 0) return null;

  if (Platform.OS === 'web') {
    return (
      <WebSectionNav
        sections={sections}
        currentPage={currentPage}
        onJump={onJump}
      />
    );
  }

  return (
    <NativeSectionNav
      sections={sections}
      currentPage={currentPage}
      onJump={onJump}
    />
  );
}
