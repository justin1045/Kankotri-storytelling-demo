import { ArrowDown, Clock, MapPin, X } from 'lucide-react';
import { WeddingConfig, weddingData } from '../data/weddingData';

interface QuickScheduleModalProps {
  open: boolean;
  onClose: () => void;
  onJumpToFullSchedule: () => void;
  onJumpToVenues?: () => void;
  config?: WeddingConfig;
}

/**
 * Instant 1-tap Muhurat & Venue Quick Drawer.
 * Allows returning guests on the wedding day to check times and venues immediately
 * from any pinned scroll chapter without waiting or scrolling through stories.
 */
export function QuickScheduleModal({
  open,
  onClose,
  onJumpToFullSchedule,
  onJumpToVenues,
  config = weddingData,
}: QuickScheduleModalProps) {
  if (!open) return null;

  const weddingEvent = config.events.find((e) => e.id === 'hastmelap') ?? config.events[0];

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Quick Wedding Day Muhurat and Schedule"
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 60,
        display: 'flex',
        alignItems: 'flex-end',
        justifyContent: 'center',
        background: 'rgba(15, 24, 38, 0.68)',
        backdropFilter: 'blur(6px)',
        WebkitBackdropFilter: 'blur(6px)',
      }}
      onClick={onClose}
    >
      <div
        className="cotton-grain"
        onClick={(e) => e.stopPropagation()}
        style={{
          width: 'min(100%, 472px)',
          maxHeight: '86svh',
          overflowY: 'auto',
          borderTopLeftRadius: 24,
          borderTopRightRadius: 24,
          borderTop: '1px solid rgba(181, 138, 74, 0.65)',
          padding: '18px 18px max(24px, env(safe-area-inset-bottom))',
          boxShadow: '0 -18px 60px rgba(15, 24, 38, 0.35)',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 14 }}>
          <div>
            <div style={{ fontSize: 10, letterSpacing: '0.18em', color: '#b83227', fontWeight: 700, textTransform: 'uppercase' }}>
              One-Tap Wedding Guide
            </div>
            <h2 className="gu-text" style={{ margin: 0, fontSize: 22, color: '#182538', fontWeight: 700 }}>
              લગ્ન કાર્યક્રમ અને સ્થળ
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close quick schedule"
            className="kankotri-icon-btn"
            style={{ background: '#efe9db', color: '#182538' }}
          >
            <X size={16} />
          </button>
        </div>

        {/* Highlighted Main Muhurat */}
        <div
          style={{
            background: '#182538',
            color: '#f7f2e7',
            borderRadius: 14,
            padding: '14px 14px 12px',
            border: '1px solid rgba(223, 139, 37, 0.5)',
            marginBottom: 14,
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
            <span style={{ fontSize: 10, letterSpacing: '0.14em', color: '#ffcf7d', fontWeight: 700, textTransform: 'uppercase' }}>
              Shubh Muhurat · મુખ્ય મુહૂર્ત
            </span>
            <span style={{ fontSize: 11, color: '#ffd996', fontWeight: 600, whiteSpace: 'nowrap' }}>{new Intl.DateTimeFormat('gu-IN-u-nu-gujr', {dateStyle: 'long', timeZone: 'Asia/Kolkata'}).format(new Date(weddingEvent.dateISO + 'T12:00:00+05:30'))}</span>
          </div>
          <div className="gu-text" style={{ fontSize: 19, fontWeight: 700, marginTop: 3 }}>
            {weddingEvent.nameGu}
          </div>
          <div style={{ fontSize: 13.5, color: '#ffcf7d', fontWeight: 700 }}>
            {weddingEvent.timeDisplay} IST · <span className="gu-ui">{weddingEvent.timeGu}</span>
          </div>
          <div style={{ display: 'flex', alignItems: 'flex-start', gap: 6, marginTop: 6, fontSize: 12.5, color: '#e6dcc8' }}>
            <MapPin size={14} style={{ flexShrink: 0, marginTop: 2, color: '#df8b25' }} />
            <span>
              {weddingEvent.venueName} — {weddingEvent.venueArea}
            </span>
          </div>
        </div>

        {/* Compact All-5 List */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginBottom: 16 }}>
          {config.events.map((ev) => (
            <div
              key={ev.id}
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                gap: 10,
                padding: '10px 12px',
                borderRadius: 10,
                background: '#f7f2e7',
                border: '0.5px solid rgba(181, 138, 74, 0.45)',
              }}
            >
              <div style={{ minWidth: 0 }}>
                <div className="gu-ui" style={{ fontSize: 14, fontWeight: 700, color: '#182538' }}>
                  {ev.nameGu}
                </div>
                <div style={{ fontSize: 11.5, color: '#5a4e42', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                  {ev.venueName}
                </div>
              </div>
              <div style={{ textAlign: 'right', flexShrink: 0 }}>
                <div style={{ display: 'inline-flex', alignItems: 'center', gap: 3, fontSize: 12, fontWeight: 700, color: '#b83227' }}>
                  <Clock size={11} />
                  {ev.timeDisplay}
                </div>
                <div style={{ fontSize: 10.5, color: '#7d5b28' }}>{ev.dayLabel.split('·')[1]?.trim() ?? ev.dayLabel}</div>
              </div>
            </div>
          ))}
        </div>

        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          <button
            type="button"
            onClick={onJumpToFullSchedule}
            className="kankotri-btn kankotri-btn-crimson"
            style={{ flex: 1, padding: '11px 14px', fontSize: 13 }}
          >
            <ArrowDown size={14} />
            <span>Schedule · કાર્યક્રમ</span>
          </button>
          {onJumpToVenues && (
            <button
              type="button"
              onClick={onJumpToVenues}
              className="kankotri-btn kankotri-btn-brass"
              style={{ padding: '11px 14px', fontSize: 13 }}
            >
              <MapPin size={14} color="#b83227" />
              <span>Venues · સ્થળ</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
