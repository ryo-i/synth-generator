# プリセットの目標値

[plan.md](plan.md) の手順5で入れる値です。実楽器の再現ではなく、アナログ系シンセでよくある型の出発点です。数値はこの画面のバー範囲に合わせた目安で、耳で鳴らして直したら、この文書の値も直します。

書いていない項目は、Init（いまの初期値）のままにします。

## 音の性格を決める順番

全部のバーを同時に見る必要はありません。

1. ベース、リード、パッドなど、役割を決める
2. 波形を選ぶ。厚いなら sawtooth、細いなら triangle や sine、空洞なら pulse
3. EG-3 で、押しているあいだ残るか、減衰するかを決める
4. Cutoff で明るさを決める
5. EG-2 で、出だしだけ明るくするかを決める
6. 足りなければ、2つ目のオシレーター、LFO、エフェクトを足す

## Init

いまの初期値です。VCO-1 が sawtooth、Cutoff が 10000Hz、EG-3 の Sustain が 1 です。倍音が開いたまま鳴り続ける、素のシンセ音です。

## シンセベース

低音で、アタックがはっきりして、高音がすぐ閉じる音です。最初の「ボワッ」は、EG-2 が Cutoff を一時的に上げている音です。

| 項目 | 値 |
| --- | --- |
| VCO-1 Wave | sawtooth |
| VCO-1 Octave | -1 または -2 |
| VCO-1 Gain | 0.6 |
| Filter | lowpass |
| Cutoff | 200〜600 |
| Q | 1〜3 |
| Roll off | -24 |
| EG-2 Attack / Decay / Sustain / Release | 0.01 / 0.2〜0.4 / 0.1 / 0.1 |
| EG-2 Amt | 0.4〜0.7 |
| EG-3 Attack / Decay / Sustain / Release | 0.01 / 0.3 / 0.6 / 0.1 |

## アシッドベース

シンセベースの派生です。Q を上げるほど、音程よりフィルターの動きが前に出ます。

シンセベースに加えて、次を変えます。

| 項目 | 値 |
| --- | --- |
| Q | 6〜9 |
| EG-2 Decay | 0.15 前後 |
| EG-2 Amt | 0.6〜0.9 |
| Distortion Wet | 少し |

## シンセピアノ

実物のピアノではなく、叩いた瞬間に明るく、すぐ細くなる電子ピアノ寄りの音です。EG-3 の Sustain を低くするのが要点です。

| 項目 | 値 |
| --- | --- |
| VCO-1 Wave | triangle または pulse |
| VCO-1 Gain | 0.5 |
| Filter | lowpass |
| Cutoff | 1500〜3500 |
| Q | 0.5〜1.5 |
| EG-2 Decay / Sustain / Amt | 0.4〜0.8 / 0〜0.2 / 0.3〜0.5 |
| EG-3 Attack / Decay / Sustain / Release | 0.01 / 0.8〜1.5 / 0.15〜0.35 / 0.3〜0.6 |
| Chorus Wet | 0.15 |
| Reverb Wet | 0.1 |

## シンセリード

メロディ用です。ベースより明るく、押しているあいだ音が残ります。2つのオシレーターを少しずらすと厚みが出ます。

| 項目 | 値 |
| --- | --- |
| VCO-1 Wave / Gain | sawtooth または pulse / 0.45 |
| VCO-2 Wave / Fine / Gain | VCO-1 と同じ波形 / +2〜+4 / 0.3 |
| Cutoff | 2000〜5000 |
| Q | 1〜2 |
| EG-3 Attack / Decay / Sustain / Release | 0.01 / 0.2 / 0.8 / 0.15 |
| LFO-1 Frequency / Amt | 5〜6 / 小さく（ビブラート、任意） |

## シンセブラス

少し遅れて音が開き、押しているあいだ保ちます。リードとの差は、EG-3 と EG-2 の Attack を少し遅くすることです。

| 項目 | 値 |
| --- | --- |
| VCO-1 / VCO-2 Wave | sawtooth |
| VCO-2 Fine | 少しずらす |
| Cutoff | 800〜1500 |
| Q | 1〜2 |
| EG-2 Attack / Decay / Sustain / Amt | 0.08〜0.15 / 0.3 / 0.5 / 0.4 |
| EG-3 Attack / Sustain / Release | 0.05〜0.12 / 0.85 / 0.2 |

## パッド

ゆっくり立ち上がり、長く残る背景の音です。Attack と Release を長くするのが中心です。Cutoff はリードより低めにします。

| 項目 | 値 |
| --- | --- |
| VCO-1 / VCO-2 Wave | sawtooth または triangle |
| VCO-2 Fine | ずらす |
| VCO-2 Octave | +1（任意） |
| Cutoff | 800〜2000 |
| Q | 0.5 |
| EG-3 Attack / Decay / Sustain / Release | 0.8〜2.0 / 1.0 / 0.8 / 1.5〜3.0 |
| Chorus Wet | 0.3 |
| Reverb Decay / Wet | 2〜4 / 0.25 |

## ストリングス

パッドに近いですが、少し早く立ち上がり、鋸歯の倍音が残ります。パッドより Attack が短く、Cutoff が高い音です。

| 項目 | 値 |
| --- | --- |
| VCO-1 / VCO-2 Wave | sawtooth |
| VCO-2 Fine | ずらす |
| Cutoff | 1800〜3500 |
| EG-3 Attack / Sustain / Release | 0.3〜0.6 / 0.85 / 0.6〜1.2 |
| Chorus | パッドより強め |

## オルガン

押しているあいだ音量がほぼ一定です。ピアノとの差は、EG-3 の Sustain を 1 のままにすることです。

| 項目 | 値 |
| --- | --- |
| VCO-1 Wave | pulse（Pulse Width 0）または sine |
| Cutoff | 4000 以上 |
| EG-2 | ほぼ使わない |
| EG-3 Attack / Decay / Sustain / Release | 0.01 / 0.01 / 1 / 0.05 |
| Chorus Wet | 少し |

## ベル

叩いたあと長く減衰します。Sustain を 0 にすると、押していても減衰し続けます。ピアノより Decay が長い音です。

| 項目 | 値 |
| --- | --- |
| VCO-1 Wave / Gain | sine / 0.45 |
| VCO-2 Wave / Coarse / Gain | sine / +7、または Octave +1 / 0.25 |
| Cutoff | 5000 以上 |
| EG-3 Attack / Decay / Sustain / Release | 0.01 / 1.5〜3.0 / 0 / 1.5〜3.0 |
| Reverb Wet | 0.25 |

## プラック

短く硬い音です。ピアノより Decay が短い、という位置です。

| 項目 | 値 |
| --- | --- |
| VCO Wave | sawtooth または pulse |
| Cutoff | 1200〜2500 |
| Q | 2〜4 |
| EG-2 Decay / Sustain / Amt | 0.08〜0.15 / 0 / 0.5 |
| EG-3 Attack / Decay / Sustain / Release | 0.01 / 0.12〜0.25 / 0 / 0.08 |
