import React, { useState, useEffect, useRef }  from 'react';
import styled, { keyframes } from 'styled-components';
import { Tab, Tabs, TabList, TabPanel } from 'react-tabs';
import 'react-tabs/style/react-tabs.css';
import Data from '../data/data.json';
import { cloneSettings, isSameSettings, SynthSettings } from '../modules/synth/settings';
import { initPreset, presets, SynthPreset } from '../modules/synth/presets';
import { ToneCodeSection } from '../modules/synth/toneCode';
import { getFineValue, LiveNote, prepareLiveNote } from '../modules/synth/liveUpdate';
import ToneCode from './ToneCode';
import PresetSelector from './PresetSelector';
import RangeControl, { RangeChangeEvent } from './RangeControl';

const { inner } = Data;
import * as Tone from 'tone';

const keyWidth = 40;
const keyLlength = 52;

// 消音と消音解除のとき、出力を絞る時間（秒）。ぷつっという音を避けるため、一瞬だけ絞る
const muteRampTime = 0.02;

// CSS in JS
const flashing = keyframes`
  0%, 100% {
    opacity: 1;
  }
  50% {
    opacity: 0.8;
  }
`;

const ScalePlayer = styled.div`
  color: #fff;
  position: relative;
  #key_sticky {
    position: sticky;
    top: 0;
    z-index: 100;
    padding-bottom: 4px;
    /* iOS 26 以降の Safari は、上端に固定した要素が画面幅の 90% 以上で背景色を持つと、
       時計の帯をその色で塗る。main の左右の余白まで広げる */
    @media (max-width: 600px), (pointer: coarse) {
      --key-gutter: 50px;
      margin: 0 calc(var(--key-gutter) * -1);
      padding-left: var(--key-gutter);
      padding-right: var(--key-gutter);
      background-color: #333;
      /* 色が2つあると Safari が背景色を使わないので、そろえる */
      #key .key_inner {
        background: #333;
      }
      .startButton {
        left: 50%;
        transform: translateX(-50%);
        width: calc(100% - var(--key-gutter) * 2);
        max-width: 700px;
      }
    }
    @media (max-width: 600px) {
      --key-gutter: 30px;
    }
  }
  #key {
    max-width: 700px;
    margin: 0 auto;
    overflow-x: scroll;
    -moz-user-select: none;
    -webkit-user-select: none;
    -ms-user-select: none;
    user-select: none;
    -webkit-touch-callout: none;
    .key_inner {
      background: #444;
      width: calc(${keyWidth + 'px'} * ${keyLlength});
      display: block;
      padding: 0 0 30px;
      position: relative;
      button {
        width: ${keyWidth + 'px'};
        text-align: center;
        display: inline-block;
        filter: drop-shadow(0 2px 2px rgba(0,0,0,0.3));
        box-shadow: inset 2px 2px 2px rgba(0,0,0,0.3),
          inset -2px -2px 2px rgba(0,0,0,0.3);
        &:hover {
          cursor: pointer;
        }
      }
      .w_key {
        background: #FFF;
        border: 1px solid #333;
        color: #000;
        padding: 90px 0 10px;
        height: 115px;
        &:active {
          background: #ddd;
        }
      }
      .b_key {
        position: absolute;
        z-index: 10;
        top: 0;
        margin: 0 -20px;
        padding: 0 5px;
        background: #444;
        border: 1px solid #000;
        border-top-width: 0;
        color: #fff;
        height: 75px;
        &:active {
          background: #333;
        }
      }
      .c_key {
        background: #ffe6b3;
        &:active {
          background: #f2d394;
        }
      }
      .w_key.exclusion {
        background: #ccc;
      }
      .b_key.exclusion {
        background: #444;
      }
      .w_key.current {
        background: #edced2;
      }
      .b_key.current {
        background: #A63744;
      }
    }
  }

  #scale_text {
    margin: 15px 0;
    text-align: center;
    h2 {
      margin: 0 0 5px;
      font-size: 20px;
      color: #fff;
      line-height: 1.25;
    }
    p {
      margin: 0;
    }
  }

  #synth_menu {
    margin: 0 auto;
    padding: 5px;
    max-width: 700px;
    background: #222;
    position: sticky;
    z-index: 200;
    top: 146px;
    display: flex;
    flex-wrap: wrap;
    align-items: flex-start;
    .react-tabs__tab-list {
      margin: 0 0 5px;
      border: none;
      font-size: 10px;
      .react-tabs__tab {
        margin: 0 5px 5px 0;
        border: 1px solid #333;
        background: #666;
        border-radius: 5px;
        &--selected {
          background: #fff;
        }
      }
    }
    /* Hold と Mute は鍵盤の真下に置き、スクロールしても見えるようにする */
    .key_controls {
      display: flex;
      gap: 5px;
      margin: 0 0 5px;
      margin-left: auto;
      button {
        font-size: 10px;
        padding: 6px 12px;
        border: 1px solid #333;
        background: #666;
        color: #fff;
        border-radius: 5px;
        &:hover {
          opacity: 0.8;
          cursor: pointer;
        }
        &[aria-pressed='true'] {
          background: #fff;
          color: #333;
        }
      }
    }
  }

  .startButton {
    position: absolute;
    z-index: 300;
    top: 0;
    left: 0;
    right: 0;
    margin: 0 auto;
    width: 100%;
    max-width: 700px;
    height: 146px;
    background: rgba(0,0,0,0.7);
    display: grid;
    place-items: center;
    button {
      background: #A63744;
      padding: 10px 20px;
      color: #fff;
      font-size: 20px;
      border: none;
      border-radius: 10px;
      filter: drop-shadow(0 2px 2px rgba(0,0,0,0.3));
      animation: ${flashing} 1.5s linear infinite;
      &:hover {
        opacity: 0.8;
        cursor: pointer;
      }
    }
    &--hide {
      display: none;
    }
  }

  #synth_pannel,
  .synth_section {
    margin: 0 auto 10px;
    max-width: 700px;
    border: 1px solid #eee;
    border-radius: 10px;
    padding: 10px 10px 0;
    text-align: left;
    dl {
      padding: 7px 0 7px;
      margin: 0;
      &:not(:last-child) {
        border-bottom: 1px solid #eee;
      }
      dt {
        font-weight: bold;
        margin: 0 0 5px;
      }
      dd {
        margin: 0;
        display: inline-block;
        font-size: 12px;
        width: 100%;
        label {
          margin: 0 10px 7px 0;
          display: inline-block;
          &:hover {
            opacity: 0.8;
            cursor: pointer;
          }
        }
        .w_key {
          font-weight: bold;
        }
        .b_key {
          font-weight: lighter;
          color: #999;
        }
      }
    }
  }

  .synth_section {
    dl {
      dd {
        @media (max-width: 400px) {
          display: block;
        }
        input[type="range"] {
          width: 100%;
        }
      }
    }
  }
`;


// Component
function Eg (props) {
  return (
    <section id="vca" className="synth_section">
      <h3>EG-{props.number}</h3>
      <dl>
        <RangeControl label="Attack" data-type={props.type} name="attack" value={props.attack} onChange={props.changeEg} min={0.01} max={10} step={0.01} />
        <RangeControl label="Decay" data-type={props.type} name="decay" value={props.decay} onChange={props.changeEg} min={0.01} max={10} step={0.01} />
        <RangeControl label="Sustain" data-type={props.type} name="sustain" value={props.sustain} onChange={props.changeEg} min={0} max={1} step={0.01} />
        <RangeControl label="Release" data-type={props.type} name="release" value={props.release} onChange={props.changeEg} min={0.01} max={10} step={0.01} />
      </dl>
      {props.code}
    </section>
  );
}


function Lfo (props) {
  return (
    <section id="lfo" className="synth_section">
      <h3>LFO-{props.number}</h3>
      <dl>
        <dt>Wave: {props.waveTypeLfo}</dt>
        <dd>
          {inner.lfoWaveTypes.map((waveType, index) =>
            <label key={index}>
              <input type="radio" data-type={props.type}  data-osc="lfo"  name={`waveTypeLfo${props.number}`} value={waveType} onChange={props.changeWaveType} checked={waveType === props.waveTypeLfo} />{waveType}
            </label>
          )}
        </dd>
        <hr />
        <RangeControl label="Frequency" data-type={props.type} name="frequencyLfo" value={props.frequencyLfo} onChange={props.changeLfo} min={0.1} max={30} step={0.1} inputStep={0.01} inputMin={0.01} />
        <RangeControl label="Delay" data-type={props.type} name="delayLfo" value={props.delayLfo} onChange={props.changeLfo} min={0} max={10} step={0.1} inputStep={0.01} />
        <hr />
        <RangeControl label="Min" data-type={props.type} name="minLfo" value={props.minLfo} onChange={props.changeLfo} min={0} max={10} step={0.1} inputStep={0.01} />
        <RangeControl label="Max" data-type={props.type} name="maxLfo" value={props.maxLfo} onChange={props.changeLfo} min={0} max={10} step={0.1} inputStep={0.01} />
      </dl>
      {props.code}
    </section>
  );
}


function Inner() {
  // Hooks
  // (Key)
  const keyElement = useRef<HTMLInputElement>(null);
  const [keyButtons, setKeyButtons] = useState([]);
  const [isStart, setIsStart] = useState('false');
  // (VCO)
  const [osc1, setOsc1] = useState(null);
  const [osc2, setOsc2] = useState(null);
  const [osc3, setOsc3] = useState(null);
  const [pulseOsc1, setPulseOsc1] = useState(null);
  const [pulseOsc2, setPulseOsc2] = useState(null);
  const [pulseOsc3, setPulseOsc3] = useState(null);
  const [noiseOsc, setNoiseOsc] = useState(null);
  // (MIXER)
  const [gain1, setGain1] = useState(null);
  const [gain2, setGain2] = useState(null);
  const [gain3, setGain3] = useState(null);
  const [gainNoise, setGainNoise] = useState(null);
  const [gainMaster, setGainMaster] = useState(null);
  // (VCF)
  const [filter, setFilter] = useState(null);
  // (VCA)
  const [amplifier, setAmplifier] = useState(null);
  // (EG)
  const [egOsc1, setEgOsc1] = useState(null);
  const [egOsc2, setEgOsc2] = useState(null);
  const [egOsc3, setEgOsc3] = useState(null);
  const [eg2, setEg2] = useState(null);
  const [eg3, setEg3] = useState(null);
  // (LFO)
  const [lfoOsc1, setLfoOsc1] = useState(null);
  const [lfoOsc2, setLfoOsc2] = useState(null);
  const [lfoOsc3, setLfoOsc3] = useState(null);
  const [lfo2, setLfo2] = useState(null);
  const [lfo3, setLfo3] = useState(null);
  // (EFFECTOR)
  const [distortion, setDistortion] = useState(null);
  const [chorus, setChorus] = useState(null);
  const [delay, setDelay] = useState(null);
  const [reverb, setReverb] = useState(null);
  // (OUTPUT) 消音に使う。最後に出力先へつなぐ
  const [outputGain, setOutputGain] = useState(null);
  // (KEY)
  const [isHold, setIsHold] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [preset, setPreset] = useState<SynthPreset>(initPreset);
  const [settings, setSettings] = useState<SynthSettings>(() => cloneSettings(initPreset.settings));
  const {
    waveType1,
    waveType2,
    waveType3,
    waveTypeNoise,
    pulseWidth1,
    pulseWidth2,
    pulseWidth3,
    octave1,
    octave2,
    octave3,
    coarse1,
    coarse2,
    coarse3,
    fine1,
    fine2,
    fine3,
    mixer1,
    mixer2,
    mixer3,
    mixerNoise,
    filterType,
    cutOff,
    resonance,
    rollOff,
    attack1,
    decay1,
    sustain1,
    release1,
    amountEgOsc1,
    amountEgOsc2,
    amountEgOsc3,
    attack2,
    decay2,
    sustain2,
    release2,
    amountEg2,
    attack3,
    decay3,
    sustain3,
    release3,
    amountEg3,
    waveTypeLfo1,
    frequencyLfo1,
    delayLfo1,
    minLfo1,
    maxLfo1,
    amountLfoOsc1,
    amountLfoOsc2,
    amountLfoOsc3,
    waveTypeLfo2,
    frequencyLfo2,
    delayLfo2,
    minLfo2,
    maxLfo2,
    amountLfo2,
    waveTypeLfo3,
    frequencyLfo3,
    delayLfo3,
    minLfo3,
    maxLfo3,
    amountLfo3,
    distortionValue,
    distortionWet,
    chorusFrequency,
    chorusDelayTime,
    chorusDepth,
    chorusWet,
    delayTime,
    delayFeedback,
    delayWet,
    reverbDecay,
    reverbWet,
  } = settings;

  const updateSetting = <K extends keyof SynthSettings>(
    key: K,
    value: SynthSettings[K],
  ) => {
    setSettings((prev) => ({ ...prev, [key]: value }));
  };


  const selectPreset = (next: SynthPreset) => {
    setPreset(next);
    setSettings(cloneSettings(next.settings));
  };

  const toneCode = (section: ToneCodeSection) => <ToneCode section={section} settings={settings} />;

  const vcoData = {
    vcoName: ['VCO-1', 'VCO-2', 'VCO-3'],
    vcoId: ['1', '2', '3'],
    waveTypeName: ['waveType1', 'waveType2', 'waveType3'],
    waveTypeValue: [waveType1, waveType2, waveType3],
    pulseWidthName: ['pulseWidth1', 'pulseWidth2', 'pulseWidth3'],
    pulseWidthValue: [pulseWidth1, pulseWidth2, pulseWidth3],
    octaveName: ['octave1', 'octave2', 'octave3'],
    octaveValue: [octave1, octave2, octave3],
    coarseName: ['coarse1', 'coarse2', 'coarse3'],
    coarseValue: [coarse1, coarse2, coarse3],
    fineName: ['fine1', 'fine2', 'fine3'],
    fineValue: [fine1, fine2, fine3],
    mixerName: ['mixer1', 'mixer2', 'mixer3'],
    mixerValue: [mixer1, mixer2, mixer3],
    amountEgOscName: ['amountEgOsc1', 'amountEgOsc2', 'amountEgOsc3'],
    amountEgOscValue: [amountEgOsc1, amountEgOsc2, amountEgOsc3],
    amountLfoOscName: ['amountLfoOsc1', 'amountLfoOsc2', 'amountLfoOsc3'],
    amountLfoOscValue: [amountLfoOsc1, amountLfoOsc2, amountLfoOsc3]
  };

  interface keyButtons {
    value: string;
    className: string;
    onClick: boolean;
    keyName: string;
  };


  // 鍵盤データ設定
  const pushKeyButtons = () => {
    const keyButtonsData = inner.keyButtons;
    const resultArray = [];

    // Push Low Kyes
    for (let i = 0; i < keyButtonsData.low.length; i++) {
      resultArray.push(keyButtonsData.low[i]);
    }

    // Push Middole Kyes
    for (let i = 1; i < inner.octave; i++) {
      const middle = keyButtonsData.middle;
      for (let j = 0; j < middle.length; j++) {
        resultArray.push({
          value: middle[j].value + i,
          className: middle[j].className,
          // keyName: middle[j].value + i
          keyName: middle[j].keyName ? middle[j].keyName + i : ''
        });
      }
    }

    // Push High Kyes
    for (let i = 0; i < keyButtonsData.high.length; i++) {
      resultArray.push(keyButtonsData.high[i]);
    }

    setKeyButtons(resultArray);
  };


  // 鍵盤 & シンセ初期設定
  useEffect(() => {
    pushKeyButtons();
    document.querySelector('#key').scrollLeft = (keyWidth * 23);
    setOsc1(new Tone.Oscillator());
    setOsc2(new Tone.Oscillator());
    setOsc3(new Tone.Oscillator());
    setPulseOsc1(new Tone.PulseOscillator());
    setPulseOsc2(new Tone.PulseOscillator());
    setPulseOsc3(new Tone.PulseOscillator());
    setNoiseOsc(new Tone.Noise());

    setGain1(new Tone.Gain(mixer1));
    setGain2(new Tone.Gain(mixer2));
    setGain3(new Tone.Gain(mixer3));
    setGainNoise(new Tone.Gain(mixerNoise));
    setGainMaster(new Tone.Gain(1));

    setFilter(new Tone.Filter());
    setAmplifier(new Tone.Gain(1));

    // const frequencyEgParam = {
    //   attack: 0.01,
    //   decay: 0.01,
    //   sustain: 0,
    //   release: 0.01,
    // };

    // const amplitudeEgParam = {
    //   attack: 0.01,
    //   decay: 0.01,
    //   sustain: 0,
    //   release: 0.01,
    // };

    setEgOsc1(new Tone.FrequencyEnvelope());
    setEgOsc2(new Tone.FrequencyEnvelope());
    setEgOsc3(new Tone.FrequencyEnvelope());
    setEg2(new Tone.FrequencyEnvelope());
    setEg3(new Tone.AmplitudeEnvelope());

    setLfoOsc1(new Tone.LFO());
    setLfoOsc2(new Tone.LFO());
    setLfoOsc3(new Tone.LFO());
    setLfo2(new Tone.LFO());
    setLfo3(new Tone.LFO());

    setDistortion(new Tone.Distortion())
    setChorus(new Tone.Chorus().start());
    setDelay(new Tone.FeedbackDelay());
    setReverb(new Tone.Reverb(reverbDecay));
    setOutputGain(new Tone.Gain(1).toDestination());
  },[]);


  // 鍵盤を離したときの監視を外す関数
  const stopWatchingRelease = useRef<() => void>(null);

  // 最後に鳴らした音。離鍵後の減衰中や残響にも変更を届けるので、次に押すまで持っておく
  const liveNote = useRef<LiveNote>(null);

  // lfo3 を amplifier.gain につないだかどうか。つなぐと gain の値が 0 に戻るので、最初の1回だけつなぐ
  const lfo3Connected = useRef(false);

  // Hold の状態。鍵盤の pointer の処理から最新の値を読むので、state と合わせて ref にも持つ
  const holdRef = useRef(false);

  // Hold で離鍵したあとも鳴らしている音。Hold をオフにしたときに止める
  const sustainingRef = useRef(false);

  useEffect(() => () => {
    if (stopWatchingRelease.current) stopWatchingRelease.current();
    if (liveNote.current) liveNote.current.dispose();
  }, []);

  // 鳴っている音に設定の変更を渡す
  useEffect(() => {
    if (liveNote.current) liveNote.current.update(settings);
  }, [settings]);


  // 鍵盤を押したら音を鳴らす
  // 代入を変えたら modules/synth/toneCode.ts と modules/synth/liveUpdate.ts も合わせる
  const keyAttack = (e) => {
    // 消音中は鳴らさない
    if (isMuted) return;

    // 押したので、離鍵後も鳴らし続けていた音は次の音に置き換わる
    sustainingRef.current = false;

    // stop、start、triggerAttack は同じ時刻で行い、止めてから鳴らすまでのすき間をなくす
    const now = Tone.now();
    osc1.stop(now);
    pulseOsc1.stop(now);
    osc2.stop(now);
    pulseOsc2.stop(now);
    osc3.stop(now);
    pulseOsc3.stop(now);
    noiseOsc.stop(now);
    lfoOsc1.stop(now);
    lfoOsc2.stop(now);
    lfoOsc3.stop(now);
    lfo2.stop(now);
    lfo3.stop(now);

    const eventTarget: HTMLButtonElement = e.target as HTMLButtonElement;
    const keyValue: string = eventTarget.value;
    watchRelease(e.pointerId);

    if (liveNote.current) liveNote.current.dispose();
    const startLiveNote = prepareLiveNote({
      vcos: [
        { osc: osc1, pulseOsc: pulseOsc1, gain: gain1, eg: egOsc1, lfo: lfoOsc1 },
        { osc: osc2, pulseOsc: pulseOsc2, gain: gain2, eg: egOsc2, lfo: lfoOsc2 },
        { osc: osc3, pulseOsc: pulseOsc3, gain: gain3, eg: egOsc3, lfo: lfoOsc3 },
      ],
      noiseOsc,
      gainNoise,
      filter,
      amplifier,
      eg2,
      eg3,
      lfo2,
      lfo3,
      distortion,
      chorus,
      delay,
      reverb,
    });

    // VCO
    const changeFineValue1 = getFineValue(keyValue, octave1, coarse1, fine1);
    const changeFineValue2 = getFineValue(keyValue, octave2, coarse2, fine2);
    const changeFineValue3 = getFineValue(keyValue, octave3, coarse3, fine3);
    const isPulse1 = waveType1 === 'pulse';
    const isPulse2 = waveType2 === 'pulse';
    const isPulse3 = waveType3 === 'pulse';

    egOsc1.attack = attack1;
    egOsc2.attack = attack1;
    egOsc3.attack = attack1;
    egOsc1.decay = decay1;
    egOsc2.decay = decay1;
    egOsc3.decay = decay1;
    egOsc1.sustain = sustain1;
    egOsc2.sustain = sustain1;
    egOsc3.sustain = sustain1;
    egOsc1.release = release1;
    egOsc2.release = release1;
    egOsc3.release = release1;

    egOsc1.baseFrequency = changeFineValue1;
    egOsc2.baseFrequency = changeFineValue2;
    egOsc3.baseFrequency = changeFineValue3;
    egOsc1.octaves = amountEgOsc1;
    egOsc2.octaves = amountEgOsc2;
    egOsc3.octaves = amountEgOsc3;

    egOsc1.connect(osc1.frequency);
    egOsc1.connect(pulseOsc1.frequency);
    egOsc2.connect(osc2.frequency);
    egOsc2.connect(pulseOsc2.frequency);
    egOsc3.connect(osc3.frequency);
    egOsc3.connect(pulseOsc3.frequency);
    egOsc1.triggerAttack(now);
    egOsc2.triggerAttack(now);
    egOsc3.triggerAttack(now);

    lfoOsc1.type = waveTypeLfo1;
    lfoOsc2.type = waveTypeLfo1;
    lfoOsc3.type = waveTypeLfo1;
    lfoOsc1.frequency.value = 0.01;
    lfoOsc2.frequency.value = 0.01;
    lfoOsc3.frequency.value = 0.01;
    lfoOsc1.frequency.linearRampTo(frequencyLfo1, delayLfo1);
    lfoOsc2.frequency.linearRampTo(frequencyLfo1, delayLfo1);
    lfoOsc3.frequency.linearRampTo(frequencyLfo1, delayLfo1);

    // Amt は min / max にだけ掛ける。Min / Max の 1 が 100 セント（半音）
    lfoOsc1.min = minLfo1 * amountLfoOsc1 * -100;
    lfoOsc1.max = maxLfo1 * amountLfoOsc1 * 100;
    lfoOsc2.min = minLfo1 * amountLfoOsc2 * -100;
    lfoOsc2.max = maxLfo1 * amountLfoOsc2 * 100;
    lfoOsc3.min = minLfo1 * amountLfoOsc3 * -100;
    lfoOsc3.max = maxLfo1 * amountLfoOsc3 * 100;

    lfoOsc1.connect(osc1.detune);
    lfoOsc1.connect(pulseOsc1.detune);
    lfoOsc2.connect(osc2.detune);
    lfoOsc2.connect(pulseOsc2.detune);
    lfoOsc3.connect(osc3.detune);
    lfoOsc3.connect(pulseOsc3.detune);
    lfoOsc1.start(now);
    lfoOsc2.start(now);
    lfoOsc3.start(now);

    gain1.gain.value = mixer1;
    gain2.gain.value = mixer2;
    gain3.gain.value = mixer3;
    gainNoise.gain.value = mixerNoise;
    osc1.connect(gain1);
    pulseOsc1.connect(gain1);
    osc2.connect(gain2);
    pulseOsc2.connect(gain2);
    osc3.connect(gain3);
    pulseOsc3.connect(gain3);
    noiseOsc.connect(gainNoise);
    gain1.connect(gainMaster);
    gain2.connect(gainMaster);
    gain3.connect(gainMaster);
    gainNoise.connect(gainMaster);
    gainMaster.connect(filter);

    if (isPulse1) {
      pulseOsc1.width.value = pulseWidth1;
      pulseOsc1.frequency.value = changeFineValue1;
      pulseOsc1.start(now);
    } else {
      osc1.type = waveType1;
      osc1.frequency.value = changeFineValue1;
      osc1.start(now);
    }

    if (isPulse2) {
      pulseOsc2.width.value = pulseWidth2;
      pulseOsc2.frequency.value = changeFineValue2;
      pulseOsc2.start(now);
    } else {
      osc2.type = waveType2;
      osc2.frequency.value = changeFineValue2;
      osc2.start(now);
    }

    if (isPulse3) {
      pulseOsc3.width.value = pulseWidth3;
      pulseOsc3.frequency.value = changeFineValue3;
      pulseOsc3.start(now);
    } else {
      osc3.type = waveType3;
      osc3.frequency.value = changeFineValue3;
      osc3.start(now);
    }

    noiseOsc.type = waveTypeNoise;
    noiseOsc.start(now);

    // VCF
    filter.type = filterType;
    filter.frequency.value = cutOff;
    filter.Q.value = resonance;
    filter.rolloff = rollOff;

    eg2.attack = attack2;
    eg2.decay = decay2;
    eg2.sustain = sustain2;
    eg2.release = release2;
    eg2.baseFrequency = cutOff;
    eg2.octaves = amountEg2 * 5;
    eg2.triggerAttack(now);
    eg2.connect(filter.frequency);

    lfo2.type = waveTypeLfo2;
    lfo2.frequency.value = 0.01;
    lfo2.frequency.linearRampTo(frequencyLfo2, delayLfo2);
    // Cutoff を中心に上下へ揺らす。Min / Max の 1 が 300 セント（4 で 1 オクターブ）
    lfo2.min = minLfo2 * amountLfo2 * -300;
    lfo2.max = maxLfo2 * amountLfo2 * 300;

    lfo2.connect(filter.detune);
    lfo2.start(now);
    filter.connect(eg3);

    // VCA
    eg3.attack = attack3;
    eg3.decay = decay3;
    eg3.sustain = sustain3;
    eg3.release = release3;
    eg3.triggerAttack(now);
    eg3.connect(amplifier);

    lfo3.type = waveTypeLfo3;
    lfo3.frequency.value = 0.01;
    lfo3.frequency.linearRampTo(frequencyLfo3, delayLfo3);
    // EG-3 Amt の音量を上限にして、Min と Max の差の分だけ下げる（差が 1 以上で無音まで）
    const depthLfo3 = Math.min(Math.max(maxLfo3 - minLfo3, 0), 1) * amountLfo3;
    lfo3.min = -amountEg3 * depthLfo3;
    lfo3.max = 0;
    lfo3.start(now);
    if (!lfo3Connected.current) {
      lfo3.connect(amplifier.gain);
      lfo3Connected.current = true;
    }

    amplifier.gain.value = amountEg3;
    amplifier.connect(distortion);

    // Effector
    distortion.distortion = distortionValue;
    distortion.wet.value = distortionWet;
    distortion.connect(chorus);

    chorus.frequency.value = chorusFrequency;
    chorus.delayTime = chorusDelayTime;
    chorus.depth = chorusDepth;
    chorus.wet.value = chorusWet;
    chorus.connect(delay);

    delay.delayTime.value = delayTime;
    delay.feedback.value = delayFeedback;
    delay.wet.value = delayWet;
    delay.connect(reverb);

    // 代入のたびに残響を作り直すので、値が変わったときだけ代入する
    if (reverb.decay !== reverbDecay) {
      reverb.decay = reverbDecay;
    }
    reverb.wet.value = reverbWet;
    // 消音で残響も止められるよう、出力先に直接つながず、消音用の Gain を通す
    reverb.connect(outputGain);

    liveNote.current = startLiveNote(keyValue, settings);
  };


  // 鍵盤を離したら音を止める
  const keyRelease = () => {
    egOsc1.triggerRelease();
    egOsc2.triggerRelease();
    egOsc3.triggerRelease();
    eg2.triggerRelease();
    eg3.triggerRelease();
    if (liveNote.current) liveNote.current.release();
  };


  // 鍵盤の外で離したときや、タッチが中断されたときも止める
  const watchRelease = (pointerId: number) => {
    if (stopWatchingRelease.current) stopWatchingRelease.current();
    const handleRelease = (e: PointerEvent) => {
      if (e.pointerId !== pointerId) return;
      stopWatching();
      // Hold 中は離しても止めない。Hold をオフにしたとき、または消音したときに止める
      if (holdRef.current) {
        sustainingRef.current = true;
        return;
      }
      keyRelease();
    };
    const stopWatching = () => {
      window.removeEventListener('pointerup', handleRelease);
      window.removeEventListener('pointercancel', handleRelease);
      stopWatchingRelease.current = null;
    };
    window.addEventListener('pointerup', handleRelease);
    window.addEventListener('pointercancel', handleRelease);
    stopWatchingRelease.current = stopWatching;
  };


  // Hold のオンとオフ
  const toggleHold = (): void => {
    const next = !holdRef.current;
    holdRef.current = next;
    setIsHold(next);
    // オフにしたとき、離鍵後も鳴らしていた音は離鍵と同じように止める。押したままの鍵は、離したときに止まる
    if (!next && sustainingRef.current) {
      sustainingRef.current = false;
      keyRelease();
    }
  };


  // 消音のオンとオフ
  const toggleMute = (): void => {
    const next = !isMuted;
    setIsMuted(next);
    const immediate = Tone.immediate();
    // 出力を絞るので、Hold 中の音や残響もすぐ止まる
    outputGain.gain.linearRampTo(next ? 0 : 1, muteRampTime, immediate);
    if (!next) return;

    // 発振器も止めて、消音を解いたあとに前の音が戻らないようにする。次の鍵盤は keyAttack が鳴らし直す
    const stopAt = Tone.now();
    [osc1, osc2, osc3, pulseOsc1, pulseOsc2, pulseOsc3, noiseOsc, lfoOsc1, lfoOsc2, lfoOsc3, lfo2, lfo3]
      .forEach((source) => source.stop(stopAt));
    if (liveNote.current) liveNote.current.dispose();
    liveNote.current = null;
    sustainingRef.current = false;
  };


  // VCO設定
  // On/Off変更
  const changeStart = (e: React.MouseEvent<HTMLButtonElement>): void => {
    const isStart: string = (e.target as HTMLButtonElement).value;
    console.log('isStart', isStart)

    switch (isStart) {
      case 'true':
        setIsStart('false');
        break;
      case 'false':
        Tone.start();
        setIsStart('true');
        break;
    }
  };


  // 波形変更
  const changeWaveType = (e: React.ChangeEvent<HTMLInputElement>): void => {
    const keyValue: string = e.target.value;
    const oscType: string = e.target.dataset.osc;
    const keyType: string = e.target.dataset.type;
    const isVco = keyType === 'vco';
    const isVcf = keyType === 'vcf';
    const isVca = keyType === 'vca';

    switch (oscType) {
      case '1':
        updateSetting('waveType1', keyValue as SynthSettings['waveType1']);
        break;
      case '2':
        updateSetting('waveType2', keyValue as SynthSettings['waveType2']);
        break;
      case '3':
        updateSetting('waveType3', keyValue as SynthSettings['waveType3']);
        break;
      case 'noise':
        updateSetting('waveTypeNoise', keyValue as SynthSettings['waveTypeNoise']);
        break;
      case 'lfo':
        if (isVco) updateSetting('waveTypeLfo1', keyValue as SynthSettings['waveTypeLfo1']);
        else if (isVcf) updateSetting('waveTypeLfo2', keyValue as SynthSettings['waveTypeLfo2']);
        else if (isVca) updateSetting('waveTypeLfo3', keyValue as SynthSettings['waveTypeLfo3']);
        break;
      }
  };


  // パルス幅変更
  const changePulseWidth= (e: RangeChangeEvent): void => {
    const keyValue: number = Number(e.target.value);
    const oscType: string = e.target.dataset.osc;
    switch (oscType) {
      case '1':
        updateSetting('pulseWidth1', keyValue);
        break;
      case '2':
        updateSetting('pulseWidth2', keyValue);
        break;
      case '3':
        updateSetting('pulseWidth3', keyValue);
        break;
      }
  };


  // オクターブ変更
  const changeOctave = (e: RangeChangeEvent): void => {
    const keyValue: number = Number(e.target.value);
    const oscType: string = e.target.dataset.osc;
    switch (oscType) {
      case '1':
        updateSetting('octave1', keyValue);
        break;
      case '2':
        updateSetting('octave2', keyValue);
        break;
      case '3':
        updateSetting('octave3', keyValue);
        break;
    }
  };


  // 音階変更
  const changeCoarse = (e: RangeChangeEvent): void => {
    const keyValue: number = Number(e.target.value);
    const oscType: string = e.target.dataset.osc;
    switch (oscType) {
      case '1':
        updateSetting('coarse1', keyValue);
        break;
      case '2':
        updateSetting('coarse2', keyValue);
        break;
      case '3':
        updateSetting('coarse3', keyValue);
        break;
    }
  };


  // 半音階以下の変更
  const changeFine = (e: RangeChangeEvent): void => {
    const keyValue: number = Number(e.target.value);
    const oscType: string = e.target.dataset.osc;
    switch (oscType) {
      case '1':
        updateSetting('fine1', keyValue);
        break;
      case '2':
        updateSetting('fine2', keyValue);
        break;
      case '3':
        updateSetting('fine3', keyValue);
        break;
    }
  };


  // MIXER設定
  const changeMixer = (e: RangeChangeEvent): void => {
    const keyValue: number = Number(e.target.value);
    const oscType: string = e.target.dataset.osc;

    switch (oscType) {
      case '1':
        updateSetting('mixer1', keyValue);
        break;
      case '2':
        updateSetting('mixer2', keyValue);
        break;
      case '3':
        updateSetting('mixer3', keyValue);
        break;
      case 'noise':
        updateSetting('mixerNoise', keyValue);
        break;
    }
  };


  // VCF設定
  const changeFilter = (e: RangeChangeEvent): void => {
    const keyValue: string = String(e.target.value);
    const keyName: string = e.target.name;

    switch (keyName) {
      case 'filterType':
        updateSetting('filterType', keyValue as SynthSettings['filterType']);
        break;
      case 'cutOff':
        updateSetting('cutOff', Number(keyValue));
        break;
      case 'resonance':
        updateSetting('resonance', Number(keyValue));
        break;
      case 'rollOff':
        updateSetting('rollOff', Number(keyValue) as SynthSettings['rollOff']);
        break;
    }
  };


  // EG設定
  const changeEg = (e: RangeChangeEvent): void => {
    const keyValue: number = Number(e.target.value);
    const keyName: string = e.target.name;
    const keyType: string = e.target.dataset.type;
    const isVco = keyType === 'vco';
    const isVco1 = keyType === 'vco1';
    const isVco2 = keyType === 'vco2';
    const isVco3 = keyType === 'vco3';
    const isVcf = keyType === 'vcf';
    const isVca = keyType === 'vca';

    switch (keyName) {
      case 'attack':
        if (isVco) updateSetting('attack1', keyValue);
        else if (isVcf) updateSetting('attack2', keyValue);
        else if (isVca) updateSetting('attack3', keyValue);
        break;
      case 'decay':
        if (isVco) updateSetting('decay1', keyValue);
        else if (isVcf) updateSetting('decay2', keyValue);
        else if (isVca) updateSetting('decay3', keyValue);
        break;
      case 'sustain':
        if (isVco) updateSetting('sustain1', keyValue);
        else if (isVcf) updateSetting('sustain2', keyValue);
        else if (isVca) updateSetting('sustain3', keyValue);
        break;
      case 'release':
        if (isVco) updateSetting('release1', keyValue);
        else if (isVcf) updateSetting('release2', keyValue);
        else if (isVca) updateSetting('release3', keyValue);
        break;
      case 'amountEg':
        if (isVco1) updateSetting('amountEgOsc1', keyValue);
        else if (isVco2) updateSetting('amountEgOsc2', keyValue);
        else if (isVco3) updateSetting('amountEgOsc3', keyValue);
        else if (isVcf) updateSetting('amountEg2', keyValue);
        else if (isVca) updateSetting('amountEg3', keyValue);
        break;
    }
  };


  // LFO設定
  const changeLfo = (e: RangeChangeEvent): void => {
    const keyValue: number = Number(e.target.value);
    const keyName: string = e.target.name;
    const keyType: string = e.target.dataset.type;
    const isVco = keyType === 'vco';
    const isVco1 = keyType === 'vco1';
    const isVco2 = keyType === 'vco2';
    const isVco3 = keyType === 'vco3';
    const isVcf = keyType === 'vcf';
    const isVca = keyType === 'vca';

    switch (keyName) {
      case 'frequencyLfo':
        if (isVco) updateSetting('frequencyLfo1', keyValue);
        else if (isVcf) updateSetting('frequencyLfo2', keyValue);
        else if (isVca) updateSetting('frequencyLfo3', keyValue);
        break;
      case 'delayLfo':
        if (isVco) updateSetting('delayLfo1', keyValue);
        else if (isVcf) updateSetting('delayLfo2', keyValue);
        else if (isVca) updateSetting('delayLfo3', keyValue);
        break;
      case 'minLfo':
        if (isVco) updateSetting('minLfo1', keyValue);
        else if (isVcf) updateSetting('minLfo2', keyValue);
        else if (isVca) updateSetting('minLfo3', keyValue);
        break;
      case 'maxLfo':
        if (isVco) updateSetting('maxLfo1', keyValue);
        else if (isVcf) updateSetting('maxLfo2', keyValue);
        else if (isVca) updateSetting('maxLfo3', keyValue);
        break;
      case 'amountLfo':
        if (isVco1) updateSetting('amountLfoOsc1', keyValue);
        else if (isVco2) updateSetting('amountLfoOsc2', keyValue);
        else if (isVco3) updateSetting('amountLfoOsc3', keyValue);
        else if (isVcf) updateSetting('amountLfo2', keyValue);
        else if (isVca) updateSetting('amountLfo3', keyValue);
        break;
    }
  };


  // Effector設定
  const changeEffector = (e: RangeChangeEvent): void => {
    const keyValue: number = Number(e.target.value);
    const keyName: string = e.target.name;

    switch (keyName) {
      case 'distortionValue':
        updateSetting('distortionValue', keyValue);
        break;
      case 'distortionWet':
        updateSetting('distortionWet', keyValue);
        break;
      case 'chorusFrequency':
        updateSetting('chorusFrequency', keyValue);
        break;
      case 'chorusDelayTime':
        updateSetting('chorusDelayTime', keyValue);
        break;
      case 'chorusDepth':
        updateSetting('chorusDepth', keyValue);
        break;
      case 'chorusWet':
        updateSetting('chorusWet', keyValue);
        break;
      case 'delayTime':
        updateSetting('delayTime', keyValue);
        break;
      case 'delayFeedback':
        updateSetting('delayFeedback', keyValue);
        break;
      case 'delayWet':
        updateSetting('delayWet', keyValue);
        break;
      case 'reverbDecay':
        updateSetting('reverbDecay', keyValue);
        break;
      case 'reverbWet':
        updateSetting('reverbWet', keyValue);
        break;
    }
  };


  // JSX
  return (
    <>
      <ScalePlayer>
        <div id="key_sticky">
          <div id="key">
            <div className="key_inner" ref={keyElement}>
              {keyButtons.map((val: keyButtons) =>
                <button
                  key={val.value}
                  value={val.value}
                  className={val.className}
                  onPointerDown={keyAttack}
                >
                  {val.keyName}
                </button>
              )}
            </div>
          </div>
          <div className={(isStart === 'true') ? 'startButton startButton--hide' : 'startButton'}>
            <button type="button" name="start" value={isStart} onClick={changeStart}>Start</button>
          </div>
        </div>
        <div id="synth">
          <Tabs>
            <nav  id="synth_menu">
              <TabList>
                  <Tab>VCO</Tab>
                  <Tab>MIXER</Tab>
                  <Tab>VCF</Tab>
                  <Tab>VCA</Tab>
                  <Tab>EFX</Tab>
              </TabList>
              <div className="key_controls">
                <button
                  type="button"
                  aria-pressed={isHold}
                  title="オンのあいだは、鍵盤を離しても音が鳴り続ける"
                  onClick={toggleHold}
                >
                  Hold
                </button>
                <button
                  type="button"
                  aria-pressed={isMuted}
                  title="押すと鳴っている音をすぐ止め、消音中は鍵盤を押しても鳴らない"
                  onClick={toggleMute}
                >
                  Mute
                </button>
              </div>
            </nav>
            <div id="synth_pannels">
              <PresetSelector
                presets={presets}
                selectedId={preset.id}
                isEdited={!isSameSettings(settings, preset.settings)}
                onSelect={selectPreset}
              />
              <TabPanel>
                {inner.vcoName.map((vcoName, index) =>
                  <section id={vcoName} className="synth_section" key={index}>
                    <h3>{vcoData.vcoName[index]}</h3>
                    <dl>
                      <dt>Wave: {vcoData.waveTypeValue[index]}</dt>
                      <dd>
                        {inner.waveTypes.map((waveType, waveIndex) =>
                          <label key={waveIndex}>
                            <input type="radio" name={vcoData.waveTypeName[index]} data-osc={vcoData.vcoId[index]} value={waveType} onChange={changeWaveType} checked={waveType === vcoData.waveTypeValue[index]} />{waveType}
                          </label>
                        )}
                      </dd>
                      <RangeControl label="Pulse Width" unit={`（${Math.round(vcoData.pulseWidthValue[index] * 50 + 50)}％）`} name={vcoData.pulseWidthName[index]} data-osc={vcoData.vcoId[index]} value={vcoData.pulseWidthValue[index]} onChange={changePulseWidth} min={0} max={1} step={0.02} />
                      <hr />
                      <RangeControl label="Octave" name={vcoData.octaveName[index]} data-osc={vcoData.vcoId[index]} value={vcoData.octaveValue[index]} onChange={changeOctave} min={-3} max={3} />
                      <RangeControl label="Coarse" name={vcoData.coarseName[index]} data-osc={vcoData.vcoId[index]} value={vcoData.coarseValue[index]} onChange={changeCoarse} min={-12} max={12} />
                      <RangeControl label="Fine" name={vcoData.fineName[index]} data-osc={vcoData.vcoId[index]} value={vcoData.fineValue[index]} onChange={changeFine} min={-10} max={10} step={0.1} />
                    </dl>
                  {toneCode(vcoName as ToneCodeSection)}
                  </section>
                )}
                <section id="noise" className="synth_section">
                  <h3>Noise</h3>
                  <dl>
                    <dt>Wave: {waveTypeNoise}</dt>
                    <dd>
                      {inner.noiseWaveTypes.map((type, index) =>
                        <label key={index}>
                          <input type="radio" name='waveTypeNoise' data-osc='noise' value={type} onChange={changeWaveType} checked={type === waveTypeNoise} />{type}
                        </label>
                      )}
                    </dd>
                  </dl>
                  {toneCode('noise')}
                </section>
              </TabPanel>
              <TabPanel>
                <section id="mixer" className="synth_section">
                  <h3>MIXER</h3>
                  <dl>
                    <h4>Gain</h4>
                    {inner.vcoName.map((vcoName, index) =>
                      <RangeControl key={vcoName} label={vcoData.vcoName[index]} name={vcoData.mixerName[index]} data-osc={vcoData.vcoId[index]} value={vcoData.mixerValue[index]} onChange={changeMixer} min={0} max={1} step={0.01} />
                    )}
                    <RangeControl label="Noise" name="mixerNoise" data-osc="noise" value={mixerNoise} onChange={changeMixer} min={0} max={1} step={0.01} />
                    <hr />
                    <h4>EG-1 Amount</h4>
                    {inner.vcoName.map((vcoName, index) =>
                      <RangeControl key={vcoName} label={`${vcoData.vcoName[index]}Amt (octaves)`} data-type={vcoName} name="amountEg" value={vcoData.amountEgOscValue[index]} onChange={changeEg} min={0} max={1} step={0.01} />
                    )}
                    <hr />
                    <h4>LFO-1 Amount</h4>
                    {inner.vcoName.map((vcoName, index) =>
                      <RangeControl key={vcoName} label={`${vcoData.vcoName[index]}Amt (amplitude)`} data-type={vcoName} name="amountLfo" value={vcoData.amountLfoOscValue[index]} onChange={changeLfo} min={0} max={1} step={0.01} />
                    )}
                  </dl>
                  {toneCode('mixer')}
                </section>
                <Eg type="vco" number={1} code={toneCode('eg1')} attack={attack1} decay={decay1} sustain={sustain1} release={release1} changeEg={changeEg} />
                <Lfo type="vco" number={1} code={toneCode('lfo1')} waveTypeLfo={waveTypeLfo1} frequencyLfo={frequencyLfo1} delayLfo={delayLfo1} minLfo={minLfo1} maxLfo={maxLfo1} changeLfo={changeLfo} changeWaveType={changeWaveType} />
              </TabPanel>
              <TabPanel>
                <section id="vcf" className="synth_section">
                  <h3>VCF</h3>
                  <dl>
                    <dt>Filter: {filterType}</dt>
                    <dd>
                      {inner.filterTypes.map((type, index) =>
                        <label key={index}>
                          <input type="radio" name='filterType' value={type} onChange={changeFilter} checked={type === filterType} />{type}
                        </label>
                      )}
                    </dd>
                    <hr />
                    <RangeControl label="Frequency (cut off)" unit="Hz" name="cutOff" value={cutOff} onChange={changeFilter} min={20} max={10000} step={1} />
                    <hr />
                    <RangeControl label="Q (Resonance)" name="resonance" value={resonance} onChange={changeFilter} min={0} max={10} step={0.1} />
                    <hr />
                    <dt>Roll off: {rollOff}dB/oct</dt>
                    <dd>
                      {inner.rollOff.map((type, index) =>
                          <label key={index}>
                            <input type="radio" name='rollOff' value={type} onChange={changeFilter} checked={type === rollOff} />{type}
                          </label>
                        )}
                    </dd>
                    <hr />
                    <RangeControl label="EG-2 Amt (octaves)" data-type="vcf" name="amountEg" value={amountEg2} onChange={changeEg} min={0} max={1} step={0.01} />
                    <RangeControl label="LFO-2 Amt (amplitude)" data-type="vcf" name="amountLfo" value={amountLfo2} onChange={changeLfo} min={0} max={1} step={0.01} />
                  </dl>
                  {toneCode('vcf')}
                </section>
                <Eg type="vcf" number={2} code={toneCode('eg2')} attack={attack2} decay={decay2} sustain={sustain2} release={release2} changeEg={changeEg} />
                <Lfo type="vcf" number={2} code={toneCode('lfo2')} waveTypeLfo={waveTypeLfo2} frequencyLfo={frequencyLfo2} delayLfo={delayLfo2} minLfo={minLfo2} maxLfo={maxLfo2} changeLfo={changeLfo} changeWaveType={changeWaveType} />
              </TabPanel>
              <TabPanel>
                <section id="vca" className="synth_section">
                  <h3>VCA</h3>
                  <dl>
                    <RangeControl label="EG-3 Amt (gain)" data-type="vca" name="amountEg" value={amountEg3} onChange={changeEg} min={0} max={1} step={0.01} />
                    <RangeControl label="LFO-3 Amt (amplitude)" data-type="vca" name="amountLfo" value={amountLfo3} onChange={changeLfo} min={0} max={1} step={0.01} />
                  </dl>
                  {toneCode('vca')}
                </section>
                <Eg type="vca" number={3} code={toneCode('eg3')} attack={attack3} decay={decay3} sustain={sustain3} release={release3} changeEg={changeEg} />
                <Lfo type="vca" number={3} code={toneCode('lfo3')} waveTypeLfo={waveTypeLfo3} frequencyLfo={frequencyLfo3} delayLfo={delayLfo3} minLfo={minLfo3} maxLfo={maxLfo3} changeLfo={changeLfo} changeWaveType={changeWaveType} />
              </TabPanel>
              <TabPanel>
                <section id="effector" className="synth_section">
                  <h3>EFFECTOR</h3>
                  <dl>
                    <h4>Distortion</h4>
                    <RangeControl label="Distortion" data-type="distortion" name="distortionValue" value={distortionValue} onChange={changeEffector} min={0} max={1} step={0.01} />
                    <RangeControl label="Wet" data-type="distortion" name="distortionWet" value={distortionWet} onChange={changeEffector} min={0} max={1} step={0.01} />
                    <hr />
                    <h4>Chorus</h4>
                    <RangeControl label="Frequency" unit="Hz" data-type="chorus" name="chorusFrequency" value={chorusFrequency} onChange={changeEffector} min={0} max={10} step={0.1} />
                    <RangeControl label="Delay Time" unit="ms" data-type="chorus" name="chorusDelayTime" value={chorusDelayTime} onChange={changeEffector} min={0} max={30} step={0.5} />
                    <RangeControl label="Depth" data-type="chorus" name="chorusDepth" value={chorusDepth} onChange={changeEffector} min={0} max={1} step={0.01} />
                    <RangeControl label="Wet" data-type="chorus" name="chorusWet" value={chorusWet} onChange={changeEffector} min={0} max={1} step={0.01} />
                    <hr />
                    <h4>Delay</h4>
                    <RangeControl label="Delay Time" data-type="delay" name="delayTime" value={delayTime} onChange={changeEffector} min={0} max={1} step={0.01} />
                    <RangeControl label="Delay Feedback" data-type="delay" name="delayFeedback" value={delayFeedback} onChange={changeEffector} min={0} max={0.9} step={0.01} />
                    <RangeControl label="Wet" data-type="delay" name="delayWet" value={delayWet} onChange={changeEffector} min={0} max={1} step={0.01} />
                    <hr />
                    <h4>Reverb</h4>
                    <RangeControl label="Reverb Decay" data-type="reverb" name="reverbDecay" value={reverbDecay} onChange={changeEffector} min={0.01} max={10} step={0.01} />
                    <RangeControl label="Wet" data-type="reverb" name="reverbWet" value={reverbWet} onChange={changeEffector} min={0} max={1} step={0.01} />
                  </dl>
                  {toneCode('effector')}
                </section>
              </TabPanel>
            </div>
          </Tabs>
        </div>
      </ScalePlayer>
    </>
  );
}

export default Inner;
