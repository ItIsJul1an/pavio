import {Tabs} from "expo-router";
import {Map, Clock, Navigation, User} from 'lucide-react-native';

export default function TabLayout() {
    return (
        <Tabs screenOptions={{headerShown: false, tabBarActiveTintColor: '#0D0221', tabBarInactiveTintColor: '#A3A3A3'}}>
            <Tabs.Screen
                name="map"
                options={{title: 'Karte', tabBarIcon: ({color}) => <Map size={20} color={color}/>}}
            />
            <Tabs.Screen
                name="timeline"
                options={{ title: 'Zukunft', tabBarIcon: ({ color }) => <Clock size={20} color={color} /> }}
            />
            <Tabs.Screen
                name="routes"
                options={{ title: 'Routen', tabBarIcon: ({ color }) => <Navigation size={20} color={color} /> }}
            />
            <Tabs.Screen
                name="profile"
                options={{ title: 'Profil', tabBarIcon: ({ color }) => <User size={20} color={color} /> }}
            />
        </Tabs>
    );
}