import {
  useEffect,
  useRef,
  useState,
  type ButtonHTMLAttributes,
  type MouseEvent,
  type ReactNode,
} from 'react';
import {
  AnimatePresence,
  motion,
  useMotionValue,
  useReducedMotion,
  useSpring,
} from 'framer-motion';

interface Ripple {
  id: number;
  x: number;
  y: number;
}

interface RippleButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  children: ReactNode;
  variant?: 'primary' | 'secondary' | 'ghost';
  size?: 'sm' | 'md' | 'lg';
}

export function RippleButton({
  children,
  variant = 'primary',
  size = 'md',
  className = '',
  onClick,
  ...props
}: RippleButtonProps) {
  const [ripples, setRipples] = useState<Ripple[]>([]);
  const nextId = useRef(1);
  const prefersReduced = useReducedMotion();

  const handleClick = (e: MouseEvent<HTMLButtonElement>) => {
    if (!prefersReduced) {
      const rect = e.currentTarget.getBoundingClientRect();
      const id = nextId.current++;
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      setRipples((prev) => [...prev.slice(-3), { id, x, y }]);
      window.setTimeout(() => {
        setRipples((prev) => prev.filter((r) => r.id !== id));
      }, 700);
    }
    onClick?.(e);
  };

  const base =
    'relative inline-flex items-center justify-center gap-2 overflow-hidden rounded-full font-semibold whitespace-nowrap shrink-0 transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-300 focus-visible:ring-offset-2 focus-visible:ring-offset-[#06152D] cursor-pointer active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed';

  const variants = {
    primary:
      'bg-[#F97316] text-white hover:bg-[#FB923C] shadow-[0_8px_28px_rgba(249,115,22,0.32)]',
    secondary:
      'bg-white/10 text-white border border-white/25 hover:bg-white/18 backdrop-blur-md',
    ghost: 'bg-transparent text-sky-100 hover:bg-white/10',
  };

  const sizes = {
    sm: 'px-4 py-2 text-xs min-h-[38px]',
    md: 'px-6 py-3 text-sm min-h-[44px]',
    lg: 'px-8 py-3.5 text-base min-h-[48px]',
  };

  return (
    <button
      onClick={handleClick}
      className={`${base} ${variants[variant]} ${sizes[size]} ${className}`}
      {...props}
    >
      <span className="relative z-10 inline-flex items-center gap-2">{children}</span>
      {ripples.map((r) => (
        <span
          key={r.id}
          aria-hidden="true"
          className="pointer-events-none absolute z-0 h-14 w-14 rounded-full bg-white/45 ripple-drop"
          style={{ left: r.x, top: r.y }}
        />
      ))}
    </button>
  );
}

export function SurfacingHeading({
  children,
  as = 'h2',
  className = '',
  delay = 0,
}: {
  children: ReactNode;
  as?: 'h1' | 'h2' | 'h3';
  className?: string;
  delay?: number;
}) {
  const prefersReduced = useReducedMotion();
  const MotionTag = motion[as];

  if (prefersReduced) {
    const Tag = as;
    return <Tag className={`headline-balance ${className}`}>{children}</Tag>;
  }

  return (
    <MotionTag
      initial={{ opacity: 0, y: 22, filter: 'blur(8px)' }}
      whileInView={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
      viewport={{ once: true, amount: 0.25 }}
      transition={{ duration: 0.72, delay, ease: [0.16, 1, 0.3, 1] }}
      className={`headline-balance ${className}`}
    >
      {children}
    </MotionTag>
  );
}

export function PoolCursor() {
  const prefersReduced = useReducedMotion();
  const [enabled, setEnabled] = useState(false);
  const [hovering, setHovering] = useState(false);
  const [visible, setVisible] = useState(false);

  const cursorX = useMotionValue(-100);
  const cursorY = useMotionValue(-100);
  const springX = useSpring(cursorX, { stiffness: 280, damping: 28, mass: 0.45 });
  const springY = useSpring(cursorY, { stiffness: 280, damping: 28, mass: 0.45 });

  useEffect(() => {
    if (prefersReduced) return;
    const mq = window.matchMedia('(pointer: fine)');
    setEnabled(mq.matches);
    if (!mq.matches) return;

    const onMove = (e: PointerEvent) => {
      cursorX.set(e.clientX);
      cursorY.set(e.clientY);
      setVisible(true);
      const target = e.target as HTMLElement | null;
      const interactive = target?.closest('a, button, input, textarea, select, [role="button"]');
      setHovering(Boolean(interactive));
    };

    const onLeave = () => setVisible(false);

    window.addEventListener('pointermove', onMove, { passive: true });
    document.addEventListener('mouseleave', onLeave);
    return () => {
      window.removeEventListener('pointermove', onMove);
      document.removeEventListener('mouseleave', onLeave);
    };
  }, [prefersReduced, cursorX, cursorY]);

  if (!enabled || prefersReduced) return null;

  return (
    <motion.div
      aria-hidden="true"
      className="pointer-events-none fixed left-0 top-0 z-[90] rounded-full border transition-colors duration-200"
      style={{
        x: springX,
        y: springY,
        translateX: '-50%',
        translateY: '-50%',
        opacity: visible ? 1 : 0,
      }}
      animate={{
        width: hovering ? 46 : 26,
        height: hovering ? 46 : 26,
        borderColor: hovering ? 'rgba(249,115,22,0.85)' : 'rgba(56,189,248,0.55)',
        backgroundColor: hovering ? 'rgba(56,189,248,0.12)' : 'rgba(56,189,248,0)',
      }}
      transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
    />
  );
}

export function PoolPreloader({
  logoUrl,
  cafeName,
  onDone,
}: {
  logoUrl: string;
  cafeName: string;
  onDone: () => void;
}) {
  const prefersReduced = useReducedMotion();
  const [show, setShow] = useState(!prefersReduced);

  useEffect(() => {
    if (prefersReduced) {
      onDone();
      return;
    }
    const timer = window.setTimeout(() => {
      setShow(false);
    }, 1050);
    return () => window.clearTimeout(timer);
  }, [prefersReduced, onDone]);

  return (
    <AnimatePresence onExitComplete={onDone}>
      {show && (
        <motion.div
          key="pool-preloader"
          initial={{ opacity: 1 }}
          exit={{ y: '-100%', opacity: 0.96 }}
          transition={{ duration: 0.65, ease: [0.76, 0, 0.24, 1] }}
          className="fixed inset-0 z-[100] flex flex-col items-center justify-center bg-[#06152D] pool-tiles"
          aria-label={`Loading ${cafeName}`}
        >
          <div className="pointer-events-none absolute inset-0 pool-caustics" />
          <div className="relative flex items-center justify-center">
            <span className="absolute h-28 w-28 rounded-full border border-sky-300/50 animate-water-ring" />
            <span
              className="absolute h-28 w-28 rounded-full border border-orange-400/45 animate-water-ring"
              style={{ animationDelay: '0.6s' }}
            />
            <motion.div
              animate={{ y: [0, -8, 0] }}
              transition={{ duration: 1.8, repeat: Infinity, ease: 'easeInOut' }}
              className="relative h-24 w-24 rounded-full overflow-hidden ring-2 ring-orange-400/80 shadow-[0_12px_40px_rgba(249,115,22,0.3)] bg-white"
            >
              <img
                src={logoUrl}
                alt={cafeName}
                className="h-full w-full object-cover scale-105"
                referrerPolicy="no-referrer"
              />
            </motion.div>
          </div>
          <p className="relative mt-6 font-display text-lg font-bold tracking-tight text-white">
            {cafeName}
          </p>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
