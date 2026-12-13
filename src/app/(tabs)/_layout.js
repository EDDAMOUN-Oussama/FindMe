import { Tabs } from 'expo-router';
import { TabIcon } from '../../components/common/TabIcon';
import { colors } from '../../constants/theme';

export default function TabLayout() {
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.muted,
        tabBarStyle: {
          minHeight: 66,
          paddingTop: 7,
          paddingBottom: 5,
          borderTopColor: colors.border,
          backgroundColor: colors.surface,
        },
        tabBarLabelStyle: {
          fontSize: 10,
          fontWeight: '600',
        },
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: 'Accueil',
          tabBarIcon: ({ color, focused }) => <TabIcon color={color} focused={focused} name="home" />,
        }}
      />
      <Tabs.Screen
        name="publish"
        options={{
          title: 'Publier',
          tabBarIcon: ({ color, focused }) => <TabIcon color={color} focused={focused} name="publish" />,
        }}
      />
      <Tabs.Screen
        name="announcements"
        options={{
          title: 'Mes annonces',
          tabBarIcon: ({ color, focused }) => (
            <TabIcon color={color} focused={focused} name="announcements" />
          ),
        }}
      />
      <Tabs.Screen
        name="messages"
        options={{
          title: 'Messages',
          tabBarIcon: ({ color, focused }) => <TabIcon color={color} focused={focused} name="messages" />,
        }}
      />
    </Tabs>
  );
}
