import { PromptDecorator as Prompt, ExecutionContext } from '@nitrostack/core';

/**
 * IntelligenceReports Prompts
 * 
 * TODO: Add description
 */
export class IntelligenceReportsPrompts {
  @Prompt({
    name: 'intelligencereports-help',
    description: 'TODO: Add description',
  })
  async helpPrompt(args: Record<string, unknown>, context: ExecutionContext) {
    return [
      {
        role: 'user' as const,
        content: {
          type: 'text' as const,
          text: 'TODO: Add prompt content',
        },
      },
    ];
  }
}
