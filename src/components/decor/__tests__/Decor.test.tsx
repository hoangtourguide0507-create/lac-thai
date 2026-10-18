import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { render, screen, act } from '@testing-library/react';
import { DoorIntro, shouldPlayIntro } from '../DoorIntro';
import { Marquee } from '../Marquee';

describe('DoorIntro — opening doors, once per session, never for reduced motion (TDD)', () => {
  beforeEach(() => {
    sessionStorage.clear();
  });
  afterEach(() => {
    vi.restoreAllMocks();
    vi.useRealTimers();
    // jsdom has no matchMedia by default
    delete (window as { matchMedia?: unknown }).matchMedia;
  });

  it('plays on the first visit, removes itself, and is skipped on the next visit', () => {
    vi.useFakeTimers();
    const { unmount } = render(<DoorIntro logoSrc="/logo.webp" />);
    expect(screen.getByTestId('door-intro')).toBeInTheDocument();

    act(() => {
      vi.advanceTimersByTime(2400);
    });
    expect(screen.queryByTestId('door-intro')).not.toBeInTheDocument();
    unmount();

    render(<DoorIntro logoSrc="/logo.webp" />);
    expect(screen.queryByTestId('door-intro')).not.toBeInTheDocument();
  });

  it('does not play when the guest prefers reduced motion', () => {
    window.matchMedia = vi.fn().mockReturnValue({ matches: true }) as unknown as typeof window.matchMedia;
    expect(shouldPlayIntro()).toBe(false);
  });

  it('plays when motion is allowed and stays silent if storage is unavailable', () => {
    window.matchMedia = vi.fn().mockReturnValue({ matches: false }) as unknown as typeof window.matchMedia;
    expect(shouldPlayIntro()).toBe(true);

    sessionStorage.clear();
    vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
      throw new Error('blocked');
    });
    expect(shouldPlayIntro()).toBe(false);
  });
});

describe('Marquee — decorative dish ribbon (TDD)', () => {
  it('renders each item twice for a seamless loop and hides itself from screen readers', () => {
    render(<Marquee items={['TOM YUM', 'PAD THAI']} separatorSrc="/mark.webp" />);
    const ribbon = screen.getByTestId('dish-ribbon');
    expect(ribbon).toHaveAttribute('aria-hidden', 'true');
    expect(ribbon.querySelectorAll('[data-label="TOM YUM"]').length).toBe(2);
  });
});
