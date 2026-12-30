import React from 'react';
import styled from 'styled-components';
import { SynthSettings } from '../modules/synth/settings';
import { generateToneCode, ToneCodeSection } from '../modules/synth/toneCode';

const CodeDetails = styled.details`
  padding: 10px 0;
  font-size: 12px;

  summary {
    cursor: pointer;
    &:hover {
      opacity: 0.8;
    }
  }

  pre {
    margin: 10px 0 0;
    padding: 10px;
    overflow-x: auto;
    background: #222;
    border-radius: 5px;
    font-size: 12px;
    line-height: 1.6;
  }
`;

type ToneCodeProps = {
  section: ToneCodeSection;
  settings: SynthSettings;
};

function ToneCode({ section, settings }: ToneCodeProps) {
  return (
    <CodeDetails data-code={section}>
      <summary>Tone.js Code</summary>
      <pre><code>{generateToneCode(section, settings)}</code></pre>
    </CodeDetails>
  );
}

export default ToneCode;
