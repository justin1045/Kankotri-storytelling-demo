import { useState } from 'react';
import { Calendar, Check, Clock, Copy, ExternalLink, MapPin } from 'lucide-react';
import { CeremonyEvent, weddingData } from '../data/weddingData';

function downloadIcsForEvent(event: CeremonyEvent) {
  const [y, m, d] = event.dateISO.split('-');
  const startStamp = `${y}${m}${d}T120000`;
  const endStamp = `${y}${m}${d}T150000`;
  const ics = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//EkJDori//LivingKankotri//EN',
    'BEGIN:VEVENT',
    `UID:${event.id}-${event.dateISO}@ekjdori`,
    `DTSTAMP:${startStamp}Z`,
    `DTSTART:${startStamp}`,
    `DTEND:${endStamp}`,
    `SUMMARY:${event.nameEn} (${event.nameGu}) — ${weddingData.couple.namesEn}`,
    `LOCATION:${event.venueName}, ${event.venueArea}`,
    `DESCRIPTION:${event.shortNote} (${event.timeDisplay})`,
    'END:VEVENT',
    'END:VCALENDAR',
  ].join('\r\n');

  const blob = new Blob([ics], { type: 'text/calendar;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `${event.id}-${weddingData.couple.namesEn.replace(/[^a-z0-9]+/gi, '-').toLowerCase()}.ics`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}

/**
 * Chapter 10: Heirloom Embossed Schedule & Venue Directory.
 * All ceremony names, timings, and venue details remain selectable HTML.
 */
export function ScheduleSection() {
  const [dayFilter, setDayFilter] = useState<'all' | '2027-02-20' | '2027-02-21'>('all');
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const filtered = weddingData.events.filter((ev) => dayFilter === 'all' || ev.dateISO === dayFilter);
  const weddingEvent = weddingData.events.find((e) => e.id === 'hastmelap') ?? weddingData.events[0];

  const handleCopyVenue = async (event: CeremonyEvent) => {
    const text = `${event.nameEn} (${event.nameGu}) — ${event.dayLabel}, ${event.timeDisplay} | ${event.venueName}, ${event.venueArea}`;
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(event.id);
      setTimeout(() => setCopiedId((prev) => (prev === event.id ? null : prev)), 2200);
    } catch {
      // Clipboard blocked; text remains selectable HTML
    }
  };

  return (
    <section
      id="schedule"
      aria-label="Wedding Schedule and Venue Guide"
      className="cotton-grain"
      style={{
        position: 'relative',
        paddingTop: 'max(60px, calc(env(safe-area-inset-top) + 48px))',
        paddingBottom: 48,
      }}
    >
      {/* Chapter 10 Minimal Antique Brass Bhojan Vignette */}
      <div
        style={{
          position: 'relative',
          width: '100%',
          aspectRatio: '5 / 4',
          overflow: 'hidden',
          backgroundColor: '#efe9db',
        }}
      >
        <img
          src="/assets/static/ch10_bhojan.webp"
          alt="Minimal brass bhojan thali engraving on handmade cotton paper"
          loading="lazy"
          decoding="async"
          style={{ width: '100%', height: '100%', objectFit: 'cover', objectPosition: '50% 62%', display: 'block' }}
        />
        <div
          className="scrim-top-light"
          style={{
            position: 'absolute',
            top: 0,
            left: 0,
            right: 0,
            padding: '4px 20px 24px',
            textAlign: 'center',
          }}
        >
          <div style={{ fontSize: 10, fontWeight: 700, letterSpacing: '0.2em', color: '#b83227', textTransform: 'uppercase' }}>
            Chapter X · શુભ પ્રસંગો
          </div>
          <h2 className="gu-text" style={{ margin: '2px 0 0', fontSize: 26, color: '#182538', fontWeight: 700 }}>
            કાર્યક્રમ અને સ્થળ
          </h2>
          <p className="en-display" style={{ margin: 0, fontSize: 16, fontStyle: 'italic', color: '#7d5b28' }}>
            {weddingData.weddingDates.summaryEn} · {weddingData.weddingDates.cityEn}
          </p>
        </div>

        <div
          className="scrim-bottom-light"
          style={{
            position: 'absolute',
            bottom: 0,
            left: 0,
            right: 0,
            padding: '24px 20px 10px',
            textAlign: 'center',
          }}
        >
          <span className="gu-ui" style={{ fontSize: 12.5, color: '#7d5b28', fontWeight: 600 }}>
            ભોજન સમારંભ · Traditional Gujarati Kansar &amp; Blessings
          </span>
        </div>
      </div>

      {/* Quick Returning-Guest Muhurat Pin */}
      <div id="venues" style={{ paddingInline: 18, marginTop: 8 }}>
        <div
          style={{
            background: 'linear-gradient(155deg, #182538 0%, #0f1826 100%)',
            color: '#f7f2e7',
            borderRadius: 14,
            padding: '16px 16px 14px',
            border: '0.5px solid rgba(223, 139, 37, 0.58)',
            boxShadow: '0 16px 36px rgba(15, 24, 38, 0.2)',
            marginBottom: 18,
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
            <span
              style={{
                fontSize: 10,
                fontWeight: 700,
                letterSpacing: '0.16em',
                textTransform: 'uppercase',
                color: '#ffcf7d',
              }}
            >
              Wedding Day Quick Pin · મુખ્ય મુહૂર્ત
            </span>
            <span
              style={{
                fontSize: 10.5,
                padding: '3px 9px',
                borderRadius: 999,
                background: 'rgba(223, 139, 37, 0.18)',
                border: '0.5px solid rgba(223, 139, 37, 0.45)',
                color: '#ffd996',
                whiteSpace: 'nowrap',
                flexShrink: 0,
              }}
            >
              Sun · ૨૧ ફેબ્રુ.
            </span>
          </div>
          <div className="gu-text" style={{ fontSize: 21, fontWeight: 700, marginTop: 4, color: '#ffffff' }}>
            {weddingEvent.nameGu}
          </div>
          <div style={{ fontSize: 13.5, color: '#e6dcc8', marginTop: 2 }}>
            <strong style={{ color: '#ffcf7d' }}>{weddingEvent.timeDisplay}</strong> · રાત્રે ૮:૧૪ કલાકે · શુભ મુહૂર્ત
          </div>
          <div style={{ display: 'flex', alignItems: 'flex-start', gap: 6, marginTop: 8, fontSize: 13, color: '#dfd6c4' }}>
            <MapPin size={15} style={{ flexShrink: 0, marginTop: 2, color: '#df8b25' }} />
            <span>
              {weddingEvent.venueName} — {weddingEvent.venueArea}
            </span>
          </div>
        </div>

        {/* Minimalist brass-bordered day tabs */}
        <div
          role="tablist"
          aria-label="Filter wedding events by day"
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(3, 1fr)',
            gap: 6,
            padding: 4,
            borderRadius: 12,
            background: 'rgba(181, 138, 74, 0.14)',
            border: '0.5px solid rgba(181, 138, 74, 0.4)',
            marginBottom: 18,
          }}
        >
          {[
            { key: 'all', labelGu: 'બધા પ્રસંગો', labelEn: 'All (5)' },
            { key: '2027-02-20', labelGu: '૨૦ ફેબ્રુ.', labelEn: 'Sat · Day 1' },
            { key: '2027-02-21', labelGu: '૨૧ ફેબ્રુ.', labelEn: 'Sun · Day 2' },
          ].map((tab) => {
            const active = dayFilter === tab.key;
            return (
              <button
                key={tab.key}
                role="tab"
                aria-selected={active}
                type="button"
                onClick={() => setDayFilter(tab.key as typeof dayFilter)}
                style={{
                  border: active ? '0.5px solid rgba(181, 138, 74, 0.65)' : '0.5px solid transparent',
                  borderRadius: 8,
                  padding: '8px 6px',
                  cursor: 'pointer',
                  background: active ? '#f7f2e7' : 'transparent',
                  color: active ? '#b83227' : '#5a4e42',
                  boxShadow: active ? '0 3px 10px rgba(35, 28, 22, 0.08)' : 'none',
                  fontWeight: active ? 700 : 500,
                }}
              >
                <div className="gu-ui" style={{ fontSize: 12.5 }}>{tab.labelGu}</div>
                <div style={{ fontSize: 10.5, opacity: 0.85 }}>{tab.labelEn}</div>
              </button>
            );
          })}
        </div>

        {/* Heirloom Printed Ceremony Cards */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          {filtered.map((ev) => (
            <article
              key={ev.id}
              style={{
                background: '#f7f2e7',
                border: '0.5px solid rgba(181, 138, 74, 0.6)',
                borderRadius: 12,
                padding: '16px 16px 14px',
                boxShadow: '0 10px 26px rgba(35, 28, 22, 0.06)',
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                <span style={{ fontSize: 10.5, fontWeight: 700, color: '#1a4a46', letterSpacing: '0.1em', textTransform: 'uppercase' }}>
                  {ev.chapterRef} · {ev.dayLabel}
                </span>
                <span
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: 4,
                    fontSize: 12,
                    fontWeight: 700,
                    color: '#b83227',
                    border: '0.5px solid rgba(184, 50, 39, 0.35)',
                    background: 'rgba(184, 50, 39, 0.06)',
                    padding: '3px 9px',
                    borderRadius: 999,
                  }}
                >
                  <Clock size={12} />
                  {ev.timeDisplay}
                </span>
              </div>

              <h3 className="gu-text" style={{ margin: '6px 0 0', fontSize: 20, color: '#182538', fontWeight: 700 }}>
                {ev.nameGu}
              </h3>
              <div className="en-display" style={{ fontSize: 16, fontStyle: 'italic', fontWeight: 600, color: '#7d5b28', marginTop: -2 }}>
                {ev.nameEn}
              </div>
              <div className="gu-ui" style={{ fontSize: 12.5, color: '#5a4e42', marginTop: 2 }}>
                {ev.timeGu}
              </div>

              <p style={{ margin: '8px 0 10px', fontSize: 13, lineHeight: 1.5, color: '#3b3229' }}>{ev.shortNote}</p>

              <div
                style={{
                  background: '#efe9db',
                  borderRadius: 8,
                  padding: '10px 11px',
                  fontSize: 12.5,
                  color: '#231c16',
                  border: '0.5px solid rgba(181, 138, 74, 0.35)',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'flex-start', gap: 6 }}>
                  <MapPin size={14} style={{ flexShrink: 0, marginTop: 2, color: '#b83227' }} />
                  <div>
                    <div style={{ fontWeight: 600 }}>{ev.venueName}</div>
                    <div style={{ color: '#5a4e42', fontSize: 12 }}>{ev.venueArea}</div>
                  </div>
                </div>
                <div style={{ marginTop: 6, fontSize: 11.5, color: '#5a4e42' }}>
                  <strong>Attire:</strong> {ev.attireNote}
                </div>
              </div>

              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginTop: 12, alignItems: 'center' }}>
                {ev.directionsUrl ? (
                  <a
                    href={ev.directionsUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="kankotri-btn kankotri-btn-crimson"
                    style={{ fontSize: 12, padding: '7px 13px' }}
                  >
                    <ExternalLink size={12} />
                    Directions · રસ્તો જુઓ
                  </a>
                ) : (
                  <span
                    style={{
                      fontSize: 11,
                      padding: '5px 10px',
                      borderRadius: 999,
                      border: '0.5px solid rgba(181, 138, 74, 0.45)',
                      color: '#6b532f',
                    }}
                  >
                    Demo venue · Maps pin pending
                  </span>
                )}

                <button
                  type="button"
                  onClick={() => handleCopyVenue(ev)}
                  className="kankotri-btn kankotri-btn-brass"
                  style={{ fontSize: 12, padding: '7px 12px' }}
                >
                  {copiedId === ev.id ? <Check size={12} color="#1a4a46" /> : <Copy size={12} />}
                  {copiedId === ev.id ? 'Copied' : 'Copy Details'}
                </button>

                <button
                  type="button"
                  onClick={() => downloadIcsForEvent(ev)}
                  className="kankotri-btn kankotri-btn-brass"
                  style={{ fontSize: 12, padding: '7px 12px' }}
                >
                  <Calendar size={12} />
                  Add .ics
                </button>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
