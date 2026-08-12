import React from 'react';
import { render } from '@testing-library/react-native';
import { GuidelineCommunitySection } from '@/ui/molecules/GuidelineCommunitySection';

// Minimal: real stores (jest setup may mock async storage)
describe('GuidelineCommunitySection runtime', () => {
  it('renders with pointKey null without throw', () => {
    const { toJSON } = render(
      <GuidelineCommunitySection
        guidelineId="C01"
        pointKey={null}
        deepLink="https://example.com"
        societyLabel="KSC"
      />,
    );
    expect(toJSON()).toBeTruthy();
  });
});
