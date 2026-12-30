# プリセットの目標値

[plan.md](plan.md) の手順6で入れる値です。実楽器の再現ではなく、アナログ系シンセでよくある型の出発点です。数値はこの画面のバー範囲に合わせた目安で、耳で鳴らして直したら、この文書の値も直します。

書いていない項目は、Init（いまの初期値）のままにします。各節の「変えるとこうなる」は、そのプリセットを選んだあとバーを動かして別の定番へ寄せる例です。画面のプリセット一覧には、出発点だけを載せます。

この一覧はメロディや和音でよく使う型と、808 寄りのドラムです。工場プリセットの全種類ではありません。まだ書いていない定番と、このシンセでは届きにくい音は、末尾の「対象外」に分けてあります。

## 音の性格を決める順番

全部のバーを同時に見る必要はありません。

1. ベース、リード、パッド、ドラムなど、役割を決める
2. 波形を選ぶ。厚いなら sawtooth、細いなら triangle や sine、空洞なら pulse
3. EG-3 で、押しているあいだ残るか、減衰するかを決める
4. Cutoff で明るさを決める
5. EG-2 で、出だしだけ明るくするかを決める
6. 足りなければ、2つ目のオシレーター、LFO、エフェクトを足す

## Init

いまの初期値です。VCO-1 が sawtooth、Cutoff が 10000Hz、EG-3 の Sustain が 1 です。倍音が開いたまま鳴り続ける、素のシンセ音です。

LFO とエフェクトは、Amt や Wet を上げるだけで効くように中身を入れてあります。Amt と Wet はすべて `0` です。

| 項目 | 値 |
| --- | --- |
| EG-2 Amt | 0 |
| LFO-1 Frequency / Min / Max | 5 / 2 / 2 |
| LFO-2 Frequency / Min / Max | 2 / 4 / 4 |
| LFO-3 Frequency / Min / Max | 5 / 0 / 1 |
| Distortion | 0.4 |
| Chorus Frequency / Delay Time / Depth | 2 / 4 / 0.7 |
| Delay Delay Time / Feedback | 0.25 / 0.3 |
| Reverb Decay | 1.5 |

### 変えるとこうなる

- Cutoff を `2000` 前後まで下げると、角が取れてリードの手前になる。
- EG-3 の Sustain を `0`、Decay を `0.6` 前後にすると、鍵盤を押していても減衰するプラック寄りの音になる。
- Wave を sine にすると、倍音の少ない細い音になる。サブベースや 808 キックの出発点になる。

## シンセベース（Synth Bass）

低音で、アタックがはっきりして、高音がすぐ閉じる音です。最初の「ボワッ」は、EG-2 が Cutoff を一時的に上げている音です。Octave を `-2` にしているので、画面を開いたときに見える C4 あたりの鍵盤が低音で鳴ります。

| 項目 | 値 |
| --- | --- |
| VCO-1 Wave | sawtooth |
| VCO-1 Octave | -2 |
| VCO-1 Gain | 0.6 |
| Filter | lowpass |
| Cutoff | 300 |
| Q | 2 |
| Roll off | -24 |
| EG-2 Attack / Decay / Sustain / Release | 0.01 / 0.4 / 0.1 / 0.1 |
| EG-2 Amt | 0.7 |
| EG-3 Attack / Decay / Sustain / Release | 0.01 / 0.3 / 0.6 / 0.1 |

### 変えるとこうなる

- Wave を sine、Cutoff を `150`〜`300`、EG-2 Amt を `0` に近づけると、倍音の少ないサブベースになる。
- Q を `6`〜`9`、EG-2 Decay を `0.2` 前後、EG-2 Amt を `0.8` 前後にすると、アシッドベースになる。音が大きくなるので、VCO-1 Gain は `0.3` 前後に下げる。
- VCO-2 を sawtooth、Octave を `-2`、Fine を `+1`〜`+2`、Gain を `0.25` 前後にすると、うねる太いベースになる。音が割れないように、VCO-1 Gain は `0.4` 前後に下げる。
- EG-3 の Decay を `0.5` 前後、Sustain を `0` にすると、短く切れるベースになる。
- Distortion Wet を `0.2` 前後にすると、歪んだベースになる。音が大きくなるので、VCO-1 Gain は `0.5` 前後に下げる。

## アシッドベース（Acid Bass）

シンセベースの派生です。Q を上げるほど、音程よりフィルターの動きが前に出ます。

シンセベースに加えて、次を変えます。

| 項目 | 値 |
| --- | --- |
| VCO-1 Gain | 0.3 |
| Q | 9 |
| EG-2 Decay | 0.2 |
| EG-2 Amt | 0.8 |
| Distortion Wet | 0.3 |

Q を上げると音が大きくなるので、VCO-1 Gain を下げています。

### 変えるとこうなる

- Q を `2` 前後まで下げると、アシッド感が減って普通のシンセベースに戻る。
- LFO-2 の Frequency を `4`〜`8`、Amt を少し上げると、フィルターが周期的に開閉するワブルになる。
- Cutoff をさらに下げると、こもった太い音になる。上げると、明るく鋭く鳴く音になる。
- Distortion を `0.8` 前後、Wet を `0.5` 前後に上げると、より攻撃的なアシッドになる。

## シンセピアノ（Synth Piano）

実物のピアノではなく、「コン」と鳴ったあとに響きながら消えていくシンセらしいピアノの音です。EG-3 の Sustain を `0` にして、押していても減衰させます。triangle に sawtooth と2オクターブ上の triangle を薄く重ねて、倍音を足しています。フィルターが動く感じを出さないように、EG-2 は出だしの一瞬だけにしています。

Tone.js の Decay は前半で大きく下がるので、聞こえる長さは設定した秒数より短くなります。ベルとプラックも同じです。

| 項目 | 値 |
| --- | --- |
| VCO-1 Wave / Gain | triangle / 0.55 |
| VCO-2 Wave / Fine / Gain | sawtooth / +0.5 / 0.18 |
| VCO-3 Wave / Octave / Gain | triangle / +2 / 0.08 |
| Filter | lowpass |
| Cutoff | 1500 |
| Q | 0.5 |
| EG-2 Attack / Decay / Sustain / Release | 0.01 / 0.12 / 0 / 0.4 |
| EG-2 Amt | 0.6 |
| EG-3 Attack / Decay / Sustain / Release | 0.01 / 4 / 0 / 0.6 |
| Chorus Frequency / Wet | 1 / 0.15 |
| Reverb Decay / Wet | 2 / 0.25 |

### 変えるとこうなる

- VCO-1 の Wave を pulse、Gain を `0.3` 前後、EG-3 の Decay を `2` 前後にし、Cutoff を少し上げると、より硬く明るいシンセピアノになる。
- EG-3 の Decay を `0.5` 前後にすると、短く切れてプラックに近づく。
- VCO-1 の Wave を sine にし、VCO-2 の Gain を下げて Chorus Wet を上げると、柔らかいローズ系のエレピに近づく。このシンセでは FM のエレピそのものにはならない。
- EG-3 の Decay と Release を長くし、Reverb Wet を上げると、バラード向けの伸びるピアノになる。
- Cutoff を下げると、こもった柔らかい音になる。

## シンセリード（Synth Lead）

メロディ用です。ベースより明るく、押しているあいだ音が残ります。2つのオシレーターを少しずらすと厚みが出ます。Fine の `1` は約 10 セントです。

| 項目 | 値 |
| --- | --- |
| VCO-1 Wave / Gain | sawtooth / 0.45 |
| VCO-2 Wave / Fine / Gain | sawtooth / +1.5 / 0.35 |
| Cutoff | 3000 |
| Q | 1 |
| EG-3 Attack / Decay / Sustain / Release | 0.01 / 0.2 / 0.8 / 0.15 |

### 変えるとこうなる

- VCO-2 の Fine をさらに離し、VCO-3 の Fine をマイナス側にずらして重ねると、より厚いリードになる。音が大きくなるので、それぞれの Gain は少し下げる。
- VCO-1 と VCO-2 の Wave を pulse にすると、空洞のあるリードになる。音が大きくなるので、Gain は `0.25` と `0.15` 前後に下げる。Pulse Width を上げるほど細い音になる。
- LFO-1 の VCO-1 と VCO-2 の Amt を `0.1`〜`0.2` にすると、ビブラートがかかる。
- Cutoff を `600` 前後、Roll off を `-24` にし、EG-2 の Attack を `0.04`、Decay を `0.25`、Sustain を `0.25`、Amt を `0.65` 前後にすると、ブラス寄りになる。
- Cutoff を下げると、柔らかいリードになる。上げると、より前に出る。
- VCO-1 と VCO-2 の Octave を `-1` にすると、低めのリードやベース寄りのメロディになる。

## シンセブラス（Synth Brass）

「パッ」と歯切れよく立ち上がり、押しているあいだ保ちます。音量よりわずかに遅れてフィルターが開くのが、管楽器らしさになります。出だしを明るくして早めに閉じ、伸ばしている部分はリードより暗くなるようにしています。

| 項目 | 値 |
| --- | --- |
| VCO-1 Wave / Gain | sawtooth / 0.45 |
| VCO-2 Wave / Fine / Gain | sawtooth / +1 / 0.3 |
| Cutoff | 600 |
| Q | 1 |
| Roll off | -24 |
| EG-2 Attack / Decay / Sustain / Release | 0.04 / 0.25 / 0.25 / 0.2 |
| EG-2 Amt | 0.65 |
| EG-3 Attack / Decay / Sustain / Release | 0.02 / 0.4 / 0.85 / 0.15 |

### 変えるとこうなる

- EG-2 Amt を `0`、Cutoff を `3000` 前後、Roll off を `-12`、EG-3 の Attack を `0.01` にすると、シンセリードに戻る。
- EG-2 の Attack を `0.1`、Decay を `0.4`、Amt を `0.55`、EG-3 の Attack を `0.06`、Release を `0.2` にすると、「フワン」と開く柔らかいブラスになる。
- EG-2 の Attack を `0.2` 前後まで遅くすると、音がさらにゆっくり開く。
- Cutoff を上げると明るいブラス、下げると柔らかいホルン寄りになる。
- EG-3 の Sustain を `0`、Decay を `0.5` 前後にすると、短いスタブになる。
- LFO-1 の VCO-1 と VCO-2 の Amt を少し上げると、揺れのあるブラスになる。

## パッド（Pad）

ゆっくり立ち上がり、長く残る背景の音です。Attack と Release を長くするのが中心です。Cutoff はリードより低めにし、EG-2 でゆっくり明るくしています。1オクターブ上の triangle を薄く重ねています。

| 項目 | 値 |
| --- | --- |
| VCO-1 Wave / Gain | sawtooth / 0.4 |
| VCO-2 Wave / Fine / Gain | sawtooth / +1.2 / 0.3 |
| VCO-3 Wave / Octave / Gain | triangle / +1 / 0.15 |
| Cutoff | 900 |
| Q | 0.5 |
| EG-2 Attack / Decay / Sustain / Release | 1.5 / 1.5 / 0.6 / 2.0 |
| EG-2 Amt | 0.2 |
| EG-3 Attack / Decay / Sustain / Release | 1.2 / 1.0 / 0.8 / 2.0 |
| Chorus Frequency / Delay Time / Depth / Wet | 0.6 / 5 / 0.5 / 0.3 |
| Reverb Decay / Wet | 3 / 0.3 |

Chorus の Frequency は、音程が揺れすぎないように Init より遅くしています。

### 変えるとこうなる

- EG-3 の Attack を `0.3`〜`0.6`、Cutoff を `1800`〜`3500` にすると、ストリングスになる。
- VCO-1 と VCO-2 の Wave を triangle にすると、柔らかいパッドになる。音が大きくなるので、Gain は `0.3` と `0.2` 前後に下げる。
- LFO-2 の Frequency を `0.2`〜`0.5`、Amt を `0.5` 前後にすると、動くパッドになる。
- EG-3 の Attack をさらに長くすると、フェードインする背景音になる。
- Chorus と Reverb の Wet を下げると、乾いたパッドになる。
- Cutoff を上げると明るいパッド、下げると暗いパッドになる。

## ストリングス（Strings）

パッドに近いですが、少し早く立ち上がり、鋸歯の倍音が残ります。パッドより Attack が短く、Cutoff が高い音です。3つの sawtooth を少しずつずらして重ね、合奏のような厚みを出しています。

| 項目 | 値 |
| --- | --- |
| VCO-1 Wave / Gain | sawtooth / 0.3 |
| VCO-2 Wave / Fine / Gain | sawtooth / +1 / 0.2 |
| VCO-3 Wave / Fine / Gain | sawtooth / -1 / 0.2 |
| Cutoff | 3000 |
| EG-3 Attack / Decay / Sustain / Release | 0.35 / 0.5 / 0.85 / 0.8 |
| Chorus Frequency / Delay Time / Depth / Wet | 0.8 / 5 / 0.5 / 0.5 |
| Reverb Decay / Wet | 2 / 0.2 |

### 変えるとこうなる

- EG-3 の Attack を `1.0` 以上、Cutoff を下げると、パッドに戻る。
- Chorus Wet を下げると、細いストリングスになる。
- EG-3 の Attack を `0.15` 前後にすると、より速い弦になる。
- LFO-1 の VCO-1〜VCO-3 の Amt をごく小さく上げると、揺れるストリングスになる。
- Cutoff を下げると、暗い室内の弦になる。

## オルガン（Organ）

押しているあいだ音量がほぼ一定です。ピアノとの差は、EG-3 の Sustain を 1 のままにすることです。ドローバーのように、高さの違う sine を3つ重ねています。

| 項目 | 値 |
| --- | --- |
| VCO-1 Wave / Gain | sine / 0.35 |
| VCO-2 Wave / Octave / Gain | sine / +1 / 0.2 |
| VCO-3 Wave / Octave / Coarse / Gain | sine / +1 / +7 / 0.12 |
| Cutoff | 6000 |
| EG-2 Amt | 0 |
| EG-3 Attack / Decay / Sustain / Release | 0.01 / 0.01 / 1 / 0.05 |
| Chorus Frequency / Depth / Wet | 1.5 / 0.4 / 0.25 |
| Reverb Wet | 0.1 |

### 変えるとこうなる

- VCO-1 の Wave を pulse（Pulse Width 0）にすると、太いコンボオルガン寄りの音になる。音が大きくなるので、Gain は `0.25` 前後に下げる。
- VCO-1 を pulse にしたうえで Pulse Width を上げると、細く鼻にかかった音になる。
- VCO-2 と VCO-3 の Gain を `0.3` と `0.2` 前後に上げ、VCO-1 の Gain を `0.2` 前後に下げると、明るいオルガンになる。
- LFO-3 の Amt を `0.3` 前後にすると、トレモロ付きのオルガンになる。
- EG-3 の Sustain を下げると、オルガンではなく減衰する鍵盤になる。

## ベル（Bell）

叩いたあと長く減衰します。Sustain を 0 にすると、押していても減衰し続けます。ピアノより Decay が長い音です。VCO-3 を倍音の位置から少し外して、金属っぽさを足しています。

| 項目 | 値 |
| --- | --- |
| VCO-1 Wave / Gain | sine / 0.5 |
| VCO-2 Wave / Octave / Coarse / Gain | sine / +1 / +7 / 0.18 |
| VCO-3 Wave / Octave / Coarse / Fine / Gain | sine / +2 / +5 / +3 / 0.12 |
| Cutoff | 8000 |
| EG-3 Attack / Decay / Sustain / Release | 0.01 / 10 / 0 / 6 |
| Reverb Decay / Wet | 2.5 / 0.25 |

### 変えるとこうなる

- VCO-3 の Gain を上げると金属っぽくなる。VCO-2 と VCO-3 の Coarse と Fine を `0` にすると、澄んだ鐘に近づく。
- EG-3 の Decay と Release を `2.5` 前後まで短くすると、チェレスタやオルゴール寄りになる。
- Reverb Decay と Wet を上げると、教会の鐘のように残る。
- Wave を triangle にすると、少し太いベルになる。
- EG-3 の Sustain を上げると、ベルではなく伸びるサインリードになる。

## プラック（Pluck）

弦をはじいたような、短く硬い音です。ピアノより Decay が短い、という位置です。sawtooth を2つ重ね、Delay と Reverb を少し足しています。フィルターが動く感じを抑えるために、EG-2 は控えめに、すばやく閉じます。短く押しただけでも余韻が残るように、Release も少し長めにしています。

| 項目 | 値 |
| --- | --- |
| VCO-1 Wave / Gain | sawtooth / 0.45 |
| VCO-2 Wave / Fine / Gain | sawtooth / +1 / 0.25 |
| Cutoff | 1000 |
| Q | 1 |
| EG-2 Attack / Decay / Sustain / Release | 0.01 / 0.12 / 0 / 0.2 |
| EG-2 Amt | 0.5 |
| EG-3 Attack / Decay / Sustain / Release | 0.01 / 0.6 / 0 / 0.4 |
| Delay Wet | 0.15 |
| Reverb Wet | 0.2 |

### 変えるとこうなる

- VCO-1 の Wave を pulse、Pulse Width を `0.6` 前後、VCO-2 の Gain を `0`、Cutoff を `3000` 前後にすると、クラビネット風になる。鍵盤を離したらすぐ止まるように EG-3 の Release を `0.1` 前後にし、Delay Wet は `0`、Reverb Wet は `0.1` 前後に下げる。
- Distortion を `0.8` 前後、Wet を `0.6` 前後、Cutoff を `2500` 前後、EG-3 の Decay を `2.5` 前後、Chorus Wet を `0.2` 前後にすると、歪んだエレキギター風になる。音が大きくなるので、VCO-1 と VCO-2 の Gain は `0.35` と `0.2` 前後に下げる。単音のリフ向きで、パワーコードや弦の擦れは出ない。
- エレキギター風のまま EG-3 の Decay を `0.3` 前後に短くし、Delay Wet を `0` にすると、ミュートしたギター寄りになる。
- EG-3 の Decay を `3` 以上に伸ばすと、シンセピアノに近づく。
- Q を上げると、出だしがより鳴く。
- Cutoff を下げると、こもったプラックになる。
- VCO-1 の Wave を triangle、EG-2 の Decay を `0.08` 前後、Amt を `0.4` 前後にすると、柔らかいソフトプラックになる。
- VCO-1 と VCO-2 の Wave を pulse にすると、空洞のあるプラックになる。音が大きくなるので、Gain は `0.25` と `0.15` 前後に下げる。

## 808キック（808 Kick）

サイン波の低い音程を、EG-1 で一気に下げて減衰させるキックです。このアプリの EG-1 は最大1オクターブなので、本物の 808 ほど深くは落ちません。Octave を `-2` にしているので、画面を開いたときに見える C4 あたりの鍵盤で鳴らせます。

ドラムの3つは、短く押しても同じ長さで鳴るように、Release を Decay と同じ値にしています。エフェクトはすべて切っています。

| 項目 | 値 |
| --- | --- |
| VCO-1 Wave / Octave / Gain | sine / -2 / 0.75 |
| EG-1 Attack / Decay / Sustain / Release | 0.01 / 0.25 / 0 / 0.25 |
| EG-1 VCO-1 Amt | 1 |
| Filter | lowpass |
| Cutoff | 400 |
| Q | 0.5 |
| EG-2 Amt | 0 |
| EG-3 Attack / Decay / Sustain / Release | 0.01 / 1.5 / 0 / 1.5 |

### 変えるとこうなる

- EG-3 の Decay と Release を `5` 前後に伸ばすと、長く残る太い 808 キックになる。ヒップホップやトラップの低い胴に近づく。
- EG-3 の Decay と Release を `0.6` 前後まで短くすると、締まった短いキックになる。
- Noise の Gain を `0.2` 前後、EG-2 の Decay と Release を `0.06` 前後、Amt を `0.8` 前後にすると、出だしにクリックが付く。Cutoff が低いままだと Noise が通らないので、EG-2 で一瞬だけ開く。
- Distortion を `0.8` 前後、Wet を `0.5` 前後にし、EG-3 の Decay と Release を `0.8` 前後にすると、ハウスやヒップホップで前に出る強いキックになる。小さなスピーカーでも聞こえやすくなる。
- Wave を triangle にすると、サインより少し太いキックになる。このとき Cutoff を上げると胴が明るくなり、下げるとよりサブ寄りのキックになる。

## 808スネア（808 Snare）

胴の音に Noise を重ね、すぐ減衰させます。胴は高さの違う triangle を2つ重ね、EG-1 で音程を少しだけ下げています。C4 を押すと、胴が本物の 808 に近い高さで鳴ります。

胴と Noise は同じフィルターを通ります。bandpass で Noise に合わせると胴が削れるので、lowpass にしています。

| 項目 | 値 |
| --- | --- |
| VCO-1 Wave / Octave / Coarse / Gain | triangle / -1 / +5 / 0.25 |
| VCO-2 Wave / Coarse / Gain | triangle / +4 / 0.1 |
| Noise Wave / Gain | white / 0.6 |
| EG-1 Attack / Decay / Sustain / Release | 0.01 / 0.1 / 0 / 0.1 |
| EG-1 VCO-1 / VCO-2 Amt | 0.3 / 0.3 |
| Filter | lowpass |
| Cutoff | 6000 |
| Q | 0.5 |
| EG-2 Amt | 0 |
| EG-3 Attack / Decay / Sustain / Release | 0.01 / 0.5 / 0 / 0.5 |

### 変えるとこうなる

- VCO-1 の Gain を `0.4` 前後、Noise の Gain を `0.4` 前後にすると、胴が太いスネアになる。
- Filter を highpass、Cutoff を `1000` 前後にすると、明るく薄いスネアになる。
- EG-3 の Decay と Release を `0.8` 前後に伸ばすと、余韻のあるスネアになる。
- EG-3 の Decay と Release を `0.3` 前後にすると、タイトなスネアになる。
- Distortion Wet を `0.2` 前後にすると、前に出る強いスネアになる。
- Cutoff を下げるとこもったスネア、上げるとパキッとしたスネアになる。

## 808ハット（808 Hi-Hat）

Noise を highpass で細くし、短く切ります。本物の 808 は矩形波を重ねて金属っぽさを作るので、ここでも高さの合わない pulse を2つ混ぜています。

| 項目 | 値 |
| --- | --- |
| VCO-1 Wave / Coarse / Gain | pulse / -4 / 0.25 |
| VCO-2 Wave / Coarse / Gain | pulse / +6 / 0.25 |
| Noise Wave / Gain | white / 0.4 |
| Filter | highpass |
| Cutoff | 7000 |
| Q | 1 |
| Roll off | -24 |
| EG-2 Amt | 0 |
| EG-3 Attack / Decay / Sustain / Release | 0.01 / 0.15 / 0 / 0.15 |

### 変えるとこうなる

- EG-3 の Decay と Release を `0.1` 前後にすると、さらに短い閉じたハットになる。
- EG-3 の Decay と Release を `0.6`〜`1.2` に伸ばすと、開いたハットになる。
- Cutoff を `4000` 前後まで下げると、少し太いハットやシェイカー寄りになる。音が大きくなるので、Noise の Gain は `0.3` 前後に下げる。
- Noise を pink、Gain を `1`、Cutoff を `4000` 前後にすると、白いノイズより柔らかいハットになる。pink は高い音が少ないので、Gain と Cutoff も合わせて変える。
- Q を `4` 前後に上げると、金属っぽい細いハットになる。音が大きくなるので、Noise の Gain は `0.25` 前後に下げる。
- Reverb Wet を少し上げると、部屋鳴りのあるハットになる。ドラムではまず Dry で確認する。

## 対象外

出発点のプリセットと「変えるとこうなる」には、まだ入れていません。作るのが難しいから外した、という分け方ではありません。いま書いてある出発点と修正例を先に完成させるための対象外です。

### このシンセで作れるが、まだ書いていない定番

どれも今の波形、Noise、フィルター、EG、エフェクトで寄せられます。ドラムと FX を足すときに、既存プリセットの修正例として書けます。

- **クラップ** … 808スネアより Noise を多くし、Decay を少し長くする。ハウスでよく使う。
- **タム** … 808キックと同じ型で、Octave を上げ、Decay を短くする。
- **リム** … 短い胴の音。VCO を短く減衰させ、Noise は少なくする。
- **カウベル** … pulse を2つ、整数倍から外して重ね、短く切る。
- **クラッシュ / ライド** … 808ハットより Decay の長い Noise。highpass で金属っぽくする。
- **ノイズスイープ / ライザー** … Noise を鳴らし、Cutoff か EG-2 を長く動かす。ビルドアップ用。
- **ワウやフィルタースイープのリード** … シンセリードに LFO-2 か EG-2 を足す。アシッドのワブルをメロディ側へ移した音。

### このシンセの部品では届きにくい音

波形が sine / triangle / sawtooth / pulse と Noise で、接続も VCO → VCF → VCA です。次は文書にも画面にも、当面入れません。

- **FM のエレクトリックピアノや FM ベル** … 変調用のオシレーターがない。`FMSynth` も使っていない。
- **スーパーソーの厚い壁** … オシレーターは3つまで。多数の鋸歯を重ねる音には届かない。
- **オシレーターシンク** … 同期の部品がない。
- **本物の撥弦ギター** … `PluckSynth` のような弦の部品がない。プラックと Distortion でギター風まで。
- **和音を同時に鳴らすパッドやストリングス** … 鍵盤は1音ずつ。音色の型としてはパッドで足りる。和音そのものは [plan.md](plan.md) の将来向けにある。
