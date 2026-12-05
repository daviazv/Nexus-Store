'use client';

import { useScrollReveal } from '@/hooks/useScrollReveal';

interface ScrollRevealProps {
  children: React.ReactNode;
  className?: string;
  delay?: number;
  direction?: 'up' | 'down' | 'left' | 'right' | 'fade';
}

export default function ScrollReveal({
  children,
  className = '',
  delay = 0,
  direction = 'up',
}: ScrollRevealProps) {
  const { ref, isVisible } = useScrollReveal({ threshold: 0.1, once: true });

  const animations = {
    up: 'translate-y-10 opacity-0',
    down: '-translate-y-10 opacity-0',
    left: 'translate-x-10 opacity-0',
    right: '-translate-x-10 opacity-0',
    fade: 'opacity-0',
  };

  const visibleState = 'translate-y-0 translate-x-0 opacity-100';

  return (
    <div
      ref={ref as any}
      className={`transition-all duration-700 ease-out ${
        isVisible ? visibleState : animations[direction]
      } ${className}`}
      style={{ transitionDelay: `${delay}ms` }}
    >
      {children}
    </div>
  );
}
