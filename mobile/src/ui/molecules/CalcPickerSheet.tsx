/**
 * CalcPickerSheet — bottom sheet that lists all 63 calculators grouped by
 * category. Tap a calc → shows CalcCompactRunner inline.
 *
 * Works on native (Modal) and web (fixed-position overlay).
 *
 * Client component (stateful search + selection).
 */

import { Calculator, ChevronLeft, Search, X } from 'lucide-react-native';
import { memo, useMemo, useState } from 'react';
import {
  Modal,
  Pressable,
  ScrollView,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { ALL_CALC_DEFS, CALC_GROUPS } from '@/features/calc/registry';
import type { CalcDef } from '@/features/calc/types';
import { t } from '@/i18n/strings';
import type { Lang } from '@/stores/settings';
import { useSettingsStore } from '@/stores/settings';

import { CalcCompactRunner, type CalcInsertPayload } from './CalcCompactRunner';

interface Props {
  visible: boolean;
  onClose: () => void;
  onInsert: (payload: CalcInsertPayload) => void;
}

export function CalcPickerSheet({ visible, onClose, onInsert }: Props) {
  const insets = useSafeAreaInsets();
  const lang = useSettingsStore((s) => s.lang);
  const [query, setQuery] = useState('');
  const [selectedCode, setSelectedCode] = useState<string | null>(null);

  function handleClose() {
    setQuery('');
    setSelectedCode(null);
    onClose();
  }

  function handleResult(payload: CalcInsertPayload) {
    setQuery('');
    setSelectedCode(null);
    onInsert(payload);
  }

  const filtered: CalcDef[] = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return [];
    return ALL_CALC_DEFS.filter(
      (d) =>
        d.nameKo.toLowerCase().includes(q) ||
        d.nameEn.toLowerCase().includes(q) ||
        d.code.toLowerCase().includes(q) ||
        d.categoryKo.toLowerCase().includes(q),
    );
  }, [query]);

  const content = (
    <View
      style={{
        backgroundColor: '#FFFFFF',
        borderTopLeftRadius: 24,
        borderTopRightRadius: 24,
        paddingBottom: insets.bottom + 8,
        maxHeight: '92%',
      }}
    >
      {/* Handle / header */}
      <View className="items-center pt-3 pb-1">
        <View className="w-10 h-1 rounded-full bg-bg-tertiary" />
      </View>

      {selectedCode ? (
        /* --- Runner view --- */
        <View>
          <View className="flex-row items-center px-4 pt-2 pb-1">
            <Pressable
              onPress={() => setSelectedCode(null)}
              className="p-2 -ml-2 active:opacity-60"
              accessibilityRole="button"
              accessibilityLabel={t(lang, 'calcpicker.a11yBackToList')}
            >
              <ChevronLeft size={22} color="#191F28" strokeWidth={2.4} />
            </Pressable>
            <Text className="text-fg-primary text-base font-extrabold ml-1">{t(lang, 'calcpicker.runnerTitle')}</Text>
          </View>
          <CalcCompactRunner
            calcCode={selectedCode}
            onResult={handleResult}
            onCancel={() => setSelectedCode(null)}
          />
        </View>
      ) : (
        /* --- Picker view --- */
        <>
          {/* Title row */}
          <View className="flex-row items-center justify-between px-4 pt-2 pb-3">
            <View className="flex-row items-center">
              <Calculator size={18} color="#191F28" strokeWidth={2.4} />
              <Text className="text-fg-primary text-base font-extrabold ml-2">{t(lang, 'calcpicker.pickerTitle')}</Text>
            </View>
            <Pressable
              onPress={handleClose}
              className="p-2 active:opacity-60"
              accessibilityRole="button"
              accessibilityLabel={t(lang, 'calcpicker.a11yClose')}
            >
              <X size={20} color="#8B95A1" strokeWidth={2.2} />
            </Pressable>
          </View>

          {/* Search */}
          <View className="mx-4 mb-3 flex-row items-center bg-bg-secondary rounded-xl px-3 py-2.5">
            <Search size={16} color="#8B95A1" strokeWidth={2.2} />
            <TextInput
              value={query}
              onChangeText={setQuery}
              placeholder={t(lang, 'calcpicker.searchPlaceholder')}
              placeholderTextColor="#B0B8C1"
              autoFocus={false}
              returnKeyType="search"
              accessibilityLabel={t(lang, 'calcpicker.a11ySearch')}
              className="flex-1 text-fg-primary text-sm ml-2"
            />
            {query.length > 0 ? (
              <Pressable onPress={() => setQuery('')} className="p-1 active:opacity-60">
                <X size={14} color="#8B95A1" strokeWidth={2.2} />
              </Pressable>
            ) : null}
          </View>

          <ScrollView
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
            contentContainerStyle={{ paddingBottom: 16 }}
          >
            {query.trim().length > 0 ? (
              /* Search results */
              <View className="px-4">
                {filtered.length === 0 ? (
                  <View className="items-center py-10">
                    <Text className="text-fg-tertiary text-sm">{t(lang, 'calcpicker.empty')}</Text>
                  </View>
                ) : (
                  <View className="bg-white border border-bg-tertiary rounded-2xl overflow-hidden shadow-sm">
                    {filtered.map((d, i) => (
                      <CalcRow
                        key={d.code}
                        def={d}
                        lang={lang}
                        isLast={i === filtered.length - 1}
                        onPress={() => setSelectedCode(d.code)}
                      />
                    ))}
                  </View>
                )}
              </View>
            ) : (
              /* Grouped list */
              CALC_GROUPS.map((group) => {
                const defs = group.codes
                  .map((c) => ALL_CALC_DEFS.find((d) => d.code === c))
                  .filter((d): d is CalcDef => !!d);
                if (defs.length === 0) return null;
                return (
                  <View key={group.key} className="mb-4 px-4">
                    <Text className="text-fg-tertiary text-2xs font-extrabold tracking-widest uppercase mb-2">
                      {group.labelKo}
                    </Text>
                    <View className="bg-white border border-bg-tertiary rounded-2xl overflow-hidden shadow-sm">
                      {defs.map((d, i) => (
                        <CalcRow
                          key={d.code}
                          def={d}
                          lang={lang}
                          isLast={i === defs.length - 1}
                          onPress={() => setSelectedCode(d.code)}
                        />
                      ))}
                    </View>
                  </View>
                );
              })
            )}
          </ScrollView>
        </>
      )}
    </View>
  );

  // Use Modal for all platforms — React Native Web's Modal renders into a portal
  // with actual CSS position:fixed, solving the stacking-context problem on web.
  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      onRequestClose={handleClose}
      statusBarTranslucent
    >
      <View
        style={{ flex: 1, backgroundColor: 'rgba(0,0,0,0.45)', justifyContent: 'flex-end' }}
      >
        <Pressable
          style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0 }}
          onPress={handleClose}
          accessibilityRole="button"
          accessibilityLabel={t(lang, 'calcpicker.a11ySheetClose')}
        />
        {content}
      </View>
    </Modal>
  );
}

/* ---- Row subcomponent ---- */
interface RowProps {
  def: CalcDef;
  lang: Lang;
  isLast: boolean;
  onPress: () => void;
}

/** memoized — picker is a long list, parent search re-renders should skip rows. */
const CalcRow = memo(function CalcRow({ def, lang, isLast, onPress }: RowProps) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={t(lang, 'calcpicker.a11yRow').replace('{name}', def.nameKo)}
      className={`px-4 py-3 active:bg-bg-secondary ${!isLast ? 'border-b border-bg-tertiary' : ''}`}
    >
      <Text className="text-fg-primary text-sm font-bold">{def.nameKo}</Text>
      <Text className="text-fg-tertiary text-2xs mt-0.5">{def.nameEn}</Text>
    </Pressable>
  );
});
