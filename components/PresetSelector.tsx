import React from 'react';
import styled from 'styled-components';
import { SynthPreset } from '../modules/synth/presets';
import cssVariables from '../styles/variables.json';

const Selector = styled.div`
  margin: 0 auto 10px;
  max-width: 700px;
  padding: 10px;
  border: 1px solid #eee;
  border-radius: 10px;
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 6px;

  .preset_label {
    font-weight: bold;
    margin-right: 6px;
  }

  button {
    background: #666;
    color: #fff;
    border: 1px solid #666;
    border-radius: 5px;
    padding: 6px 12px;
    font-size: 12px;
    &:hover {
      opacity: 0.8;
      cursor: pointer;
    }
    &.selected {
      background: ${cssVariables.variable.baseColor};
      border-color: ${cssVariables.variable.baseColor};
      font-weight: bold;
    }
    &.edited {
      background: #fff;
      color: ${cssVariables.variable.baseColor};
      border-color: #fff;
      font-weight: bold;
    }
  }
`;

type PresetSelectorProps = {
  presets: SynthPreset[];
  selectedId: string;
  isEdited: boolean;
  onSelect: (preset: SynthPreset) => void;
};

function PresetSelector({ presets, selectedId, isEdited, onSelect }: PresetSelectorProps) {
  return (
    <Selector id="preset_selector" role="group" aria-label="Preset">
      <span className="preset_label">Preset</span>
      {presets.map((preset) => {
        const isSelected = preset.id === selectedId;
        const showEdited = isSelected && isEdited;
        return (
          <button
            key={preset.id}
            type="button"
            className={isSelected ? (showEdited ? 'edited' : 'selected') : ''}
            aria-pressed={isSelected}
            title={showEdited ? '編集中（もう一度押すと元の値に戻ります）' : undefined}
            aria-label={showEdited ? `${preset.name} 編集中` : undefined}
            onClick={() => onSelect(preset)}
          >
            {showEdited ? `${preset.name} *` : preset.name}
          </button>
        );
      })}
    </Selector>
  );
}

export default PresetSelector;
