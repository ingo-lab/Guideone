import { Search as SearchIcon, X } from 'lucide-react-native';
import { Pressable, TextInput, View } from 'react-native';

interface Props {
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
  accessibilityLabel?: string;
}

/**
 * 탭 내부 인라인 검색바 (Round 22) — 가이드라인 / 카드 / 보험 탭 공통.
 *
 * Home 의 큰 search trigger 와 달리 즉시 필터 입력. clear (X) 버튼 포함.
 */
export function InlineSearchBar({
  value,
  onChange,
  placeholder = '검색…',
  accessibilityLabel,
}: Props) {
  return (
    <View className="bg-white border border-bg-tertiary rounded-2xl px-4 py-2.5 flex-row items-center shadow-sm">
      <SearchIcon size={16} color="#0F7575" strokeWidth={2.2} />
      <TextInput
        value={value}
        onChangeText={onChange}
        placeholder={placeholder}
        placeholderTextColor="#B0B8C1"
        className="flex-1 text-fg-primary text-sm ml-2 py-0"
        returnKeyType="search"
        accessibilityLabel={accessibilityLabel ?? placeholder}
        autoCapitalize="none"
        autoCorrect={false}
      />
      {value.length > 0 ? (
        <Pressable onPress={() => onChange('')} className="p-1 active:opacity-60">
          <X size={14} color="#8B95A1" strokeWidth={2.2} />
        </Pressable>
      ) : null}
    </View>
  );
}
