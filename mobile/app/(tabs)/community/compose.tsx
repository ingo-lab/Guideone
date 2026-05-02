import { Stack, useRouter } from 'expo-router';
import { AlertCircle, ChevronLeft, Save, X } from 'lucide-react-native';
import { useState } from 'react';
import { Pressable, ScrollView, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import {
  HOSPITAL_CATEGORIES,
  KIND_META,
  SEGMENT_LABELS,
  type CommunityNote,
} from '@/data/communityNotes';
import { looksLikePhi } from '@/stores/caseNotes';
import { useAuthStore } from '@/stores/auth';
import {
  makeAnonymousHandle,
  newPostId,
  useUserPostsStore,
  type UserPost,
} from '@/stores/userPosts';

const DEPARTMENTS = [
  '내과', '순환기', '호흡기', '소화기', '신장', '내분비', '감염',
  '혈액종양', '신경과', '응급의학', '중환자', '소아', '외과', '정형외과',
];

export default function ComposeScreen() {
  const router = useRouter();
  const userSegment = useAuthStore((s) => s.user?.segment ?? 'r1') as CommunityNote['segment'];
  const userHospital = useAuthStore((s) => s.user?.hospital);
  const userSpecialty = useAuthStore((s) => s.user?.specialty);
  const upsertPost = useUserPostsStore((s) => s.upsertPost);

  const [body, setBody] = useState('');
  const [title, setTitle] = useState('');
  const [kind, setKind] = useState<CommunityNote['kind']>('tip');
  const [department, setDepartment] = useState<string>(userSpecialty || '');
  const [hospitalCategory, setHospitalCategory] = useState<CommunityNote['hospitalCategory']>(
    (userHospital as CommunityNote['hospitalCategory']) || 'university',
  );
  // Round 30: visibility (hospital vs public) + postType (note vs board)
  const [visibility, setVisibility] = useState<'hospital' | 'public'>('hospital');
  const [postType, setPostType] = useState<'note' | 'board'>('note');

  const phiRisk = looksLikePhi(body);
  const canSubmit = body.trim().length >= 10 && !phiRisk;

  function submit() {
    if (!canSubmit) return;
    const post: UserPost = {
      _userPost: true,
      id: newPostId(),
      authorHandle: makeAnonymousHandle(),
      segment: userSegment,
      hospitalAlias: HOSPITAL_CATEGORIES[hospitalCategory].labelKo,
      hospitalCategory,
      department: department || undefined,
      bodyKo: body.trim(),
      upvotes: 0,
      createdAt: new Date().toISOString(),
      kind,
      visibility,
      postType,
      title: postType === 'board' ? (title.trim() || undefined) : undefined,
    };
    upsertPost(post);
    router.replace({ pathname: '/(tabs)/community/[id]', params: { id: post.id } });
  }

  return (
    <View className="flex-1 bg-bg-primary">
      <Stack.Screen options={{ headerShown: false }} />
      <SafeAreaView edges={['top']} className="flex-1">
        <ScrollView contentContainerClassName="pb-32" showsVerticalScrollIndicator={false}>
          <View className="flex-row items-center px-2 pt-1 pb-3">
            <Pressable onPress={() => router.back()} className="p-3 active:opacity-60">
              <ChevronLeft size={24} color="#191F28" strokeWidth={2.4} />
            </Pressable>
            <Text className="text-fg-primary text-base font-extrabold ml-1">새 노하우</Text>
            <View className="flex-1" />
            <Pressable
              onPress={submit}
              disabled={!canSubmit}
              className={`mr-2 px-3 py-1.5 rounded-full flex-row items-center active:opacity-70 ${
                canSubmit ? 'bg-accent-500' : 'bg-bg-secondary'
              }`}
            >
              <Save size={11} color={canSubmit ? '#FFFFFF' : '#8B95A1'} strokeWidth={2.4} />
              <Text
                className={`text-2xs font-extrabold ml-1 ${
                  canSubmit ? 'text-white' : 'text-fg-tertiary'
                }`}
              >
                게시
              </Text>
            </Pressable>
          </View>

          {/* PHI warning */}
          {phiRisk ? (
            <View className="mx-5 mb-3 bg-rose-50 border border-rose-200 rounded-xl px-3 py-2 flex-row items-start">
              <AlertCircle size={12} color="#E11D48" strokeWidth={2.4} className="mt-0.5" />
              <Text className="text-rose-900 text-2xs leading-4 ml-1.5 flex-1">
                개인정보 패턴 감지 — 환자 식별자가 보입니다. 익명화 후 게시하세요.
              </Text>
            </View>
          ) : null}

          {/* PostType — note vs board (Round 30) */}
          <View className="px-5 mb-4">
            <Text className="text-fg-tertiary text-2xs font-extrabold tracking-widest uppercase mb-2">
              게시 형태
            </Text>
            <View className="flex-row gap-2">
              {([
                { v: 'note', labelKo: '의국 노하우', sub: '카드/가이드라인 연관' },
                { v: 'board', labelKo: '자유 게시판', sub: '제목 + 본문 (에타 식)' },
              ] as const).map(({ v, labelKo, sub }) => {
                const active = postType === v;
                return (
                  <Pressable
                    key={v}
                    onPress={() => setPostType(v)}
                    className={`flex-1 px-3 py-3 rounded-2xl active:opacity-80 ${
                      active ? 'bg-accent-50 border border-accent-300' : 'bg-white border border-bg-tertiary'
                    }`}
                  >
                    <Text className={`text-sm font-extrabold ${active ? 'text-accent-700' : 'text-fg-primary'}`}>
                      {labelKo}
                    </Text>
                    <Text className="text-fg-tertiary text-2xs mt-0.5">{sub}</Text>
                  </Pressable>
                );
              })}
            </View>
          </View>

          {/* Title for board posts */}
          {postType === 'board' ? (
            <View className="px-5 mb-4">
              <Text className="text-fg-tertiary text-2xs font-extrabold tracking-widest uppercase mb-2">
                제목
              </Text>
              <TextInput
                value={title}
                onChangeText={setTitle}
                placeholder="질문 / 토론 / 후기 …"
                placeholderTextColor="#B0B8C1"
                className="bg-white border border-bg-tertiary rounded-xl px-4 py-3 text-fg-primary text-sm"
              />
            </View>
          ) : null}

          {/* Visibility — hospital vs public (Round 30) */}
          <View className="px-5 mb-4">
            <Text className="text-fg-tertiary text-2xs font-extrabold tracking-widest uppercase mb-2">
              공개 범위
            </Text>
            <View className="flex-row gap-2">
              {([
                { v: 'hospital', labelKo: '같은 병원만', sub: `${HOSPITAL_CATEGORIES[hospitalCategory].labelKo} 한정` },
                { v: 'public', labelKo: '전체 공개', sub: '모든 사용자' },
              ] as const).map(({ v, labelKo, sub }) => {
                const active = visibility === v;
                return (
                  <Pressable
                    key={v}
                    onPress={() => setVisibility(v)}
                    className={`flex-1 px-3 py-3 rounded-2xl active:opacity-80 ${
                      active ? 'bg-brand-50 border border-brand-200' : 'bg-white border border-bg-tertiary'
                    }`}
                  >
                    <Text className={`text-sm font-extrabold ${active ? 'text-brand-700' : 'text-fg-primary'}`}>
                      {labelKo}
                    </Text>
                    <Text className="text-fg-tertiary text-2xs mt-0.5">{sub}</Text>
                  </Pressable>
                );
              })}
            </View>
          </View>

          {/* Kind */}
          <View className="px-5 mb-4">
            <Text className="text-fg-tertiary text-2xs font-extrabold tracking-widest uppercase mb-2">
              유형
            </Text>
            <View className="flex-row flex-wrap gap-2">
              {(Object.entries(KIND_META) as [CommunityNote['kind'], typeof KIND_META.tip][]).map(
                ([k, m]) => {
                  const active = kind === k;
                  return (
                    <Pressable
                      key={k}
                      onPress={() => setKind(k)}
                      className={`px-3 py-1.5 rounded-full active:opacity-80 ${
                        active ? m.tone + ' border-2 border-accent-300' : 'bg-white border border-bg-tertiary'
                      }`}
                    >
                      <Text className="text-2xs font-extrabold">
                        {m.emoji} {m.labelKo}
                      </Text>
                    </Pressable>
                  );
                },
              )}
            </View>
          </View>

          {/* Hospital category */}
          <View className="px-5 mb-4">
            <Text className="text-fg-tertiary text-2xs font-extrabold tracking-widest uppercase mb-2">
              병원 카테고리
            </Text>
            <View className="flex-row flex-wrap gap-2">
              {(Object.entries(HOSPITAL_CATEGORIES) as [CommunityNote['hospitalCategory'], typeof HOSPITAL_CATEGORIES.university][]).map(
                ([k, m]) => {
                  const active = hospitalCategory === k;
                  return (
                    <Pressable
                      key={k}
                      onPress={() => setHospitalCategory(k)}
                      className={`px-3 py-1.5 rounded-full flex-row items-center active:opacity-80 ${
                        active
                          ? 'bg-accent-50 border border-accent-300'
                          : 'bg-white border border-bg-tertiary'
                      }`}
                    >
                      <Text className="text-base mr-1">{m.emoji}</Text>
                      <Text
                        className={`text-2xs font-extrabold ${
                          active ? 'text-accent-700' : 'text-fg-secondary'
                        }`}
                      >
                        {m.labelKo}
                      </Text>
                    </Pressable>
                  );
                },
              )}
            </View>
          </View>

          {/* Department */}
          <View className="px-5 mb-4">
            <Text className="text-fg-tertiary text-2xs font-extrabold tracking-widest uppercase mb-2">
              분과
            </Text>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerClassName="gap-2"
            >
              {DEPARTMENTS.map((d) => {
                const active = department === d;
                return (
                  <Pressable
                    key={d}
                    onPress={() => setDepartment(active ? '' : d)}
                    className={`px-3 py-1.5 rounded-full active:opacity-80 ${
                      active ? 'bg-fg-primary' : 'bg-white border border-bg-tertiary'
                    }`}
                  >
                    <Text
                      className={`text-2xs font-extrabold ${
                        active ? 'text-white' : 'text-fg-secondary'
                      }`}
                    >
                      {d}
                    </Text>
                  </Pressable>
                );
              })}
            </ScrollView>
          </View>

          {/* Body */}
          <View className="px-5 mb-3">
            <Text className="text-fg-tertiary text-2xs font-extrabold tracking-widest uppercase mb-2">
              내용 ({SEGMENT_LABELS[userSegment]} 익명)
            </Text>
            <TextInput
              value={body}
              onChangeText={setBody}
              placeholder={`예) AECOPD 환자 — 첨가 sedation 시작 전 ABGA 재측정 필수.

(환자 식별 정보 입력 X — 이름·주민번호·병록번호는 게시 차단됩니다)`}
              placeholderTextColor="#B0B8C1"
              multiline
              textAlignVertical="top"
              className="bg-white border border-bg-tertiary rounded-2xl px-4 py-3 text-fg-primary text-sm leading-6 min-h-[200px]"
            />
            <Text className="text-fg-tertiary text-2xs mt-1.5 px-1">
              {body.length} 글자 · 최소 10자 이상
            </Text>
          </View>

          <View className="mx-5 bg-amber-50 border border-amber-200 rounded-2xl px-4 py-3">
            <Text className="text-amber-900 text-2xs font-bold mb-1">
              익명 게시 + 디바이스 저장 (Phase 0)
            </Text>
            <Text className="text-amber-800 text-2xs leading-5">
              현재는 디바이스에만 저장됩니다. 다른 사용자에게 공유 안 됨. Phase 1 에서
              의사 면허 인증 후 클라우드 게시 가능 (TLS 1.3 / AES-256 / RLS).
            </Text>
          </View>
        </ScrollView>
      </SafeAreaView>

      <View className="absolute bottom-0 left-0 right-0 bg-white/95 border-t border-bg-tertiary px-5 pt-2.5 pb-3">
        <Text className="text-fg-tertiary text-2xs text-center leading-4">
          교육·참고용 · 진료 판단은 의료진의 책임입니다
        </Text>
      </View>
    </View>
  );
}
