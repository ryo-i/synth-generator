import React from 'react';
import styled from 'styled-components';
import Head from 'next/head';
import Header from '../components/Header';
import Profile from '../components/Profile';
import Footer from '../components/Footer';
import Data from '../data/data.json';
import { initSettings as init } from '../modules/synth/settings';
import { presetCategories, presets } from '../modules/synth/presets';
import { generateToneCode } from '../modules/synth/toneCode';


const headerTitle = Data.header.title;
const pageTitle = 'このアプリについて';
const pageText = 'Tone.jsで作ったシンセサイザーを鍵盤で鳴らしながら、設定値を変えて音作りができるアプリです。プリセットを選んで試したり、いまの設定をTone.jsのコードで確認したりできます。';
const headTitle = pageTitle + ' | ' + headerTitle;

const { waveTypes, noiseWaveTypes, lfoWaveTypes, filterTypes, rollOff } = Data.inner;
const presetGroups = presetCategories
    .map((category) => ({
        category,
        names: presets.filter((preset) => preset.category === category).map((preset) => preset.name),
    }))
    .filter((group) => group.names.length > 0);
const codeExample = generateToneCode('vcf', init).split('\n\n')[0];


// CSS in JS
const Main = styled.main`
    h2 {
        background: #eee;
        margin: 60px 0 20px;
        padding: 10px;
        border-radius: 3px;
    }
    h3 {
        margin: 40px 0 10px;
        padding: 0 0 10px;
        border-bottom: 1px solid #ddd;
    }
    h4 {
        margin: 5px 0 5px;
        padding: 0 0 5px;
        border-bottom: 1px dotted #ddd;
    }
    figure {
        margin: 0 0 30px;
        img {
            width: 100%;
            box-shadow: 0 0 15px 2px rgb(0 0 0 / 10%);
        }
    }
    dl {
        dt, dd {
            margin: 0;
        }
        dd {
            font-size: 0.9em;
        }
    }
    code {
        overflow-wrap: anywhere;
    }
    pre {
        margin: 0 0 10px;
        padding: 10px;
        overflow-x: auto;
        background: #222;
        color: #fff;
        border-radius: 5px;
        font-size: 12px;
        line-height: 1.6;
        code {
            overflow-wrap: normal;
        }
    }
`;


// 初期値は modules/synth/settings.ts、範囲は components/Inner.tsx に合わせる
function Param({ name, text, value, range, options, unit = '' }: {
    name: string;
    text: string;
    value: string | number;
    range?: [number, number];
    options?: (string | number)[];
    unit?: string;
}) {
    return (
        <>
            <dt>{name}: </dt>
            <dd>
                {text}。初期値は{value}{unit}。
                {range && `範囲は${range[0]}${unit}〜${range[1]}${unit}。`}
                {options && `${options.join('、')}がある。`}
            </dd>
        </>
    );
}

const amtRange: [number, number] = [0, 1];
const egTimeRange: [number, number] = [0.01, 10];
const lfoRange: [number, number] = [0, 10];

function EgParams({ index, target, release }: { index: 1 | 2 | 3; target: string; release: string }) {
    return (
        <dl>
            <Param name="Attack" text="立ち上がりからピークまでにかかる時間（秒）" value={init[`attack${index}`]} range={egTimeRange} />
            <Param name="Decay" text="ピークから持続の値までにかかる時間（秒）" value={init[`decay${index}`]} range={egTimeRange} />
            <Param name="Sustain" text={`鍵盤を押しているあいだ保つ${target}の割合`} value={init[`sustain${index}`]} range={amtRange} />
            <Param name="Release" text={`鍵盤を離したあと${release}までの時間（秒）`} value={init[`release${index}`]} range={egTimeRange} />
        </dl>
    );
}

function LfoParams({ index, min, max }: { index: 1 | 2 | 3; min: string; max: string }) {
    return (
        <>
            <dl>
                <Param name="Wave" text="波形" value={init[`waveTypeLfo${index}`]} options={lfoWaveTypes} />
                <Param name="Frequency" text="周波数（Hz）。周期のスピードが変わる" value={init[`frequencyLfo${index}`]} range={[0.1, 30]} />
                <Param name="Delay" text="Frequencyに至るまでの時間（秒）。だんだん速くなる" value={init[`delayLfo${index}`]} range={lfoRange} />
                <Param name="Min" text={min} value={init[`minLfo${index}`]} range={lfoRange} />
                <Param name="Max" text={max} value={init[`maxLfo${index}`]} range={lfoRange} />
            </dl>
            <p>バーは0.1刻み。数値入力では0.01単位で指定でき、Frequencyは0.01から入れられる。</p>
        </>
    );
}

function WetParam({ value }: { value: number }) {
    return <Param name="Wet" text="原音と加工音のバランス。0では効果がかからない" value={value} range={amtRange} />;
}

const vcos = [1, 2, 3] as const;


// Component
function About() {
    return (
        <>
        <Head>
            <title>{ headTitle }</title>
            <meta name="description" content={ pageText } />
            <meta property="og:title" content={ headTitle } />
            <meta property="og:description" content={ pageText } />
        </Head>

        <Header />
        <Main>
            <h1>{ pageTitle }</h1>
            <p dangerouslySetInnerHTML={{ __html: pageText }}></p>
            <section>
                <h2>進捗</h2>
                <ul>
                    <li>ブログのURLを追加 <a href="https://github.com/ryo-i/synth-generator/issues/7">#7</a></li>
                    <li>プリセット、Tone.jsのコード表示、数値入力を追加</li>
                </ul>
            </section>
            <section>
                <h2>使い方</h2>
                <section>
                    <h3>用途</h3>
                    <p>下記のような用途に活用できます。</p>
                    <ul>
                        <li>VCO（3OSC + Noise）、VCF、VCA、3EG、3LFO、Effectorのシンセサイザー</li>
                        <li>Tone.jsのシンセ機能でブラウザのみでシンセ音を出すことができる</li>
                        <li>パラメーターをどのように変えたらどういう音が出るかを調べることができる</li>
                        <li>ベース、リード、パッド、ドラムなどのプリセットを出発点にして音作りができる</li>
                        <li>いまの設定をTone.jsのコードで確認し、同じ音を作るときの参考にできる</li>
                    </ul>
                </section>
                <section>
                    <h3>基本操作</h3>
                    <ul>
                        <li>「Start」を押してから鍵盤を押すと音が鳴る。鍵盤は横にスクロールできる</li>
                        <li>VCO、MIXER、VCF、VCA、EFXのタブで設定する項目を切り替える</li>
                        <li>変えた値は、鳴っている音や鍵盤を離したあとに残る音にもすぐ反映される。EGのAttack、Decay、Releaseは、その段階が進んでいるあいだか、次の音から効く</li>
                        <li>バーの上の数字には直接入力できる。Enterか入力欄の外を押すと確定し、Escで取り消せる。範囲外の値は上限か下限になる</li>
                    </ul>
                </section>
                <section>
                    <h3>HoldとMute</h3>
                    <p>タブと同じ行の右側に「Hold」と「Mute」がある。押すと白くなり、もう一度押すと元に戻る。</p>
                    <dl>
                        <dt>Hold: </dt>
                        <dd>オンのあいだは、鍵盤を離しても音が鳴り続ける。もう一度押してオフにすると、鳴っている音が止まる。押したままの鍵は、離したときに止まる。Hold中に別の鍵盤を押すと、その音に変わる。Hold中もバーを動かすと音色が変わる。</dd>
                        <dt>Mute: </dt>
                        <dd>押すと、鳴っている音と残響がすぐ止まる。消音中は鍵盤を押しても鳴らない。もう一度押すと消音が解け、鍵盤でまた鳴らせる。</dd>
                    </dl>
                </section>
                <section>
                    <h3>プリセット</h3>
                    <p>タブの下にある「Preset」の横の名前を押すと一覧が開き、選んだプリセットの値がすべての項目に入る。選んだあとも一覧は開いたままなので、続けて聴き比べられる。もう一度上の名前を押すと閉じる。</p>
                    <section>
                        <h4>プリセット一覧</h4>
                        <dl>
                            {presetGroups.map((group) => (
                                <React.Fragment key={group.category}>
                                    <dt>{group.category}: </dt>
                                    <dd>{group.names.join('、')}</dd>
                                </React.Fragment>
                            ))}
                        </dl>
                        <p>BassとDrumsのキック、スネアは、開いたときに見えるC4あたりの鍵盤に合わせている。</p>
                    </section>
                    <section>
                        <h4>編集中の表示</h4>
                        <p>プリセットを選んだあと値を1つでも変えると、名前の後ろに「*」が付き、白背景にエンジ色の文字になる。プリセットの値から変わっている印。</p>
                        <ul>
                            <li>名前の横の「Reset」を押すか、一覧で同じプリセットを選び直すと元の値に戻る</li>
                            <li>変えた値をすべて手で元に戻しても「*」は消える</li>
                            <li>変えた値は保存されない。別のプリセットを選ぶか、ページを移動・再読み込みすると消える</li>
                        </ul>
                    </section>
                </section>
                <section>
                    <h3>Tone.jsのコード表示</h3>
                    <p>各枠の下にある「Tone.js Code」を押すと、その枠のいまの設定値がTone.jsのコードで表示される。バーやボタンを変えると、コードもすぐに変わる。</p>
                    <pre><code>{codeExample}</code></pre>
                    <ul>
                        <li><code>new Tone.Filter()</code> は使っているTone.jsの部品</li>
                        <li><code>filter.frequency.value = {init.cutOff};</code> は部品に入れている値</li>
                        <li>行末の <code>// Frequency (cut off)</code> は対応する画面の項目名</li>
                        <li>VCOの周波数はC4を押したときの例</li>
                    </ul>
                    <p>設定値を確認するための参考用で、部品の接続や音を鳴らす処理は省いている。接続先は下の「音の流れ」を参照。</p>
                </section>
                <section>
                    <h3>音の流れ</h3>
                    <p>音は次の順番で流れる。</p>
                    <ol>
                        <li>VCO：<code>osc1</code>〜<code>osc3</code>（pulseのときは<code>pulseOsc1</code>〜<code>pulseOsc3</code>）、<code>noiseOsc</code></li>
                        <li>MIXER：<code>gain1</code>〜<code>gain3</code>、<code>gainNoise</code> → <code>gainMaster</code></li>
                        <li>VCF：<code>filter</code></li>
                        <li>VCA：<code>eg3</code> → <code>amplifier</code></li>
                        <li>EFFECTOR：<code>distortion</code> → <code>chorus</code> → <code>delay</code> → <code>reverb</code></li>
                        <li>出力</li>
                    </ol>
                    <section>
                        <h4>EGとLFOの接続先</h4>
                        <dl>
                            <dt>EG-1（音程）: </dt>
                            <dd><code>egOsc1</code>〜<code>egOsc3</code> → 各オシレーターの<code>frequency</code></dd>
                            <dt>LFO-1（音程）: </dt>
                            <dd><code>lfoOsc1</code>〜<code>lfoOsc3</code> → 各オシレーターの<code>detune</code></dd>
                            <dt>EG-2（Cutoff）: </dt>
                            <dd><code>eg2</code> → <code>filter.frequency</code></dd>
                            <dt>LFO-2（Cutoff）: </dt>
                            <dd><code>lfo2</code> → <code>filter.detune</code></dd>
                            <dt>EG-3（音量）: </dt>
                            <dd><code>eg3</code>（<code>Tone.AmplitudeEnvelope</code>）に音を通す</dd>
                            <dt>LFO-3（音量）: </dt>
                            <dd><code>lfo3</code> → <code>amplifier.gain</code></dd>
                        </dl>
                        <p>LFOは鍵盤を押すたびに周期の頭から始まる。EGのDecayとReleaseは前半で大きく下がるので、聞こえる長さは設定した秒数より短くなる。</p>
                    </section>
                </section>
                <section>
                    <h3>VCO</h3>
                    <p>3オシレーターとノイズの波形や音程などを設定できる。以下の初期値はプリセット「Init」の値。</p>
                    <section>
                        <h4>VCO-1/VCO-2/VCO-3</h4>
                        <p>基本となる3つのオシレーター。波形を変えると音色が変わる。sineは倍音がなく、triangleは次に倍音が少なく、sawtoothは一番倍音が多い。pulseは倍音のバランスを変更できる。</p>
                        <dl>
                            <Param name="Wave" text="波形" value={init.waveType1} options={waveTypes} />
                            <dt>Pulse Width: </dt>
                            <dd>パルス波の周期のバランス。Waveがpulseのときだけ効く。初期値は{init.pulseWidth1}（50％）。範囲は0（50％）〜1（100％）。1にすると音が出なくなる。</dd>
                            <Param name="Octave" text="オクターブ単位の音程変更" value={init.octave1} range={[-3, 3]} />
                            <Param name="Coarse" text="半音単位の音程変更" value={init.coarse1} range={[-12, 12]} />
                            <Param name="Fine" text="半音以内の音程微調整。1で約10セント、10で約半音" value={init.fine1} range={[-10, 10]} />
                        </dl>
                    </section>
                    <section>
                        <h4>Noise</h4>
                        <p>ノイズ音のオシレーター。音程は変更できない。</p>
                        <dl>
                            <Param name="Wave" text="波形" value={init.waveTypeNoise} options={noiseWaveTypes} />
                        </dl>
                    </section>
                </section>
                <section>
                    <h3>MIXER</h3>
                    <p>VCOの4つのオシレーターの音量をミックス。EGやLFOで音程変化（ビブラート効果）</p>
                    <section>
                        <h4>Gain</h4>
                        <p>4つのオシレーターの音量バランスを変更できる。</p>
                        <dl>
                            {vcos.map((n) => (
                                <Param key={n} name={`VCO-${n}`} text={`VCO-${n}の音量`} value={init[`mixer${n}`]} range={amtRange} />
                            ))}
                            <Param name="Noise" text="Noiseの音量" value={init.mixerNoise} range={amtRange} />
                        </dl>
                    </section>
                    <section>
                        <h4>EG-1 Amount</h4>
                        <p>EG-1のアマウント量をオシレーターごとに個別に設定できる。1で最大1オクターブ上がる。</p>
                        <dl>
                            {vcos.map((n) => (
                                <Param key={n} name={`VCO-${n}Amt (octaves)`} text={`EG-1のVCO-${n}へのアマウント量`} value={init[`amountEgOsc${n}`]} range={amtRange} />
                            ))}
                        </dl>
                    </section>
                    <section>
                        <h4>LFO-1 Amount</h4>
                        <p>LFO-1のアマウント量をオシレーターごとに個別に設定できる。</p>
                        <dl>
                            {vcos.map((n) => (
                                <Param key={n} name={`VCO-${n}Amt (amplitude)`} text={`LFO-1のVCO-${n}へのアマウント量`} value={init[`amountLfoOsc${n}`]} range={amtRange} />
                            ))}
                        </dl>
                    </section>
                    <section>
                        <h4>EG-1</h4>
                        <p>音程の時間的変化</p>
                        <EgParams index={1} target="音程" release="元の音程に戻る" />
                    </section>
                    <section>
                        <h4>LFO-1</h4>
                        <p>音程の周期的変化（ビブラート効果）。Min / Maxの1が、Amt 1のとき100セント（半音）。</p>
                        <LfoParams index={1} min="下に揺れる幅" max="上に揺れる幅" />
                    </section>
                </section>
                <section>
                    <h3>VCF</h3>
                    <p>VCOの音にフィルターをかけて倍音をカットする。EGやLFOで倍音変化（ワウ効果）</p>
                    <section>
                        <h4>VCF</h4>
                        <p>倍音のカット設定。Filterを変更するとカットの仕方が変わる。lowpassは高音域、highpassは低音域、bandpassは前後の音域をカットする。</p>
                        <dl>
                            <Param name="Filter" text="カット方法の種類" value={init.filterType} options={filterTypes} />
                            <Param name="Frequency (cut off)" text="カットする周波数" value={init.cutOff} range={[20, 10000]} unit="Hz" />
                            <Param name="Q (Resonance)" text="カット周辺の音を強調する効果" value={init.resonance} range={[0, 10]} />
                            <Param name="Roll off" text="カットするカーブの角度のキツさ" value={init.rollOff} options={rollOff} unit="dB/oct" />
                            <Param name="EG-2 Amt (octaves)" text="EG-2のVCFへのアマウント量。1で最大5オクターブ上がる" value={init.amountEg2} range={amtRange} />
                            <Param name="LFO-2 Amt (amplitude)" text="LFO-2のVCFへのアマウント量" value={init.amountLfo2} range={amtRange} />
                        </dl>
                    </section>
                    <section>
                        <h4>EG-2</h4>
                        <p>倍音の時間的変化（ワウ効果）</p>
                        <EgParams index={2} target="周波数" release="元の周波数に戻る" />
                    </section>
                    <section>
                        <h4>LFO-2</h4>
                        <p>倍音の周期的変化（ワウ効果）。Cutoffを中心に上下へ揺れる。Min / Maxの1が、Amt 1のとき300セント（4で1オクターブ）。</p>
                        <LfoParams index={2} min="下に揺れる幅" max="上に揺れる幅" />
                    </section>
                </section>
                <section>
                    <h3>VCA</h3>
                    <p>VCFの音の音量を変更するアンプ。EGやLFOで音量変化（トレモロ効果）</p>
                    <section>
                        <h4>VCA</h4>
                        <p>最終的な音量の設定。EG-3 Amtがマスターゲインになる。</p>
                        <dl>
                            <Param name="EG-3 Amt (gain)" text="EG-3のVCAへのアマウント量" value={init.amountEg3} range={amtRange} />
                            <Param name="LFO-3 Amt (amplitude)" text="LFO-3のVCAへのアマウント量" value={init.amountLfo3} range={amtRange} />
                        </dl>
                    </section>
                    <section>
                        <h4>EG-3</h4>
                        <p>音量の時間的変化</p>
                        <EgParams index={3} target="音量" release="音が消える" />
                    </section>
                    <section>
                        <h4>LFO-3</h4>
                        <p>音量の周期的変化（トレモロ効果）。EG-3 Amtの音量を上限に、MaxとMinの差の分だけ音量を下げる。差が1以上、Amt 1で無音まで下がる。</p>
                        <LfoParams index={3} min="揺れ幅を決める下側の値" max="揺れ幅を決める上側の値" />
                    </section>
                </section>
                <section>
                    <h3>EFFECTOR</h3>
                    <p>VCAの音を加工。Distortion（歪み系）、Chorus（モジュレーション系）、Delay・Reverb（空間系）がある。EFXタブで設定する。</p>
                    <section>
                        <h4>Distortion</h4>
                        <p>歪み系エフェクト。歪んだ音になる。</p>
                        <dl>
                            <Param name="Distortion" text="音を歪める強さ" value={init.distortionValue} range={amtRange} />
                            <WetParam value={init.distortionWet} />
                        </dl>
                    </section>
                    <section>
                        <h4>Chorus</h4>
                        <p>モジュレーション系エフェクト。音を揺らす。分厚い音になる</p>
                        <dl>
                            <Param name="Frequency" text="音を揺らす速さ" value={init.chorusFrequency} range={[0, 10]} unit="Hz" />
                            <Param name="Delay Time" text="揺れた音がどのくらい遅れて鳴るか" value={init.chorusDelayTime} range={[0, 30]} unit="ms" />
                            <Param name="Depth" text="音を揺らす深さ" value={init.chorusDepth} range={amtRange} />
                            <WetParam value={init.chorusWet} />
                        </dl>
                    </section>
                    <section>
                        <h4>Delay</h4>
                        <p>空間系エフェクト。やまびこのように音を繰り返す。</p>
                        <dl>
                            <Param name="Delay Time" text="やまびこ音がどのくらい遅れて鳴るか（秒）" value={init.delayTime} range={[0, 1]} />
                            <Param name="Delay Feedback" text="やまびこ音の回数" value={init.delayFeedback} range={[0, 0.9]} />
                            <WetParam value={init.delayWet} />
                        </dl>
                    </section>
                    <section>
                        <h4>Reverb</h4>
                        <p>空間系エフェクト。残響音。広い部屋のような響き。</p>
                        <dl>
                            <Param name="Reverb Decay" text="残響音が消えるまでの長さ（秒）" value={init.reverbDecay} range={[0.01, 10]} />
                            <WetParam value={init.reverbWet} />
                        </dl>
                    </section>
                </section>
            </section>
            <section>
                <h2>詳細</h2>
                <section>
                    <h3>ブログ</h3>
                    <p><a href="https://www.i-ryo.com/entry/2023/12/31/170449" target="_blank">【Tone.js & Next.js】Tone.jsでシンセジェネレーターを作った</a></p>
                </section>
                <section>
                    <h3>ソースコード（GitHub）</h3>
                    <p><a href="https://github.com/ryo-i/synth-generator" target="_blank">リポジトリ</a></p>
                </section>
            </section>
            <Profile />
        </Main>
        <Footer />
        </>
    );
}

export default About;
