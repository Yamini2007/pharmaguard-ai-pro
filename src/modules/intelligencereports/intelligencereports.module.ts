import { Module } from '@nitrostack/core';
import { IntelligenceReportsTools } from './intelligencereports.tools.js';
import { IntelligenceReportsResources } from './intelligencereports.resources.js';
import { IntelligenceReportsPrompts } from './intelligencereports.prompts.js';

@Module({
  name: 'intelligencereports',
  description: 'Intelligence reports module for adverse event analysis and clinical report generation',
  controllers: [IntelligenceReportsTools, IntelligenceReportsResources, IntelligenceReportsPrompts],
})
export class IntelligenceReportsModule {}
