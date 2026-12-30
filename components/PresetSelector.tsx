import React, { useRef, useState } from 'react';
import styled from 'styled-components';
import { presetCategories, SynthPreset } from '../modules/synth/presets';
import cssVariables from '../styles/variables.json';

const Selector = styled.div`
  margin: 0 auto 10px;
  max-width: 700px;
  padding: 10px;
  border: 1px solid #eee;
  border-radius: 10px;

  .preset_header,
  .preset_buttons {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 6px;
  }

  .preset_label {
    font-weight: bold;
    margin-right: 6px;
  }

  .preset_arrow {
    display: inline-block;
    margin-left: 8px;
    font-size: 9px;
    vertical-align: middle;
  }

  .preset_list {
    margin-top: 10px;
    padding-top: 10px;
    border-top: 1px solid #666;
    display: grid;
    gap: 8px;
  }

  .preset_group {
    display: grid;
    grid-template-columns: 52px 1fr;
    align-items: start;
    gap: 6px;
  }

  .preset_category {
    padding-top: 7px;
    line-height: 16px;
    font-size: 12px;
    color: #ccc;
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
    &.preset_reset {
      background: transparent;
      border-color: #aaa;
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
  const [isOpen, setIsOpen] = useState(false);
  const toggleRef = useRef<HTMLButtonElement>(null);
  const selected = presets.find((preset) => preset.id === selectedId);
  const selectedClass = isEdited ? 'edited' : 'selected';

  const groups = presetCategories
    .map((category) => ({
      category,
      items: presets.filter((preset) => preset.category === category),
    }))
    .filter((group) => group.items.length > 0);

  const reset = () => {
    onSelect(selected);
    // Reset ボタンは消えるので、フォーカスを移す
    toggleRef.current.focus();
  };

  return (
    <Selector id="preset_selector" role="group" aria-label="Preset">
      <div className="preset_header">
        <span className="preset_label">Preset</span>
        <button
          ref={toggleRef}
          type="button"
          className={selectedClass}
          aria-expanded={isOpen}
          aria-controls={isOpen ? 'preset_list' : undefined}
          aria-label={`${selected.name}${isEdited ? ' 編集中' : ''} プリセット一覧`}
          title={isOpen ? 'プリセット一覧を閉じる' : 'プリセット一覧を開く'}
          onClick={() => setIsOpen(!isOpen)}
        >
          {isEdited ? `${selected.name} *` : selected.name}
          <span className="preset_arrow" aria-hidden="true">{isOpen ? '▲' : '▼'}</span>
        </button>
        {isEdited && (
          <button type="button" className="preset_reset" title="元の値に戻す" onClick={reset}>
            Reset
          </button>
        )}
      </div>
      {isOpen && (
        <div id="preset_list" className="preset_list">
          {groups.map((group) => (
            <div key={group.category} className="preset_group" role="group" aria-label={group.category}>
              <span className="preset_category" aria-hidden="true">{group.category}</span>
              <div className="preset_buttons">
                {group.items.map((preset) => {
                  const isSelected = preset.id === selectedId;
                  const showEdited = isSelected && isEdited;
                  return (
                    <button
                      key={preset.id}
                      type="button"
                      className={isSelected ? selectedClass : ''}
                      aria-pressed={isSelected}
                      title={showEdited ? '編集中（もう一度押すと元の値に戻ります）' : undefined}
                      aria-label={showEdited ? `${preset.name} 編集中` : undefined}
                      onClick={() => onSelect(preset)}
                    >
                      {showEdited ? `${preset.name} *` : preset.name}
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      )}
    </Selector>
  );
}

export default PresetSelector;
