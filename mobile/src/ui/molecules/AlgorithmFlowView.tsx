/**
 * AlgorithmFlowView — Pattern F renderer.
 *
 * Renders an AlgorithmFlow as a directed graph from entryStepId.
 *
 * Layout strategy:
 *   - Mobile (isMobile):  vertical linear-style list. Each node renders as a
 *     card; branches stack underneath with a small chevron + label, and the
 *     "next" step indented one level. Pinch-zoom on a small screen offers
 *     little benefit and clashes with scroll, so we keep it linear.
 *   - Tablet+/Wide (isTablet || isWide): SVG-based DAG with top-down nodes
 *     and labelled arrows. Nodes are grouped by topological depth from the
 *     entry step. Web users can pinch / wheel-zoom via a simple `transform:
 *     scale()` wrapper on web (`Platform.OS === 'web'`).
 *
 * Tap interaction:
 *   - Tap a step → modal showing label / condition / actions / class /
 *     citation quote / "본문 N 섹션 보기" button (calls onCitationClick).
 *
 * Visual encoding:
 *   - Class I  → green ring  (accent / rec.classI)
 *   - Class IIa → lime
 *   - Class IIb → amber
 *   - Class III → rose
 *   - critical=true → yellow halo (warning)
 *   - branch arrow → small arrowhead with conditionLabel chip on it
 *
 * Korean labels throughout. Disclaimer footer ("AI 생성 · 오류 가능 · 반드시
 * 원문 확인") rendered by the parent route screen.
 */

import { ChevronRight, Sparkles, X } from 'lucide-react-native';
import { useCallback, useMemo, useState } from 'react';
import { Modal, Platform, Pressable, ScrollView, Text, View } from 'react-native';
import Svg, { Defs, Marker, Path } from 'react-native-svg';

import { t } from '@/i18n/strings';
import { useResponsive } from '@/lib/useResponsive';
import { useSettingsStore } from '@/stores/settings';
import type { Lang } from '@/stores/settings';
import type {
  AlgorithmFlow,
  AlgorithmStep,
  AlgorithmStepClass,
} from '@/features/algorithm/types';

interface Props {
  flow: AlgorithmFlow;
  /**
   * Tap handler when the user clicks "본문 N 섹션 보기" inside the citation
   * modal. Parent screen typically pushes back to /(tabs)/guidelines/[id]
   * with a `#section-N` anchor.
   */
  onCitationClick: (sectionIdx: number) => void;
  /** Optional Korean section headings — used to enrich the citation chip. */
  sectionHeadings?: string[];
}

const CLASS_COLOR: Record<
  AlgorithmStepClass,
  { ring: string; bg: string; text: string; label: string }
> = {
  I: { ring: '#16A34A', bg: 'bg-green-50 border-green-200', text: 'text-green-700', label: 'Class I' },
  IIa: { ring: '#84CC16', bg: 'bg-lime-50 border-lime-200', text: 'text-lime-700', label: 'Class IIa' },
  IIb: { ring: '#F59E0B', bg: 'bg-amber-50 border-amber-200', text: 'text-amber-700', label: 'Class IIb' },
  III: { ring: '#DC2626', bg: 'bg-rose-50 border-rose-200', text: 'text-rose-700', label: 'Class III' },
};

/**
 * BFS over branches from entry. Returns a layered ordering: layers[depth] =
 * step ids at that depth. A node may appear at multiple depths in graphs with
 * back-edges; we cap to first-seen so the layout is stable.
 */
function topologicalLayers(flow: AlgorithmFlow): string[][] {
  const idToStep = new Map(flow.steps.map((s) => [s.id, s]));
  const seen = new Set<string>();
  const layers: string[][] = [];
  let frontier = [flow.entryStepId].filter((id) => idToStep.has(id));
  if (frontier.length === 0 && flow.steps.length > 0) {
    frontier = [flow.steps[0].id];
  }
  while (frontier.length > 0) {
    const layer: string[] = [];
    const next: string[] = [];
    for (const id of frontier) {
      if (seen.has(id)) continue;
      seen.add(id);
      layer.push(id);
      const s = idToStep.get(id);
      if (!s || !s.branches) continue;
      for (const b of s.branches) {
        if (!seen.has(b.nextStepId) && idToStep.has(b.nextStepId)) {
          next.push(b.nextStepId);
        }
      }
    }
    if (layer.length > 0) layers.push(layer);
    frontier = next;
  }
  // Append any orphan step (not reachable from entry) at the end so users
  // still see them.
  for (const s of flow.steps) {
    if (!seen.has(s.id)) {
      layers.push([s.id]);
      seen.add(s.id);
    }
  }
  return layers;
}

export function AlgorithmFlowView({ flow, onCitationClick, sectionHeadings }: Props) {
  const lang = useSettingsStore((s) => s.lang);
  const { isMobile } = useResponsive();
  const [activeStep, setActiveStep] = useState<AlgorithmStep | null>(null);

  const idToStep = useMemo(
    () => new Map(flow.steps.map((s) => [s.id, s])),
    [flow.steps],
  );
  const layers = useMemo(() => topologicalLayers(flow), [flow]);

  const onStepPress = useCallback((s: AlgorithmStep) => {
    setActiveStep(s);
  }, []);

  return (
    <View className="bg-white border border-bg-tertiary rounded-2xl p-4">
      {/* Stats row */}
      <View className="flex-row items-center mb-3 pb-3 border-b border-bg-tertiary">
        <Sparkles size={14} color="#0B7285" strokeWidth={2.4} />
        <Text className="text-accent-700 text-2xs font-extrabold tracking-widest uppercase ml-1.5">
          {t(lang, 'algoflow.eyebrow')}
        </Text>
        <View className="flex-1" />
        <Text className="text-fg-tertiary text-2xs tabular-nums">
          {t(lang, 'algoflow.stats')
            .replace('{steps}', String(flow.steps.length))
            .replace('{citations}', String(flow.citationsCount))}
        </Text>
      </View>

      {/* Layout switch — mobile = linear list, tablet+/wide = SVG DAG */}
      {isMobile ? (
        <LinearList
          flow={flow}
          layers={layers}
          idToStep={idToStep}
          onStepPress={onStepPress}
          lang={lang}
        />
      ) : (
        <DagGraph
          flow={flow}
          layers={layers}
          idToStep={idToStep}
          onStepPress={onStepPress}
          lang={lang}
        />
      )}

      {/* Citation modal */}
      <Modal
        visible={activeStep !== null}
        animationType="fade"
        transparent
        onRequestClose={() => setActiveStep(null)}
      >
        <View className="flex-1 bg-fg-primary/60 items-center justify-center p-5">
          <View className="bg-white rounded-2xl w-full max-w-md border border-bg-tertiary overflow-hidden">
            {/* header */}
            <View className="px-4 py-3 bg-bg-secondary border-b border-bg-tertiary flex-row items-center">
              <Text className="text-fg-primary text-sm font-extrabold flex-1" numberOfLines={2}>
                {activeStep?.label ?? ''}
              </Text>
              <Pressable
                onPress={() => setActiveStep(null)}
                accessibilityRole="button"
                accessibilityLabel={t(lang, 'algoflow.close')}
                className="p-1 active:opacity-70"
              >
                <X size={16} color="#4E5968" strokeWidth={2.4} />
              </Pressable>
            </View>

            <ScrollView style={{ maxHeight: 480 }} contentContainerClassName="p-4">
              {/* Class badge */}
              {activeStep?.class ? (
                <View
                  className={`self-start mb-3 px-2 py-1 rounded-full border ${CLASS_COLOR[activeStep.class].bg}`}
                >
                  <Text className={`text-2xs font-extrabold ${CLASS_COLOR[activeStep.class].text}`}>
                    {CLASS_COLOR[activeStep.class].label}
                  </Text>
                </View>
              ) : null}

              {/* Critical pill */}
              {activeStep?.critical ? (
                <View className="self-start mb-3 px-2 py-1 rounded-full bg-warning/10 border border-warning/30">
                  <Text className="text-warning text-2xs font-extrabold">
                    {t(lang, 'algoflow.criticalBranch')}
                  </Text>
                </View>
              ) : null}

              {/* Condition */}
              {activeStep?.condition ? (
                <View className="mb-3">
                  <Text className="text-fg-tertiary text-2xs font-extrabold tracking-widest uppercase mb-1">
                    {t(lang, 'algoflow.conditionLabel')}
                  </Text>
                  <Text className="text-fg-primary text-sm leading-5">{activeStep.condition}</Text>
                </View>
              ) : null}

              {/* Actions */}
              {activeStep?.actions && activeStep.actions.length > 0 ? (
                <View className="mb-3">
                  <Text className="text-fg-tertiary text-2xs font-extrabold tracking-widest uppercase mb-1">
                    {t(lang, 'algoflow.actionsLabel')}
                  </Text>
                  {activeStep.actions.map((a, i) => (
                    <View key={`act-${i}`} className="flex-row items-start mb-1">
                      <Text className="text-fg-tertiary text-xs mr-2">·</Text>
                      <Text className="text-fg-primary text-xs leading-5 flex-1">{a}</Text>
                    </View>
                  ))}
                </View>
              ) : null}

              {/* Branches */}
              {activeStep?.branches && activeStep.branches.length > 0 ? (
                <View className="mb-3">
                  <Text className="text-fg-tertiary text-2xs font-extrabold tracking-widest uppercase mb-1.5">
                    {t(lang, 'algoflow.branchesLabel')}
                  </Text>
                  {activeStep.branches.map((b, i) => {
                    const next = idToStep.get(b.nextStepId);
                    return (
                      <Pressable
                        key={`br-${i}`}
                        onPress={() => next && setActiveStep(next)}
                        accessibilityRole="button"
                        accessibilityLabel={t(lang, 'algoflow.branchA11y')
                          .replace('{label}', b.conditionLabel)
                          .replace('{target}', next?.label ?? '')}
                        className="mb-1.5 px-3 py-2 rounded-xl bg-bg-secondary border border-bg-tertiary flex-row items-center active:opacity-70"
                      >
                        <View className="px-2 py-0.5 rounded-full bg-white border border-bg-tertiary mr-2">
                          <Text className="text-fg-secondary text-2xs font-extrabold">
                            {b.conditionLabel}
                          </Text>
                        </View>
                        <Text className="text-fg-primary text-xs flex-1" numberOfLines={1}>
                          {next?.label ?? b.nextStepId}
                        </Text>
                        <ChevronRight size={14} color="#8B95A1" strokeWidth={2.2} />
                      </Pressable>
                    );
                  })}
                </View>
              ) : null}

              {/* Citation */}
              {activeStep?.citation ? (
                <View className="mt-1 p-3 rounded-xl bg-accent-50 border border-accent-100">
                  <Text className="text-accent-700 text-2xs font-extrabold tracking-widest uppercase mb-1">
                    {t(lang, 'algoflow.citationLabel')}
                  </Text>
                  <Text className="text-fg-primary text-xs italic leading-5 mb-2">
                    “{activeStep.citation.quote}”
                  </Text>
                  <Pressable
                    onPress={() => {
                      const idx = activeStep.citation!.sectionIdx;
                      setActiveStep(null);
                      onCitationClick(idx);
                    }}
                    accessibilityRole="link"
                    accessibilityLabel={t(lang, 'algoflow.citationSectionA11y')}
                    className="self-start px-3 py-1.5 rounded-full bg-white border border-accent-100 active:opacity-70 flex-row items-center"
                  >
                    <Text className="text-accent-700 text-2xs font-extrabold mr-1">
                      {t(lang, 'algoflow.citationSection')
                        .replace('{section}', String(activeStep.citation.sectionIdx + 1))
                        .replace(
                          '{heading}',
                          sectionHeadings && sectionHeadings[activeStep.citation.sectionIdx]
                            ? ` ${sectionHeadings[activeStep.citation.sectionIdx].slice(0, 18)}`
                            : '',
                        )}
                    </Text>
                    <ChevronRight size={11} color="#0B7285" strokeWidth={2.4} />
                  </Pressable>
                </View>
              ) : null}
            </ScrollView>
          </View>
        </View>
      </Modal>
    </View>
  );
}

// ---------------------------------------------------------------------------
// Linear (mobile) layout
// ---------------------------------------------------------------------------

interface LayoutProps {
  flow: AlgorithmFlow;
  layers: string[][];
  idToStep: Map<string, AlgorithmStep>;
  onStepPress: (s: AlgorithmStep) => void;
  lang: Lang;
}

function StepCard({
  step,
  onPress,
  testID,
}: {
  step: AlgorithmStep;
  onPress: () => void;
  testID?: string;
}) {
  const ring = step.class ? CLASS_COLOR[step.class].ring : '#10B981';
  const baseStyle = { borderLeftWidth: 4, borderLeftColor: ring };
  const cardStyle = step.critical
    ? { ...baseStyle, borderColor: '#F59E0B', borderWidth: 2 }
    : baseStyle;

  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={step.label}
      testID={testID}
      className="bg-white border border-bg-tertiary rounded-xl px-3.5 py-3 active:bg-bg-secondary"
      style={cardStyle}
    >
      <View className="flex-row items-start">
        <View className="flex-1">
          <Text className="text-fg-primary text-sm font-extrabold leading-5" numberOfLines={2}>
            {step.label}
          </Text>
          {step.condition ? (
            <Text className="text-fg-secondary text-2xs leading-4 mt-1" numberOfLines={1}>
              ? {step.condition}
            </Text>
          ) : null}
          {step.class ? (
            <View
              className={`self-start mt-1.5 px-1.5 py-0.5 rounded-full border ${CLASS_COLOR[step.class].bg}`}
            >
              <Text className={`text-2xs font-extrabold ${CLASS_COLOR[step.class].text}`}>
                {CLASS_COLOR[step.class].label}
              </Text>
            </View>
          ) : null}
        </View>
        <ChevronRight size={14} color="#8B95A1" strokeWidth={2.2} />
      </View>
    </Pressable>
  );
}

function LinearList({ layers, idToStep, onStepPress, lang }: LayoutProps) {
  // Render layers vertically; for each step, list its branches as small chips
  // before the next layer connects.
  return (
    <View>
      {layers.map((layer, depth) => (
        <View key={`layer-${depth}`} className="mb-2">
          {layer.map((id, idx) => {
            const s = idToStep.get(id);
            if (!s) return null;
            return (
              <View key={`step-${id}`} className="mb-2">
                <StepCard
                  step={s}
                  testID={`step-card-${id}`}
                  onPress={() => onStepPress(s)}
                />
                {/* Branch chips */}
                {s.branches && s.branches.length > 0 ? (
                  <View className="flex-row flex-wrap mt-1.5 ml-3">
                    {s.branches.map((b, i) => {
                      const nxt = idToStep.get(b.nextStepId);
                      return (
                        <Pressable
                          key={`br-${id}-${i}`}
                          onPress={() => nxt && onStepPress(nxt)}
                          accessibilityRole="button"
                          accessibilityLabel={t(lang, 'algoflow.branchA11y')
                            .replace('{label}', b.conditionLabel)
                            .replace('{target}', nxt?.label ?? '')}
                          className="mr-1.5 mb-1.5 px-2 py-1 rounded-full bg-bg-secondary border border-bg-tertiary flex-row items-center active:opacity-70"
                        >
                          <Text className="text-fg-tertiary text-2xs font-extrabold mr-1">
                            ↳ {b.conditionLabel}
                          </Text>
                          <Text className="text-fg-secondary text-2xs" numberOfLines={1}>
                            {nxt?.label.slice(0, 16) ?? b.nextStepId}
                          </Text>
                        </Pressable>
                      );
                    })}
                  </View>
                ) : null}
                {idx !== layer.length - 1 ? <View className="h-1" /> : null}
              </View>
            );
          })}
          {/* connecting arrow between layers */}
          {depth !== layers.length - 1 ? (
            <View className="items-center my-1">
              <Text className="text-fg-tertiary text-xs">↓</Text>
            </View>
          ) : null}
        </View>
      ))}
    </View>
  );
}

// ---------------------------------------------------------------------------
// DAG (tablet+/wide) layout
// ---------------------------------------------------------------------------

const NODE_W = 200;
const NODE_H = 84;
const COL_GAP = 28;
const ROW_GAP = 60;

interface NodePos {
  x: number;
  y: number;
  step: AlgorithmStep;
}

function computePositions(layers: string[][], idToStep: Map<string, AlgorithmStep>) {
  const positions = new Map<string, NodePos>();
  let totalWidth = 0;
  layers.forEach((layer, depth) => {
    const layerW = layer.length * NODE_W + (layer.length - 1) * COL_GAP;
    totalWidth = Math.max(totalWidth, layerW);
    layer.forEach((id, i) => {
      const s = idToStep.get(id);
      if (!s) return;
      const x = i * (NODE_W + COL_GAP);
      const y = depth * (NODE_H + ROW_GAP);
      positions.set(id, { x, y, step: s });
    });
  });
  // Centre each layer horizontally relative to the widest layer.
  layers.forEach((layer) => {
    const layerW = layer.length * NODE_W + (layer.length - 1) * COL_GAP;
    const offset = (totalWidth - layerW) / 2;
    layer.forEach((id) => {
      const p = positions.get(id);
      if (p) p.x += offset;
    });
  });
  const totalHeight = layers.length * NODE_H + (layers.length - 1) * ROW_GAP;
  return { positions, totalWidth, totalHeight };
}

function DagGraph({ flow, layers, idToStep, onStepPress, lang }: LayoutProps) {
  const [scale, setScale] = useState(1);
  const { positions, totalWidth, totalHeight } = useMemo(
    () => computePositions(layers, idToStep),
    [layers, idToStep],
  );

  // Build edge list — from each step's branches.
  const edges = useMemo(() => {
    const out: Array<{
      fromX: number;
      fromY: number;
      toX: number;
      toY: number;
      label: string;
    }> = [];
    for (const s of flow.steps) {
      if (!s.branches) continue;
      const from = positions.get(s.id);
      if (!from) continue;
      for (const b of s.branches) {
        const to = positions.get(b.nextStepId);
        if (!to) continue;
        out.push({
          fromX: from.x + NODE_W / 2,
          fromY: from.y + NODE_H,
          toX: to.x + NODE_W / 2,
          toY: to.y,
          label: b.conditionLabel,
        });
      }
    }
    return out;
  }, [flow.steps, positions]);

  // On web, use a CSS transform string for a simple zoom (RN-Web understands
  // `transform: 'scale(x)'`). On native, use the array form which is the
  // canonical RN style transform shape.
  const isWeb = Platform.OS === 'web';
  const containerStyle = isWeb
    ? // eslint-disable-next-line @typescript-eslint/no-explicit-any
      ({ transform: `scale(${scale})`, transformOrigin: 'top center' } as any)
    : { transform: [{ scale }] };

  return (
    <View>
      {/* Zoom controls */}
      <View className="flex-row items-center mb-2">
        <Text className="text-fg-tertiary text-2xs font-extrabold tracking-widest uppercase">
          {t(lang, 'algoflow.zoom')}
        </Text>
        <View className="flex-1" />
        <Pressable
          onPress={() => setScale((s) => Math.max(0.6, +(s - 0.1).toFixed(2)))}
          accessibilityRole="button"
          accessibilityLabel={t(lang, 'algoflow.zoomOut')}
          className="px-2.5 py-1 rounded-full bg-bg-secondary border border-bg-tertiary active:opacity-70 mr-1.5"
        >
          <Text className="text-fg-secondary text-2xs font-extrabold">−</Text>
        </Pressable>
        <View className="px-2 py-1 rounded-full bg-white border border-bg-tertiary mr-1.5">
          <Text className="text-fg-tertiary text-2xs tabular-nums">
            {Math.round(scale * 100)}%
          </Text>
        </View>
        <Pressable
          onPress={() => setScale((s) => Math.min(1.6, +(s + 0.1).toFixed(2)))}
          accessibilityRole="button"
          accessibilityLabel={t(lang, 'algoflow.zoomIn')}
          className="px-2.5 py-1 rounded-full bg-bg-secondary border border-bg-tertiary active:opacity-70"
        >
          <Text className="text-fg-secondary text-2xs font-extrabold">+</Text>
        </Pressable>
      </View>

      <ScrollView horizontal showsHorizontalScrollIndicator>
        <View
          style={[
            { width: totalWidth, height: totalHeight + 20, position: 'relative' },
            containerStyle,
          ]}
        >
          {/* SVG layer for edges */}
          <Svg
            width={totalWidth}
            height={totalHeight + 20}
            style={{ position: 'absolute', top: 0, left: 0 }}
            pointerEvents="none"
          >
            <Defs>
              <Marker
                id="arrowhead"
                markerWidth="10"
                markerHeight="10"
                refX="6"
                refY="5"
                orient="auto"
                markerUnits="strokeWidth"
              >
                <Path d="M0,0 L6,5 L0,10 z" fill="#8B95A1" />
              </Marker>
            </Defs>
            {edges.map((e, i) => {
              const midY = (e.fromY + e.toY) / 2;
              const d = `M ${e.fromX},${e.fromY} C ${e.fromX},${midY} ${e.toX},${midY} ${e.toX},${e.toY}`;
              // markerEnd typing on Path is known to be missing in some
              // react-native-svg releases; cast to any so the runtime SVG
              // attribute renders without TS friction.
              const pathProps = {
                d,
                stroke: '#8B95A1',
                strokeWidth: 1.5,
                fill: 'none',
                markerEnd: 'url(#arrowhead)',
                // eslint-disable-next-line @typescript-eslint/no-explicit-any
              } as any;
              return <Path key={`edge-${i}`} {...pathProps} />;
            })}
          </Svg>

          {/* Edge labels (above SVG so users can read them) */}
          {edges.map((e, i) => {
            const midX = (e.fromX + e.toX) / 2;
            const midY = (e.fromY + e.toY) / 2;
            return (
              <View
                key={`elbl-${i}`}
                style={{
                  position: 'absolute',
                  left: midX - 36,
                  top: midY - 10,
                  width: 72,
                  alignItems: 'center',
                }}
                pointerEvents="none"
              >
                <View className="px-1.5 py-0.5 rounded-full bg-white border border-bg-tertiary">
                  <Text className="text-fg-secondary text-2xs font-extrabold">
                    {e.label.slice(0, 8)}
                  </Text>
                </View>
              </View>
            );
          })}

          {/* Node layer */}
          {Array.from(positions.values()).map(({ x, y, step }) => {
            const ring = step.class ? CLASS_COLOR[step.class].ring : '#10B981';
            return (
              <Pressable
                key={`node-${step.id}`}
                onPress={() => onStepPress(step)}
                accessibilityRole="button"
                accessibilityLabel={step.label}
                testID={`dag-node-${step.id}`}
                style={{
                  position: 'absolute',
                  left: x,
                  top: y,
                  width: NODE_W,
                  height: NODE_H,
                  borderLeftWidth: 4,
                  borderLeftColor: ring,
                  borderColor: step.critical ? '#F59E0B' : '#E5E8EB',
                  borderWidth: step.critical ? 2 : 1,
                  borderRadius: 12,
                  backgroundColor: '#FFFFFF',
                  paddingHorizontal: 12,
                  paddingVertical: 10,
                }}
              >
                <Text
                  className="text-fg-primary text-xs font-extrabold leading-4"
                  numberOfLines={2}
                >
                  {step.label}
                </Text>
                {step.condition ? (
                  <Text
                    className="text-fg-secondary text-2xs leading-3 mt-1"
                    numberOfLines={1}
                  >
                    ? {step.condition}
                  </Text>
                ) : null}
                {step.class ? (
                  <View
                    className={`self-start mt-1 px-1.5 py-0.5 rounded-full border ${CLASS_COLOR[step.class].bg}`}
                  >
                    <Text className={`text-2xs font-extrabold ${CLASS_COLOR[step.class].text}`}>
                      {CLASS_COLOR[step.class].label}
                    </Text>
                  </View>
                ) : null}
              </Pressable>
            );
          })}
        </View>
      </ScrollView>
    </View>
  );
}
