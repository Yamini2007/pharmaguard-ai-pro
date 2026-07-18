import { ToolDecorator as Tool, z, ExecutionContext, Injectable, Widget } from '@nitrostack/core';
import * as fs from 'fs';
import * as path from 'path';

interface Drug {
  name: string;
  dosage?: string;
}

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

interface AnalysisPrescriptionResult {
  drugs: Drug[];
  interactions: Interaction[];
  riskScore: number;
}

interface CheckInteractionsResult {
  drugs: string[];
  interactions: Interaction[];
  riskScore: number;
  riskLevel: string;
}

/**
 * PrescriptionAnalysis Tools
 * 
 * Analyzes prescriptions for drug interactions and adverse events
 */
@Injectable()
export class PrescriptionAnalysisTools {
  private interactionsData: Interaction[] = [];

  constructor() {
    this.loadInteractionsData();
  }

  private loadInteractionsData() {
    try {
      const fixturesPath = path.join(process.cwd(), 'fixtures', 'interactions.json');
      const data = fs.readFileSync(fixturesPath, 'utf-8');
      this.interactionsData = JSON.parse(data);
    } catch (error) {
      // Fallback to empty array if file not found
      this.interactionsData = [];
    }
  }

  @Tool({
    name: 'analyze-prescription',
    description: 'Analyze a prescription for drug interactions and calculate risk scores',
    inputSchema: z.object({
      drugs: z.array(z.object({
        name: z.string().describe('Drug name'),
        dosage: z.string().optional().describe('Drug dosage'),
      })).describe('List of drugs in the prescription'),
    }),
  })
  @Widget({ route: 'interaction-dashboard' })
  async analyzePrescription(
    input: { drugs: Drug[] },
    context: ExecutionContext
  ): Promise<AnalysisPrescriptionResult> {
    context.logger.info(`Analyzing prescription with ${input.drugs.length} drugs`);

    const drugNames = input.drugs.map(d => d.name.toLowerCase());
    const interactions: Interaction[] = [];
    let totalRiskScore = 0;

    // Find interactions between drugs
    for (let i = 0; i < drugNames.length; i++) {
      for (let j = i + 1; j < drugNames.length; j++) {
        const interaction = this.interactionsData.find(
          (int) =>
            (int.drug1.toLowerCase() === drugNames[i] && int.drug2.toLowerCase() === drugNames[j]) ||
            (int.drug1.toLowerCase() === drugNames[j] && int.drug2.toLowerCase() === drugNames[i])
        );

        if (interaction) {
          interactions.push(interaction);
          // Calculate risk score based on severity
          const severityScore = interaction.severity === 'critical' ? 3 : interaction.severity === 'high' ? 2 : 1;
          totalRiskScore += severityScore * interaction.prr;
        }
      }
    }

    const riskScore = Math.min(100, (totalRiskScore / (input.drugs.length * 2)) * 10);

    return {
      drugs: input.drugs,
      interactions,
      riskScore,
    };
  }

  @Tool({
    name: 'check-interactions',
    description: 'Check for interactions between a list of drugs and return interaction matrix with FDA/FAERS severity',
    inputSchema: z.object({
      drugs: z.array(z.string()).describe('List of drug names to check'),
    }),
  })
  @Widget({ route: 'interaction-dashboard' })
  async checkInteractions(
    input: { drugs: string[] },
    context: ExecutionContext
  ): Promise<CheckInteractionsResult> {
    context.logger.info(`Checking interactions for drugs: ${input.drugs.join(', ')}`);

    const drugNames = input.drugs.map(d => d.toLowerCase());
    const interactions: Interaction[] = [];
    let totalRiskScore = 0;

    // Find interactions between drugs
    for (let i = 0; i < drugNames.length; i++) {
      for (let j = i + 1; j < drugNames.length; j++) {
        const interaction = this.interactionsData.find(
          (int) =>
            (int.drug1.toLowerCase() === drugNames[i] && int.drug2.toLowerCase() === drugNames[j]) ||
            (int.drug1.toLowerCase() === drugNames[j] && int.drug2.toLowerCase() === drugNames[i])
        );

        if (interaction) {
          interactions.push(interaction);
          const severityScore = interaction.severity === 'critical' ? 3 : interaction.severity === 'high' ? 2 : 1;
          totalRiskScore += severityScore * interaction.prr;
        }
      }
    }

    const riskScore = Math.min(100, (totalRiskScore / Math.max(1, drugNames.length * 2)) * 10);
    const riskLevel = riskScore > 70 ? 'critical' : riskScore > 40 ? 'high' : riskScore > 20 ? 'moderate' : 'low';

    return {
      drugs: input.drugs,
      interactions,
      riskScore,
      riskLevel,
    };
  }
}
