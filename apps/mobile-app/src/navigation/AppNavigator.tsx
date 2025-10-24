import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Truck, User, ClipboardList, Clock } from 'lucide-react-native';
import { useAuthStore } from '../store/authStore';

// Screens
import { LoginScreen } from '../screens/LoginScreen';
import { RouteListScreen } from '../screens/RouteListScreen';
import { ActiveRouteScreen } from '../screens/ActiveRouteScreen';
import { VTOOffersScreen } from '../screens/VTOOffersScreen';
import { ProfileScreen } from '../screens/ProfileScreen';

const Stack = createNativeStackNavigator();
const Tab = createBottomTabNavigator();

/**
 * Establish bottom tab navigator to support driver workflow access.
 * Best for: Quick navigation between routes, VTO offers, and profile.
 */
function MainTabs() {
  return (
    <Tab.Navigator
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: '#2563eb',
        tabBarInactiveTintColor: '#6b7280',
      }}
    >
      <Tab.Screen
        name="Routes"
        component={RouteListScreen}
        options={{
          tabBarIcon: ({ color, size }) => <Truck color={color} size={size} />,
        }}
      />
      <Tab.Screen
        name="Active"
        component={ActiveRouteScreen}
        options={{
          tabBarIcon: ({ color, size }) => <ClipboardList color={color} size={size} />,
        }}
      />
      <Tab.Screen
        name="VTO"
        component={VTOOffersScreen}
        options={{
          tabBarIcon: ({ color, size }) => <Clock color={color} size={size} />,
        }}
      />
      <Tab.Screen
        name="Profile"
        component={ProfileScreen}
        options={{
          tabBarIcon: ({ color, size }) => <User color={color} size={size} />,
        }}
      />
    </Tab.Navigator>
  );
}

/**
 * Establish root navigator to support authentication flow.
 * Best for: Conditional rendering based on authentication state.
 */
export function AppNavigator() {
  const { isAuthenticated } = useAuthStore();

  return (
    <NavigationContainer>
      <Stack.Navigator screenOptions={{ headerShown: false }}>
        {!isAuthenticated ? (
          <Stack.Screen name="Login" component={LoginScreen} />
        ) : (
          <Stack.Screen name="Main" component={MainTabs} />
        )}
      </Stack.Navigator>
    </NavigationContainer>
  );
}
