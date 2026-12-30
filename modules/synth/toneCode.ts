import { SynthSettings, WaveType } from './settings';

// components/Inner.tsx の keyAttack と同じ変数名、同じ代入で書く、枠ごとの設定値。

type Index = 1 | 2 | 3;
const indexes: Index[] = [1, 2, 3];

export type ToneCodeSection =
  | 'vco1'
  | 'vco2'
  | 'vco3'
  | 'noise'
  | 'mixer'
  | 'vcf'
  | 'vca'
  | 'eg1'
  | 'eg2'
  | 'eg3'
  | 'lfo1'
  | 'lfo2'
  | 'lfo3'
  | 'effector';

function num(value: number): string {
  return value < 0 ? `(${value})` : `${value}`;
}

function flat(groups: string[][]): string[] {
  return groups.reduce<string[]>((lines, group) => lines.concat(group), []);
}

function vcoLines(s: SynthSettings, i: Index): string[] {
  const waveType: WaveType = s[`waveType${i}`];
  const isPulse = waveType === 'pulse';
  const osc = isPulse ? `pulseOsc${i}` : `osc${i}`;
  const pulseWidth = s[`pulseWidth${i}`];
  return [
    `const ${osc} = new Tone.${isPulse ? 'PulseOscillator' : 'Oscillator'}();`,
    ...(isPulse
      ? [`${osc}.width.value = ${pulseWidth}; // Pulse Width`]
      : [
          `${osc}.type = '${waveType}'; // Wave`,
          `// Pulse Width ${pulseWidth} は Wave が pulse のときだけ使う`,
        ]),
    `const changeFineValue${i} = // C4 を押したときの例`,
    `  Tone.Frequency('C4')`,
    `    .transpose(${num(s[`octave${i}`])} * 12 + ${num(s[`coarse${i}`])}) // Octave, Coarse`,
    `    .toFrequency()`,
    `  * (1 + 0.0595 * (${num(s[`fine${i}`])} / 10)); // Fine`,
    `${osc}.frequency.value = changeFineValue${i};`,
  ];
}

function egLines(s: SynthSettings, i: Index): string[] {
  const name = i === 1 ? 'egOsc1' : `eg${i}`;
  const type = i === 3 ? 'AmplitudeEnvelope' : 'FrequencyEnvelope';
  return [
    ...(i === 1 ? ['// egOsc2、egOsc3 も同じ'] : []),
    `const ${name} = new Tone.${type}();`,
    `${name}.attack = ${s[`attack${i}`]}; // Attack`,
    `${name}.decay = ${s[`decay${i}`]}; // Decay`,
    `${name}.sustain = ${s[`sustain${i}`]}; // Sustain`,
    `${name}.release = ${s[`release${i}`]}; // Release`,
    ...(i === 1 ? ['egOsc1.baseFrequency = changeFineValue1; // VCO-1 の周波数'] : []),
    ...(i === 2 ? [`eg2.baseFrequency = ${s.cutOff}; // Frequency (cut off)`] : []),
  ];
}

function lfoRangeLines(s: SynthSettings, i: Index): string[] {
  switch (i) {
    case 1:
      return flat(
        indexes.map((n) => [
          `lfoOsc${n}.min = ${s.minLfo1} * ${s[`amountLfoOsc${n}`]} * -10; // Min * VCO-${n} Amt`,
          `lfoOsc${n}.max = ${s.maxLfo1} * ${s[`amountLfoOsc${n}`]} * 10; // Max * VCO-${n} Amt`,
        ]),
      );
    case 2:
      return [
        `lfo2.min = ${s.minLfo2} * ${s.cutOff} / 10; // Min * cut off`,
        `lfo2.max = ${s.maxLfo2} * ${s.cutOff} / 10; // Max * cut off`,
      ];
    case 3:
      return [
        `lfo3.min = ${s.minLfo3} * ${s.amountEg3}; // Min * EG-3 Amt`,
        `lfo3.max = ${s.maxLfo3} * ${s.amountEg3}; // Max * EG-3 Amt`,
      ];
  }
}

function lfoLines(s: SynthSettings, i: Index): string[] {
  const name = i === 1 ? 'lfoOsc1' : `lfo${i}`;
  return [
    ...(i === 1 ? ['// Wave、Frequency、Delay は lfoOsc2、lfoOsc3 も同じ'] : []),
    `const ${name} = new Tone.LFO();`,
    `${name}.type = '${s[`waveTypeLfo${i}`]}'; // Wave`,
    `${name}.frequency.value = 0.01;`,
    `${name}.frequency.linearRampTo(${s[`frequencyLfo${i}`]}, ${s[`delayLfo${i}`]}); // Frequency, Delay`,
    ...lfoRangeLines(s, i),
  ];
}

function sectionLines(section: ToneCodeSection, s: SynthSettings): string[] {
  switch (section) {
    case 'vco1':
      return vcoLines(s, 1);
    case 'vco2':
      return vcoLines(s, 2);
    case 'vco3':
      return vcoLines(s, 3);
    case 'noise':
      return ['const noiseOsc = new Tone.Noise();', `noiseOsc.type = '${s.waveTypeNoise}'; // Wave`];
    case 'mixer':
      return [
        '// Gain',
        ...flat(
          indexes.map((n) => [
            `const gain${n} = new Tone.Gain();`,
            `gain${n}.gain.value = ${s[`mixer${n}`]}; // VCO-${n}`,
          ]),
        ),
        'const gainNoise = new Tone.Gain();',
        `gainNoise.gain.value = ${s.mixerNoise}; // Noise`,
        '',
        '// EG-1 Amount (Tone.FrequencyEnvelope)',
        ...indexes.map((n) => `egOsc${n}.octaves = ${s[`amountEgOsc${n}`]}; // VCO-${n} Amt`),
        '',
        '// LFO-1 Amount (Tone.LFO)',
        ...indexes.map((n) => `lfoOsc${n}.amplitude.value = ${s[`amountLfoOsc${n}`]}; // VCO-${n} Amt`),
      ];
    case 'vcf':
      return [
        'const filter = new Tone.Filter();',
        `filter.type = '${s.filterType}'; // Filter`,
        `filter.frequency.value = ${s.cutOff}; // Frequency (cut off)`,
        `filter.Q.value = ${s.resonance}; // Q (Resonance)`,
        `filter.rolloff = ${s.rollOff}; // Roll off`,
        '',
        '// EG-2 (Tone.FrequencyEnvelope)',
        `eg2.octaves = ${s.amountEg2} * 5; // EG-2 Amt`,
        '',
        '// LFO-2 (Tone.LFO)',
        `lfo2.amplitude.value = ${s.amountLfo2}; // LFO-2 Amt`,
      ];
    case 'vca':
      return [
        'const amplifier = new Tone.Gain();',
        `amplifier.gain.value = ${s.amountEg3}; // EG-3 Amt`,
        '',
        '// LFO-3 (Tone.LFO)',
        `lfo3.amplitude.value = ${s.amountLfo3}; // LFO-3 Amt`,
      ];
    case 'eg1':
      return egLines(s, 1);
    case 'eg2':
      return egLines(s, 2);
    case 'eg3':
      return egLines(s, 3);
    case 'lfo1':
      return lfoLines(s, 1);
    case 'lfo2':
      return lfoLines(s, 2);
    case 'lfo3':
      return lfoLines(s, 3);
    case 'effector':
      return [
        '// Distortion',
        'const distortion = new Tone.Distortion();',
        `distortion.distortion = ${s.distortionValue}; // Distortion`,
        `distortion.wet.value = ${s.distortionWet}; // Wet`,
        '',
        '// Chorus',
        'const chorus = new Tone.Chorus().start(); // start() で揺れが動く',
        `chorus.frequency.value = ${s.chorusFrequency}; // Frequency`,
        `chorus.delayTime = ${s.chorusDelayTime}; // Delay Time`,
        `chorus.depth = ${s.chorusDepth}; // Depth`,
        `chorus.wet.value = ${s.chorusWet}; // Wet`,
        '',
        '// Delay',
        'const delay = new Tone.FeedbackDelay();',
        `delay.delayTime.value = ${s.delayTime}; // Delay Time`,
        `delay.feedback.value = ${s.delayFeedback}; // Delay Feedback`,
        `delay.wet.value = ${s.delayWet}; // Wet`,
        '',
        '// Reverb',
        'const reverb = new Tone.Reverb();',
        `reverb.decay = ${s.reverbDecay}; // Reverb Delay`,
        `reverb.wet.value = ${s.reverbWet}; // Wet`,
      ];
  }
}

export function generateToneCode(section: ToneCodeSection, settings: SynthSettings): string {
  return sectionLines(section, settings).join('\n');
}
