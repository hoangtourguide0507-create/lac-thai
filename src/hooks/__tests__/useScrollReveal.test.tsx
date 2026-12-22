import { describe, it, expect, afterEach, vi } from 'vitest';
import { render } from '@testing-library/react';
import { useScrollReveal } from '../useScrollReveal';

const Page: React.FC = () => {
  useScrollReveal('/');
  return (
    <main>
      <section data-testid="hero">Hero</section>
      <section data-testid="story">Story</section>
      <div data-reveal data-testid="extra">Extra</div>
    </main>
  );
};

describe('useScrollReveal — sections rise into view as the guest scrolls (TDD)', () => {
  afterEach(() => {
    delete (window as { IntersectionObserver?: unknown }).IntersectionObserver;
    vi.restoreAllMocks();
  });

  it('shows everything at once when IntersectionObserver is unavailable, leaving the hero alone', () => {
    const { getByTestId } = render(<Page />);
    expect(getByTestId('story')).toHaveClass('reveal-in');
    expect(getByTestId('extra')).toHaveClass('reveal-in');
    expect(getByTestId('hero')).not.toHaveClass('reveal-in');
  });

  it('marks sections pending and reveals each one when it enters the viewport', () => {
    let trigger: (entries: Partial<IntersectionObserverEntry>[]) => void = () => {};
    const observe = vi.fn();
    const unobserve = vi.fn();
    const disconnect = vi.fn();
    class FakeObserver {
      constructor(
        cb: (entries: Partial<IntersectionObserverEntry>[]) => void,
        options: IntersectionObserverInit
      ) {
        trigger = cb;
        // Sections taller than several screens must reveal as soon as they appear.
        expect(options.threshold).toBe(0);
      }
      observe = observe;
      unobserve = unobserve;
      disconnect = disconnect;
    }
    (window as unknown as { IntersectionObserver: unknown }).IntersectionObserver = FakeObserver;

    const { getByTestId, unmount } = render(<Page />);
    const story = getByTestId('story');
    const extra = getByTestId('extra');
    expect(story).toHaveClass('reveal-pending');
    expect(observe).toHaveBeenCalledTimes(2);

    trigger([
      { isIntersecting: true, target: story },
      { isIntersecting: false, target: extra },
    ]);
    expect(story).toHaveClass('reveal-in');
    expect(extra).not.toHaveClass('reveal-in');
    expect(unobserve).toHaveBeenCalledWith(story);

    unmount();
    expect(disconnect).toHaveBeenCalled();
  });
});
