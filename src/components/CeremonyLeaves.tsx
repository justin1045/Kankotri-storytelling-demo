import { useCallback, useRef } from 'react';
import { CalendarDays, MapPin } from 'lucide-react';
import { assetUrl, weddingData } from '../data/weddingData';
import { SequenceStage } from './SequenceStage';
import { PatolaWipeSection } from './PatolaWipeSection';

function clamp01(v: number): number {
  return v < 0 ? 0 : v > 1 ? 1 : v;
}

interface CeremonyChaptersProps {
  reducedMotion: boolean;
  onNocturnalChange: (night: boolean) => void;
  onJumpToSchedule: () => void;
}

/**
 * Chapters 05 through 09 + Restored Patan Patola Silk Interlude.
 * - Mobile (< 900px): Atmospheric full-bleed pinned cinema plates with readable cotton/indigo scrims.
 * - Tablet / Desktop (>= 900px): Wide horizontal editorial spreads pairing 3:4 motion artwork beside
 *   uncluttered sculptural Gujarati & English calligraphy folios.
 */
export function CeremonyChapters({
  reducedMotion,
  onNocturnalChange,
  onJumpToSchedule,
}: CeremonyChaptersProps) {
  const ch06MobileRef = useRef<HTMLDivElement | null>(null);
  const ch07MobileRef = useRef<HTMLDivElement | null>(null);
  const ch06DesktopRef = useRef<HTMLDivElement | null>(null);
  const ch07DesktopRef = useRef<HTMLDivElement | null>(null);
  const ch09KnotMobileRef = useRef<HTMLDivElement | null>(null);
  const ch09MandapMobileRef = useRef<HTMLDivElement | null>(null);
  const ch09BottomMobileRef = useRef<HTMLDivElement | null>(null);
  const ch09KnotDesktopRef = useRef<HTMLDivElement | null>(null);
  const ch09MandapDesktopRef = useRef<HTMLDivElement | null>(null);

  const nightStateRef = useRef(false);

  const handleCourtyardScrub = useCallback(
    (d: number) => {
      const dayOp = d <= 0.42 ? 1 : clamp01(1 - (d - 0.42) / 0.1);
      const eveOp = d < 0.56 ? 0 : clamp01((d - 0.56) / 0.1);

      if (ch06MobileRef.current) ch06MobileRef.current.style.opacity = dayOp.toFixed(3);
      if (ch07MobileRef.current) ch07MobileRef.current.style.opacity = eveOp.toFixed(3);
      if (ch06DesktopRef.current) ch06DesktopRef.current.style.opacity = (0.35 + dayOp * 0.65).toFixed(3);
      if (ch07DesktopRef.current) ch07DesktopRef.current.style.opacity = (0.35 + eveOp * 0.65).toFixed(3);

      const isNightNow = d >= 0.54;
      if (isNightNow !== nightStateRef.current) {
        nightStateRef.current = isNightNow;
        onNocturnalChange(isNightNow);
      }
    },
    [onNocturnalChange]
  );

  const handleMandapScrub = useCallback((d: number) => {
    const knotOp = d <= 0.3 ? 1 : clamp01(1 - (d - 0.3) / 0.1);
    const mandapOp = d < 0.42 ? 0 : clamp01((d - 0.42) / 0.12);
    const bottomOp = 0.78 + mandapOp * 0.22;

    if (ch09KnotMobileRef.current) ch09KnotMobileRef.current.style.opacity = knotOp.toFixed(3);
    if (ch09MandapMobileRef.current) ch09MandapMobileRef.current.style.opacity = mandapOp.toFixed(3);
    if (ch09BottomMobileRef.current) ch09BottomMobileRef.current.style.opacity = bottomOp.toFixed(3);
    if (ch09KnotDesktopRef.current) ch09KnotDesktopRef.current.style.opacity = (0.3 + knotOp * 0.7).toFixed(3);
    if (ch09MandapDesktopRef.current) ch09MandapDesktopRef.current.style.opacity = (0.35 + mandapOp * 0.65).toFixed(3);
  }, []);

  const [mehendi, sangeet, jaan, hastmelap] = weddingData.events;

  return (
    <div>
      {/* CHAPTER 05: Haveli Welcome Doors */}
      <SequenceStage
        id="family-scene"
        className="ceremony-stage-responsive"
        mediaClassName="stage-frame-box ceremony-media-pane"
        seqName="ch05"
        frameCount={28}
        posterSrc={assetUrl('/assets/posters/ch05_poster.webp')}
        reducedEndPosterSrc={assetUrl('/assets/posters/ch05_end_poster.webp')}
        posterAlt="Carved dark teakwood Gujarati haveli doors adorned with fresh marigold and Asopalav toran swinging open"
        pinned
        pinRunway="+=115%"
        motionFinishAt={0.82}
        scaleDrift={0.045}
        reducedMotion={reducedMotion}
      >
        <div className="chapter-top-overlay scrim-top-light ceremony-overlay-mobile">
          <div className="editorial-kicker" style={{ color: '#b83227' }}>
            Chapter V · {weddingData.familyInvite.blessingLineGu}
          </div>
          <h2 className="gu-text" style={{ margin: '3px 0 0', fontSize: 25, color: '#182538', fontWeight: 700 }}>
            {weddingData.familyInvite.headingGu}
          </h2>
          <p className="gu-ui" style={{ margin: '4px auto 0', maxWidth: 330, fontSize: 12.5, color: '#3b3229' }}>
            {weddingData.familyInvite.bodyMixed}
          </p>
        </div>

        <aside className="ceremony-aside-desktop">
          <div className="editorial-kicker" style={{ color: '#b83227' }}>
            Chapter V · {weddingData.familyInvite.blessingLineGu}
          </div>
          <h2 className="gu-text" style={{ margin: 0, fontSize: 'clamp(28px, 3vw, 38px)', color: '#182538', fontWeight: 700 }}>
            {weddingData.familyInvite.headingGu}
          </h2>
          <div className="en-display" style={{ fontSize: 22, fontStyle: 'italic', color: '#7d5b28' }}>
            {weddingData.familyInvite.sublineEn}
          </div>
          <div className="editorial-rule" style={{ justifyContent: 'flex-start', marginBlock: 4 }}>
            <span className="editorial-diamond" />
          </div>
          <p className="gu-ui readable-copy" style={{ color: '#3b3229', margin: 0, maxWidth: 420 }}>
            {weddingData.familyInvite.bodyMixed}
          </p>
          <div style={{ fontSize: 12.5, fontWeight: 700, color: '#7d5b28', marginTop: 6 }}>
            {weddingData.familyInvite.eldersSignatureGu}
          </div>
        </aside>
      </SequenceStage>

      {/* CHAPTER 06 -> 07: Sunlit Mehendi Courtyard -> Twilight Sangeet Diyas */}
      <SequenceStage
        id="courtyard-scene"
        className="ceremony-stage-responsive is-flipped"
        mediaClassName="stage-frame-box ceremony-media-pane"
        seqName="ch07"
        frameCount={30}
        posterSrc={assetUrl('/assets/posters/ch06_poster.webp')}
        reducedEndPosterSrc={assetUrl('/assets/posters/ch07_poster.webp')}
        posterAlt="Traditional Gujarati haveli courtyard transitioning from afternoon Mehendi sunlight to twilight Sangeet diyas"
        nocturnal={reducedMotion}
        pinned
        pinRunway="+=135%"
        motionFinishAt={0.82}
        scaleDrift={0.05}
        reducedMotion={reducedMotion}
        onScrub={handleCourtyardScrub}
      >
        <div
          ref={ch06MobileRef}
          className="chapter-top-overlay scrim-top-light ceremony-overlay-mobile"
          style={{ opacity: reducedMotion ? 0 : 1 }}
        >
          <div className="editorial-kicker" style={{ color: '#1a4a46' }}>Chapter VI · Saturday Morning</div>
          <h2 className="gu-text" style={{ margin: '2px 0 0', fontSize: 25, color: '#182538', fontWeight: 700 }}>
            {mehendi.nameGu}
          </h2>
          <div className="tabular-time" style={{ fontSize: 13.5, fontWeight: 600, color: '#7d5b28' }}>
            {mehendi.dayLabel} · {mehendi.timeDisplay} IST
          </div>
        </div>

        <div
          ref={ch07MobileRef}
          className="chapter-top-overlay scrim-top-indigo ceremony-overlay-mobile"
          style={{ opacity: reducedMotion ? 1 : 0 }}
        >
          <div className="editorial-kicker" style={{ color: '#ffcf7d' }}>Chapter VII · Saturday Evening</div>
          <h2 className="gu-text" style={{ margin: '2px 0 0', fontSize: 25, color: '#ffffff', fontWeight: 700 }}>
            {sangeet.nameGu}
          </h2>
          <div className="tabular-time" style={{ fontSize: 13.5, fontWeight: 600, color: '#f2d9a0' }}>
            {sangeet.dayLabel} · {sangeet.timeDisplay} IST
          </div>
        </div>

        <aside className="ceremony-aside-desktop" style={{ gap: 22 }}>
          <div ref={ch06DesktopRef} style={{ opacity: reducedMotion ? 0.55 : 1, transition: 'opacity 0.25s ease' }}>
            <div className="editorial-kicker" style={{ color: '#1a4a46' }}>Chapter VI · {mehendi.dayLabel}</div>
            <h2 className="gu-text" style={{ margin: '4px 0 0', fontSize: 28, color: '#182538', fontWeight: 700 }}>
              {mehendi.nameGu}
            </h2>
            <div className="en-display" style={{ fontSize: 19, fontStyle: 'italic', color: '#7d5b28' }}>
              {mehendi.nameEn} · <span className="tabular-time">{mehendi.timeDisplay} IST</span>
            </div>
            <p className="readable-copy" style={{ margin: '6px 0 0', color: '#3b3229' }}>{mehendi.shortNote}</p>
          </div>

          <div className="editorial-rule" style={{ justifyContent: 'flex-start' }}>
            <span className="editorial-diamond" />
          </div>

          <div ref={ch07DesktopRef} style={{ opacity: reducedMotion ? 1 : 0.45, transition: 'opacity 0.25s ease' }}>
            <div className="editorial-kicker" style={{ color: '#b83227' }}>Chapter VII · Evening Lanterns</div>
            <h2 className="gu-text" style={{ margin: '4px 0 0', fontSize: 28, color: '#182538', fontWeight: 700 }}>
              {sangeet.nameGu}
            </h2>
            <div className="en-display" style={{ fontSize: 19, fontStyle: 'italic', color: '#7d5b28' }}>
              {sangeet.nameEn} · <span className="tabular-time">{sangeet.timeDisplay} IST</span>
            </div>
            <p className="readable-copy" style={{ margin: '6px 0 0', color: '#3b3229' }}>{sangeet.shortNote}</p>
          </div>
        </aside>
      </SequenceStage>

      {/* RESTORED INTERLUDE: Woven Patan Patola Silk Transition */}
      <PatolaWipeSection reducedMotion={reducedMotion} />

      {/* CHAPTER 08: Jaan Aagman Pol Street Procession */}
      <SequenceStage
        id="jaan-scene"
        className="ceremony-stage-responsive"
        mediaClassName="stage-frame-box ceremony-media-pane"
        seqName="ch08"
        frameCount={30}
        posterSrc={assetUrl('/assets/posters/ch08_poster.webp')}
        reducedEndPosterSrc={assetUrl('/assets/posters/ch08_end_poster.webp')}
        posterAlt="Lantern-lit Gujarati heritage pol street with jaan procession advancing toward the marigold haveli archway"
        nocturnal
        pinned
        pinRunway="+=115%"
        motionFinishAt={0.82}
        scaleDrift={0.045}
        reducedMotion={reducedMotion}
      >
        <div className="chapter-top-overlay scrim-top-indigo ceremony-overlay-mobile">
          <div className="editorial-kicker" style={{ color: '#ffcf7d' }}>Chapter VIII · Sunday Evening</div>
          <h2 className="gu-text" style={{ margin: '3px 0 0', fontSize: 26, color: '#ffffff', fontWeight: 700 }}>
            {jaan.nameGu}
          </h2>
          <div className="tabular-time" style={{ fontSize: 13.5, fontWeight: 600, color: '#f2d9a0' }}>
            {jaan.dayLabel} · {jaan.timeDisplay} IST
          </div>
        </div>

        <aside className="ceremony-aside-desktop" style={{ color: '#f7f2e7' }}>
          <div className="editorial-kicker" style={{ color: '#ffcf7d' }}>Chapter VIII · {jaan.dayLabel}</div>
          <h2 className="gu-text" style={{ margin: 0, fontSize: 'clamp(28px, 3vw, 38px)', color: '#ffffff', fontWeight: 700 }}>
            {jaan.nameGu}
          </h2>
          <div className="en-display" style={{ fontSize: 21, fontStyle: 'italic', color: '#f2d9a0' }}>
            {jaan.nameEn} · <span className="tabular-time">{jaan.timeDisplay} IST</span>
          </div>
          <div className="editorial-rule" style={{ justifyContent: 'flex-start', marginBlock: 4 }}>
            <span className="editorial-diamond" />
          </div>
          <p className="readable-copy" style={{ color: '#e6dcc8', margin: 0, maxWidth: 420 }}>{jaan.shortNote}</p>
          <div style={{ fontSize: 12.5, color: '#ffd996', marginTop: 4 }}>
            <MapPin size={13} style={{ display: 'inline', verticalAlign: 'text-bottom', marginRight: 5 }} />
            {jaan.venueName} · {jaan.venueArea}
          </div>
        </aside>
      </SequenceStage>

      {/* CHAPTER 09: Hastmelap Knot -> Mandap Muhurat Climax */}
      <SequenceStage
        id="mandap-scene"
        className="ceremony-stage-responsive is-flipped"
        mediaClassName="stage-frame-box ceremony-media-pane"
        seqName="ch09"
        frameCount={28}
        posterSrc={assetUrl('/assets/posters/ch09_poster.webp')}
        reducedEndPosterSrc={assetUrl('/assets/posters/ch09_end_poster.webp')}
        posterAlt="Braided kanku-ivory sacred Hastmelap knot resolving into the illuminated carved teak wedding Mandap"
        nocturnal
        pinned
        pinRunway="+=125%"
        motionFinishAt={0.78}
        scaleDrift={0.04}
        reducedMotion={reducedMotion}
        onScrub={handleMandapScrub}
      >
        <div
          ref={ch09KnotMobileRef}
          className="chapter-top-overlay scrim-top-indigo ceremony-overlay-mobile"
          style={{ opacity: reducedMotion ? 0 : 1 }}
        >
          <div className="editorial-kicker" style={{ color: '#ffcf7d' }}>Chapter IX · ગાંઠ જોડવી</div>
          <h2 className="gu-text" style={{ margin: '3px 0 0', fontSize: 25, color: '#ffffff', fontWeight: 700 }}>
            છેડાછેડી અને સપ્તપદી
          </h2>
          <div className="en-display" style={{ fontSize: 16, fontStyle: 'italic', color: '#f2d9a0' }}>
            Two lives knotted in sacred firelight
          </div>
        </div>

        <div
          ref={ch09MandapMobileRef}
          className="chapter-top-overlay scrim-top-indigo ceremony-overlay-mobile"
          style={{ opacity: reducedMotion ? 1 : 0 }}
        >
          <div className="editorial-kicker" style={{ color: '#ffcf7d' }}>Shubh Muhurat · શુભ મુહૂર્ત</div>
          <h2 className="gu-text" style={{ margin: '2px 0 0', fontSize: 26, color: '#ffffff', fontWeight: 700 }}>
            {hastmelap.nameGu}
          </h2>
          <div className="tabular-time" style={{ fontSize: 14.5, fontWeight: 700, color: '#ffcf7d', marginTop: 2 }}>
            {hastmelap.dayLabel} · {hastmelap.timeDisplay} IST
          </div>
        </div>

        <div
          ref={ch09BottomMobileRef}
          className="scrim-bottom-indigo ceremony-overlay-mobile"
          style={{
            position: 'absolute',
            bottom: 0,
            left: 0,
            right: 0,
            zIndex: 8,
            padding: '38px 18px max(24px, env(safe-area-inset-bottom))',
            textAlign: 'center',
            opacity: reducedMotion ? 1 : 0.78,
          }}
        >
          <div style={{ fontSize: 12.5, color: '#efe9db', marginBottom: 10 }}>
            <MapPin size={13} style={{ display: 'inline', verticalAlign: 'text-bottom', color: '#df8b25', marginRight: 4 }} />
            <a href="#venues" style={{ color: '#efe9db', textUnderlineOffset: 3 }}>
              {hastmelap.venueName} · {hastmelap.venueArea}
            </a>
          </div>
          <button
            type="button"
            onClick={onJumpToSchedule}
            className="kankotri-btn kankotri-btn-crimson"
            style={{ padding: '10px 20px' }}
          >
            <CalendarDays size={14} />
            <span>Full Schedule &amp; Venues · કાર્યક્રમ</span>
          </button>
        </div>

        <aside className="ceremony-aside-desktop" style={{ color: '#f7f2e7', gap: 16 }}>
          <div ref={ch09KnotDesktopRef} style={{ opacity: reducedMotion ? 0.55 : 1, transition: 'opacity 0.25s ease' }}>
            <div className="editorial-kicker" style={{ color: '#ffcf7d' }}>Chapter IX · ગાંઠ જોડવી</div>
            <h2 className="gu-text" style={{ margin: '2px 0 0', fontSize: 27, color: '#ffffff', fontWeight: 700 }}>
              છેડાછેડી અને સપ્તપદી
            </h2>
            <div className="en-display" style={{ fontSize: 18, fontStyle: 'italic', color: '#f2d9a0' }}>
              Two lives knotted in sacred firelight
            </div>
          </div>

          <div className="editorial-rule" style={{ justifyContent: 'flex-start' }}>
            <span className="editorial-diamond" />
          </div>

          <div ref={ch09MandapDesktopRef} style={{ opacity: reducedMotion ? 1 : 0.65, transition: 'opacity 0.25s ease' }}>
            <div className="editorial-kicker" style={{ color: '#ffcf7d' }}>Shubh Muhurat · શુભ મુહૂર્ત</div>
            <h3 className="gu-text" style={{ margin: '2px 0 0', fontSize: 28, color: '#ffffff', fontWeight: 700 }}>
              {hastmelap.nameGu}
            </h3>
            <div className="tabular-time" style={{ fontSize: 16, fontWeight: 700, color: '#ffcf7d', marginTop: 2 }}>
              {hastmelap.dayLabel} · {hastmelap.timeDisplay} IST
            </div>
            <p className="readable-copy" style={{ margin: '8px 0 0', color: '#e6dcc8' }}>{hastmelap.shortNote}</p>
            <div style={{ fontSize: 13, color: '#ffd996', marginTop: 8 }}>
              <MapPin size={14} style={{ display: 'inline', verticalAlign: 'text-bottom', marginRight: 5 }} />
              {hastmelap.venueName} — {hastmelap.venueArea}
            </div>
            <div style={{ marginTop: 14 }}>
              <button
                type="button"
                onClick={onJumpToSchedule}
                data-cursor="SCHEDULE"
                className="kankotri-btn kankotri-btn-crimson"
              >
                <CalendarDays size={14} />
                <span>Full Schedule &amp; Venues · કાર્યક્રમ</span>
              </button>
            </div>
          </div>
        </aside>
      </SequenceStage>
    </div>
  );
}

export { CeremonyChapters as CeremonyLeaves };
