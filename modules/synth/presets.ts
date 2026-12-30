import { initSettings, mergeSettings, SynthSettings } from './settings';

export type SynthPreset = {
  id: string;
  name: string;
  settings: SynthSettings;
};

// 書かなかった項目は Init の値になる
function createPreset(
  id: string,
  name: string,
  overrides: Partial<SynthSettings> = {},
): SynthPreset {
  return { id, name, settings: mergeSettings(initSettings, overrides) };
}

export const initPreset = createPreset('init', 'Init');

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
  createPreset('synth-bass', 'Synth Bass', synthBass),
  createPreset('acid-bass', 'Acid Bass', {
    ...synthBass,
    // Q を上げた分だけ音が大きくなるので下げる
    mixer1: 0.3,
    resonance: 9,
    decay2: 0.2,
    amountEg2: 0.8,
    distortionWet: 0.3,
  }),
];
