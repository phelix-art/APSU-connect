import { Tabs } from 'expo-router/js-tabs';

import { Icon, type IconName } from '@/components/ui/Icon';
import { useNetwork } from '@/features/members/queries';
import { useConversations } from '@/features/messages/queries';
import { colors, headingFont } from '@/theme';

const TABS: { name: string; title: string; icon: IconName }[] = [
  { name: 'home', title: 'Home', icon: 'home' },
  { name: 'discover', title: 'Discover', icon: 'search' },
  { name: 'network', title: 'Network', icon: 'people' },
  { name: 'messages', title: 'Messages', icon: 'message' },
  { name: 'profile', title: 'Profile', icon: 'person' },
];

export default function TabsLayout() {
  const requests = useNetwork('requests');
  const conversations = useConversations();
  const badges: Record<string, number | undefined> = {
    network: requests.data?.length,
    messages: conversations.data?.reduce((sum, item) => sum + item.unread_count, 0),
  };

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
            // Undefined hides the badge, but 0 would show it.
            tabBarBadge: badges[tab.name] || undefined,
            tabBarIcon: ({ color }) => <Icon name={tab.icon} size={24} color={color} />,
          }}
        />
      ))}
    </Tabs>
  );
}
