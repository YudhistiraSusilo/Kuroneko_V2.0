import Svg, { Circle, Path } from 'react-native-svg';

export type KuroIconName = 'cart' | 'menu' | 'orders' | 'profile' | 'heart' | 'plus' | 'minus' | 'back' | 'chevronDown' | 'chevronRight' | 'close' | 'search';

export function KuroIcon({ name, color, size = 22, filled = false }: {
  name: KuroIconName;
  color: string;
  size?: number;
  filled?: boolean;
}) {
  const common = { stroke: color, strokeWidth: 1.7, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const };
  return <Svg width={size} height={size} viewBox="0 0 24 24" fill="none" accessible={false} pointerEvents="none">
    {name === 'cart' && <>
      <Path {...common} d="M3 4h2l2.2 10.1a2 2 0 0 0 2 1.6h7.9a2 2 0 0 0 1.9-1.4L21 8H6" />
      <Circle {...common} cx="10" cy="20" r="1" />
      <Circle {...common} cx="18" cy="20" r="1" />
    </>}
    {name === 'menu' && <Path {...common} d="M4 6.5h16M4 12h16M4 17.5h16" />}
    {name === 'orders' && <>
      <Path {...common} d="M6 3.5h9l3 3V21l-3-1.7L12 21l-3-1.7L6 21V3.5Z" />
      <Path {...common} d="M14.5 3.8v3h3M9 11h6M9 14.5h6" />
    </>}
    {name === 'profile' && <>
      <Circle {...common} cx="12" cy="8" r="3.5" />
      <Path {...common} d="M4.8 20c.7-3.5 3.1-5.4 7.2-5.4s6.5 1.9 7.2 5.4" />
    </>}
    {name === 'heart' && <Path {...common} fill={filled ? color : 'none'} d="M20.8 8.7c0 4.1-8.8 10.3-8.8 10.3S3.2 12.8 3.2 8.7A4.7 4.7 0 0 1 12 6.1a4.7 4.7 0 0 1 8.8 2.6Z" />}
    {name === 'plus' && <Path {...common} d="M12 5v14M5 12h14" />}
    {name === 'minus' && <Path {...common} d="M5 12h14" />}
    {name === 'back' && <Path {...common} d="m15 5-7 7 7 7" />}
    {name === 'chevronDown' && <Path {...common} d="m6 9 6 6 6-6" />}
    {name === 'chevronRight' && <Path {...common} d="m9 6 6 6-6 6" />}
    {name === 'close' && <Path {...common} d="m6 6 12 12M18 6 6 18" />}
    {name === 'search' && <><Circle {...common} cx="10.8" cy="10.8" r="6.3" /><Path {...common} d="m15.5 15.5 4.2 4.2" /></>}
  </Svg>;
}
