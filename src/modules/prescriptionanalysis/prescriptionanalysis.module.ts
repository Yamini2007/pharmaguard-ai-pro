import { Module } from '@nitrostack/core';
import { PrescriptionAnalysisTools } from './prescriptionanalysis.tools.js';
import { PrescriptionAnalysisResources } from './prescriptionanalysis.resources.js';
import { PrescriptionAnalysisPrompts } from './prescriptionanalysis.prompts.js';

@Module({
  name: 'prescriptionanalysis',
  description: 'Prescription analysis module for drug interaction detection and risk scoring',
  controllers: [PrescriptionAnalysisTools, PrescriptionAnalysisResources, PrescriptionAnalysisPrompts],
})
export class PrescriptionAnalysisModule {}
