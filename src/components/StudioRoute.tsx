import { useMemo, useState } from 'react';
import { ArrowLeft, Check, Copy, ExternalLink, FileCode2, Sparkles } from 'lucide-react';
import { WeddingConfig, weddingData } from '../data/weddingData';
import { ScheduleSection } from './ScheduleSection';

const LONG_GU_SAMPLE = 'શ્રીમતી કમળાબેન અને શ્રી નટવરલાલ મગનલાલ પટેલ પરિવાર (સુરત)';
const LONG_EN_SAMPLE = 'Dr. Rajeshwari Ben & Arvindbhai C. Jhaveri Family';

export function StudioRoute() {
  const demoMuhurat = weddingData.events.find(event => event.id === 'hastmelap');
  const [preset, setPreset] = useState<'evening_demo' | 'morning_draft'>('evening_demo');
  const [guestInput, setGuestInput] = useState(LONG_GU_SAMPLE);
  const [copiedUrl, setCopiedUrl] = useState(false);

  const previewConfig: WeddingConfig = useMemo(() => {
    if (preset === 'evening_demo') return weddingData;
    return {
      ...weddingData,
      events: weddingData.events.map((ev) => {
        if (ev.id === 'hastmelap') {
          return {
            ...ev,
            timeDisplay: '11:00 AM',
            timeGu: 'સવારે ૧૧:૦૦ કલાકે (વિકલ્પ મુહૂર્ત)',
            startTime24: '110000',
            endTime24: '123000',
            muhuratNote: 'Morning Muhurat Alternate · 11:00 AM',
            venueName: 'Suraj Heritage Courtyard (Alternate Draft)',
            venueArea: 'Piplod Riverside Road, Surat',
            directionsUrl: 'https://maps.google.com/?q=Surat+Gujarat',
          };
        }
        return ev;
      }),
    };
  }, [preset]);

  const guestInviteUrl = useMemo(() => {
    const trimmed = guestInput.trim();
    const base = typeof window !== 'undefined' ? window.location.origin : 'https://kankotri-storytelling-demo.vercel.app';
    if (!trimmed) return `${base}/w/ek-j-dori`;
    return `${base}/w/ek-j-dori?to=${encodeURIComponent(trimmed)}`;
  }, [guestInput]);

  const handleCopyGuestUrl = async () => {
    try {
      await navigator.clipboard.writeText(guestInviteUrl);
      setCopiedUrl(true);
      setTimeout(() => setCopiedUrl(false), 2200);
    } catch {
      // Ignore clipboard restrictions
    }
  };

  return (
    <div className="cotton-grain" style={{ minHeight: '100svh', paddingBottom: 60 }}>
      <header
        style={{
          position: 'sticky',
          top: 0,
          zIndex: 30,
          background: 'rgba(247, 242, 231, 0.94)',
          borderBottom: '0.5px solid rgba(181, 138, 74, 0.45)',
          padding: '12px 18px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 12,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <a
            href="/w/ek-j-dori"
            className="kankotri-btn kankotri-btn-brass"
            style={{ padding: '7px 12px', fontSize: 12 }}
          >
            <ArrowLeft size={13} />
            <span>Guest View</span>
          </a>
          <div>
            <div className="gu-ui" style={{ fontSize: 14, fontWeight: 700, color: '#182538' }}>
              કંકોત્રી સ્ટુડિયો · Studio Controls
            </div>
            <div style={{ fontSize: 11, color: '#7d5b28' }}>Client Handoff &amp; Data Verification</div>
          </div>
        </div>
      </header>

      <main style={{ width: 'min(100%, 760px)', marginInline: 'auto', padding: '22px 18px', display: 'flex', flexDirection: 'column', gap: 20 }}>
        {/* 1. Pending Client Decisions Flag */}
        <section
          aria-label="Client confirmation checklist"
          style={{
            background: '#182538',
            color: '#f7f2e7',
            borderRadius: 14,
            padding: '18px 18px 16px',
            border: '0.5px solid rgba(223, 139, 37, 0.55)',
          }}
        >
          <div style={{ fontSize: 10.5, letterSpacing: '0.16em', textTransform: 'uppercase', color: '#ffcf7d', fontWeight: 700 }}>
            Client Sign-Off Required Before Final Publish
          </div>
          <p style={{ margin: '8px 0 0', fontSize: 13.5, lineHeight: 1.55, color: '#e6dcc8' }}>
            {weddingData.studioNotes.confirmationFlag}
          </p>
        </section>

        {/* 2. Source-file Maintenance Reference (Moved here cleanly out of guest footer) */}
        <section
          style={{
            background: '#f7f2e7',
            border: '0.5px solid rgba(181, 138, 74, 0.65)',
            borderRadius: 14,
            padding: '16px 18px',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, color: '#b83227', fontWeight: 700, fontSize: 13 }}>
            <FileCode2 size={16} />
            <span>Single Source of Truth · Content Editing Guide</span>
          </div>
          <p style={{ margin: '8px 0', fontSize: 13, color: '#3b3229', lineHeight: 1.55 }}>
            All ceremony times, Muhurat notes, calendar (<code>.ics</code>) timestamps (<code>startTime24</code> /{' '}
            <code>endTime24</code>), venue addresses, Maps <code>directionsUrl</code> pins, and family closing copy are pulled uniformly from{' '}
            <code>{weddingData.studioNotes.dataFilePath}</code>.
          </p>
        </section>

        {/* 3. WhatsApp Personalization Link Generator (?to= Long Name Tester) */}
        <section
          style={{
            background: '#f7f2e7',
            border: '0.5px solid rgba(181, 138, 74, 0.65)',
            borderRadius: 14,
            padding: '16px 18px',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, color: '#1a4a46', fontWeight: 700, fontSize: 13.5 }}>
            <Sparkles size={15} />
            <span>Personalize Guest Greeting (?to=) · WhatsApp Share Builder</span>
          </div>

          <div style={{ marginTop: 10 }}>
            <label htmlFor="studioGuestInput" style={{ display: 'block', fontSize: 12, fontWeight: 600, color: '#5a4e42', marginBottom: 4 }}>
              Guest Name / Family Title (Gujarati or English):
            </label>
            <input
              id="studioGuestInput"
              type="text"
              value={guestInput}
              onChange={(e) => setGuestInput(e.target.value)}
              style={{
                width: '100%',
                padding: '9px 12px',
                borderRadius: 8,
                border: '1px solid rgba(181, 138, 74, 0.7)',
                background: '#fffdf7',
                fontSize: 13.5,
                color: '#182538',
              }}
            />
          </div>

          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 8 }}>
            <button
              type="button"
              onClick={() => setGuestInput(LONG_GU_SAMPLE)}
              className="kankotri-btn kankotri-btn-brass"
              style={{ fontSize: 11.5, padding: '5px 10px' }}
            >
              Sample Long Gujarati
            </button>
            <button
              type="button"
              onClick={() => setGuestInput(LONG_EN_SAMPLE)}
              className="kankotri-btn kankotri-btn-brass"
              style={{ fontSize: 11.5, padding: '5px 10px' }}
            >
              Sample Long English
            </button>
          </div>

          <div
            style={{
              marginTop: 10,
              padding: '9px 10px',
              background: '#efe9db',
              borderRadius: 8,
              fontSize: 12,
              wordBreak: 'break-all',
              color: '#3b3229',
            }}
          >
            {guestInviteUrl}
          </div>

          <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', marginTop: 10 }}>
            <button type="button" onClick={handleCopyGuestUrl} className="kankotri-btn kankotri-btn-crimson" style={{ fontSize: 12 }}>
              {copiedUrl ? <Check size={13} /> : <Copy size={13} />}
              <span>{copiedUrl ? 'Link Copied' : 'Copy Guest URL'}</span>
            </button>
            <a
              href={guestInviteUrl}
              className="kankotri-btn kankotri-btn-brass"
              style={{ fontSize: 12 }}
            >
              <ExternalLink size={13} />
              <span>Preview on Guest Route</span>
            </a>
          </div>
        </section>

        {/* 4. Interactive Timing Record Simulator (8:14 PM Evening vs 11:00 AM Draft) */}
        <section
          style={{
            background: '#f7f2e7',
            border: '0.5px solid rgba(181, 138, 74, 0.65)',
            borderRadius: 14,
            padding: '16px 18px',
          }}
        >
          <div style={{ fontSize: 13.5, fontWeight: 700, color: '#182538', marginBottom: 8 }}>
            Muhurat &amp; Venue Comparison · Demo and earlier draft
          </div>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 14 }}>
            <button
              type="button"
              onClick={() => setPreset('evening_demo')}
              className={`kankotri-btn ${preset === 'evening_demo' ? 'kankotri-btn-crimson' : 'kankotri-btn-brass'}`}
            >
              Active Record · {demoMuhurat?.timeDisplay} ({demoMuhurat?.venueName})
            </button>
            <button
              type="button"
              onClick={() => setPreset('morning_draft')}
              className={`kankotri-btn ${preset === 'morning_draft' ? 'kankotri-btn-crimson' : 'kankotri-btn-brass'}`}
            >
              Morning Brief · 11:00 AM (With Sample Map Pin)
            </button>
          </div>

          <div style={{ border: '0.5px solid rgba(181, 138, 74, 0.45)', borderRadius: 12, overflow: 'hidden' }}>
            <ScheduleSection config={previewConfig} />
          </div>
        </section>
      </main>
    </div>
  );
}
