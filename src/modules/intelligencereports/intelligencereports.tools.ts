import { ToolDecorator as Tool, z, ExecutionContext, Injectable, Widget } from '@nitrostack/core';
import * as fs from 'fs';
import * as path from 'path';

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

interface GenerateReportResult {
  summary: string;
  drugs: string[];
  interactions: Array<{
    drug1: string;
    drug2: string;
    severity: string;
    description: string;
    prr: number;
    ror: number;
    bcpnn: number;
  }>;
  statistics: {
    totalInteractions: number;
    criticalCount: number;
    highCount: number;
    moderateCount: number;
  };
  exportUrl?: string;
}

interface ListAdverseEventsResult {
  drug: string;
  events: AdverseEvent[];
  totalEvents: number;
}

/**
 * IntelligenceReports Tools
 * 
 * Generates clinical intelligence reports and lists adverse events
 */
@Injectable()
export class IntelligenceReportsTools {
  private adverseEventsData: AdverseEvent[] = [];

  constructor() {
    this.loadAdverseEventsData();
  }

  private loadAdverseEventsData() {
    try {
      const fixturesPath = path.join(process.cwd(), 'fixtures', 'adverse-events.json');
      const data = fs.readFileSync(fixturesPath, 'utf-8');
      this.adverseEventsData = JSON.parse(data);
    } catch (error) {
      // Fallback to empty array if file not found
      this.adverseEventsData = [];
    }
  }

  @Tool({
    name: 'list-adverse-events',
    description: 'List adverse events and pharmacovigilance statistics for a drug',
    inputSchema: z.object({
      drugName: z.string().describe('Name of the drug to query'),
    }),
  })
  @Widget({ route: 'adverse-events-grid' })
  async listAdverseEvents(
    input: { drugName: string },
    context: ExecutionContext
  ): Promise<ListAdverseEventsResult> {
    context.logger.info(`Listing adverse events for drug: ${input.drugName}`);

    const events = this.adverseEventsData.filter(
      (event) => event.drugName.toLowerCase() === input.drugName.toLowerCase()
    );

    return {
      drug: input.drugName,
      events,
      totalEvents: events.length,
    };
  }

  @Tool({
    name: 'generate-report',
    description: 'Generate a clinical intelligence report for drug interactions with pharmacovigilance statistics',
    inputSchema: z.object({
      drugs: z.array(z.string()).describe('List of drugs to analyze'),
      interactions: z.array(z.object({
        drug1: z.string(),
        drug2: z.string(),
        severity: z.string(),
        description: z.string(),
        prr: z.number(),
        ror: z.number(),
        bcpnn: z.number(),
      })).optional().describe('Optional pre-computed interactions'),
    }),
  })
  async generateReport(
    input: { drugs: string[]; interactions?: Array<any> },
    context: ExecutionContext
  ): Promise<GenerateReportResult> {
    context.logger.info(`Generating clinical report for drugs: ${input.drugs.join(', ')}`);

    const interactions = input.interactions || [];
    const criticalCount = interactions.filter((i) => i.severity === 'critical').length;
    const highCount = interactions.filter((i) => i.severity === 'high').length;
    const moderateCount = interactions.filter((i) => i.severity === 'moderate').length;

    const summary = `
# Clinical Intelligence Report

## Patient Medications
${input.drugs.map((drug) => `- ${drug}`).join('\n')}

## Drug Interaction Analysis
Total interactions detected: ${interactions.length}
- Critical: ${criticalCount}
- High: ${highCount}
- Moderate: ${moderateCount}

## Pharmacovigilance Statistics

### Proportional Reporting Ratio (PRR)
The PRR measures the disproportionality of adverse event reporting. Values > 1 indicate increased reporting.

### Reporting Odds Ratio (ROR)
The ROR is another measure of disproportionality, calculated as the odds of the adverse event in the drug group vs. other drugs.

### Bayesian Confidence Propagation Neural Network (BCPNN)
BCPNN uses Bayesian statistics to identify signals in adverse event data.

## Clinical Recommendations
1. Monitor patient closely for signs of adverse interactions
2. Consider alternative medications if available
3. Adjust dosing as needed based on clinical response
4. Schedule follow-up appointments to assess tolerance

## Evidence-Based References
- FDA Adverse Event Reporting System (FAERS)
- Clinical pharmacology databases
- Published drug interaction studies

---
Generated: ${new Date().toISOString()}
    `.trim();

    return {
      summary,
      drugs: input.drugs,
      interactions,
      statistics: {
        totalInteractions: interactions.length,
        criticalCount,
        highCount,
        moderateCount,
      },
    };
  }
}
