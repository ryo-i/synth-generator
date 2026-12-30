export type WaveType = 'sine' | 'triangle' | 'sawtooth' | 'pulse';
export type NoiseWaveType = 'white' | 'brown' | 'pink';
export type LfoWaveType = 'sine' | 'triangle' | 'sawtooth' | 'square';
export type FilterType = 'lowpass' | 'highpass' | 'bandpass';
export type RollOff = -12 | -24 | -48 | -96;

export type SynthSettings = {
  waveType1: WaveType;
  waveType2: WaveType;
  waveType3: WaveType;
  waveTypeNoise: NoiseWaveType;
  pulseWidth1: number;
  pulseWidth2: number;
  pulseWidth3: number;
  octave1: number;
  octave2: number;
  octave3: number;
  coarse1: number;
  coarse2: number;
  coarse3: number;
  fine1: number;
  fine2: number;
  fine3: number;
  mixer1: number;
  mixer2: number;
  mixer3: number;
  mixerNoise: number;
  filterType: FilterType;
  cutOff: number;
  resonance: number;
  rollOff: RollOff;
  attack1: number;
  decay1: number;
  sustain1: number;
  release1: number;
  amountEgOsc1: number;
  amountEgOsc2: number;
  amountEgOsc3: number;
  attack2: number;
  decay2: number;
  sustain2: number;
  release2: number;
  amountEg2: number;
  attack3: number;
  decay3: number;
  sustain3: number;
  release3: number;
  amountEg3: number;
  waveTypeLfo1: LfoWaveType;
  frequencyLfo1: number;
  delayLfo1: number;
  minLfo1: number;
  maxLfo1: number;
  amountLfoOsc1: number;
  amountLfoOsc2: number;
  amountLfoOsc3: number;
  waveTypeLfo2: LfoWaveType;
  frequencyLfo2: number;
  delayLfo2: number;
  minLfo2: number;
  maxLfo2: number;
  amountLfo2: number;
  waveTypeLfo3: LfoWaveType;
  frequencyLfo3: number;
  delayLfo3: number;
  minLfo3: number;
  maxLfo3: number;
  amountLfo3: number;
  distortionValue: number;
  distortionWet: number;
  chorusFrequency: number;
  chorusDelayTime: number;
  chorusDepth: number;
  chorusWet: number;
  delayTime: number;
  delayFeedback: number;
  delayWet: number;
  reverbDecay: number;
  reverbWet: number;
};

export const initSettings: SynthSettings = {
  waveType1: 'sawtooth',
  waveType2: 'sawtooth',
  waveType3: 'sawtooth',
  waveTypeNoise: 'white',
  pulseWidth1: 0,
  pulseWidth2: 0,
  pulseWidth3: 0,
  octave1: 0,
  octave2: 0,
  octave3: 0,
  coarse1: 0,
  coarse2: 0,
  coarse3: 0,
  fine1: 0,
  fine2: 0,
  fine3: 0,
  mixer1: 0.5,
  mixer2: 0,
  mixer3: 0,
  mixerNoise: 0,
  filterType: 'lowpass',
  cutOff: 10000,
  resonance: 0,
  rollOff: -12,
  attack1: 0.01,
  decay1: 0.01,
  sustain1: 0,
  release1: 0.01,
  amountEgOsc1: 0,
  amountEgOsc2: 0,
  amountEgOsc3: 0,
  attack2: 0.01,
  decay2: 0.01,
  sustain2: 0,
  release2: 0.01,
  amountEg2: 1,
  attack3: 0.01,
  decay3: 0.01,
  sustain3: 1,
  release3: 0.01,
  amountEg3: 1,
  waveTypeLfo1: 'sine',
  frequencyLfo1: 0.01,
  delayLfo1: 0,
  minLfo1: 0,
  maxLfo1: 0,
  amountLfoOsc1: 0,
  amountLfoOsc2: 0,
  amountLfoOsc3: 0,
  waveTypeLfo2: 'sine',
  frequencyLfo2: 0.01,
  delayLfo2: 0,
  minLfo2: 0,
  maxLfo2: 0,
  amountLfo2: 1,
  waveTypeLfo3: 'sine',
  frequencyLfo3: 0.01,
  delayLfo3: 0,
  minLfo3: 0,
  maxLfo3: 0,
  amountLfo3: 0,
  distortionValue: 0,
  distortionWet: 0,
  chorusFrequency: 0,
  chorusDelayTime: 0,
  chorusDepth: 0,
  chorusWet: 0,
  delayTime: 0,
  delayFeedback: 0,
  delayWet: 0,
  reverbDecay: 0.01,
  reverbWet: 0,
};

export function cloneSettings(settings: SynthSettings): SynthSettings {
  return { ...settings };
}

export function mergeSettings(
  base: SynthSettings,
  overrides: Partial<SynthSettings>,
): SynthSettings {
  return { ...base, ...overrides };
}

export function isSameSettings(a: SynthSettings, b: SynthSettings): boolean {
  return (Object.keys(a) as (keyof SynthSettings)[]).every((key) => a[key] === b[key]);
}
