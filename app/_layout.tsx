import { Tabs } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { StatusBar } from 'expo-status-bar';

export default function RootLayout() {
  return (
    <>
      <StatusBar style="auto" />
      <Tabs
        screenOptions={({ route }) => ({
          tabBarIcon: ({ focused, color, size }) => {
            let iconName;
            if (route.name === 'index') {
              iconName = focused ? 'newspaper' : 'newspaper-outline';
            } else if (route.name === 'bookmarks') {
              iconName = focused ? 'bookmark' : 'bookmark-outline';
            } else if (route.name === 'alerts') {
              iconName = focused ? 'alert-circle' : 'alert-circle-outline';
            }
            return <Ionicons name={iconName} size={size} color={color} />;
          },
          tabBarActiveTintColor: '#007AFF',
          tabBarInactiveTintColor: 'gray',
          headerShown: false,
        })}
      >
        <Tabs.Screen 
          name="index" 
          options={{ 
            title: 'News',
            href: '/'
          }} 
        />
        <Tabs.Screen 
          name="bookmarks" 
          options={{ 
            title: 'Bookmarks'
          }} 
        />
        <Tabs.Screen 
          name="alerts" 
          options={{ 
            title: 'Alerts'
          }} 
        />
        <Tabs.Screen 
          name="webview" 
          options={{ 
            href: null,
            title: 'Article'
          }} 
        />
      </Tabs>
    </>
  );
}
