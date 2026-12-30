import React, { useEffect, useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import styled from 'styled-components';
import { parseRangeInput } from '../modules/synth/rangeInput';

const NumberInput = styled.input`
  width: 5.5em;
  margin: 0 4px 0 6px;
  padding: 2px 6px;
  background: #222;
  color: #fff;
  border: 1px solid #888;
  border-radius: 5px;
  font: inherit;
  &:focus {
    outline: 2px solid #fff;
    outline-offset: 1px;
  }
  /* iOS で入力時に拡大されないようにする */
  @media (pointer: coarse) {
    font-size: 16px;
  }
`;

export type RangeChangeEvent = {
  target: {
    value: string;
    name: string;
    dataset: { osc?: string; type?: string };
  };
};

type RangeControlProps = {
  label: string;
  unit?: string;
  name: string;
  value: number;
  min: number;
  max: number;
  step?: number;
  // 入力欄だけ、バーより細かい刻みや低い下限を使うときに指定する
  inputStep?: number;
  inputMin?: number;
  'data-osc'?: string;
  'data-type'?: string;
  onChange: (e: RangeChangeEvent) => void;
};

function RangeControl(props: RangeControlProps) {
  const { label, unit, name, value, min, max, step = 1, onChange } = props;
  const inputStep = props.inputStep || step;
  const inputMin = props.inputMin === undefined ? min : props.inputMin;
  const osc = props['data-osc'];
  const type = props['data-type'];

  // 入力中の文字列。null のときは今の値を表示する
  const [draft, setDraft] = useState<string | null>(null);
  const draftRef = useRef<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const keepSelection = useRef(false);

  const updateDraft = (text: string | null) => {
    draftRef.current = text;
    setDraft(text);
  };

  const commit = () => {
    const text = draftRef.current;
    if (text === null) return;
    updateDraft(null);
    const next = parseRangeInput(text, { min: inputMin, max, step: inputStep });
    if (next === null || next === value) return;
    onChange({ target: { value: String(next), name, dataset: { osc, type } } });
  };

  const commitRef = useRef(commit);
  commitRef.current = commit;

  // 鍵盤は blur より先の pointerdown で鳴るので、その前に入力を確定する
  const isEditing = draft !== null;
  useEffect(() => {
    if (!isEditing) return;
    const handlePointerDown = (e: PointerEvent) => {
      if (e.target === inputRef.current) return;
      flushSync(() => commitRef.current());
      inputRef.current.blur();
    };
    window.addEventListener('pointerdown', handlePointerDown, true);
    return () => window.removeEventListener('pointerdown', handlePointerDown, true);
  }, [isEditing]);

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    keepSelection.current = false;
    if (e.nativeEvent.isComposing) return;
    if (e.key === 'Enter') {
      commit();
      e.currentTarget.blur();
    } else if (e.key === 'Escape') {
      updateDraft(null);
      e.currentTarget.blur();
    }
  };

  return (
    <>
      <dt>
        {label}:
        <NumberInput
          ref={inputRef}
          type="text"
          inputMode={inputMin < 0 ? 'text' : 'decimal'}
          autoComplete="off"
          aria-label={label}
          title={`${inputMin}〜${max}`}
          data-input={name}
          value={draft === null ? String(value) : draft}
          onChange={(e) => updateDraft(e.target.value)}
          onFocus={(e) => {
            e.target.select();
            keepSelection.current = true;
          }}
          onMouseUp={(e) => {
            // クリックでフォーカスしたとき、選択が外れないようにする
            if (keepSelection.current) e.preventDefault();
            keepSelection.current = false;
          }}
          onBlur={() => {
            keepSelection.current = false;
            commit();
          }}
          onKeyDown={handleKeyDown}
        />
        {unit}
      </dt>
      <dd>
        <input type="range" data-osc={osc} data-type={type} name={name} aria-label={label} value={value} onChange={onChange} min={min} max={max} step={step} />
      </dd>
    </>
  );
}

export default RangeControl;
