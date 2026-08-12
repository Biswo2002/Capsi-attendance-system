import React from 'react';
import Svg, { Circle, Path, type SvgProps } from 'react-native-svg';

type TabIconProps = SvgProps & { filled?: boolean };

export default function SettingsIcon({
  width = 24,
  height = 24,
  color = '#0063E6',
  filled = false,
  ...props
}: TabIconProps) {
  const stroke = typeof color === 'string' ? color : '#0063E6';
  return (
    <Svg width={width} height={height} viewBox="0 0 24 24" fill="none" {...props}>
      <Path
        d="M12 15.4a3.4 3.4 0 1 0 0-6.8 3.4 3.4 0 0 0 0 6.8z"
        stroke={stroke}
        strokeWidth={2}
        fill={filled ? stroke : 'none'}
      />
      <Path
        d="M19.4 13a7.8 7.8 0 0 0 .06-2l2.04-1.58-2-3.46-2.4.96a7.7 7.7 0 0 0-1.74-1L15 3.2h-6l-.36 2.72a7.7 7.7 0 0 0-1.74 1l-2.4-.96-2 3.46L4.54 11a7.8 7.8 0 0 0 0 2l-2.04 1.58 2 3.46 2.4-.96a7.7 7.7 0 0 0 1.74 1L9 20.8h6l.36-2.72a7.7 7.7 0 0 0 1.74-1l2.4.96 2-3.46L19.4 13z"
        stroke={stroke}
        strokeWidth={1.7}
        strokeLinejoin="round"
        fill={filled ? '#E8F1FF' : 'none'}
      />
      {filled ? <Circle cx="12" cy="12" r="1.4" fill="#FFFFFF" /> : null}
    </Svg>
  );
}
