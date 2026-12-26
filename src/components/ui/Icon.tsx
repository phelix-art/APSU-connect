import { SymbolView, type SymbolViewProps } from 'expo-symbols';

// iPhone uses Apple's symbols. Android and web use Google's Material Symbols.
const icons = {
  chevronDown: { ios: 'chevron.down', android: 'keyboard_arrow_down', web: 'keyboard_arrow_down' },
  check: { ios: 'checkmark', android: 'check', web: 'check' },
  checkCircle: { ios: 'checkmark.circle', android: 'check_circle', web: 'check_circle' },
  alert: { ios: 'exclamationmark.circle', android: 'error', web: 'error' },
  mail: { ios: 'envelope', android: 'mail', web: 'mail' },
} satisfies Record<string, SymbolViewProps['name']>;

type Props = { name: keyof typeof icons; size?: number; color: string };

export function Icon({ name, size = 20, color }: Props) {
  return <SymbolView name={icons[name]} size={size} tintColor={color} />;
}
