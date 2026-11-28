/**
 * 회독 store — 증감·하한·상한·제거. 회독 횟수만(콘텐츠 0).
 */
import { useExamPassesStore, MAX_PASSES } from '../examPasses';
import { progressKey } from '@/features/examPrep/examTaxonomy';

const KEY = progressKey('kmle', '내과');

beforeEach(() => {
  useExamPassesStore.setState({ byKey: {} });
});

describe('useExamPassesStore', () => {
  it('incrementPass → 회독 누적', () => {
    const { incrementPass } = useExamPassesStore.getState();
    incrementPass('kmle', '내과');
    incrementPass('kmle', '내과');
    expect(useExamPassesStore.getState().byKey[KEY].passes).toBe(2);
  });

  it('decrementPass → 하한 0(미만 no-op)', () => {
    const s = useExamPassesStore.getState();
    s.incrementPass('kmle', '내과');
    s.decrementPass('kmle', '내과');
    expect(useExamPassesStore.getState().byKey[KEY].passes).toBe(0);
    const before = useExamPassesStore.getState();
    s.decrementPass('kmle', '내과');
    expect(useExamPassesStore.getState()).toBe(before);
  });

  it('resetSubject → 키 제거', () => {
    const s = useExamPassesStore.getState();
    s.incrementPass('kmle', '내과');
    s.resetSubject('kmle', '내과');
    expect(useExamPassesStore.getState().byKey[KEY]).toBeUndefined();
  });

  it('상한 MAX_PASSES 초과 X', () => {
    useExamPassesStore.setState({ byKey: { [KEY]: { passes: MAX_PASSES } } });
    const before = useExamPassesStore.getState();
    useExamPassesStore.getState().incrementPass('kmle', '내과');
    expect(useExamPassesStore.getState()).toBe(before);
    expect(useExamPassesStore.getState().byKey[KEY].passes).toBe(MAX_PASSES);
  });
});
