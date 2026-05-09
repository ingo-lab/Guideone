/**
 * PG01 — codeBlueDetect unit tests
 *
 * Verifies detection of Korean + English emergency/cardiac-arrest patterns.
 */

import { detectCodeBlue } from '../../src/lib/codeBlueDetect';

// ---------------------------------------------------------------------------
// Positive cases — should detect
// ---------------------------------------------------------------------------

describe('detectCodeBlue() — positive cases', () => {
  it('detects "code blue" (English, case-insensitive)', () => {
    expect(detectCodeBlue('Patient has code blue in 412')).toBe(true);
    expect(detectCodeBlue('CODE BLUE called')).toBe(true);
    expect(detectCodeBlue('Code Blue alert')).toBe(true);
  });

  it('detects "code red" (English, case-insensitive)', () => {
    expect(detectCodeBlue('Code Red in ICU')).toBe(true);
    expect(detectCodeBlue('CODE RED alert')).toBe(true);
  });

  it('detects "cardiac arrest" (English, case-insensitive)', () => {
    expect(detectCodeBlue('cardiac arrest in ER bay 3')).toBe(true);
    expect(detectCodeBlue('Cardiac Arrest — activate team')).toBe(true);
  });

  it('detects "asystole" (English)', () => {
    expect(detectCodeBlue('ECG shows asystole')).toBe(true);
    expect(detectCodeBlue('ASYSTOLE confirmed')).toBe(true);
  });

  it('detects "respiratory arrest" (English)', () => {
    expect(detectCodeBlue('respiratory arrest noted')).toBe(true);
    expect(detectCodeBlue('Respiratory Arrest — intervene')).toBe(true);
  });

  it('detects "unconscious" (English)', () => {
    expect(detectCodeBlue('Patient found unconscious')).toBe(true);
    expect(detectCodeBlue('UNCONSCIOUS in hallway')).toBe(true);
  });

  it('detects "not responding" (English)', () => {
    expect(detectCodeBlue('patient not responding')).toBe(true);
    expect(detectCodeBlue('NOT RESPONDING to stimuli')).toBe(true);
  });

  it('detects "심정지" (Korean cardiac arrest)', () => {
    expect(detectCodeBlue('심정지 환자 ER')).toBe(true);
    expect(detectCodeBlue('응급실 심정지 발생')).toBe(true);
  });

  it('detects "심폐 정지" and "심폐정지" (Korean cardiopulmonary arrest)', () => {
    expect(detectCodeBlue('심폐 정지 상태')).toBe(true);
    expect(detectCodeBlue('심폐정지 보고')).toBe(true);
  });

  it('detects "호흡 정지" and "호흡정지" (Korean respiratory arrest)', () => {
    expect(detectCodeBlue('호흡 정지 발생')).toBe(true);
    expect(detectCodeBlue('호흡정지 모니터링')).toBe(true);
  });

  it('detects "의식 없음" and "의식없음" (Korean unconscious)', () => {
    expect(detectCodeBlue('환자 의식 없음 확인')).toBe(true);
    expect(detectCodeBlue('의식없음 상태')).toBe(true);
  });

  it('detects "의식 소실" and "의식소실"', () => {
    expect(detectCodeBlue('의식 소실 발생')).toBe(true);
    expect(detectCodeBlue('의식소실 보고')).toBe(true);
  });

  it('detects "반응 없음" and "반응없음"', () => {
    expect(detectCodeBlue('환자 반응 없음')).toBe(true);
    expect(detectCodeBlue('자극에 반응없음')).toBe(true);
  });

  it('detects "코드블루" and "코드 블루" (Korean transliteration)', () => {
    expect(detectCodeBlue('코드블루 호출')).toBe(true);
    expect(detectCodeBlue('코드 블루 발령')).toBe(true);
  });
});

// ---------------------------------------------------------------------------
// Negative cases — should NOT detect
// ---------------------------------------------------------------------------

describe('detectCodeBlue() — negative cases (no false positives)', () => {
  it('returns false for stable patient follow-up', () => {
    expect(detectCodeBlue('Patient stable, follow-up needed')).toBe(false);
  });

  it('returns false for routine lab check', () => {
    expect(detectCodeBlue('CBC result 확인 요청')).toBe(false);
  });

  it('returns false for empty body', () => {
    expect(detectCodeBlue('')).toBe(false);
  });

  it('returns false for whitespace-only body', () => {
    expect(detectCodeBlue('   ')).toBe(false);
  });

  it('returns false for general medication query', () => {
    expect(detectCodeBlue('아스피린 용량 확인 부탁드립니다')).toBe(false);
  });

  it('returns false for BP monitoring message', () => {
    expect(detectCodeBlue('혈압 120/80 안정적, 재측정 예정')).toBe(false);
  });

  it('returns false for "blue" without code context', () => {
    expect(detectCodeBlue('환자 입술 파란색 (blue lips) 관찰')).toBe(false);
  });

  it('returns false for unrelated Korean medical text', () => {
    expect(detectCodeBlue('내일 외래 진료 예약 변경 요청')).toBe(false);
  });
});
