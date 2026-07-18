'use client';

import { useTheme, useWidgetSDK } from '@nitrostack/widgets';

export const dynamic = 'force-dynamic';

interface Interaction {
  drug1: string;
  drug2: string;
  severity: string;
  fdaSeverity: string;
  description: string;
  faersCount: number;
  prr: number;
  ror: number;
  bcpnn: number;
  confidence: number;
}

interface InteractionDashboardData {
  drugs: Array<{ name: string; dosage?: string }>;
  interactions: Interaction[];
  riskScore: number;
  riskLevel?: string;
}

export default function InteractionDashboard() {
  const theme = useTheme();
  const { isReady, getToolOutput } = useWidgetSDK();
  const data = getToolOutput<InteractionDashboardData>();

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
  const bgColor = isDark ? '#1a1a1a' : '#ffffff';
  const borderColor = isDark ? '#333' : '#e5e7eb';
  const textColor = isDark ? '#ffffff' : '#000000';
  const mutedColor = isDark ? 'rgba(255,255,255,0.6)' : 'rgba(0,0,0,0.6)';

  const riskScore = data.riskScore ?? 0;
  const riskLevel = data.riskLevel || (riskScore > 70 ? 'critical' : riskScore > 40 ? 'high' : riskScore > 20 ? 'moderate' : 'low');

  const getRiskColor = (level: string) => {
    switch (level) {
      case 'critical':
        return '#dc2626';
      case 'high':
        return '#f97316';
      case 'moderate':
        return '#eab308';
      case 'low':
        return '#22c55e';
      default:
        return '#6b7280';
    }
  };

  const getSeverityBadgeColor = (severity: string) => {
    switch (severity) {
      case 'critical':
        return { bg: '#fee2e2', text: '#991b1b' };
      case 'high':
        return { bg: '#fed7aa', text: '#92400e' };
      case 'moderate':
        return { bg: '#fef3c7', text: '#78350f' };
      default:
        return { bg: '#dcfce7', text: '#166534' };
    }
  };

  const interactions = data.interactions ?? [];
  const drugs = data.drugs ?? [];

  return (
    <div style={{
      padding: '24px',
      background: isDark
        ? 'linear-gradient(135deg, #1a1a1a 0%, #2d2d2d 100%)'
        : 'linear-gradient(135deg, #f8f9fa 0%, #e9ecef 100%)',
      borderRadius: '16px',
      color: textColor,
      maxWidth: '600px',
      boxShadow: '0 10px 30px rgba(0,0,0,0.1)',
    }}>
      {/* Header */}
      <div style={{
        marginBottom: '24px',
        paddingBottom: '16px',
        borderBottom: `1px solid ${borderColor}`,
      }}>
        <h2 style={{ margin: '0 0 8px 0', fontSize: '24px', fontWeight: 'bold' }}>
          💊 Drug Interaction Dashboard
        </h2>
        <p style={{ margin: 0, fontSize: '14px', color: mutedColor }}>
          Clinical pharmacovigilance analysis
        </p>
      </div>

      {/* Risk Gauge */}
      <div style={{
        background: isDark ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.02)',
        borderRadius: '12px',
        padding: '20px',
        marginBottom: '20px',
        border: `1px solid ${borderColor}`,
      }}>
        <div style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          marginBottom: '16px',
        }}>
          <span style={{ fontSize: '14px', fontWeight: '600' }}>Risk Assessment</span>
          <span style={{
            padding: '4px 12px',
            borderRadius: '20px',
            background: getRiskColor(riskLevel),
            color: 'white',
            fontSize: '12px',
            fontWeight: 'bold',
            textTransform: 'uppercase',
          }}>
            {riskLevel}
          </span>
        </div>

        {/* Risk Score Bar */}
        <div style={{
          width: '100%',
          height: '24px',
          background: isDark ? 'rgba(255,255,255,0.1)' : 'rgba(0,0,0,0.1)',
          borderRadius: '12px',
          overflow: 'hidden',
          marginBottom: '12px',
        }}>
          <div style={{
            width: `${Math.min(riskScore, 100)}%`,
            height: '100%',
            background: `linear-gradient(90deg, ${getRiskColor(riskLevel)} 0%, ${getRiskColor(riskLevel)}dd 100%)`,
            transition: 'width 0.3s ease',
          }} />
        </div>

        <div style={{
          display: 'flex',
          justifyContent: 'space-between',
          fontSize: '12px',
          color: mutedColor,
        }}>
          <span>Risk Score</span>
          <span style={{ fontWeight: 'bold', color: textColor }}>
            {riskScore.toFixed(1)}/100
          </span>
        </div>
      </div>

      {/* Medications */}
      <div style={{
        background: isDark ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.02)',
        borderRadius: '12px',
        padding: '16px',
        marginBottom: '20px',
        border: `1px solid ${borderColor}`,
      }}>
        <h3 style={{ margin: '0 0 12px 0', fontSize: '14px', fontWeight: '600' }}>
          📋 Medications ({drugs.length})
        </h3>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
          {drugs.map((drug, idx) => (
            <div key={idx} style={{
              padding: '8px 12px',
              background: isDark ? 'rgba(139, 92, 246, 0.1)' : 'rgba(139, 92, 246, 0.05)',
              borderRadius: '8px',
              fontSize: '13px',
              border: `1px solid ${isDark ? 'rgba(139, 92, 246, 0.3)' : 'rgba(139, 92, 246, 0.2)'}`,
            }}>
              <strong>{drug.name}</strong>
              {drug.dosage && <span style={{ color: mutedColor, marginLeft: '8px' }}>({drug.dosage})</span>}
            </div>
          ))}
        </div>
      </div>

      {/* Interactions */}
      <div style={{
        background: isDark ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.02)',
        borderRadius: '12px',
        padding: '16px',
        border: `1px solid ${borderColor}`,
      }}>
        <h3 style={{ margin: '0 0 12px 0', fontSize: '14px', fontWeight: '600' }}>
          ⚠️ Interactions ({interactions.length})
        </h3>

        {interactions.length === 0 ? (
          <div style={{
            padding: '16px',
            textAlign: 'center',
            color: mutedColor,
            fontSize: '13px',
          }}>
            ✓ No significant interactions detected
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            {interactions.map((interaction, idx) => {
              const colors = getSeverityBadgeColor(interaction.severity);
              return (
                <div key={idx} style={{
                  padding: '12px',
                  background: isDark ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.03)',
                  borderRadius: '8px',
                  border: `1px solid ${borderColor}`,
                }}>
                  <div style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'start',
                    marginBottom: '8px',
                  }}>
                    <div style={{ flex: 1 }}>
                      <div style={{ fontSize: '13px', fontWeight: '600', marginBottom: '4px' }}>
                        {interaction.drug1} ↔ {interaction.drug2}
                      </div>
                      <div style={{ fontSize: '12px', color: mutedColor, lineHeight: '1.4' }}>
                        {interaction.description}
                      </div>
                    </div>
                    <span style={{
                      padding: '4px 8px',
                      borderRadius: '6px',
                      background: colors.bg,
                      color: colors.text,
                      fontSize: '11px',
                      fontWeight: 'bold',
                      whiteSpace: 'nowrap',
                      marginLeft: '8px',
                    }}>
                      {interaction.severity.toUpperCase()}
                    </span>
                  </div>

                  {/* Stats */}
                  <div style={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(4, 1fr)',
                    gap: '8px',
                    fontSize: '11px',
                    marginTop: '8px',
                    paddingTop: '8px',
                    borderTop: `1px solid ${borderColor}`,
                  }}>
                    <div>
                      <div style={{ color: mutedColor, marginBottom: '2px' }}>PRR</div>
                      <div style={{ fontWeight: 'bold', color: '#8b5cf6' }}>
                        {interaction.prr.toFixed(2)}
                      </div>
                    </div>
                    <div>
                      <div style={{ color: mutedColor, marginBottom: '2px' }}>ROR</div>
                      <div style={{ fontWeight: 'bold', color: '#8b5cf6' }}>
                        {interaction.ror.toFixed(2)}
                      </div>
                    </div>
                    <div>
                      <div style={{ color: mutedColor, marginBottom: '2px' }}>BCPNN</div>
                      <div style={{ fontWeight: 'bold', color: '#8b5cf6' }}>
                        {interaction.bcpnn.toFixed(2)}
                      </div>
                    </div>
                    <div>
                      <div style={{ color: mutedColor, marginBottom: '2px' }}>Conf.</div>
                      <div style={{ fontWeight: 'bold', color: '#8b5cf6' }}>
                        {(interaction.confidence * 100).toFixed(0)}%
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Footer */}
      <div style={{
        marginTop: '16px',
        paddingTop: '12px',
        borderTop: `1px solid ${borderColor}`,
        fontSize: '11px',
        color: mutedColor,
        textAlign: 'center',
      }}>
        ✨ PharmaGuard AI Pro - Clinical Intelligence Platform
      </div>
    </div>
  );
}
