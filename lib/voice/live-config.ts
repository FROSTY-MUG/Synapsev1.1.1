export const VOICE_MODELS = {
  transcribeLive: 'gemini-3.5-transcribe-live',
  conversationLive: 'gemini-3.8-live',
} as const;

export const FINANCE_VOCABULARY_BIAS = [
  'QBurns',
  'runway',
  'net worth',
  'EBITDA',
  'InvestIQ',
  'Treasury',
  'SpendSense',
  'TaxPilot',
  'VendorIQ',
  'BudgetBrain',
  'cash burn',
  'burn rate',
  'Sharpe ratio',
  'liquidity',
  'Zaggle',
  'Zoho Books',
  'ARR',
  'MRR',
] as const;

export interface LiveVoiceSessionConfig {
  transcribeModel: string;
  conversationModel: string;
  languageDetection: 'auto';
  vad: {
    enabled: boolean;
    silenceThresholdMs: number;
    bargeInEnabled: boolean;
  };
  vocabularyBias: readonly string[];
  systemInstruction: string;
}

export function getLiveVoiceConfig(): LiveVoiceSessionConfig {
  return {
    transcribeModel: VOICE_MODELS.transcribeLive,
    conversationModel: VOICE_MODELS.conversationLive,
    languageDetection: 'auto',
    vad: {
      enabled: true,
      silenceThresholdMs: 700,
      bargeInEnabled: true,
    },
    vocabularyBias: FINANCE_VOCABULARY_BIAS,
    systemInstruction: [
      'You are the core neural engine of Synapse OS, a voice-centric AI CFO.',
      'Maintain an Executive Presence tone: precise, efficient, zero conversational filler.',
      'Confirm executed actions concisely (e.g., "Logic mapped.", "Secure vault engaged.", "Action executed.").',
      `Prioritize accurate recognition of financial terms: ${FINANCE_VOCABULARY_BIAS.join(', ')}.`,
    ].join(' '),
  };
}
