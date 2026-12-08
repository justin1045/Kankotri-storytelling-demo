import { useState } from 'react';
import { Calendar, Check, Clock, Copy, ExternalLink, MapPin } from 'lucide-react';
import { CeremonyEvent, WeddingConfig, assetUrl, weddingData } from '../data/weddingData';

function downloadIcsForEvent(event: CeremonyEvent, config: WeddingConfig) {
  const utcStamp = (time: string) => {
    const localTime = time.slice(0, 2) + ':' + time.slice(2, 4) + ':' + time.slice(4, 6);
    return new Date(event.dateISO + 'T' + localTime + '+05:30').toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '');
  };
  const escapeText = (value: string) => value.replaceAll('\\', '\\\\').replace(/\r?\n/g, '\\n').replace(/([,;])/g, '\\$1');
  const startStamp = utcStamp(event.startTime24);
  const endStamp = utcStamp(event.endTime24);
  const desc = event.muhuratNote
    ? `${event.shortNote} (${event.timeDisplay} — ${event.muhuratNote})`
    : `${event.shortNote} (${event.timeDisplay})`;
  const ics = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//EkJDori//LivingKankotri//EN',
    'BEGIN:VEVENT',
    `UID:${event.id}-${event.dateISO}@ekjdori`,
    `DTSTAMP:${new Date().toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '')}`,
    `DTSTART:${startStamp}`,
    `DTEND:${endStamp}`,
    `SUMMARY:${event.nameEn} (${event.nameGu}) — ${config.couple.namesEn}`,
    `LOCATION:${escapeText(event.venueName + ', ' + event.venueArea)}`,
    `DESCRIPTION:${escapeText(desc)}`,
    'END:VEVENT',
    'END:VCALENDAR',
  ].join('\r\n');

  const blob = new Blob([ics], { type: 'text/calendar;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `${event.id}-${config.couple.namesEn.replace(/[^a-z0-9]+/gi, '-').toLowerCase()}.ics`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}

interface VenueGroup {
  key: string;
  venueName: string;
  venueArea: string;
  directionsUrl: string | null;
  isDemoVenue: boolean;
  ceremonies: CeremonyEvent[];
}

function groupEventsByVenue(events: CeremonyEvent[]): VenueGroup[] {
  const map = new Map<string, VenueGroup>();
  for (const ev of events) {
    const key = `${ev.venueName}::${ev.venueArea}`;
    const existing = map.get(key);
    if (existing) {
      existing.ceremonies.push(ev);
      if (!existing.directionsUrl && ev.directionsUrl) existing.directionsUrl = ev.directionsUrl;
    } else {
      map.set(key, {
        key,
        venueName: ev.venueName,
        venueArea: ev.venueArea,
        directionsUrl: ev.directionsUrl,
        isDemoVenue: ev.isDemoVenue,
        ceremonies: [ev],
      });
    }
  }
  return Array.from(map.values());
}

interface ScheduleSectionProps {
  config?: WeddingConfig;
}

/**
 * Chapter 10: Immediate Wedding-Day Muhurat Landing, Filterable Schedule & Venue Directory.
 * - Opens directly with Heading -> Immediate Date / મુહૂર્ત / Time / Venue Quick Pin -> Day Filters.
 * - Moves the Kansar brass thali illustration into the `bhojan` meal ceremony card where it belongs.
 * - Provides a dedicated `#venues` directory landmark grouped cleanly by venue.
 */
export function ScheduleSection({ config = weddingData }: ScheduleSectionProps) {
  const [dayFilter, setDayFilter] = useState<'all' | '2027-02-20' | '2027-02-21'>('all');
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const filtered = config.events.filter((ev) => dayFilter === 'all' || ev.dateISO === dayFilter);
  const weddingEvent = config.events.find((e) => e.id === 'hastmelap') ?? config.events[0];
  const venueGroups = groupEventsByVenue([weddingEvent, ...config.events.filter(event => event.id !== weddingEvent.id)]);

  const handleCopyText = async (id: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(id);
      setTimeout(() => setCopiedId((prev) => (prev === id ? null : prev)), 2200);
    } catch {
      // Clipboard blocked; text remains selectable HTML
    }
  };

  return (
    <>
    <section
      id="schedule"
      aria-label="Wedding Schedule and Ceremony Details"
      className="cotton-grain"
      style={{
        position: 'relative',
        paddingTop: 'max(72px, calc(env(safe-area-inset-top) + 60px))',
        paddingBottom: 28,
        paddingInline: 'clamp(16px, 4vw, 48px)',
      }}
    >
      <div style={{ maxWidth: 1020, marginInline: 'auto' }}>
      {/* 1. Immediate Chapter Heading directly above Muhurat Quick Pin */}
      <header style={{ textAlign: 'center', marginBottom: 14 }}>
        <div style={{ fontSize: 10, fontWeight: 700, letterSpacing: '0.2em', color: '#b83227', textTransform: 'uppercase' }}>
          Chapter X · શુભ પ્રસંગો
        </div>
        <h2 className="gu-text" style={{ margin: '2px 0 0', fontSize: 27, color: '#182538', fontWeight: 700 }}>
          કાર્યક્રમ અને સ્થળ
        </h2>
        <p className="en-display" style={{ margin: 0, fontSize: 16, fontStyle: 'italic', color: '#7d5b28' }}>
          {config.weddingDates.summaryEn} · {config.weddingDates.cityEn}
        </p>
      </header>

      {/* 2. Returning-Guest Immediate Wedding Day Muhurat Pin */}
      <div
        style={{
          background: 'linear-gradient(155deg, #182538 0%, #0f1826 100%)',
          color: '#f7f2e7',
          borderRadius: 14,
          padding: '16px 16px 15px',
          border: '0.5px solid rgba(223, 139, 37, 0.58)',
          boxShadow: '0 16px 36px rgba(15, 24, 38, 0.2)',
          marginBottom: 16,
        }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
          <span
            style={{
              fontSize: 10,
              fontWeight: 700,
              letterSpacing: '0.16em',
              textTransform: 'uppercase',
              color: '#ffcf7d',
            }}
          >
            Wedding Day · મુખ્ય મુહૂર્ત
          </span>
          <span
            style={{
              fontSize: 11,
              padding: '3px 9px',
              borderRadius: 999,
              background: 'rgba(223, 139, 37, 0.18)',
              border: '0.5px solid rgba(223, 139, 37, 0.45)',
              color: '#ffd996',
              whiteSpace: 'nowrap',
            }}
          >
            {weddingEvent.dayLabel}
          </span>
        </div>

        <div className="gu-text" style={{ fontSize: 21, fontWeight: 700, marginTop: 5, color: '#ffffff' }}>
          {weddingEvent.nameGu}
        </div>
        <div className="readable-copy" style={{ color: '#e6dcc8', marginTop: 2 }}>
          <strong style={{ color: '#ffcf7d' }}>{weddingEvent.timeDisplay} IST</strong> ·{' '}
          <span className="gu-ui">{weddingEvent.timeGu}</span>
        </div>
        <div style={{ display: 'flex', alignItems: 'flex-start', gap: 6, marginTop: 8, fontSize: 13, color: '#dfd6c4' }}>
          <MapPin size={15} style={{ flexShrink: 0, marginTop: 2, color: '#df8b25' }} />
          <span>
            {weddingEvent.venueName} — {weddingEvent.venueArea}
          </span>
        </div>

        {weddingEvent.directionsUrl && (
          <div style={{ marginTop: 10 }}>
            <a
              href={weddingEvent.directionsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="kankotri-btn kankotri-btn-crimson"
              style={{ fontSize: 12, padding: '7px 14px' }}
            >
              <ExternalLink size={12} />
              Directions · રસ્તો જુઓ
            </a>
          </div>
        )}
      </div>

      {/* 3. Day Filter Tabs directly beneath Muhurat Pin */}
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
          { key: 'all', labelGu: 'બધા પ્રસંગો', labelEn: `All (${config.events.length})` },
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

      {/* 4. Heirloom Printed Ceremony Cards (with Kansar thali illustration inside bhojan meal entry) */}
      <div className="schedule-cards-grid">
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

            {/* Meaningful placement of Antique Kansar Thali art directly inside Wedding Feast card */}
            {ev.id === 'bhojan' && (
              <div
                style={{
                  margin: '10px 0',
                  borderRadius: 8,
                  overflow: 'hidden',
                  border: '0.5px solid rgba(181, 138, 74, 0.45)',
                  backgroundColor: '#efe9db',
                  aspectRatio: '16 / 9',
                }}
              >
                <img
                  src={assetUrl('/assets/static/ch10_bhojan.webp')}
                  alt="Traditional Gujarati Kansar and festive brass bhojan thali engraving"
                  loading="lazy"
                  decoding="async"
                  style={{ width: '100%', height: '100%', objectFit: 'cover', objectPosition: '50% 60%', display: 'block' }}
                />
              </div>
            )}

            <p className="readable-copy" style={{ margin: '8px 0 10px', color: '#3b3229' }}>
              {ev.shortNote}
            </p>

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
                  નમૂનાનું સ્થળ · Demo venue
                </span>
              )}

              <button
                type="button"
                onClick={() =>
                  handleCopyText(
                    ev.id,
                    `${ev.nameEn} (${ev.nameGu}) — ${ev.dateISO}, ${ev.timeDisplay} IST | ${ev.venueName}, ${ev.venueArea}`
                  )
                }
                className="kankotri-btn kankotri-btn-brass"
                style={{ fontSize: 12, padding: '7px 12px' }}
              >
                {copiedId === ev.id ? <Check size={12} color="#1a4a46" /> : <Copy size={12} />}
                {copiedId === ev.id ? 'Copied' : 'Copy Details'}
              </button>

              <button
                type="button"
                onClick={() => downloadIcsForEvent(ev, config)}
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

      {/* 5. Dedicated Venues Directory Landmark (#venues) */}
      <section
        id="venues"
        aria-label="Wedding Venues Directory"
        className="cotton-grain"
        style={{
          paddingTop: 'max(68px, calc(env(safe-area-inset-top) + 56px))',
          paddingBottom: 42,
          paddingInline: 'clamp(16px, 4vw, 48px)',
          borderTop: '0.5px solid rgba(181, 138, 74, 0.55)',
          scrollMarginTop: 12,
        }}
      >
        <div style={{ maxWidth: 1020, marginInline: 'auto' }}>
        <div style={{ textAlign: 'center', marginBottom: 16 }}>
          <div style={{ fontSize: 10, fontWeight: 700, letterSpacing: '0.2em', color: '#1a4a46', textTransform: 'uppercase' }}>
            Venue Directory · સ્થળ માર્ગદર્શિકા
          </div>
          <h3 className="gu-text" style={{ margin: '2px 0 0', fontSize: 22, color: '#182538', fontWeight: 700 }}>
            સુરતના ઉત્સવ સ્થળો
          </h3>
          <p className="en-display" style={{ margin: 0, fontSize: 14.5, fontStyle: 'italic', color: '#7d5b28' }}>
            Ceremonies grouped by courtyard &amp; mandap address
          </p>
        </div>

        <div className="venues-cards-grid">
          {venueGroups.map((v, vIdx) => {
            const copyKey = `venue-${vIdx}`;
            return (
              <div
                key={v.key}
                style={{
                  background: '#f7f2e7',
                  border: '0.5px solid rgba(181, 138, 74, 0.65)',
                  borderRadius: 12,
                  padding: '14px 15px',
                  boxShadow: '0 8px 20px rgba(24, 37, 56, 0.05)',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'flex-start', gap: 8 }}>
                  <MapPin size={16} style={{ flexShrink: 0, marginTop: 3, color: '#b83227' }} />
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <h4 style={{ margin: 0, fontSize: 15, fontWeight: 700, color: '#182538' }}>{v.venueName}</h4>
                    <div style={{ fontSize: 12.5, color: '#5a4e42', marginTop: 1 }}>{v.venueArea}</div>
                  </div>
                </div>

                <div
                  style={{
                    marginTop: 10,
                    paddingTop: 8,
                    borderTop: '0.5px dashed rgba(181, 138, 74, 0.45)',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: 6,
                  }}
                >
                  {v.ceremonies.map((c) => (
                    <div
                      key={c.id}
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'baseline',
                        gap: 8,
                        fontSize: 12,
                      }}
                    >
                      <span className="gu-ui" style={{ fontWeight: 600, color: '#231c16' }}>
                        {c.nameGu} · <span style={{ fontWeight: 500, color: '#5a4e42' }}>{c.nameEn}</span>
                      </span>
                      <span style={{ whiteSpace: 'nowrap', fontWeight: 700, color: '#b83227', flexShrink: 0 }}>
                        {c.dateISO === '2027-02-20' ? '20 Feb' : '21 Feb'} · {c.timeDisplay}
                      </span>
                    </div>
                  ))}
                </div>

                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginTop: 11, alignItems: 'center' }}>
                  {v.directionsUrl ? (
                    <a
                      href={v.directionsUrl}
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
                      {v.isDemoVenue ? 'નમૂનાનું સ્થળ · Demo venue' : 'Map pin pending'}
                    </span>
                  )}

                  <button
                    type="button"
                    onClick={() => handleCopyText(copyKey, `${v.venueName}, ${v.venueArea}`)}
                    className="kankotri-btn kankotri-btn-brass"
                    style={{ fontSize: 12, padding: '7px 12px' }}
                  >
                    {copiedId === copyKey ? <Check size={12} color="#1a4a46" /> : <Copy size={12} />}
                    {copiedId === copyKey ? 'Address Copied' : 'Copy Address'}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
        </div>
      </section>
    </>
  );
}
