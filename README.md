# シンセジェネレーター

Tone.jsを使ったシンセジェネレーター

ブラウザで鍵盤を鳴らしながら、パラメーターを変えて音作りができます。

## できること

- VCO（3OSC + Noise）、MIXER、VCF、VCA、3EG、3LFO、EFFECTOR（Distortion、Chorus、Delay、Reverb）を組み合わせて音を作る
- Bass、Lead、Pad、Keys、Drums のプリセット13種類を選び、そこから微調整する
- 各枠の「Tone.js Code」で、いまの設定値を Tone.js のコードとして確認する
- バーの数値を直接入力する

プリセットは `modules/synth/presets.ts`、初期値は `modules/synth/settings.ts`、コード表示は `modules/synth/toneCode.ts`、音の接続は `components/Inner.tsx` にあります。

## 作ったもの

※参考：[プレビュー](https://synth-generator.vercel.app/)

## 進捗（コミット）

- ブログのURLを追加 [#7](https://github.com/ryo-i/synth-generator/issues/7)
- プリセット、Tone.jsのコード表示、数値入力を追加

## 詳細（ブログ）

※参考：[【Tone.js & Next.js】Tone.jsでシンセジェネレーターを作った](https://www.i-ryo.com/entry/2023/12/31/170449)

## ドキュメント

- 進め方とチェックリスト、プリセット後の操作、将来向け: [docs/plan.md](docs/plan.md)
- プリセットの目標値、修正例、対象外: [docs/presets.md](docs/presets.md)
- 目次: [docs/index.md](docs/index.md)
