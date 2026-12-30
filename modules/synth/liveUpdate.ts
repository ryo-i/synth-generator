import * as Tone from 'tone';
import { LfoWaveType, SynthSettings } from './settings';

// 鍵盤を押したあとに変えた設定を、鳴っている音（離鍵後の減衰中も含む）に渡す。
// 計算と代入は components/Inner.tsx の keyAttack と同じにする。

type Index = 1 | 2 | 3;
const indexes: Index[] = [1, 2, 3];
type Key = keyof SynthSettings;

// Sustain を動かしたときに、プチッと鳴らないようにかける時間（秒）
const sustainRampTime = 0.02;
// ランプの長さが 0 にならないようにする下限（秒）
const minRampTime = 0.01;
// Reverb Decay は代入のたびに残響を作り直すので、動かし終わるまで待つ（ミリ秒）
const reverbDelayMs = 200;

// Octave、Coarse、Fine を反映した周波数を取得
// 鍵盤の範囲（A0〜C8）を外れても計算できるように、半音の数でずらす
export function getFineValue(keyValue: string, octave: number, coarse: number, fine: number): number {
  const frequencyValue = Tone.Frequency(keyValue).transpose(octave * 12 + coarse).toFrequency();
  const ratio = 0.0595 * (fine / 10);
  const getFrequencyValue = frequencyValue + (frequencyValue * ratio);
  return getFrequencyValue;
}

export type SynthNodes = {
  vcos: {
    osc: Tone.Oscillator;
    pulseOsc: Tone.PulseOscillator;
    gain: Tone.Gain;
    eg: Tone.FrequencyEnvelope;
    lfo: Tone.LFO;
  }[];
  noiseOsc: Tone.Noise;
  gainNoise: Tone.Gain;
  filter: Tone.Filter;
  amplifier: Tone.Gain;
  eg2: Tone.FrequencyEnvelope;
  eg3: Tone.AmplitudeEnvelope;
  lfo2: Tone.LFO;
  lfo3: Tone.LFO;
  distortion: Tone.Distortion;
  chorus: Tone.Chorus;
  delay: Tone.FeedbackDelay;
  reverb: Tone.Reverb;
};

export type LiveNote = {
  update: (next: SynthSettings) => void;
  release: () => void;
  dispose: () => void;
};

type Binding = {
  keys: Key[];
  apply: (s: SynthSettings, prev: SynthSettings) => void;
};

type EnvelopeValues = { attack: number; decay: number; sustain: number; release: number };

function envelopeValues(s: SynthSettings, i: Index): EnvelopeValues {
  return {
    attack: s[`attack${i}`],
    decay: s[`decay${i}`],
    sustain: s[`sustain${i}`],
    release: s[`release${i}`],
  };
}

// Tone.Envelope は途中で形を変える手段を公開していないので、内部の信号を動かす
function envelopeSignal(eg: Tone.Envelope): Tone.Signal<'normalRange'> {
  return eg['_sig'];
}

type LiveEnvelope = {
  update: (next: EnvelopeValues, prev: EnvelopeValues) => void;
  release: () => void;
};

function createLiveEnvelope(
  eg: Tone.Envelope,
  initial: EnvelopeValues,
  startedAt: number,
  startValue: number,
): LiveEnvelope {
  const sig = envelopeSignal(eg);
  let values = initial;
  // triggerAttack と同じく、前の音が残っている分だけ Attack は短くなる
  let attackEnd = startedAt + initial.attack * (1 - startValue);
  let decayEnd = attackEnd + initial.decay;
  let releasedAt: number | null = null;
  let releaseEnd = 0;

  const update = (next: EnvelopeValues, prev: EnvelopeValues) => {
    values = next;
    eg.attack = next.attack;
    eg.decay = next.decay;
    eg.sustain = next.sustain;
    eg.release = next.release;

    const now = Tone.now();
    const current = Math.min(Math.max(eg.getValueAtTime(now), 0), 1);

    if (releasedAt !== null) {
      // 減衰し終わった音は鳴らし直さない
      if (next.release === prev.release || now >= releaseEnd || current <= 0) return;
      releaseEnd = Math.max(releasedAt + next.release, now + minRampTime);
      sig.targetRampTo(0, releaseEnd - now, now);
      return;
    }

    // 押しているあいだの Release は、離したときに使われる
    if (next.attack === prev.attack && next.decay === prev.decay && next.sustain === prev.sustain) return;

    if (now < attackEnd) {
      if (next.attack !== prev.attack) attackEnd = now + next.attack * (1 - current);
      attackEnd = Math.max(attackEnd, now + minRampTime);
      decayEnd = attackEnd + next.decay;
      sig.linearRampTo(1, attackEnd - now, now);
      if (next.sustain < 1) sig.exponentialApproachValueAtTime(next.sustain, attackEnd, next.decay);
      return;
    }

    if (now < decayEnd) {
      decayEnd = Math.max(attackEnd + next.decay, now + minRampTime);
      sig.targetRampTo(next.sustain, decayEnd - now, now);
      return;
    }

    // Attack と Decay が終わったあとは Sustain だけが効く
    if (next.sustain !== prev.sustain) sig.linearRampTo(next.sustain, sustainRampTime, now);
  };

  const release = () => {
    releasedAt = Tone.now();
    releaseEnd = releasedAt + values.release;
  };

  return { update, release };
}

// 動いている LFO の type を変えると揺れの中心がずれるので、同じ時刻で止め直す
function changeLfoType(lfo: Tone.LFO, type: LfoWaveType) {
  const now = Tone.now();
  lfo.stop(now);
  lfo.type = type;
  lfo.start(now);
}

// Delay の途中なら、残りの時間で新しい Frequency へ向かう
function changeLfoFrequency(lfo: Tone.LFO, frequency: number, delay: number, startedAt: number) {
  const now = Tone.now();
  const remaining = startedAt + delay - now;
  if (remaining > 0) {
    lfo.frequency.linearRampTo(frequency, remaining, now);
  } else {
    lfo.frequency.value = frequency;
  }
}

function envelopesOf(nodes: SynthNodes): { eg: Tone.Envelope; index: Index }[] {
  return [
    ...nodes.vcos.map(({ eg }) => ({ eg, index: 1 as Index })),
    { eg: nodes.eg2, index: 2 },
    { eg: nodes.eg3, index: 3 },
  ];
}

// triggerAttack の前に呼ぶ。返した関数を triggerAttack のあとに呼ぶと LiveNote ができる
export function prepareLiveNote(nodes: SynthNodes) {
  const startedAt = Tone.now();
  const startValues = envelopesOf(nodes).map(({ eg }) => eg.getValueAtTime(startedAt));
  return (keyValue: string, initial: SynthSettings): LiveNote =>
    createLiveNote(nodes, keyValue, initial, startedAt, startValues);
}

function createLiveNote(
  nodes: SynthNodes,
  keyValue: string,
  initial: SynthSettings,
  startedAt: number,
  startValues: number[],
): LiveNote {
  const { vcos, noiseOsc, gainNoise, filter, amplifier, eg2, lfo2, lfo3, distortion, chorus, delay, reverb } = nodes;
  let applied = initial;
  let reverbTimer: ReturnType<typeof setTimeout> | null = null;

  const clearReverbTimer = () => {
    if (reverbTimer !== null) clearTimeout(reverbTimer);
    reverbTimer = null;
  };

  const bindings: Binding[] = [];
  const bind = (keys: Key[], apply: Binding['apply']) => bindings.push({ keys, apply });

  // VCO、MIXER
  indexes.forEach((i, n) => {
    const { osc, pulseOsc, gain, eg, lfo } = vcos[n];
    bind([`waveType${i}`], (s, prev) => {
      const type = s[`waveType${i}`];
      const now = Tone.now();
      if (type === 'pulse') {
        osc.stop(now);
        pulseOsc.width.value = s[`pulseWidth${i}`];
        pulseOsc.start(now);
      } else {
        osc.type = type;
        if (prev[`waveType${i}`] === 'pulse') {
          pulseOsc.stop(now);
          osc.start(now);
        }
      }
    });
    bind([`pulseWidth${i}`], (s) => {
      pulseOsc.width.value = s[`pulseWidth${i}`];
    });
    // 周波数は egOsc が決めているので、egOsc の baseFrequency を変える
    bind([`octave${i}`, `coarse${i}`, `fine${i}`], (s) => {
      eg.baseFrequency = getFineValue(keyValue, s[`octave${i}`], s[`coarse${i}`], s[`fine${i}`]);
    });
    bind([`mixer${i}`], (s) => {
      gain.gain.value = s[`mixer${i}`];
    });
    bind([`amountEgOsc${i}`], (s) => {
      eg.octaves = s[`amountEgOsc${i}`];
    });
    bind(['waveTypeLfo1'], (s) => changeLfoType(lfo, s.waveTypeLfo1));
    bind(['frequencyLfo1', 'delayLfo1'], (s) =>
      changeLfoFrequency(lfo, s.frequencyLfo1, s.delayLfo1, startedAt),
    );
    bind(['minLfo1', 'maxLfo1', `amountLfoOsc${i}`], (s) => {
      lfo.min = s.minLfo1 * s[`amountLfoOsc${i}`] * -100;
      lfo.max = s.maxLfo1 * s[`amountLfoOsc${i}`] * 100;
    });
  });
  bind(['waveTypeNoise'], (s) => {
    noiseOsc.type = s.waveTypeNoise;
  });
  bind(['mixerNoise'], (s) => {
    gainNoise.gain.value = s.mixerNoise;
  });

  // VCF
  bind(['filterType'], (s) => {
    filter.type = s.filterType;
  });
  // filter.frequency は eg2 が決めているので、eg2 の baseFrequency を変える
  bind(['cutOff'], (s) => {
    eg2.baseFrequency = s.cutOff;
  });
  bind(['resonance'], (s) => {
    filter.Q.value = s.resonance;
  });
  bind(['rollOff'], (s) => {
    filter.rolloff = s.rollOff;
  });
  bind(['amountEg2'], (s) => {
    eg2.octaves = s.amountEg2 * 5;
  });
  bind(['waveTypeLfo2'], (s) => changeLfoType(lfo2, s.waveTypeLfo2));
  bind(['frequencyLfo2', 'delayLfo2'], (s) =>
    changeLfoFrequency(lfo2, s.frequencyLfo2, s.delayLfo2, startedAt),
  );
  bind(['minLfo2', 'maxLfo2', 'amountLfo2'], (s) => {
    lfo2.min = s.minLfo2 * s.amountLfo2 * -300;
    lfo2.max = s.maxLfo2 * s.amountLfo2 * 300;
  });

  // VCA
  bind(['amountEg3'], (s) => {
    amplifier.gain.value = s.amountEg3;
  });
  bind(['waveTypeLfo3'], (s) => changeLfoType(lfo3, s.waveTypeLfo3));
  bind(['frequencyLfo3', 'delayLfo3'], (s) =>
    changeLfoFrequency(lfo3, s.frequencyLfo3, s.delayLfo3, startedAt),
  );
  bind(['minLfo3', 'maxLfo3', 'amountLfo3', 'amountEg3'], (s) => {
    const depthLfo3 = Math.min(Math.max(s.maxLfo3 - s.minLfo3, 0), 1) * s.amountLfo3;
    lfo3.min = -s.amountEg3 * depthLfo3;
    lfo3.max = 0;
  });

  // EG
  const envelopes = envelopesOf(nodes).map(({ eg, index }, n) => {
    const envelope = createLiveEnvelope(eg, envelopeValues(initial, index), startedAt, startValues[n]);
    bind([`attack${index}`, `decay${index}`, `sustain${index}`, `release${index}`], (s, prev) =>
      envelope.update(envelopeValues(s, index), envelopeValues(prev, index)),
    );
    return envelope;
  });

  // EFFECTOR
  bind(['distortionValue'], (s) => {
    distortion.distortion = s.distortionValue;
  });
  bind(['distortionWet'], (s) => {
    distortion.wet.value = s.distortionWet;
  });
  bind(['chorusFrequency'], (s) => {
    chorus.frequency.value = s.chorusFrequency;
  });
  bind(['chorusDelayTime'], (s) => {
    chorus.delayTime = s.chorusDelayTime;
  });
  bind(['chorusDepth'], (s) => {
    chorus.depth = s.chorusDepth;
  });
  bind(['chorusWet'], (s) => {
    chorus.wet.value = s.chorusWet;
  });
  bind(['delayTime'], (s) => {
    delay.delayTime.value = s.delayTime;
  });
  bind(['delayFeedback'], (s) => {
    delay.feedback.value = s.delayFeedback;
  });
  bind(['delayWet'], (s) => {
    delay.wet.value = s.delayWet;
  });
  bind(['reverbDecay'], (s) => {
    clearReverbTimer();
    reverbTimer = setTimeout(() => {
      reverbTimer = null;
      if (reverb.decay !== s.reverbDecay) reverb.decay = s.reverbDecay;
    }, reverbDelayMs);
  });
  bind(['reverbWet'], (s) => {
    reverb.wet.value = s.reverbWet;
  });

  return {
    update: (next) => {
      const prev = applied;
      if (next === prev) return;
      applied = next;
      // 変わっていない項目には触れない
      bindings.forEach(({ keys, apply }) => {
        if (keys.some((key) => next[key] !== prev[key])) apply(next, prev);
      });
    },
    release: () => envelopes.forEach((envelope) => envelope.release()),
    dispose: clearReverbTimer,
  };
}
