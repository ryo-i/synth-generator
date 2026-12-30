import { initSettings, mergeSettings, SynthSettings } from './settings';

// 一覧に並べる種類の順番
export const presetCategories = ['Basic', 'Bass', 'Lead', 'Pad', 'Keys', 'Drums'] as const;
export type PresetCategory = typeof presetCategories[number];

export type SynthPreset = {
  id: string;
  name: string;
  category: PresetCategory;
  settings: SynthSettings;
};

// 書かなかった項目は Init の値になる
function createPreset(
  id: string,
  name: string,
  category: PresetCategory,
  overrides: Partial<SynthSettings> = {},
): SynthPreset {
  return { id, name, category, settings: mergeSettings(initSettings, overrides) };
}

export const initPreset = createPreset('init', 'Init', 'Basic');

const synthBass: Partial<SynthSettings> = {
  waveType1: 'sawtooth',
  octave1: -2,
  mixer1: 0.6,
  filterType: 'lowpass',
  cutOff: 300,
  resonance: 2,
  rollOff: -24,
  attack2: 0.01,
  decay2: 0.4,
  sustain2: 0.1,
  release2: 0.1,
  amountEg2: 0.7,
  attack3: 0.01,
  decay3: 0.3,
  sustain3: 0.6,
  release3: 0.1,
};

export const presets: SynthPreset[] = [
  initPreset,
  createPreset('synth-bass', 'Synth Bass', 'Bass', synthBass),
  createPreset('acid-bass', 'Acid Bass', 'Bass', {
    ...synthBass,
    // Q を上げた分だけ音が大きくなるので下げる
    mixer1: 0.3,
    resonance: 9,
    decay2: 0.2,
    amountEg2: 0.8,
    distortionWet: 0.3,
  }),
  createPreset('synth-lead', 'Synth Lead', 'Lead', {
    waveType1: 'sawtooth',
    mixer1: 0.45,
    waveType2: 'sawtooth',
    fine2: 1.5,
    mixer2: 0.35,
    cutOff: 3000,
    resonance: 1,
    attack3: 0.01,
    decay3: 0.2,
    sustain3: 0.8,
    release3: 0.15,
  }),
  createPreset('synth-brass', 'Synth Brass', 'Lead', {
    waveType1: 'sawtooth',
    mixer1: 0.45,
    waveType2: 'sawtooth',
    fine2: 1,
    mixer2: 0.3,
    cutOff: 600,
    resonance: 1,
    rollOff: -24,
    attack2: 0.04,
    decay2: 0.25,
    sustain2: 0.25,
    release2: 0.2,
    amountEg2: 0.65,
    attack3: 0.02,
    decay3: 0.4,
    sustain3: 0.85,
    release3: 0.15,
  }),
  createPreset('pad', 'Pad', 'Pad', {
    waveType1: 'sawtooth',
    mixer1: 0.4,
    waveType2: 'sawtooth',
    fine2: 1.2,
    mixer2: 0.3,
    waveType3: 'triangle',
    octave3: 1,
    mixer3: 0.15,
    cutOff: 900,
    resonance: 0.5,
    attack2: 1.5,
    decay2: 1.5,
    sustain2: 0.6,
    release2: 2,
    amountEg2: 0.2,
    attack3: 1.2,
    decay3: 1,
    sustain3: 0.8,
    release3: 2,
    chorusFrequency: 0.6,
    chorusDelayTime: 5,
    chorusDepth: 0.5,
    chorusWet: 0.3,
    reverbDecay: 3,
    reverbWet: 0.3,
  }),
  createPreset('strings', 'Strings', 'Pad', {
    waveType1: 'sawtooth',
    mixer1: 0.3,
    waveType2: 'sawtooth',
    fine2: 1,
    mixer2: 0.2,
    waveType3: 'sawtooth',
    fine3: -1,
    mixer3: 0.2,
    cutOff: 3000,
    attack3: 0.35,
    decay3: 0.5,
    sustain3: 0.85,
    release3: 0.8,
    chorusFrequency: 0.8,
    chorusDelayTime: 5,
    chorusDepth: 0.5,
    chorusWet: 0.5,
    reverbDecay: 2,
    reverbWet: 0.2,
  }),
];
