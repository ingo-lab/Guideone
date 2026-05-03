/**
 * HashtagText — Round 44.
 *
 * 본문 텍스트를 일반 텍스트 + 클릭 가능한 해시태그로 렌더링.
 * tap → /community/tag/[tag]
 *
 * Usage:
 *  <HashtagText text={note.bodyKo} numberOfLines={3} />
 */

import { useRouter } from 'expo-router';
import { Text } from 'react-native';

import { parseHashtags } from '@/lib/hashtags';

interface Props {
  text: string;
  numberOfLines?: number;
  className?: string;
}

export function HashtagText({ text, numberOfLines, className }: Props) {
  const router = useRouter();
  const segments = parseHashtags(text);

  return (
    <Text numberOfLines={numberOfLines} className={className}>
      {segments.map((seg, i) => {
        if (seg.type === 'hashtag') {
          return (
            <Text
              key={i}
              className="text-brand-600 font-bold"
              onPress={() =>
                router.push({
                  pathname: '/(tabs)/community/tag/[tag]',
                  params: { tag: seg.value },
                })
              }
              accessibilityRole="link"
              accessibilityLabel={`해시태그 ${seg.value}`}
            >
              #{seg.value}
            </Text>
          );
        }
        return <Text key={i}>{seg.value}</Text>;
      })}
    </Text>
  );
}
