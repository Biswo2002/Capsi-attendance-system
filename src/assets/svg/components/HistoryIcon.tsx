import React from 'react';
import Svg, { Circle, Path, type SvgProps } from 'react-native-svg';

type TabIconProps = SvgProps & { filled?: boolean };

export default function HistoryIcon({
  width = 24,
  height = 24,
  color = '#0063E6',
  filled = false,
  ...props
}: TabIconProps) {
  return (
    <Svg width={width} height={height} viewBox="0 0 24 24" fill="none" {...props}>
      <Circle
        cx="12"
        cy="12"
        r="9"
        stroke={color}
        strokeWidth={2}
        fill={filled ? color : 'none'}
      />
      <Path
        d="M12 7v5l3 2"
        stroke={filled ? '#FFFFFF' : color}
        strokeWidth={2}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
}
