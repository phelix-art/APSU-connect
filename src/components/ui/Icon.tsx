import { SymbolView, type SymbolViewProps } from 'expo-symbols';
import type { ColorValue } from 'react-native';

// iPhone uses Apple's symbols. Android and web use Google's Material Symbols.
const icons = {
  chevronDown: { ios: 'chevron.down', android: 'keyboard_arrow_down', web: 'keyboard_arrow_down' },
  check: { ios: 'checkmark', android: 'check', web: 'check' },
  checkCircle: { ios: 'checkmark.circle', android: 'check_circle', web: 'check_circle' },
  alert: { ios: 'exclamationmark.circle', android: 'error', web: 'error' },
  chevronRight: { ios: 'chevron.right', android: 'chevron_right', web: 'chevron_right' },
  chevronLeft: { ios: 'chevron.left', android: 'chevron_left', web: 'chevron_left' },
  back: { ios: 'chevron.left', android: 'arrow_back', web: 'arrow_back' },
  close: { ios: 'xmark', android: 'close', web: 'close' },
  add: { ios: 'plus', android: 'add', web: 'add' },
  camera: { ios: 'camera', android: 'photo_camera', web: 'photo_camera' },
  clock: { ios: 'clock', android: 'schedule', web: 'schedule' },
  search: { ios: 'magnifyingglass', android: 'search', web: 'search' },
  home: { ios: 'house', android: 'home', web: 'home' },
  people: { ios: 'person.2', android: 'group', web: 'group' },
  person: { ios: 'person', android: 'person', web: 'person' },
  settings: { ios: 'gearshape', android: 'settings', web: 'settings' },
  message: { ios: 'bubble.left', android: 'chat_bubble', web: 'chat_bubble' },
  edit: { ios: 'pencil', android: 'edit', web: 'edit' },
  send: { ios: 'paperplane', android: 'send', web: 'send' },
  calendar: { ios: 'calendar', android: 'calendar_today', web: 'calendar_today' },
  group: { ios: 'person.3', android: 'groups', web: 'groups' },
  mail: { ios: 'envelope', android: 'mail', web: 'mail' },
} satisfies Record<string, SymbolViewProps['name']>;

export type IconName = keyof typeof icons;

type Props = { name: IconName; size?: number; color: ColorValue };

export function Icon({ name, size = 20, color }: Props) {
  return <SymbolView name={icons[name]} size={size} tintColor={color} />;
}
