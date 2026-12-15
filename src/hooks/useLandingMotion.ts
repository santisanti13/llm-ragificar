import { useEffect, useLayoutEffect, type RefObject } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import anime from 'animejs';

gsap.registerPlugin(ScrollTrigger);

export function useLandingMotion(
  rootRef: RefObject<HTMLDivElement>,
  progressRef: RefObject<HTMLDivElement>,
  onFlowStepChange: (step: number) => void,
  enabled: boolean,
) {
  useLayoutEffect(() => {
    const root = rootRef.current;
    if (!root || !enabled) return;

    const media = gsap.matchMedia();
    const context = gsap.context(() => {
      media.add('(prefers-reduced-motion: no-preference)', () => {
        const hero = gsap.timeline({ defaults: { ease: 'power3.out' } });
        hero
          .fromTo('[data-hero-badge]', { opacity: 0, y: 14 }, { opacity: 1, y: 0, duration: 0.6 })
          .fromTo('[data-hero-line]', { yPercent: 110 }, { yPercent: 0, duration: 1, stagger: 0.12 }, '-=0.25')
          .fromTo('[data-hero-copy]', { opacity: 0, y: 22 }, { opacity: 1, y: 0, duration: 0.75 }, '-=0.55')
          .fromTo('[data-hero-actions]', { opacity: 0, y: 18 }, { opacity: 1, y: 0, duration: 0.65 }, '-=0.45')
          .fromTo('[data-hero-scene]', { opacity: 0, y: 45, scale: 0.975 }, { opacity: 1, y: 0, scale: 1, duration: 1 }, '-=0.35');

        if (progressRef.current) {
          gsap.fromTo(progressRef.current, { scaleX: 0 }, {
            scaleX: 1,
            ease: 'none',
            scrollTrigger: { start: 0, end: 'max', scrub: 0.25 },
          });
        }

        gsap.utils.toArray<HTMLElement>('[data-reveal]').forEach((element) => {
          gsap.fromTo(element, { opacity: 0, y: 38 }, {
            opacity: 1,
            y: 0,
            duration: 0.85,
            ease: 'power3.out',
            scrollTrigger: { trigger: element, start: 'top 88%', once: true },
          });
        });

        gsap.utils.toArray<HTMLElement>('[data-reveal-group]').forEach((group) => {
          gsap.fromTo(group.children, { opacity: 0, y: 30 }, {
            opacity: 1,
            y: 0,
            duration: 0.7,
            stagger: 0.09,
            ease: 'power3.out',
            scrollTrigger: { trigger: group, start: 'top 86%', once: true },
          });
        });

        gsap.utils.toArray<HTMLElement>('[data-flow-step]').forEach((element, index) => {
          ScrollTrigger.create({
            trigger: element,
            start: 'top 40%',
            end: 'bottom 40%',
            onEnter: () => onFlowStepChange(index),
            onEnterBack: () => onFlowStepChange(index),
          });
        });

        gsap.to('[data-footer-cta]', {
          backgroundPosition: '100% 50%',
          ease: 'none',
          scrollTrigger: { trigger: '[data-footer-cta]', start: 'top bottom', end: 'bottom top', scrub: 1 },
        });
      });
    }, root);

    const refreshTimer = window.setTimeout(() => ScrollTrigger.refresh(), 150);
    return () => {
      window.clearTimeout(refreshTimer);
      media.revert();
      context.revert();
    };
  }, [enabled, onFlowStepChange, progressRef, rootRef]);

  useEffect(() => {
    const root = rootRef.current;
    if (!root || !enabled || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const cleanups: Array<() => void> = [];
    const finePointer = window.matchMedia('(pointer: fine)').matches;

    root.querySelectorAll<HTMLElement>('[data-motion-card]').forEach((card) => {
      const enter = () => anime({ targets: card, translateY: -6, duration: 260, easing: 'easeOutQuad' });
      const leave = () => anime({ targets: card, translateY: 0, duration: 350, easing: 'easeOutQuad' });
      card.addEventListener('pointerenter', enter);
      card.addEventListener('pointerleave', leave);
      cleanups.push(() => {
        card.removeEventListener('pointerenter', enter);
        card.removeEventListener('pointerleave', leave);
        anime.remove(card);
      });
    });

    if (finePointer) {
      root.querySelectorAll<HTMLElement>('[data-magnetic]').forEach((button) => {
        const move = (event: PointerEvent) => {
          const bounds = button.getBoundingClientRect();
          anime({
            targets: button,
            translateX: (event.clientX - bounds.left - bounds.width / 2) * 0.08,
            translateY: (event.clientY - bounds.top - bounds.height / 2) * 0.12,
            duration: 180,
            easing: 'easeOutQuad',
          });
        };
        const leave = () => anime({ targets: button, translateX: 0, translateY: 0, duration: 400, easing: 'easeOutElastic(1, .5)' });
        button.addEventListener('pointermove', move);
        button.addEventListener('pointerleave', leave);
        cleanups.push(() => {
          button.removeEventListener('pointermove', move);
          button.removeEventListener('pointerleave', leave);
          anime.remove(button);
        });
      });
    }

    return () => cleanups.forEach((cleanup) => cleanup());
  }, [enabled, rootRef]);
}
