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

export const presets: SynthPreset[] = [initPreset];
