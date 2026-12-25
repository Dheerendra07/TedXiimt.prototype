import React from 'react';

/** "IIMT" is plain lettering in the colour and font of the text around it. */
export const IIMTMark = ({ className = '', style }) => (
  <span className={className} style={{ whiteSpace: 'nowrap', ...style }}>IIMT</span>
);

/** The TEDx + IIMT lockup. Only "TEDx" is red. */
export const TEDxIIMTWordmark = ({
  className = '',
  subline = '',
  stacked = false,
  fontSize = 'inherit',
  color = 'currentColor',
  prefixColor = '#EB0028',
  sublineColor = 'currentColor',
  style,
}) => (
  <span
    className={className}
    style={{ display: 'inline-flex', flexDirection: stacked ? 'column' : 'row', alignItems: stacked ? 'flex-start' : 'baseline', whiteSpace: 'nowrap', fontSize, color, ...style }}
  >
    <span><span style={{ color: prefixColor }}>TEDx</span>IIMT</span>
    {subline && <span style={{ marginLeft: stacked ? 0 : '.28em', color: sublineColor }}>{subline}</span>}
  </span>
);
