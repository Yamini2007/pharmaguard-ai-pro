'use client';

import { useTheme, useWidgetSDK } from '@nitrostack/widgets';

export const dynamic = 'force-dynamic';

interface AdverseEvent {
  id: string;
  eventName: string;
  drugName: string;
  severity: string;
  count: number;
  prr: number;
  ror: number;
  bcpnn: number;
  confidence: number;
  imageUrl: string;
}

interface AdverseEventsGridData {
  drug: string;
  events: AdverseEvent[];
  totalEvents: number;
}

export default function AdverseEventsGrid() {
  const theme = useTheme();
  const { isReady, getToolOutput } = useWidgetSDK();
  const data = getToolOutput<AdverseEventsGridData>();

  if (!isReady || !data) {
    return (
      <div style={{
        padding: '24px',
        textAlign: 'center',
        color: theme === 'dark' ? '#fff' : '#000',
      }}>
        Loading...
      </div>
    );
  }

  const isDark = theme === 'dark';
  const borderColor = isDark ? '#333' : '#e5e7eb';
  const textColor = isDark ? '#ffffff' : '#000000';
  const mutedColor = isDark ? 'rgba(255,255,255,0.6)' : 'rgba(0,0,0,0.6)';

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case 'critical':
        return { bg: '#fee2e2', text: '#991b1b', icon: '🔴' };
      case 'high':
        return { bg: '#fed7aa', text: '#92400e', icon: '🟠' };
      case 'moderate':
        return { bg: '#fef3c7', text: '#78350f', icon: '🟡' };
      default:
        return { bg: '#dcfce7', text: '#166534', icon: '🟢' };
    }
  };

  const events = data.events ?? [];

  return (
    <div style={{
      padding: '24px',
      background: isDark
        ? 'linear-gradient(135deg, #1a1a1a 0%, #2d2d2d 100%)'
        : 'linear-gradient(135deg, #f8f9fa 0%, #e9ecef 100%)',
      borderRadius: '16px',
      color: textColor,
      maxWidth: '900px',
    }}>
      {/* Header */}
      <div style={{
        marginBottom: '24px',
        paddingBottom: '16px',
        borderBottom: `1px solid ${borderColor}`,
      }}>
        <h2 style={{ margin: '0 0 8px 0', fontSize: '24px', fontWeight: 'bold' }}>
          ⚠️ Adverse Events: {data.drug}
        </h2>
        <p style={{ margin: 0, fontSize: '14px', color: mutedColor }}>
          Pharmacovigilance statistics from FAERS database
        </p>
      </div>

      {/* Summary Stats */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))',
        gap: '12px',
        marginBottom: '24px',
      }}>
        <div style={{
          background: isDark ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.02)',
          borderRadius: '12px',
          padding: '16px',
          border: `1px solid ${borderColor}`,
          textAlign: 'center',
        }}>
          <div style={{ fontSize: '12px', color: mutedColor, marginBottom: '8px' }}>
            Total Events
          </div>
          <div style={{ fontSize: '28px', fontWeight: 'bold', color: '#8b5cf6' }}>
            {events.length}
          </div>
        </div>

        <div style={{
          background: isDark ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.02)',
          borderRadius: '12px',
          padding: '16px',
          border: `1px solid ${borderColor}`,
          textAlign: 'center',
        }}>
          <div style={{ fontSize: '12px', color: mutedColor, marginBottom: '8px' }}>
            Critical
          </div>
          <div style={{ fontSize: '28px', fontWeight: 'bold', color: '#dc2626' }}>
            {events.filter(e => e.severity === 'critical').length}
          </div>
        </div>

        <div style={{
          background: isDark ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.02)',
          borderRadius: '12px',
          padding: '16px',
          border: `1px solid ${borderColor}`,
          textAlign: 'center',
        }}>
          <div style={{ fontSize: '12px', color: mutedColor, marginBottom: '8px' }}>
            High
          </div>
          <div style={{ fontSize: '28px', fontWeight: 'bold', color: '#f97316' }}>
            {events.filter(e => e.severity === 'high').length}
          </div>
        </div>

        <div style={{
          background: isDark ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.02)',
          borderRadius: '12px',
          padding: '16px',
          border: `1px solid ${borderColor}`,
          textAlign: 'center',
        }}>
          <div style={{ fontSize: '12px', color: mutedColor, marginBottom: '8px' }}>
            Avg PRR
          </div>
          <div style={{ fontSize: '28px', fontWeight: 'bold', color: '#8b5cf6' }}>
            {(events.reduce((sum, e) => sum + e.prr, 0) / Math.max(1, events.length)).toFixed(2)}
          </div>
        </div>
      </div>

      {/* Events Grid */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))',
        gap: '16px',
      }}>
        {events.map((event) => {
          const colors = getSeverityColor(event.severity);
          return (
            <div key={event.id} style={{
              background: isDark ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.02)',
              borderRadius: '12px',
              overflow: 'hidden',
              border: `1px solid ${borderColor}`,
              transition: 'all 0.3s ease',
              cursor: 'pointer',
              display: 'flex',
              flexDirection: 'column',
            }}>
              {/* Image */}
              <div style={{
                width: '100%',
                height: '160px',
                background: isDark ? '#2d2d2d' : '#e5e7eb',
                overflow: 'hidden',
                position: 'relative',
              }}>
                {event.imageUrl ? (
                  <img
                    src={event.imageUrl}
                    alt={event.eventName}
                    style={{
                      width: '100%',
                      height: '100%',
                      objectFit: 'cover',
                    }}
                  />
                ) : (
                  <div style={{
                    width: '100%',
                    height: '100%',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: '48px',
                  }}>
                    💊
                  </div>
                )}
              </div>

              {/* Content */}
              <div style={{
                padding: '16px',
                flex: 1,
                display: 'flex',
                flexDirection: 'column',
              }}>
                {/* Severity Badge */}
                <div style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '6px',
                  padding: '4px 8px',
                  borderRadius: '6px',
                  background: colors.bg,
                  color: colors.text,
                  fontSize: '11px',
                  fontWeight: 'bold',
                  marginBottom: '8px',
                  width: 'fit-content',
                }}>
                  <span>{colors.icon}</span>
                  <span>{event.severity.toUpperCase()}</span>
                </div>

                {/* Event Name */}
                <h3 style={{
                  margin: '0 0 8px 0',
                  fontSize: '14px',
                  fontWeight: '600',
                  lineHeight: '1.3',
                }}>
                  {event.eventName}
                </h3>

                {/* Count */}
                <div style={{
                  fontSize: '12px',
                  color: mutedColor,
                  marginBottom: '12px',
                }}>
                  <strong>{event.count.toLocaleString()}</strong> reports in FAERS
                </div>

                {/* Stats Grid */}
                <div style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(2, 1fr)',
                  gap: '8px',
                  fontSize: '11px',
                  marginTop: 'auto',
                  paddingTop: '12px',
                  borderTop: `1px solid ${borderColor}`,
                }}>
                  <div>
                    <div style={{ color: mutedColor, marginBottom: '2px' }}>PRR</div>
                    <div style={{ fontWeight: 'bold', color: '#8b5cf6' }}>
                      {event.prr.toFixed(2)}
                    </div>
                  </div>
                  <div>
                    <div style={{ color: mutedColor, marginBottom: '2px' }}>ROR</div>
                    <div style={{ fontWeight: 'bold', color: '#8b5cf6' }}>
                      {event.ror.toFixed(2)}
                    </div>
                  </div>
                  <div>
                    <div style={{ color: mutedColor, marginBottom: '2px' }}>BCPNN</div>
                    <div style={{ fontWeight: 'bold', color: '#8b5cf6' }}>
                      {event.bcpnn.toFixed(2)}
                    </div>
                  </div>
                  <div>
                    <div style={{ color: mutedColor, marginBottom: '2px' }}>Conf.</div>
                    <div style={{ fontWeight: 'bold', color: '#8b5cf6' }}>
                      {(event.confidence * 100).toFixed(0)}%
                    </div>
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {events.length === 0 && (
        <div style={{
          padding: '40px 24px',
          textAlign: 'center',
          color: mutedColor,
        }}>
          <div style={{ fontSize: '48px', marginBottom: '12px' }}>✓</div>
          <div style={{ fontSize: '14px' }}>
            No adverse events found for {data.drug}
          </div>
        </div>
      )}

      {/* Footer */}
      <div style={{
        marginTop: '24px',
        paddingTop: '12px',
        borderTop: `1px solid ${borderColor}`,
        fontSize: '11px',
        color: mutedColor,
        textAlign: 'center',
      }}>
        ✨ PharmaGuard AI Pro - Pharmacovigilance Intelligence
      </div>
    </div>
  );
}
