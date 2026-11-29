import { KuroIcon } from '@/components/KuroIcon';

export function CartBagIcon({ color, size = 20 }: { color: string; size?: number }) {
  return <KuroIcon name="cart" color={color} size={size} />;
}
