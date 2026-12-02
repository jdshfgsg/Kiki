import React, { useState, useEffect, useRef } from 'react';
import {
  motion,
  useScroll,
  useTransform,
  useSpring,
  useMotionValue,
  useReducedMotion,
  AnimatePresence,
} from 'framer-motion';
import { Play, X } from 'lucide-react';

const PROJECTS = [
  {
    id: 'pacco',
    role: 'Project Management',
    title: 'PACCO',
    artist: 'Double Zuksh ft. Mohamed Ramadan x Sacky',
    youtubeId: 'KfyoMKS7zEE',
    isArabic: false,
  },
  {
    id: 'madina',
    role: 'Project Management',
    title: 'MADINA',
    artist: 'Double Zuksh',
    youtubeId: 'RoKMbh1v-EU',
    isArabic: false,
  },
  {
    id: 'gerena',
    role: 'Executive Producer',
    title: 'GERENA',
    artist: 'ziyou',
    youtubeId: 'LojtRdUx3Rw',
    isArabic: false,
  },
  {
    id: 'mesh-faker',
    role: 'Producer',
    title: 'مش فاكر (Mesh Faker)',
    artist: 'Youmna Dwedar',
    youtubeId: 'J5JVz3u8oEI',
    isArabic: true,
  },
];

/* -------------------------------------------------------------------------- */
/*  Film Grain Overlay                                                        */
/* -------------------------------------------------------------------------- */
function FilmGrain() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-40 opacity-[0.045] mix-blend-overlay"
      style={{
        backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E")`,
      }}
    />
  );
}

/* -------------------------------------------------------------------------- */
/*  Custom Desktop Cursor                                                     */
/* -------------------------------------------------------------------------- */
function CustomCursor({ cursorMode }) {
  const prefersReducedMotion = useReducedMotion();
  const [enabled, setEnabled] = useState(false);
  const mouseX = useMotionValue(-100);
  const mouseY = useMotionValue(-100);
  const smoothX = useSpring(mouseX, { stiffness: 420, damping: 32, mass: 0.4 });
  const smoothY = useSpring(mouseY, { stiffness: 420, damping: 32, mass: 0.4 });

  useEffect(() => {
    const mq = window.matchMedia('(pointer: fine)');
    setEnabled(mq.matches);
    const onChange = (e) => setEnabled(e.matches);
    mq.addEventListener?.('change', onChange);

    const onMove = (e) => {
      mouseX.set(e.clientX);
      mouseY.set(e.clientY);
    };
    window.addEventListener('pointermove', onMove, { passive: true });
    return () => {
      mq.removeEventListener?.('change', onChange);
      window.removeEventListener('pointermove', onMove);
    };
  }, [mouseX, mouseY]);

  if (!enabled || prefersReducedMotion) return null;

  const isPlay = cursorMode === 'play';
  const isPointer = cursorMode === 'pointer';
  const size = isPlay ? 76 : isPointer ? 34 : 16;

  return (
    <motion.div
      aria-hidden="true"
      className="pointer-events-none fixed top-0 left-0 z-50 flex items-center justify-center rounded-full"
      style={{
        x: smoothX,
        y: smoothY,
        translateX: '-50%',
        translateY: '-50%',
      }}
      animate={{
        width: size,
        height: size,
        backgroundColor: isPlay ? '#ff5a1f' : isPointer ? 'rgba(255, 90, 31, 0.22)' : '#ff5a1f',
        borderWidth: isPointer ? 1.5 : 0,
        borderColor: '#ff5a1f',
      }}
      transition={{ type: 'spring', stiffness: 360, damping: 28 }}
    >
      <AnimatePresence>
        {isPlay && (
          <motion.span
            initial={{ opacity: 0, scale: 0.6 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.6 }}
            className="text-[11px] font-bold tracking-[0.2em] text-[#0b0907]"
          >
            PLAY
          </motion.span>
        )}
      </AnimatePresence>
    </motion.div>
  );
}

/* -------------------------------------------------------------------------- */
/*  Touch Ripple Layer                                                        */
/* -------------------------------------------------------------------------- */
function TouchRipples() {
  const prefersReducedMotion = useReducedMotion();
  const [ripples, setRipples] = useState([]);

  useEffect(() => {
    if (prefersReducedMotion) return;
    const onPointerDown = (e) => {
      if (e.pointerType !== 'touch') return;
      const id = Date.now() + Math.random();
      setRipples((prev) => [...prev.slice(-4), { id, x: e.clientX, y: e.clientY }]);
      setTimeout(() => {
        setRipples((prev) => prev.filter((r) => r.id !== id));
      }, 650);
    };
    window.addEventListener('pointerdown', onPointerDown, { passive: true });
    return () => window.removeEventListener('pointerdown', onPointerDown);
  }, [prefersReducedMotion]);

  if (prefersReducedMotion) return null;

  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-50 overflow-hidden">
      <AnimatePresence>
        {ripples.map((r) => (
          <motion.span
            key={r.id}
            initial={{ opacity: 0.55, scale: 0.15 }}
            animate={{ opacity: 0, scale: 2.4 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
            style={{
              left: r.x,
              top: r.y,
              translateX: '-50%',
              translateY: '-50%',
            }}
            className="fixed h-14 w-14 rounded-full border border-[#ff5a1f]/70 bg-[#ff5a1f]/15"
          />
        ))}
      </AnimatePresence>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/*  Magnetic Hero Letter                                                      */
/* -------------------------------------------------------------------------- */
function MagneticLetter({ char, index, pointerX, pointerY, reduced }) {
  const ref = useRef(null);
  const dx = useMotionValue(0);
  const dy = useMotionValue(0);
  const smoothDx = useSpring(dx, { stiffness: 180, damping: 18, mass: 0.4 });
  const smoothDy = useSpring(dy, { stiffness: 180, damping: 18, mass: 0.4 });

  useEffect(() => {
    if (reduced) return;
    const unsubX = pointerX.on('change', updateOffset);
    const unsubY = pointerY.on('change', updateOffset);

    function updateOffset() {
      const el = ref.current;
      if (!el) return;
      const px = pointerX.get();
      const py = pointerY.get();
      if (px < 0 || py < 0) {
        dx.set(0);
        dy.set(0);
        return;
      }
      const rect = el.getBoundingClientRect();
      const cx = rect.left + rect.width / 2;
      const cy = rect.top + rect.height / 2;
      const distX = px - cx;
      const distY = py - cy;
      const dist = Math.hypot(distX, distY);
      const radius = 160;
      if (dist < radius) {
        const pull = (1 - dist / radius) * 10;
        dx.set((distX / (dist || 1)) * pull);
        dy.set((distY / (dist || 1)) * pull);
      } else {
        dx.set(0);
        dy.set(0);
      }
    }

    return () => {
      unsubX();
      unsubY();
    };
  }, [pointerX, pointerY, dx, dy, reduced]);

  if (char === ' ') {
    return <span className="inline-block w-[0.26em]">&nbsp;</span>;
  }

  return (
    <span className="inline-block overflow-hidden align-bottom">
      <motion.span
        ref={ref}
        style={reduced ? undefined : { x: smoothDx, y: smoothDy }}
        initial={reduced ? { opacity: 0 } : { y: '115%', opacity: 0 }}
        animate={reduced ? { opacity: 1 } : { y: '0%', opacity: 1 }}
        transition={{
          duration: 0.72,
          delay: 0.12 + index * 0.04,
          ease: [0.16, 1, 0.3, 1],
        }}
        className="inline-block will-change-transform"
      >
        {char}
      </motion.span>
    </span>
  );
}

/* -------------------------------------------------------------------------- */
/*  Mini Karim Figurine SVG                                                   */
/* -------------------------------------------------------------------------- */
function KarimFigurineSVG({ mode = 'idle', reduced = false }) {
  const isSliding = mode === 'sliding';
  const isPointing = mode === 'pointing';

  return (
    <svg
      width="35"
      height="58"
      viewBox="0 0 56 78"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className="overflow-visible drop-shadow-[0_6px_14px_rgba(0,0,0,0.65)]"
    >
      {/* Speed sparks while sliding */}
      {isSliding && !reduced && (
        <motion.g
          initial={{ opacity: 0 }}
          animate={{ opacity: [0.35, 1, 0.35], x: [0, 3, 0] }}
          transition={{ duration: 0.38, repeat: Infinity, ease: 'easeInOut' }}
        >
          <line x1="40" y1="71" x2="54" y2="66" stroke="#ff5a1f" strokeWidth="2" strokeLinecap="round" />
          <line x1="43" y1="75" x2="52" y2="73" stroke="#ff5a1f" strokeWidth="1.4" strokeLinecap="round" opacity="0.7" />
          <circle cx="51" cy="63" r="1.5" fill="#ff5a1f" />
        </motion.g>
      )}

      {/* Ground glow shadow */}
      <ellipse cx="28" cy="75" rx="14" ry="2.5" fill="#ff5a1f" opacity={isSliding ? 0.35 : 0.22} />

      {/* Legs */}
      <rect x="20" y="54" width="6" height="14" rx="3" fill="#1b1714" />
      <rect x="30" y="54" width="6" height="14" rx="3" fill="#1b1714" />

      {/* Molten-orange sneakers */}
      <path d="M16 68C16 65.8 17.8 64 20 64H26.5C27.3 64 28 64.7 28 65.5V70.5C28 71.3 27.3 72 26.5 72H18C16.9 72 16 71.1 16 70V68Z" fill="#ff5a1f" />
      <rect x="16.5" y="70.2" width="11" height="1.8" rx="0.9" fill="#f2ede4" />

      <path d="M29 65.5C29 64.7 29.7 64 30.5 64H37C39.2 64 41 65.8 41 68V70C41 71.1 40.1 72 39 72H30.5C29.7 72 29 71.3 29 70.5V65.5Z" fill="#ff5a1f" />
      <rect x="29.5" y="70.2" width="11" height="1.8" rx="0.9" fill="#f2ede4" />

      {/* Hoodie Torso */}
      <rect x="15" y="31" width="26" height="26" rx="9" fill="#1f1b18" stroke="#342d27" strokeWidth="1.2" />
      {/* Hoodie strings */}
      <line x1="25" y1="36" x2="25" y2="44" stroke="#f2ede4" strokeWidth="1.3" strokeLinecap="round" opacity="0.7" />
      <line x1="31" y1="36" x2="31" y2="44" stroke="#f2ede4" strokeWidth="1.3" strokeLinecap="round" opacity="0.7" />

      {/* Orange headphones resting around neck */}
      <path d="M19 32C21.5 35.5 34.5 35.5 37 32" stroke="#ff5a1f" strokeWidth="2.4" strokeLinecap="round" />
      <rect x="16.5" y="30.5" width="4.2" height="6.2" rx="2" fill="#ff5a1f" />
      <rect x="35.3" y="30.5" width="4.2" height="6.2" rx="2" fill="#ff5a1f" />

      {/* Left Arm — points left toward NEXT STORY pill when in pointing mode */}
      {isPointing ? (
        <motion.g
          animate={reduced ? undefined : { x: [0, -3.5, 0] }}
          transition={{ duration: 1.1, repeat: Infinity, ease: 'easeInOut' }}
        >
          <path
            d="M16 37L3 37"
            stroke="#1f1b18"
            strokeWidth="5.5"
            strokeLinecap="round"
          />
          <path
            d="M16 37L3 37"
            stroke="#342d27"
            strokeWidth="1.1"
            strokeLinecap="round"
          />
          {/* Hand / pointing finger */}
          <circle cx="1.5" cy="37" r="2.6" fill="#d8a882" />
          <line x1="1" y1="37" x2="-4.5" y2="37" stroke="#d8a882" strokeWidth="2.1" strokeLinecap="round" />
          {/* Pulsing molten-orange attention spark at fingertip */}
          {!reduced && (
            <motion.circle
              cx="-8.5"
              cy="37"
              r="3"
              fill="#ff5a1f"
              animate={{ scale: [0.7, 1.35, 0.7], opacity: [0.45, 1, 0.45] }}
              transition={{ duration: 1.1, repeat: Infinity, ease: 'easeInOut' }}
            />
          )}
        </motion.g>
      ) : (
        <path
          d={isSliding ? 'M16 36L10 44' : 'M16 36L13 48'}
          stroke="#1f1b18"
          strokeWidth="5"
          strokeLinecap="round"
        />
      )}

      {/* Right Arm */}
      <path
        d={isSliding ? 'M40 36L46 43' : 'M40 36L43 48'}
        stroke="#1f1b18"
        strokeWidth="5"
        strokeLinecap="round"
      />

      {/* Head */}
      <circle cx="28" cy="18" r="11.5" fill="#d8a882" />
      {/* Short dark hair */}
      <path
        d="M16.5 16.5C16.5 9.8 21.5 6 28 6C34.5 6 39.5 9.8 39.5 16.5C38.5 12.8 34.2 10.5 28 10.5C21.8 10.5 17.5 12.8 16.5 16.5Z"
        fill="#14110f"
      />
      {/* Light stubble / smile */}
      <path d="M24.8 24.4C26.5 25.8 29.5 25.8 31.2 24.4" stroke="#2c221b" strokeWidth="1.4" strokeLinecap="round" />

      {/* Sunglasses */}
      <rect x="18.2" y="15.2" width="8.6" height="5.2" rx="1.8" fill="#0b0907" />
      <rect x="29.2" y="15.2" width="8.6" height="5.2" rx="1.8" fill="#0b0907" />
      <line x1="26.8" y1="17.3" x2="29.2" y2="17.3" stroke="#0b0907" strokeWidth="1.6" />
      {/* Subtle sunglasses lens glint */}
      <line x1="20" y1="16.5" x2="22.4" y2="19.1" stroke="#f2ede4" strokeWidth="0.9" opacity="0.45" strokeLinecap="round" />
      <line x1="31" y1="16.5" x2="33.4" y2="19.1" stroke="#f2ede4" strokeWidth="0.9" opacity="0.45" strokeLinecap="round" />
    </svg>
  );
}

/* -------------------------------------------------------------------------- */
/*  Speech Bubble ("Only half the story. Go all the way down.")               */
/* -------------------------------------------------------------------------- */
function KarimSpeechBubble({ visible, reduced }) {
  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          initial={reduced ? { opacity: 0 } : { opacity: 0, scale: 0.85, x: -6 }}
          animate={reduced ? { opacity: 1 } : { opacity: 1, scale: 1, x: 0 }}
          exit={reduced ? { opacity: 0 } : { opacity: 0, scale: 0.88, y: -4 }}
          transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
          className="pointer-events-none absolute left-[54px] top-[-6px] z-30 w-[116px] md:left-[60px] md:w-[148px]"
        >
          <div className="relative rounded-xl border border-[#ff5a1f]/45 bg-[#16120f]/95 px-2.5 py-1.5 shadow-[0_8px_24px_rgba(0,0,0,0.6)] backdrop-blur-sm">
            {/* Small comic tail */}
            <span
              aria-hidden="true"
              className="absolute -left-[5px] top-[15px] h-2.5 w-2.5 rotate-45 border-b border-l border-[#ff5a1f]/45 bg-[#16120f]"
            />
            <p className="relative text-[9.5px] leading-[1.35] font-medium text-[#f2ede4]/95 md:text-[11px]">
              Only half the story. Go all the way down.
            </p>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

/* -------------------------------------------------------------------------- */
/*  Continuous Scroll-Driven Karim Character (Idle -> Sliding -> Pointing)    */
/* -------------------------------------------------------------------------- */
function ContinuousKarimCharacter({ heroAnchorRef, endingAnchorRef }) {
  const prefersReducedMotion = useReducedMotion();
  const { scrollYProgress } = useScroll();
  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 170,
    damping: 26,
    mass: 0.45,
  });

  const [mode, setMode] = useState('idle');
  const [showBubble, setShowBubble] = useState(false);
  const [coords, setCoords] = useState({
    vw: 390,
    vh: 844,
    startX: 195,
    startY: 165,
    rightX: 356,
    endX: 280,
    endY: 700,
  });

  // Delay initial speech bubble slightly after page load
  useEffect(() => {
    const timer = setTimeout(() => {
      if (window.scrollY < 30) setShowBubble(true);
    }, 800);
    return () => clearTimeout(timer);
  }, []);

  // Measure viewport + hero & ending anchor positions
  useEffect(() => {
    function measure() {
      const vw = window.innerWidth;
      const vh = window.innerHeight;
      const heroRect = heroAnchorRef.current?.getBoundingClientRect();
      const endRect = endingAnchorRef.current?.getBoundingClientRect();

      const startX = heroRect ? heroRect.left + heroRect.width / 2 : vw / 2;
      const startY = heroRect ? heroRect.top + heroRect.height / 2 + window.scrollY : 175;
      const rightX = vw - (vw < 640 ? 28 : 44);
      const endX = endRect ? endRect.left + endRect.width / 2 : vw / 2 + 110;
      const endY = endRect ? endRect.top + endRect.height / 2 : vh * 0.72;

      setCoords({
        vw,
        vh,
        startX,
        startY: Math.min(Math.max(startY, 120), vh * 0.45),
        rightX,
        endX: Math.min(endX, vw - 30),
        endY: Math.min(Math.max(endY, vh * 0.45), vh - 70),
      });
    }

    measure();
    const raf = requestAnimationFrame(measure);
    window.addEventListener('resize', measure, { passive: true });
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', measure);
    };
  }, [heroAnchorRef, endingAnchorRef]);

  // Track mode transitions & speech bubble visibility
  useEffect(() => {
    const unsub = scrollYProgress.on('change', (v) => {
      if (window.scrollY > 30) {
        setShowBubble(false);
      } else {
        setShowBubble(true);
      }

      if (v <= 0.03) {
        setMode('idle');
      } else if (v >= 0.91) {
        setMode('pointing');
      } else {
        setMode('sliding');
      }
    });
    return () => unsub();
  }, [scrollYProgress]);

  // Re-measure ending Y when near bottom so alignment stays locked to NEXT STORY pill
  useEffect(() => {
    const onScroll = () => {
      if (!endingAnchorRef.current) return;
      const rect = endingAnchorRef.current.getBoundingClientRect();
      const vh = window.innerHeight;
      if (rect.top < vh && rect.bottom > 0) {
        setCoords((prev) => ({
          ...prev,
          endX: Math.min(rect.left + rect.width / 2, window.innerWidth - 30),
          endY: Math.min(Math.max(rect.top + rect.height / 2, 80), vh - 56),
        }));
      }
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, [endingAnchorRef]);

  const x = useTransform(
    smoothProgress,
    [0, 0.12, 0.86, 0.96, 1],
    [coords.startX, coords.rightX, coords.rightX, coords.endX, coords.endX]
  );

  const y = useTransform(
    smoothProgress,
    [0, 0.14, 0.86, 0.97, 1],
    [coords.startY, coords.vh * 0.24, coords.vh * 0.72, coords.endY, coords.endY]
  );

  const scale = useTransform(
    smoothProgress,
    [0, 0.12, 0.86, 0.96, 1],
    [1, 0.72, 0.72, 0.92, 0.92]
  );

  const rotate = useTransform(
    smoothProgress,
    [0, 0.08, 0.84, 0.94, 1],
    [0, -14, -14, 0, 0]
  );

  const railOpacity = useTransform(smoothProgress, [0.06, 0.14, 0.86, 0.94], [0, 0.45, 0.45, 0]);

  if (prefersReducedMotion) return null;

  return (
    <>
      {/* Subtle right-edge molten orange rail while sliding */}
      <motion.div
        aria-hidden="true"
        style={{ opacity: railOpacity, right: coords.vw < 640 ? 27 : 43 }}
        className="pointer-events-none fixed top-[18vh] bottom-[18vh] z-20 w-[1.5px] bg-gradient-to-b from-transparent via-[#ff5a1f] to-transparent"
      />

      {/* Single continuous character — opacity is ALWAYS 1 */}
      <motion.div
        aria-hidden="true"
        style={{
          x,
          y,
          scale,
          rotate,
          translateX: '-50%',
          translateY: '-50%',
        }}
        className="pointer-events-none fixed top-0 left-0 z-30 will-change-transform"
      >
        <div className="relative">
          <KarimSpeechBubble visible={showBubble && mode === 'idle'} reduced={prefersReducedMotion} />
          <motion.div
            animate={
              mode === 'idle'
                ? { y: [0, -3.5, 0] }
                : mode === 'pointing'
                ? { y: [0, -2, 0] }
                : { y: 0 }
            }
            transition={{ duration: 2.6, repeat: Infinity, ease: 'easeInOut' }}
          >
            <KarimFigurineSVG mode={mode} reduced={prefersReducedMotion} />
          </motion.div>
        </div>
      </motion.div>
    </>
  );
}

/* -------------------------------------------------------------------------- */
/*  3D Tilting Project Thumbnail                                              */
/* -------------------------------------------------------------------------- */
function ProjectThumbnail({ project, onOpen, setCursorMode, reduced }) {
  const cardRef = useRef(null);
  const [imgSrc, setImgSrc] = useState(
    `https://img.youtube.com/vi/${project.youtubeId}/maxresdefault.jpg`
  );

  const rotX = useMotionValue(0);
  const rotY = useMotionValue(0);
  const smoothRotX = useSpring(rotX, { stiffness: 220, damping: 22 });
  const smoothRotY = useSpring(rotY, { stiffness: 220, damping: 22 });

  const handlePointerMove = (e) => {
    if (reduced || e.pointerType !== 'mouse') return;
    const rect = cardRef.current?.getBoundingClientRect();
    if (!rect) return;
    const px = (e.clientX - rect.left) / rect.width - 0.5;
    const py = (e.clientY - rect.top) / rect.height - 0.5;
    rotY.set(px * 11);
    rotX.set(-py * 11);
  };

  const handlePointerLeave = () => {
    rotX.set(0);
    rotY.set(0);
    setCursorMode('default');
  };

  return (
    <motion.div
      ref={cardRef}
      onPointerMove={handlePointerMove}
      onPointerEnter={() => setCursorMode('play')}
      onPointerLeave={handlePointerLeave}
      onClick={() => onOpen(project)}
      role="button"
      tabIndex={0}
      aria-label={`Play ${project.title} by ${project.artist}`}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onOpen(project);
        }
      }}
      style={
        reduced
          ? undefined
          : {
              rotateX: smoothRotX,
              rotateY: smoothRotY,
              transformPerspective: 900,
              transformStyle: 'preserve-3d',
            }
      }
      initial={
        reduced
          ? { opacity: 0 }
          : { clipPath: 'inset(10% 0% 10% 0% round 14px)', opacity: 0.4 }
      }
      whileInView={
        reduced
          ? { opacity: 1 }
          : { clipPath: 'inset(0% 0% 0% 0% round 14px)', opacity: 1 }
      }
      viewport={{ once: true, amount: 0.25 }}
      transition={{ duration: 0.85, ease: [0.16, 1, 0.3, 1] }}
      className="group relative aspect-video w-full cursor-pointer overflow-hidden rounded-[14px] border border-[#f2ede4]/10 bg-[#14110e] shadow-[0_24px_60px_rgba(0,0,0,0.65)] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#ff5a1f]"
    >
      <img
        src={imgSrc}
        alt={`${project.title} — ${project.artist}`}
        loading="lazy"
        onError={() => {
          if (!imgSrc.includes('hqdefault')) {
            setImgSrc(`https://img.youtube.com/vi/${project.youtubeId}/hqdefault.jpg`);
          }
        }}
        className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.045]"
      />

      {/* Cinematic vignette */}
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0b0907]/75 via-transparent to-[#0b0907]/20 transition-opacity duration-500 group-hover:opacity-80" />

      {/* Mobile / Touch Play Badge */}
      <div className="absolute right-3.5 bottom-3.5 flex h-11 w-11 items-center justify-center rounded-full bg-[#ff5a1f] text-[#0b0907] shadow-[0_8px_24px_rgba(255,90,31,0.45)] transition-transform duration-300 group-hover:scale-110 md:right-5 md:bottom-5 md:h-12 md:w-12">
        <Play className="ml-0.5 h-4 w-4 fill-current md:h-5 md:w-5" />
      </div>
    </motion.div>
  );
}

/* -------------------------------------------------------------------------- */
/*  Scroll-Driven Project Section                                             */
/* -------------------------------------------------------------------------- */
function ProjectSection({ project, onOpen, setCursorMode, reduced }) {
  const sectionRef = useRef(null);
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start end', 'center center'],
  });

  const roleX = useTransform(scrollYProgress, [0, 1], reduced ? [0, 0] : [-16, 0]);
  const roleScale = useTransform(scrollYProgress, [0, 1], reduced ? [1, 1] : [0.96, 1]);
  const roleOpacity = useTransform(scrollYProgress, [0, 0.7], [0.25, 1]);
  const thumbY = useTransform(scrollYProgress, [0, 1], reduced ? [0, 0] : [26, 0]);

  return (
    <section
      ref={sectionRef}
      className="relative mx-auto w-full max-w-4xl px-5 py-14 pr-11 sm:px-8 sm:pr-16 md:py-20"
    >
      {/* Role in very large non-clipping type */}
      <motion.h2
        style={{ x: roleX, scale: roleScale, opacity: roleOpacity, transformOrigin: 'left center' }}
        className="font-['Space_Grotesk',sans-serif] text-[clamp(1.65rem,6.2vw,4.5rem)] leading-[1.03] font-bold tracking-[-0.03em] text-[#f2ede4] uppercase"
      >
        {project.role}
      </motion.h2>

      {/* Hairline divider */}
      <div className="my-4 h-px w-full bg-[#f2ede4]/12 md:my-5" />

      {/* Project Title & Artist */}
      <div className="mb-5 md:mb-7">
        <h3
          className={`text-xl font-bold tracking-tight text-[#f2ede4] md:text-2xl ${
            project.isArabic ? "font-['Cairo','Space_Grotesk',sans-serif]" : ''
          }`}
        >
          {project.title}
        </h3>
        <p className="mt-1 text-sm text-[#f2ede4]/60 md:text-base">{project.artist}</p>
      </div>

      {/* Video Thumbnail */}
      <motion.div style={{ y: thumbY }}>
        <ProjectThumbnail
          project={project}
          onOpen={onOpen}
          setCursorMode={setCursorMode}
          reduced={reduced}
        />
      </motion.div>
    </section>
  );
}

/* -------------------------------------------------------------------------- */
/*  Fullscreen Cinematic YouTube Modal                                        */
/* -------------------------------------------------------------------------- */
function VideoModal({ project, onClose }) {
  useEffect(() => {
    if (!project) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKey = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKey);
    };
  }, [project, onClose]);

  return (
    <AnimatePresence>
      {project && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.25 }}
          onClick={onClose}
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#0b0907]/95 p-4 backdrop-blur-md md:p-10"
        >
          <button
            type="button"
            onClick={onClose}
            aria-label="Close video"
            className="absolute top-4 right-4 z-10 flex h-11 w-11 items-center justify-center rounded-full border border-[#f2ede4]/20 bg-[#0b0907]/80 text-[#f2ede4] transition-colors hover:border-[#ff5a1f] hover:text-[#ff5a1f] md:top-6 md:right-6"
          >
            <X className="h-5 w-5" />
          </button>

          <motion.div
            initial={{ scale: 0.94, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.94, opacity: 0 }}
            transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-5xl"
          >
            <div className="aspect-video w-full overflow-hidden rounded-2xl border border-[#f2ede4]/15 bg-black shadow-[0_30px_90px_rgba(0,0,0,0.85)]">
              <iframe
                src={`https://www.youtube.com/embed/${project.youtubeId}?autoplay=1&rel=0&modestbranding=1`}
                title={project.title}
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; fullscreen"
                allowFullScreen
                className="h-full w-full border-0"
              />
            </div>
            <div className="mt-3 flex items-baseline justify-between gap-4 px-1">
              <p className="text-sm font-semibold text-[#f2ede4] md:text-base">{project.title}</p>
              <p className="text-xs text-[#f2ede4]/60 md:text-sm">{project.artist}</p>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

/* -------------------------------------------------------------------------- */
/*  Main App                                                                  */
/* -------------------------------------------------------------------------- */
export default function App() {
  const prefersReducedMotion = useReducedMotion();
  const [activeProject, setActiveProject] = useState(null);
  const [cursorMode, setCursorMode] = useState('default');

  const heroAnchorRef = useRef(null);
  const endingAnchorRef = useRef(null);

  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, { stiffness: 200, damping: 30, restDelta: 0.001 });

  const pointerX = useMotionValue(-1000);
  const pointerY = useMotionValue(-1000);

  const heroName = 'KARIM MAGDY';

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.65, ease: 'easeOut' }}
      onPointerMove={(e) => {
        pointerX.set(e.clientX);
        pointerY.set(e.clientY);
      }}
      onPointerLeave={() => {
        pointerX.set(-1000);
        pointerY.set(-1000);
      }}
      className="relative min-h-screen bg-[#0b0907] text-[#f2ede4] selection:bg-[#ff5a1f] selection:text-[#0b0907]"
    >
      {/* Thin molten-orange scroll progress line */}
      <motion.div
        aria-hidden="true"
        style={{ scaleX, transformOrigin: '0% 50%' }}
        className="fixed top-0 right-0 left-0 z-50 h-[2.5px] bg-[#ff5a1f]"
      />

      <FilmGrain />
      <CustomCursor cursorMode={cursorMode} />
      <TouchRipples />

      {/* Single continuous scroll-driven character */}
      <ContinuousKarimCharacter
        heroAnchorRef={heroAnchorRef}
        endingAnchorRef={endingAnchorRef}
      />

      {/* Ambient slow drifting light leak */}
      <div aria-hidden="true" className="pointer-events-none fixed inset-0 overflow-hidden">
        <motion.div
          animate={
            prefersReducedMotion
              ? undefined
              : {
                  x: ['-8%', '8%', '-4%'],
                  y: ['-6%', '5%', '-6%'],
                  opacity: [0.16, 0.26, 0.16],
                }
          }
          transition={{ duration: 16, repeat: Infinity, ease: 'easeInOut' }}
          className="absolute -top-32 left-1/2 h-[420px] w-[520px] -translate-x-1/2 rounded-full bg-[#ff5a1f] blur-[150px]"
        />
      </div>

      {/* HERO */}
      <header className="relative mx-auto flex max-w-5xl flex-col items-center justify-center px-4 pt-14 pb-8 md:pt-20 md:pb-12">
        <h1
          aria-label="Karim Magdy"
          className="relative z-10 whitespace-nowrap text-center font-['Syne','Space_Grotesk',sans-serif] text-[clamp(1.45rem,6.2vw,5.8rem)] leading-none font-extrabold tracking-[-0.03em] text-[#f2ede4]"
        >
          {heroName.split('').map((char, idx) => (
            <MagneticLetter
              key={idx}
              char={char}
              index={idx}
              pointerX={pointerX}
              pointerY={pointerY}
              reduced={prefersReducedMotion}
            />
          ))}
        </h1>

        {/* Character home anchor + glowing slide rail */}
        <div className="relative mt-6 flex h-[108px] w-full flex-col items-center justify-center md:mt-8 md:h-[120px]">
          <div ref={heroAnchorRef} className="h-16 w-14" />
          {/* Curved glowing orange slide ramp leading to right edge */}
          <svg
            aria-hidden="true"
            viewBox="0 0 360 56"
            fill="none"
            className="pointer-events-none absolute top-[54px] left-1/2 h-14 w-[92%] max-w-2xl -translate-x-1/2 overflow-visible"
          >
            <defs>
              <linearGradient id="slideGlow" x1="180" y1="6" x2="360" y2="52" gradientUnits="userSpaceOnUse">
                <stop stopColor="#ff5a1f" stopOpacity="0.95" />
                <stop offset="1" stopColor="#ff5a1f" stopOpacity="0.1" />
              </linearGradient>
            </defs>
            <path
              d="M 162 6 Q 235 12 356 52"
              stroke="url(#slideGlow)"
              strokeWidth="2"
              strokeLinecap="round"
            />
          </svg>
        </div>
      </header>

      {/* FOUR PROJECT SECTIONS */}
      <main className="relative z-10">
        {PROJECTS.map((project) => (
          <ProjectSection
            key={project.id}
            project={project}
            onOpen={setActiveProject}
            setCursorMode={setCursorMode}
            reduced={prefersReducedMotion}
          />
        ))}
      </main>

      {/* ENDING — Mysterious NEXT STORY Pill + Character Landing Anchor */}
      <footer className="relative z-10 flex min-h-[260px] flex-col items-center justify-center px-5 pt-10 pb-24 md:min-h-[300px] md:pb-28">
        <div className="relative flex items-center justify-center gap-5">
          <motion.a
            href="https://www.heavyweightmena.com/"
            target="_blank"
            rel="noopener noreferrer"
            onPointerEnter={() => setCursorMode('pointer')}
            onPointerLeave={() => setCursorMode('default')}
            animate={
              prefersReducedMotion
                ? undefined
                : {
                    x: [0, 0, -2.5, 2.5, -1.5, 1.5, 0, 0],
                    boxShadow: [
                      '0 0 18px rgba(255,90,31,0.22)',
                      '0 0 34px rgba(255,90,31,0.52)',
                      '0 0 18px rgba(255,90,31,0.22)',
                    ],
                  }
            }
            transition={{
              x: { duration: 4.2, repeat: Infinity, times: [0, 0.78, 0.82, 0.86, 0.9, 0.94, 0.98, 1] },
              boxShadow: { duration: 2.8, repeat: Infinity, ease: 'easeInOut' },
            }}
            whileHover={prefersReducedMotion ? undefined : { scale: 1.05 }}
            whileTap={prefersReducedMotion ? undefined : { scale: 0.97 }}
            className="relative inline-flex items-center justify-center rounded-full border border-[#ff5a1f]/75 bg-[#140e0a] px-7 py-3 text-xs font-bold tracking-[0.24em] text-[#f2ede4] uppercase transition-colors hover:bg-[#ff5a1f] hover:text-[#0b0907] md:px-8 md:py-3.5 md:text-sm"
          >
            NEXT STORY
          </motion.a>

          {/* Landing anchor right beside the pill where the continuous character stops and points */}
          <div ref={endingAnchorRef} className="h-16 w-14 shrink-0" />
        </div>
      </footer>

      {/* Fullscreen YouTube Modal */}
      <VideoModal project={activeProject} onClose={() => setActiveProject(null)} />
    </motion.div>
  );
}
