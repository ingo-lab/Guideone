/**
 * Round 183 — Feature 4: CriticalLabsAlert molecule
 *
 * Collapsible alert section displayed at the top of the rounds patient list.
 * Aggregates `criticalLabs` from all patients in the session and shows a
 * compact, sorted (high → low severity) summary.
 *
 * F250 compliant: labels are informational nouns ("주의 항목"), no action verbs.
 * F120 compliant: parent screen still renders DisclaimerFooter.
 * A11Y: collapse/expand button has accessibilityRole="button" + state hint.
 *
 * Data flow:
 *   - Phase 0: criticalLabs is manually entered via patient detail screen.
 *   - Phase 1: EMR integration will populate it automatically.
 */

import {
  AlertTriangle,
  ChevronDown,
  ChevronRight,
  TrendingDown,
  TrendingUp,
} from 'lucide-react-native';
import { useMemo, useState } from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';

import { Fonts } from '@/../constants/theme';
import { t } from '@/i18n/strings';
import type { Lang } from '@/stores/settings';
import { useSettingsStore } from '@/stores/settings';
import type { RoundsPatient } from '@/features/rounds/types';

// ---------------------------------------------------------------------------
// Public types
// ---------------------------------------------------------------------------

export interface CriticalLabsAlertProps {
  patients: RoundsPatient[];
  /** Callback fired when a row is tapped — used to navigate to patient detail. */
  onSelectPatient?: (patientId: string) => void;
  /**
   * Whether the alert starts expanded. Defaults: expand if any criticals,
   * collapse if none.
   */
  initialExpanded?: boolean;
}

interface FlatRow {
  patientId: string;
  alias: string;
  labName: string;
  value: string;
  refRange: string;
  severity: 'high' | 'medium' | 'low';
  flagDirection: 'up' | 'down';
}

// ---------------------------------------------------------------------------
// Severity styling — DS01 token-mapped semantic colors
// ---------------------------------------------------------------------------

const SEVERITY_BG: Record<FlatRow['severity'], string> = {
  high: '#FEE2E2',   // red-100
  medium: '#FEF3C7', // amber-100
  low: '#E0F2FE',    // sky-100
};

const SEVERITY_FG: Record<FlatRow['severity'], string> = {
  high: '#DC2626',   // red-600
  medium: '#B45309', // amber-700
  low: '#0369A1',    // sky-700
};

const SEVERITY_RANK: Record<FlatRow['severity'], number> = {
  high: 0,
  medium: 1,
  low: 2,
};

/** STRINGS key per severity step — resolved at render via t(lang, …). */
const SEVERITY_LABEL_KEY: Record<FlatRow['severity'], string> = {
  high: 'criticallabs.sev.high',
  medium: 'criticallabs.sev.medium',
  low: 'criticallabs.sev.low',
};

function severityLabel(lang: Lang, severity: FlatRow['severity']): string {
  return t(lang, SEVERITY_LABEL_KEY[severity]);
}

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

export function flattenCriticalLabs(patients: RoundsPatient[]): FlatRow[] {
  const rows: FlatRow[] = [];
  for (const p of patients) {
    if (!p.criticalLabs || p.criticalLabs.length === 0) continue;
    for (const lab of p.criticalLabs) {
      rows.push({
        patientId: p.id,
        alias: p.alias,
        labName: lab.name,
        value: lab.value,
        refRange: lab.refRange,
        severity: lab.severity,
        flagDirection: lab.flagDirection,
      });
    }
  }
  // sort by severity (high → low), then by alias (stable)
  rows.sort((a, b) => {
    const sevDiff = SEVERITY_RANK[a.severity] - SEVERITY_RANK[b.severity];
    if (sevDiff !== 0) return sevDiff;
    return a.alias.localeCompare(b.alias);
  });
  return rows;
}

// ---------------------------------------------------------------------------
// Component
// ---------------------------------------------------------------------------

export function CriticalLabsAlert({
  patients,
  onSelectPatient,
  initialExpanded,
}: CriticalLabsAlertProps): React.ReactElement | null {
  const lang = useSettingsStore((s) => s.lang);
  const rows = useMemo(() => flattenCriticalLabs(patients), [patients]);

  const distinctPatients = useMemo(() => {
    const ids = new Set<string>();
    for (const r of rows) ids.add(r.patientId);
    return ids.size;
  }, [rows]);

  const defaultExpanded = initialExpanded ?? rows.length > 0;
  const [expanded, setExpanded] = useState(defaultExpanded);

  // No critical labs → render nothing (don't take screen space).
  if (rows.length === 0) {
    return null;
  }

  return (
    <View
      className="mx-4 mt-3 rounded-2xl border border-rose-200 bg-rose-50"
      accessibilityLabel={t(lang, 'criticallabs.a11ySummary')
        .replace('{count}', String(rows.length))
        .replace('{patients}', String(distinctPatients))}
    >
      <Pressable
        onPress={() => setExpanded((prev) => !prev)}
        accessibilityRole="button"
        accessibilityState={{ expanded }}
        accessibilityLabel={
          expanded
            ? t(lang, 'criticallabs.a11yCollapse')
            : t(lang, 'criticallabs.a11yExpand')
        }
        className="flex-row items-center px-4 py-3"
      >
        <AlertTriangle size={18} color="#DC2626" strokeWidth={2.4} />
        <View className="ml-2 flex-1">
          <Text
            className="text-rose-700"
            style={{ fontFamily: Fonts.sansSemiBold, fontSize: 14 }}
          >
            {t(lang, 'criticallabs.headerCount').replace('{count}', String(rows.length))}
          </Text>
          <Text
            className="text-rose-600"
            style={{ fontFamily: Fonts.sansRegular, fontSize: 11, marginTop: 1 }}
          >
            {t(lang, 'criticallabs.subtitle').replace('{count}', String(distinctPatients))}
          </Text>
        </View>
        {expanded ? (
          <ChevronDown size={18} color="#9F1239" strokeWidth={2.4} />
        ) : (
          <ChevronRight size={18} color="#9F1239" strokeWidth={2.4} />
        )}
      </Pressable>

      {expanded ? (
        <ScrollView
          horizontal={false}
          className="px-2 pb-3 pt-1"
          showsVerticalScrollIndicator={false}
        >
          {rows.map((r, idx) => (
            <Pressable
              key={`${r.patientId}-${r.labName}-${idx}`}
              onPress={() => onSelectPatient?.(r.patientId)}
              accessibilityRole="button"
              accessibilityLabel={t(lang, 'criticallabs.a11yRow')
                .replace('{alias}', r.alias)
                .replace('{lab}', r.labName)
                .replace('{value}', r.value)
                .replace('{sev}', severityLabel(lang, r.severity))}
              className="mt-1.5 mx-2 flex-row items-center rounded-xl bg-white px-3 py-2.5 border border-rose-100"
            >
              {/* Severity badge */}
              <View
                className="rounded-full px-2 py-0.5 mr-2.5"
                style={{ backgroundColor: SEVERITY_BG[r.severity] }}
              >
                <Text
                  style={{
                    fontFamily: Fonts.sansBold,
                    fontSize: 10,
                    color: SEVERITY_FG[r.severity],
                  }}
                >
                  {severityLabel(lang, r.severity)}
                </Text>
              </View>

              {/* Patient alias + lab name */}
              <View className="flex-1">
                <Text
                  numberOfLines={1}
                  style={{
                    fontFamily: Fonts.sansSemiBold,
                    fontSize: 13,
                    color: '#111827',
                  }}
                >
                  {r.alias} · {r.labName}
                </Text>
                <Text
                  numberOfLines={1}
                  style={{
                    fontFamily: Fonts.sansRegular,
                    fontSize: 11,
                    color: '#6B7280',
                    marginTop: 1,
                  }}
                >
                  {t(lang, 'criticallabs.refRange').replace('{range}', r.refRange)}
                </Text>
              </View>

              {/* Value + direction arrow */}
              <View className="flex-row items-center ml-2">
                <Text
                  style={{
                    fontFamily: Fonts.sansBold,
                    fontSize: 14,
                    color: SEVERITY_FG[r.severity],
                  }}
                >
                  {r.value}
                </Text>
                {r.flagDirection === 'up' ? (
                  <TrendingUp
                    size={14}
                    color={SEVERITY_FG[r.severity]}
                    strokeWidth={2.4}
                    style={{ marginLeft: 4 }}
                  />
                ) : (
                  <TrendingDown
                    size={14}
                    color={SEVERITY_FG[r.severity]}
                    strokeWidth={2.4}
                    style={{ marginLeft: 4 }}
                  />
                )}
              </View>
            </Pressable>
          ))}
        </ScrollView>
      ) : null}
    </View>
  );
}
