// Client Component — interactive CTA that opens the running app
'use client';

import { ExternalLink } from 'lucide-react';

interface AppLaunchButtonProps {
  /** Full URL of the running Expo / hosted app */
  appUrl: string;
  /** Visual size variant */
  size?: 'sm' | 'md' | 'lg';
  /** Optional extra CSS classes */
  className?: string;
}

/**
 * AppLaunchButton
 * Renders a brand-teal "앱 시작하기 →" button that opens the app in a new tab.
 * Used in the NavBar and HeroSection.
 *
 * @example
 * <AppLaunchButton appUrl="http://localhost:8081/(tabs)/" size="lg" />
 */
export default function AppLaunchButton({
  appUrl,
  size = 'md',
  className = '',
}: AppLaunchButtonProps) {
  const sizeClasses = {
    sm: 'text-sm px-4 py-2 gap-1.5',
    md: 'text-sm px-5 py-2.5 gap-2',
    lg: 'text-base px-8 py-4 gap-2',
  } as const;

  return (
    <a
      href={appUrl}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="앱 시작하기 (새 탭에서 열림)"
      className={[
        'inline-flex items-center justify-center font-bold rounded-xl',
        'bg-[--color-brand-700] text-white',
        'hover:bg-[--color-brand-800] active:scale-[0.98]',
        'transition-all duration-150',
        'shadow-md shadow-[--color-brand-700]/30',
        'focus-visible:ring-2 focus-visible:ring-[--color-brand-700] focus-visible:ring-offset-2',
        sizeClasses[size],
        className,
      ]
        .filter(Boolean)
        .join(' ')}
    >
      앱 시작하기
      <ExternalLink className="w-4 h-4 shrink-0" aria-hidden="true" />
    </a>
  );
}
