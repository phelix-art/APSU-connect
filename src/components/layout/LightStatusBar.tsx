import { useIsFocused } from 'expo-router';
import { StatusBar } from 'expo-status-bar';

/**
 * White clock and battery icons, for screens that are green at the top. Only while the
 * screen is showing: tabs and earlier screens stay loaded behind the one you see.
 */
export function LightStatusBar() {
  return useIsFocused() ? <StatusBar style="light" /> : null;
}
