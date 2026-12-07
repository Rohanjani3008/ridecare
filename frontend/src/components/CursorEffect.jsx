import { useEffect, useRef, useState } from 'react';

const INTERACTIVE_SELECTOR = 'button:not(:disabled), a[href], [data-hover-card]';

const isExcludedTarget = (el) => {
  if (!el) return true;
  if (el.closest('[data-no-hover-fx]')) return true;
  if (el.matches('button:disabled')) return true;
  if ([...el.classList].some((cls) => cls.startsWith('hover:scale') || cls.startsWith('group-hover:scale'))) {
    return true;
  }
  if (el.tagName === 'A' && window.getComputedStyle(el).display === 'inline') {
    return true;
  }
  return false;
};

const CursorEffect = () => {
  const glowRef = useRef(null);
  const [enabled, setEnabled] = useState(false);

  useEffect(() => {
    const hoverNoneMql = window.matchMedia('(hover: none)');
    const reducedMotionMql = window.matchMedia('(prefers-reduced-motion: reduce)');

    const syncEnabled = () => {
      setEnabled(!hoverNoneMql.matches && !reducedMotionMql.matches);
    };

    syncEnabled();
    hoverNoneMql.addEventListener('change', syncEnabled);
    reducedMotionMql.addEventListener('change', syncEnabled);

    return () => {
      hoverNoneMql.removeEventListener('change', syncEnabled);
      reducedMotionMql.removeEventListener('change', syncEnabled);
    };
  }, []);

  useEffect(() => {
    if (!enabled) return;

    const glowEl = glowRef.current;
    if (!glowEl) return;

    let rafId = null;
    let targetX = -999;
    let targetY = -999;
    let currentX = -999;
    let currentY = -999;
    let hasMoved = false;
    let activeTarget = null;

    const animate = () => {
      currentX += (targetX - currentX) * 0.16;
      currentY += (targetY - currentY) * 0.16;

      glowEl.style.transform = `translate3d(${currentX - 150}px, ${currentY - 150}px, 0)`;
      rafId = window.requestAnimationFrame(animate);
    };

    const handleMouseMove = (e) => {
      targetX = e.clientX;
      targetY = e.clientY;
      if (!hasMoved) {
        currentX = targetX;
        currentY = targetY;
        hasMoved = true;
        glowEl.classList.add('cursor-glow--visible');
      }
    };

    const handleMouseOver = (e) => {
      const candidate = e.target?.closest?.(INTERACTIVE_SELECTOR);
      if (!candidate || isExcludedTarget(candidate)) {
        if (activeTarget) {
          activeTarget.classList.remove('cursor-hover-active');
          activeTarget = null;
          glowEl.classList.remove('cursor-glow--active');
        }
        return;
      }

      if (candidate !== activeTarget) {
        if (activeTarget) {
          activeTarget.classList.remove('cursor-hover-active');
        }
        activeTarget = candidate;
        activeTarget.classList.add('cursor-hover-active');
        glowEl.classList.add('cursor-glow--active');
      }
    };

    const handleMouseOut = (e) => {
      if (!activeTarget) return;
      const related = e.relatedTarget;
      if (!related || !activeTarget.contains(related)) {
        activeTarget.classList.remove('cursor-hover-active');
        activeTarget = null;
        glowEl.classList.remove('cursor-glow--active');
      }
    };

    const handlePointerDown = (e) => {
      if (e.button !== 0) return;
      const ripple = document.createElement('span');
      ripple.className = 'cursor-ripple';
      ripple.style.left = `${e.clientX}px`;
      ripple.style.top = `${e.clientY}px`;
      document.body.appendChild(ripple);

      const cleanup = () => ripple.remove();
      ripple.addEventListener('animationend', cleanup, { once: true });
      window.setTimeout(cleanup, 600);
    };

    rafId = window.requestAnimationFrame(animate);
    document.addEventListener('mousemove', handleMouseMove, { passive: true });
    document.addEventListener('mouseover', handleMouseOver, { passive: true });
    document.addEventListener('mouseout', handleMouseOut, { passive: true });
    document.addEventListener('pointerdown', handlePointerDown, { passive: true });

    return () => {
      if (rafId !== null) window.cancelAnimationFrame(rafId);
      if (activeTarget) activeTarget.classList.remove('cursor-hover-active');
      document.removeEventListener('mousemove', handleMouseMove);
      document.removeEventListener('mouseover', handleMouseOver);
      document.removeEventListener('mouseout', handleMouseOut);
      document.removeEventListener('pointerdown', handlePointerDown);
    };
  }, [enabled]);

  if (!enabled) return null;

  return <div ref={glowRef} className="cursor-glow" aria-hidden="true" />;
};

export default CursorEffect;
