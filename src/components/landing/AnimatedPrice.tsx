import { useEffect, useRef } from 'react';
import anime from 'animejs';

export default function AnimatedPrice({ value }: { value: string }) {
  const valueRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    if (!valueRef.current || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    anime({
      targets: valueRef.current,
      translateY: [10, 0],
      opacity: [0, 1],
      duration: 420,
      easing: 'easeOutExpo',
    });
  }, [value]);

  return <span ref={valueRef} className="price-value inline-block text-3xl font-bold">{value}</span>;
}
