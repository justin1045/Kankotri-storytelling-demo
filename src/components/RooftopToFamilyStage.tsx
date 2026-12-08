import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useScrollSequence } from '../hooks/useScrollSequence';
import { assetUrl, weddingData } from '../data/weddingData';

gsap.registerPlugin(ScrollTrigger);

interface RooftopToFamilyStageProps {
  frameCount: number;
  guestGreeting?: string | null;
  reducedMotion: boolean;
}

function clamp01(v: number): number {
  return v < 0 ? 0 : v > 1 ? 1 : v;
}

/**
 * SIGNATURE TRANSITION PROTOTYPE — Chapter 03 -> Chapter 04 Family Morph
 * Pinned GSAP ScrollTrigger sequence:
 * - [0.00..0.42] Saffron & forest-teal kites glide & braid above sunlit Surat Burma-teak eaves
 * - [0.42..0.74] Joined x=50% crimson-ivory string locks visually aligned while the wooden
 *                roofline rises upward and the cotton-rag Family Invitation Card emerges
 *                from behind the eaves, settling Meera (left) & Aarav (right) astride the thread
 * - [0.74..1.00] Uninterrupted reading hold before scrolling seamlessly down the center stitch
 */
export function RooftopToFamilyStage({
  frameCount,
  guestGreeting,
  reducedMotion,
}: RooftopToFamilyStageProps) {
  const stageRef = useRef<HTMLElement | null>(null);
  const rooftopLayerRef = useRef<HTMLDivElement | null>(null);
  const familyLayerRef = useRef<HTMLDivElement | null>(null);
  const kiteTitleRef = useRef<HTMLDivElement | null>(null);
  const anchorThreadRef = useRef<HTMLDivElement | null>(null);
  const namesLeftRef = useRef<HTMLDivElement | null>(null);
  const namesRightRef = useRef<HTMLDivElement | null>(null);
  const kiteLeftColRef = useRef<HTMLElement | null>(null);
  const kiteRightColRef = useRef<HTMLElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);


  const { setProgress, hasValidCanvasFrame } = useScrollSequence({
    seqName: 'ch03',
    frameCount,
    enabled: !reducedMotion,
    containerRef: stageRef,
    canvasRef,
    initialProgress: 0,
  });

  useEffect(() => {
    const el = stageRef.current;
    if (!el || reducedMotion) return;

    const applyStageState = (p: number, fastFlick: boolean) => {
      // Phase 1 [0.00..0.44]: kite sequence plays 0 -> 1
      const kiteProg = clamp01(p / 0.44);
      setProgress(kiteProg, fastFlick);

      // Kite chapter header exits smoothly [0.43..0.52] once roof lifts
      if (kiteTitleRef.current) {
        const titleOp = p <= 0.43 ? 1 : clamp01(1 - (p - 0.43) / 0.09);
        const titleY = p <= 0.43 ? 0 : -(p - 0.43) * 140;
        kiteTitleRef.current.style.opacity = titleOp.toFixed(3);
        kiteTitleRef.current.style.transform = `translate3d(0, ${titleY.toFixed(1)}px, 0)`;
      }

      // Phase 2 [0.44..0.74]: rooftop rises smoothly while joined center thread holds aligned
      const morphT = clamp01((p - 0.44) / 0.30);
      // Gentle easeOutCubic feel for tactile rise
      const easedMorph = 1 - Math.pow(1 - morphT, 2.2);

      if (rooftopLayerRef.current) {
        // Rise wooden roofline upward out of central card zone while fading gently late so card takes clean focus
        const roofY = -easedMorph * 71;
        const roofOp = morphT < 0.8 ? 1 : clamp01(1 - (morphT - 0.8) / 0.2) * 0.25 + 0.75;
        rooftopLayerRef.current.style.transform = `translate3d(0, ${roofY.toFixed(2)}%, 0)`;
        rooftopLayerRef.current.style.opacity = roofOp.toFixed(3);
      }

      const cardT = clamp01((p - 0.46) / 0.28);
      const cardEase = 1 - Math.pow(1 - cardT, 2.4);

      // Anchor thread locks visible seamlessly aligning with kite confluence using pure GPU transforms (0 layout reflow)
      if (anchorThreadRef.current) {
        const threadOp = p < 0.38 ? 0 : clamp01((p - 0.38) / 0.09);
        const topStartPct = 43 - easedMorph * 26;
        const dxPx = easedMorph * 3.2;
        // Fade out completely before family layer reaches full rest (since FamilyCard renders crisp split spine)
        const cardHandoffOp = cardT > 0.72 ? clamp01(1 - (cardT - 0.72) / 0.22) : 1;
        anchorThreadRef.current.style.opacity = (threadOp * cardHandoffOp).toFixed(3);
        anchorThreadRef.current.style.transform = `translate3d(calc(-50% + ${dxPx.toFixed(1)}px), ${topStartPct.toFixed(1)}%, 0)`;
      }

      // Emerging cotton Family Invitation rises from behind roofline [0.46..0.74] -> settled still [0.74..1.00]
      if (familyLayerRef.current) {
        const cardY = (1 - cardEase) * 52;
        const cardOp = cardT < 0.03 ? 0 : Math.min(1, cardEase * 1.15);
        familyLayerRef.current.style.transform = `translate3d(0, ${cardY.toFixed(2)}%, 0)`;
        familyLayerRef.current.style.opacity = cardOp.toFixed(3);
      }

      // Bride (left) & Groom (right) gently converge cleanly on either side of the central thread
      const pairShift = (1 - cardEase) * 14;
      if (namesLeftRef.current) {
        namesLeftRef.current.style.transform = `translate3d(${(-pairShift).toFixed(1)}px, 0, 0)`;
      }
      if (namesRightRef.current) {
        namesRightRef.current.style.transform = `translate3d(${pairShift.toFixed(1)}px, 0, 0)`;
      }

      // Gently dissolve marginalia notes as card rises past p=0.52 so family sheet breathes cleanly
      const colOp = p < 0.5 ? 1 : clamp01(1 - (p - 0.5) / 0.18);
      if (kiteLeftColRef.current) kiteLeftColRef.current.style.opacity = colOp.toFixed(3);
      if (kiteRightColRef.current) kiteRightColRef.current.style.opacity = colOp.toFixed(3);
    };

    const ctx = gsap.context(() => {
      ScrollTrigger.create({
        trigger: el,
        start: 'top top',
        end: '+=165%',
        pin: true,
        pinSpacing: true,
        anticipatePin: 1,
        invalidateOnRefresh: true,
        scrub: true,
        onUpdate: (self) => applyStageState(self.progress, Math.abs(self.getVelocity()) > 1600),
        onRefresh: (self) => {
          applyStageState(self.progress, true);
        },
      });
    }, stageRef);

    // Sync initial visual state cleanly
    applyStageState(0, true);

    return () => {
      ctx.revert();
    };
  }, [reducedMotion, setProgress]);

  const { couple, familyInvite, kiteChapter } = weddingData;

  // Reduced Motion fallback renders clean calm composition preserving thread alignment without animation
  if (reducedMotion) {
    return (
      <section
        id="kites-scene"
        aria-label="Two kites over Surat uniting into Meera and Aarav's family invitation"
        style={{ position: 'relative', backgroundColor: '#efe9db', overflow: 'hidden' }}
      >
        <div style={{ position: 'relative', width: '100%', aspectRatio: '9 / 14', overflow: 'hidden' }}>
          <img
            src={assetUrl('/assets/posters/ch03_end_poster.webp')}
            alt="Saffron and teal kites braided into one vertical red thread above Surat wooden rooftops"
            style={{ width: '100%', height: '100%', objectFit: 'cover', objectPosition: '50% 25%', display: 'block' }}
          />
          <div className="chapter-top-overlay scrim-top-light">
            <div style={{ fontSize: 10, letterSpacing: '0.2em', textTransform: 'uppercase', color: '#b83227', fontWeight: 700 }}>
              Chapter III · સુરતનું આકાશ
            </div>
            <h2 className="gu-text" style={{ margin: '3px 0 0', fontSize: 25, color: '#182538', fontWeight: 700 }}>
              {kiteChapter.headingGu}
            </h2>
          </div>
        </div>

        <FamilyCardContent
          couple={couple}
          familyInvite={familyInvite}
          guestGreeting={guestGreeting}
          showContinuousThread
        />
      </section>
    );
  }

  return (
    <section
      id="kites-scene"
      ref={stageRef}
      className="pinned-stage cotton-grain"
      aria-label="Two kites over Surat uniting into Meera and Aarav's family invitation"
      style={{ backgroundColor: '#efe9db' }}
    >
      {/* Desktop Architectural Monograph Side Notes (>= 1024px) */}
      <aside ref={kiteLeftColRef} className="kite-side-colophon kite-side-left" aria-hidden="true" style={{ willChange: 'opacity' }}>
        <div className="editorial-kicker" style={{ color: '#b83227' }}>ACT III · SURAT HORIZON</div>
        <p className="en-display" style={{ fontSize: 22, fontStyle: 'italic', color: '#182538', margin: '8px 0 4px', lineHeight: 1.25 }}>
          Two paper kites drift apart until the wind braids one common cord.
        </p>
        <div style={{ fontSize: 11, color: '#7d5b28', letterSpacing: '0.12em' }}>૨૧°૧૦′N ૭૨°૪૯′E · OLD POL ROOFS</div>
      </aside>

      <aside ref={kiteRightColRef} className="kite-side-colophon kite-side-right" aria-hidden="true" style={{ willChange: 'opacity' }}>
        <div className="editorial-kicker" style={{ color: '#1a4a46' }}>A SINGLE THREAD</div>
        <p className="gu-ui" style={{ fontSize: 13.5, color: '#5a4e42', margin: '8px 0 4px' }}>
          બે અગાશીની એક દોરી — જ્યાં પરિવાર અને હૃદય એક સૂત્રમાં પરોવાય છે.
        </p>
        <div className="editorial-rule" style={{ justifyContent: 'flex-start', marginTop: 10 }}>
          <span className="editorial-diamond" />
        </div>
      </aside>

      {/* Center Continuous 9:16 Cinema & Family Spine */}
      <div
        style={{
          position: 'relative',
          width: 'min(100%, 540px)',
          height: '100%',
          marginInline: 'auto',
          overflow: 'hidden',
          borderLeft: '0.5px solid rgba(181, 138, 74, 0.25)',
          borderRight: '0.5px solid rgba(181, 138, 74, 0.25)',
        }}
      >
        {/* LAYER 1 (Underneath rising roof): Emerging Cotton-Rag Family Card centered along x=50% */}
        <div
          ref={familyLayerRef}
          style={{
            position: 'absolute',
            left: 0,
            right: 0,
            bottom: 0,
            minHeight: '72svh',
            maxHeight: '88svh',
            zIndex: 8,
            opacity: 0,
            transform: 'translate3d(0, 52%, 0)',
            willChange: 'transform, opacity',
          }}
        >
          <FamilyCardContent
            couple={couple}
            familyInvite={familyInvite}
            guestGreeting={guestGreeting}
            namesLeftRef={namesLeftRef}
            namesRightRef={namesRightRef}
            showContinuousThread
          />
        </div>

        {/* LAYER 2 (Foreground Rooftop & Sky): Rises cleanly upward after kites join */}
        <div
          ref={rooftopLayerRef}
          style={{
            position: 'absolute',
            inset: 0,
            zIndex: 6,
            willChange: 'transform, opacity',
          }}
        >
          <div className="stage-frame-box">
            <img
              src={assetUrl('/assets/posters/ch03_poster.webp')}
              alt="Saffron and forest-teal kites flying over carved historic Surat wooden rooftops"
              className="scene-poster"
              style={{ zIndex: 1 }}
              loading="lazy"
              decoding="async"
            />
            <canvas
              ref={canvasRef}
              className="scene-canvas"
              style={{ zIndex: 2, opacity: hasValidCanvasFrame ? 1 : 0 }}
              aria-hidden="true"
            />
            <div
              className="edge-feather-light"
              style={{ position: 'absolute', inset: 0, pointerEvents: 'none', zIndex: 4 }}
              aria-hidden="true"
            />
          </div>

          <div
            ref={kiteTitleRef}
            className="chapter-top-overlay scrim-top-light"
            style={{ paddingTop: 'max(58px, calc(env(safe-area-inset-top) + 48px))', paddingBottom: 16 }}
          >
            <div className="editorial-kicker" style={{ color: '#b83227' }}>
              Chapter III · સુરતનું આકાશ
            </div>
            <h2 className="gu-text" style={{ margin: '2px 0 0', fontSize: 'clamp(22px, 4.5vw, 27px)', color: '#182538', fontWeight: 700 }}>
              {kiteChapter.headingGu}
            </h2>
            <p className="en-display" style={{ margin: '0 auto', maxWidth: 290, fontSize: 15, lineHeight: 1.25, fontStyle: 'italic', color: '#5a4e42' }}>
              {kiteChapter.sublineEn}
            </p>
          </div>
        </div>

        {/* LAYER 3 (Thread Continuity Bridge): Soft hairline twisted zari-crimson stitch linking photo rope to rising card notch */}
        <div
          ref={anchorThreadRef}
          aria-hidden="true"
          style={{
            position: 'absolute',
            left: '49.4%',
            top: 0,
            height: '100%',
            width: 6,
            transform: 'translate3d(-50%, 43%, 0)',
            willChange: 'transform, opacity',
            zIndex: 7,
            opacity: 0,
            pointerEvents: 'none',
            WebkitMaskImage: 'linear-gradient(to bottom, transparent 0%, black 16%, black 100%)',
            maskImage: 'linear-gradient(to bottom, transparent 0%, black 16%, black 100%)',
          }}
        >
          <TwistedSilkCord height="100%" />
        </div>
      </div>
    </section>
  );
}

/**
 * Refined 2.5px optical twisted crimson-cotton-zari thread SVG (zero harsh candy-cane stripes).
 */
export function TwistedSilkCord({ height = '100%' }: { height?: string | number }) {
  return (
    <svg
      width="6"
      height={height}
      style={{ display: 'block', marginInline: 'auto', overflow: 'visible' }}
      aria-hidden="true"
    >
      <defs>
        <pattern id="doriTwistedWeave" width="6" height="12" patternUnits="userSpaceOnUse">
          <path
            d="M3 0 C4.4 3 1.6 9 3 12"
            fill="none"
            stroke="#9c2219"
            strokeWidth="1.9"
            strokeLinecap="round"
          />
          <path
            d="M3 0 C1.6 3 4.4 9 3 12"
            fill="none"
            stroke="#f4ebd8"
            strokeWidth="1.15"
            strokeLinecap="round"
          />
          <path
            d="M3 2 L3 10"
            fill="none"
            stroke="#c99b4a"
            strokeWidth="0.55"
            strokeOpacity="0.6"
          />
        </pattern>
      </defs>
      <rect x="0" y="0" width="6" height="100%" fill="url(#doriTwistedWeave)" />
    </svg>
  );
}

interface FamilyCardContentProps {
  couple: typeof weddingData.couple;
  familyInvite: typeof weddingData.familyInvite;
  guestGreeting?: string | null;
  namesLeftRef?: React.RefObject<HTMLDivElement | null>;
  namesRightRef?: React.RefObject<HTMLDivElement | null>;
  showContinuousThread?: boolean;
}

function FamilyCardContent({
  couple,
  familyInvite,
  guestGreeting,
  namesLeftRef,
  namesRightRef,
  showContinuousThread,
}: FamilyCardContentProps) {
  return (
    <div
      className="cotton-grain family-letter"
      style={{
        position: 'relative',
        width: '100%',
        minHeight: '100%',
        backgroundColor: '#f7f2e7',
        borderTop: '1px solid rgba(181, 138, 74, 0.72)',
        boxShadow: '0 -18px 44px rgba(24, 37, 56, 0.14)',
        padding: '0 16px 28px',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'flex-start',
        alignItems: 'center',
        textAlign: 'center',
        overflow: 'visible',
      }}
    >
      {/* Top entry thread segment terminating cleanly at brass eyelet ABOVE heading (zero glyph crossing!) */}
      {showContinuousThread && (
        <div
          aria-hidden="true"
          style={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            marginBottom: 6,
            zIndex: 2,
          }}
        >
          <TwistedSilkCord height={24} />
          <div
            style={{
              width: 9,
              height: 9,
              borderRadius: '50%',
              background: 'radial-gradient(circle at 35% 35%, #f2d590, #9c2219)',
              border: '1px solid #f7f2e7',
              boxShadow: '0 1px 4px rgba(35, 28, 22, 0.22)',
            }}
          />
        </div>
      )}

      <div style={{ position: 'relative', zIndex: 3, width: '100%' }}>
        {guestGreeting ? (
          <div
            className="gu-ui"
            style={{
              display: 'inline-block',
              background: '#f7f2e7',
              border: '0.5px solid rgba(181, 138, 74, 0.65)',
              borderRadius: 999,
              padding: '3px 12px',
              fontSize: 11.5,
              fontWeight: 700,
              color: '#b83227',
              marginBottom: 6,
              maxWidth: '94%',
              overflowWrap: 'anywhere',
            }}
          >
            સ્નેહશ્રી {guestGreeting}
          </div>
        ) : (
          <div
            style={{
              display: 'inline-block',
              paddingInline: 8,
              fontSize: 10,
              letterSpacing: '0.18em',
              textTransform: 'uppercase',
              color: '#b83227',
              fontWeight: 700,
            }}
          >
            Chapter IV · {familyInvite.blessingLineGu}
          </div>
        )}

        {/* Uninterrupted Heading Cartouche */}
        <div style={{ paddingBlock: 2, marginBottom: 10 }}>
          <h2 className="gu-text" style={{ margin: 0, fontSize: 27, color: '#182538', fontWeight: 700 }}>
            {couple.namesGu}
          </h2>
          <div className="en-display" style={{ fontSize: 18.5, fontStyle: 'italic', color: '#7d5b28', marginTop: -3 }}>
            {couple.namesEn}
          </div>
        </div>

        {/* Symmetrical 2-column Names Settled Either Side of the Continuous Silk Thread Spine */}
        <div
          className="family-pair"
          style={{
            position: 'relative',
            display: 'grid',
            gridTemplateColumns: '1fr 20px 1fr',
            alignItems: 'start',
            width: '100%',
            maxWidth: 480,
            marginInline: 'auto',
            paddingBlock: 4,
          }}
        >
          <div
            ref={namesLeftRef}
            style={{
              textAlign: 'right',
              paddingRight: 8,
              willChange: 'transform',
            }}
          >
            <div className="gu-ui" style={{ fontWeight: 700, fontSize: 13.5, color: '#b83227' }}>
              કન્યા · {couple.bride.firstGu}
            </div>
            <div className="en-display" style={{ fontWeight: 700, fontSize: 16.5, color: '#182538' }}>
              {couple.bride.fullEn}
            </div>
            <p className="gu-ui" style={{ fontSize: 15, lineHeight: 1.6, color: '#493c30', margin: '3px 0 2px', overflowWrap: 'anywhere' }}>
              {couple.bride.parentsGu}
            </p>
            <p style={{ fontSize: 13, color: '#594735', margin: 0, lineHeight: 1.35, overflowWrap: 'anywhere' }}>
              {couple.bride.parentsEn}
            </p>
          </div>

          {/* Center Silk Dori Spine straddling ONLY the space between the two couple blocks */}
          <div
            style={{
              position: 'relative',
              alignSelf: 'stretch',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            {showContinuousThread && (
              <div style={{ position: 'absolute', insetBlock: 0, left: '50%', transform: 'translateX(-50%)', zIndex: 1 }}>
                <TwistedSilkCord height="100%" />
              </div>
            )}
            <div
              aria-hidden="true"
              style={{
                position: 'relative',
                zIndex: 2,
                width: 11,
                height: 11,
                borderRadius: '50%',
                background: 'radial-gradient(circle at 35% 35%, #f2d590, #b83227)',
                border: '1.5px solid #f7f2e7',
                boxShadow: '0 2px 8px rgba(35, 28, 22, 0.25)',
              }}
            />
          </div>

          <div
            ref={namesRightRef}
            style={{
              textAlign: 'left',
              paddingLeft: 8,
              willChange: 'transform',
            }}
          >
            <div className="gu-ui" style={{ fontWeight: 700, fontSize: 13.5, color: '#1a4a46' }}>
              વરરાજા · {couple.groom.firstGu}
            </div>
            <div className="en-display" style={{ fontWeight: 700, fontSize: 16.5, color: '#182538' }}>
              {couple.groom.fullEn}
            </div>
            <p className="gu-ui" style={{ fontSize: 15, lineHeight: 1.6, color: '#493c30', margin: '3px 0 2px', overflowWrap: 'anywhere' }}>
              {couple.groom.parentsGu}
            </p>
            <p style={{ fontSize: 13, color: '#594735', margin: 0, lineHeight: 1.35, overflowWrap: 'anywhere' }}>
              {couple.groom.parentsEn}
            </p>
          </div>
        </div>

        {/* Clean Family Pill (zero lines crossing letters!) */}
        <div style={{ marginTop: 12 }}>
          <p
            className="gu-ui"
            style={{
              margin: '0 auto',
              maxWidth: 320,
              fontSize: 11.5,
              fontWeight: 600,
              color: '#7d5b28',
              background: '#efe7d6',
              display: 'inline-block',
              padding: '4px 14px',
              borderRadius: 999,
              border: '0.5px solid rgba(181, 138, 74, 0.5)',
            }}
          >
            {familyInvite.eldersSignatureGu}
          </p>
        </div>

        {/* Continuing bottom stitch downward into Chapter IV Portrait Album */}
        {showContinuousThread && (
          <div style={{ display: 'flex', justifyContent: 'center', marginTop: 8 }}>
            <TwistedSilkCord height={48} />
          </div>
        )}
      </div>
    </div>
  );
}
