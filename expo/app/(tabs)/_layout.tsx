import { useColorScheme } from '@/components/useColorScheme';
import Colors from '@/constants/Colors';
import FontAwesome from '@expo/vector-icons/FontAwesome';
import { Tabs } from 'expo-router/js-tabs';
import React, { useContext } from 'react';
import type { ColorValue } from 'react-native';
import BackButton from '../../components/Backbutton';
import { AppContext } from '../../contexts/AppProvider';

type FontAwesomeProps = React.ComponentProps<typeof FontAwesome>;

// You can explore the built-in icon families and icons on the web at https://icons.expo.fyi/
function TabBarIcon({
  color,
  ...props
}: {
  name: FontAwesomeProps['name'];
  color: ColorValue;
}) {
  return (
    <FontAwesome
      size={28}
      style={{ marginBottom: -3 }}
      // @expo/vector-icons types `color` more narrowly than React Native's `ColorValue`.
      color={color as FontAwesomeProps['color']}
      {...props}
    />
  );
}

export default function TabLayout() {
  const colorScheme = useColorScheme();
  const { primaryColor } = useContext(AppContext);

  return (
    <Tabs
      screenOptions={{
        tabBarActiveTintColor: Colors[colorScheme ?? 'light'].tint,
        headerShown: true,
        headerStyle: {
          backgroundColor: primaryColor,
        },
        sceneStyle: {
          backgroundColor: '#F5F5F5',
        },
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: 'Ignite',
          tabBarButtonTestID: 'tab-home',
          tabBarIcon: ({ color }) => <TabBarIcon name="fire" color={color} />,
          headerLeft: () => <BackButton text="Back" />,
        }}
      />
      <Tabs.Screen
        name="tickets"
        options={{
          title: 'Tickets',
          tabBarButtonTestID: 'tab-tickets-sdk',
          tabBarIcon: ({ color }) => <TabBarIcon name="ticket" color={color} />,
        }}
      />
      <Tabs.Screen
        name="secure-entry"
        options={{
          title: 'Secure Entry',
          headerShown: true,
          tabBarButtonTestID: 'tab-secure-entry',
          tabBarIcon: ({ color }) => <TabBarIcon name="ticket" color={color} />,
        }}
      />
    </Tabs>
  );
}
