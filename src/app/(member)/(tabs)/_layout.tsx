import { Tabs } from 'expo-router/js-tabs';

import { Icon, type IconName } from '@/components/ui/Icon';
import { useNetwork } from '@/features/members/queries';
import { colors, headingFont } from '@/theme';

const TABS: { name: string; title: string; icon: IconName }[] = [
  { name: 'home', title: 'Home', icon: 'home' },
  { name: 'discover', title: 'Discover', icon: 'search' },
  { name: 'network', title: 'Network', icon: 'people' },
  { name: 'profile', title: 'Profile', icon: 'person' },
];

export default function TabsLayout() {
  const requests = useNetwork('requests');

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: colors.green,
        tabBarInactiveTintColor: colors.textMuted,
        tabBarLabelStyle: { fontFamily: headingFont, fontSize: 11 },
        tabBarBadgeStyle: { backgroundColor: colors.green, color: colors.onGreen },
        tabBarStyle: { backgroundColor: colors.background, borderTopColor: colors.borderSoft },
      }}>
      {TABS.map((tab) => (
        <Tabs.Screen
          key={tab.name}
          name={tab.name}
          options={{
            title: tab.title,
            tabBarBadge: tab.name === 'network' ? requests.data?.length || undefined : undefined,
            tabBarIcon: ({ color }) => <Icon name={tab.icon} size={24} color={color} />,
          }}
        />
      ))}
    </Tabs>
  );
}
