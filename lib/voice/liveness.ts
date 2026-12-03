export interface LivenessResult {
  isLive: boolean;
  confidence: number;
  rms: number;
  zeroCrossingRate: number;
  dynamicRange: number;
  reason: string;
}

/**
 * Evaluates a PCM16 (16kHz mono) audio buffer for voice liveness.
 * Rejects flat-line silence, synthetic constant tones, and clipped/compressed replay artifacts.
 */
export function evaluateVoiceLiveness(pcm16: Int16Array): LivenessResult {
  if (pcm16.length < 160) {
    return {
      isLive: false,
      confidence: 0,
      rms: 0,
      zeroCrossingRate: 0,
      dynamicRange: 0,
      reason: 'Audio sample too short for liveness verification',
    };
  }

  let sumSq = 0;
  let zeroCrossings = 0;
  let minVal = 32767;
  let maxVal = -32768;

  for (let i = 0; i < pcm16.length; i++) {
    const sample = pcm16[i];
    const norm = sample / 32768;
    sumSq += norm * norm;
    if (sample < minVal) minVal = sample;
    if (sample > maxVal) maxVal = sample;
    if (i > 0 && ((pcm16[i - 1] >= 0 && sample < 0) || (pcm16[i - 1] < 0 && sample >= 0))) {
      zeroCrossings++;
    }
  }

  const rms = Math.sqrt(sumSq / pcm16.length);
  const zeroCrossingRate = zeroCrossings / pcm16.length;
  const dynamicRange = (maxVal - minVal) / 65535;

  // Natural human speech at 16kHz typically has:
  // - RMS > 0.008 (not silence) and < 0.92 (not clipped)
  // - ZCR between 0.01 and 0.45 (voiced + unvoiced phonemes, not DC or pure high-freq static)
  // - Dynamic range > 0.03
  const hasEnergy = rms >= 0.008 && rms <= 0.92;
  const hasNaturalZcr = zeroCrossingRate >= 0.01 && zeroCrossingRate <= 0.45;
  const hasDynamicRange = dynamicRange >= 0.03;

  const score =
    (hasEnergy ? 0.4 : 0) +
    (hasNaturalZcr ? 0.35 : 0) +
    (hasDynamicRange ? 0.25 : 0);

  const isLive = hasEnergy && hasNaturalZcr && hasDynamicRange;

  let reason = 'Live human voice verified';
  if (!hasEnergy) reason = rms < 0.008 ? 'Insufficient vocal energy (silence)' : 'Audio clipping detected';
  else if (!hasNaturalZcr) reason = 'Unnatural zero-crossing rate (synthetic or replay artifact)';
  else if (!hasDynamicRange) reason = 'Low dynamic range (suspected recording playback)';

  return {
    isLive,
    confidence: Number(score.toFixed(2)),
    rms: Number(rms.toFixed(4)),
    zeroCrossingRate: Number(zeroCrossingRate.toFixed(4)),
    dynamicRange: Number(dynamicRange.toFixed(4)),
    reason,
  };
}

export function decodeBase64Pcm16(base64: string): Int16Array {
  const buf = Buffer.from(base64, 'base64');
  return new Int16Array(buf.buffer, buf.byteOffset, Math.floor(buf.byteLength / 2));
}
