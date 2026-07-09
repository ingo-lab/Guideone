/**
 * AppErrorBoundary — 최상위 렌더 오류 경계 (MASTER_HARDENING_PLAN E2a)
 *
 * 이전 상태: 앱 전체에 ErrorBoundary 0개 → 어떤 화면이든 렌더 중 예외 또는
 * 스토어 hydration 실패 하나가 프로덕션에서 white screen 을 유발했다.
 * (구조 감사 2026-07-09, CRITICAL C1)
 *
 * 설계:
 *   - React error boundary 는 class 컴포넌트로만 구현 가능(getDerivedStateFromError).
 *   - fallback UI 는 plain React Native(View/Text/Pressable)만 사용 →
 *     ThemeProvider·QueryClient 등 상위 provider 가 깨져도 렌더된다.
 *   - "다시 시도" 는 경계 상태를 리셋해 children 을 재마운트한다.
 *   - PHI 0: securityLog 에 에러 이름/메시지 요약만 기록. 사용자 입력·환자 데이터 미기록.
 *   - F250: 액션 동사 없는 정보성 카피.
 *
 * 사용: app/_layout.tsx 최상위 래핑 (+ 필요 시 (tabs)/_layout.tsx 2차 경계).
 * i18n: 최후 화면이라 한국어 하드코딩(면책 성격). 다국어는 후속 백로그.
 */

import { Component, type ReactNode } from 'react';
import { Pressable, Text, View } from 'react-native';

import { useSecurityLogStore } from '@/stores/securityLog';

interface AppErrorBoundaryProps {
  children: ReactNode;
  /** 경계 라벨 — 로그에서 어느 경계가 잡았는지 구분 (예: "root", "tabs"). */
  label?: string;
  /** 커스텀 fallback 렌더. 미지정 시 기본 한국어 fallback 사용. */
  fallback?: (retry: () => void) => ReactNode;
}

interface AppErrorBoundaryState {
  hasError: boolean;
}

export class AppErrorBoundary extends Component<
  AppErrorBoundaryProps,
  AppErrorBoundaryState
> {
  state: AppErrorBoundaryState = { hasError: false };

  static getDerivedStateFromError(): AppErrorBoundaryState {
    return { hasError: true };
  }

  componentDidCatch(error: Error): void {
    // PHI 0 — 에러 name + 메시지 앞부분만 기록. 스택/사용자 입력 미저장.
    const label = this.props.label ?? 'root';
    const summary = `${error.name}: ${(error.message ?? '').slice(0, 120)}`;
    try {
      useSecurityLogStore
        .getState()
        .addEntry('app_error', `[${label}] ${summary}`);
    } catch {
      // 로깅 실패가 fallback 렌더를 막지 않게 무음 처리(경계의 경계).
    }
  }

  private handleRetry = (): void => {
    this.setState({ hasError: false });
  };

  render(): ReactNode {
    if (!this.state.hasError) {
      return this.props.children;
    }

    if (this.props.fallback) {
      return this.props.fallback(this.handleRetry);
    }

    return (
      <View
        accessibilityRole="alert"
        style={{
          flex: 1,
          alignItems: 'center',
          justifyContent: 'center',
          paddingHorizontal: 32,
          backgroundColor: '#0b0f14',
        }}
      >
        <Text
          style={{
            fontSize: 20,
            fontWeight: '700',
            color: '#f4f6f8',
            textAlign: 'center',
            marginBottom: 12,
          }}
        >
          일시적인 오류가 발생했어요
        </Text>
        <Text
          style={{
            fontSize: 14,
            lineHeight: 21,
            color: '#9aa5b1',
            textAlign: 'center',
            marginBottom: 28,
          }}
        >
          화면을 다시 불러오면 대부분 해결돼요.{'\n'}
          문제가 계속되면 앱을 재시작해 주세요.
        </Text>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="다시 시도"
          onPress={this.handleRetry}
          hitSlop={8}
          style={{
            paddingHorizontal: 28,
            paddingVertical: 13,
            borderRadius: 12,
            backgroundColor: '#3b82f6',
          }}
        >
          <Text style={{ color: '#ffffff', fontSize: 15, fontWeight: '600' }}>
            다시 시도
          </Text>
        </Pressable>
      </View>
    );
  }
}
