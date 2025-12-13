import { Tabs } from 'expo-router';
// Lucide icons or similar. For now using text or vector icons if available.
// Expo includes @expo/vector-icons.
import { FontAwesome } from '@expo/vector-icons';

export default function TabLayout() {
    return (
        <Tabs screenOptions={{ tabBarActiveTintColor: '#3B82F6' }}>
            <Tabs.Screen
                name="dashboard"
                options={{
                    title: 'Dashboard',
                    tabBarIcon: ({ color }) => <FontAwesome name="pie-chart" size={24} color={color} />,
                }}
            />
            <Tabs.Screen
                name="scanner"
                options={{
                    title: 'Scan',
                    tabBarIcon: ({ color }) => <FontAwesome name="camera" size={24} color={color} />,
                }}
            />
        </Tabs>
    );
}
