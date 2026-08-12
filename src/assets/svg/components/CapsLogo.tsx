import React from 'react';
import Svg, { Circle, Path, Rect, type SvgProps } from 'react-native-svg';

type CapsLogoProps = SvgProps & {
  size?: number;
  variant?: 'onInk' | 'onPaper';
};

export default function CapsLogo({
  size = 72,
  variant = 'onPaper',
  ...props
}: CapsLogoProps) {
  const onInk = variant === 'onInk';
  const plate = onInk ? '#12203A' : '#EEF4FF';
  const ring = onInk ? '#7EB0FF' : '#0063E6';
  const pin = onInk ? '#5B9CFF' : '#0063E6';

  return (
    <Svg
      width={size}
      height={size}
      viewBox="0 0 80 80"
      fill="none"
      {...props}
    >
      <Rect x="4" y="4" width="72" height="72" rx="22" fill={plate} />
      <Circle
        cx="40"
        cy="36"
        r="22"
        stroke={ring}
        strokeWidth="1.6"
        opacity={0.28}
      />
      <Circle
        cx="40"
        cy="36"
        r="15"
        stroke={ring}
        strokeWidth="1.8"
        opacity={0.5}
      />
      <Circle cx="40" cy="36" r="8.5" stroke={ring} strokeWidth="2" />
      <Path
        d="M40 24.5c-5.1 0-9.2 4-9.2 9 0 6.4 9.2 16 9.2 16s9.2-9.6 9.2-16c0-5-4.1-9-9.2-9zm0 12.2a3.2 3.2 0 1 1 0-6.4 3.2 3.2 0 0 1 0 6.4z"
        fill={pin}
      />
    </Svg>
  );
}
