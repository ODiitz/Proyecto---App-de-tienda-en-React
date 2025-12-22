import React from 'react';
import { View, StyleSheet } from 'react-native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import Ionicons from 'react-native-vector-icons/Ionicons';
import { BlurView } from 'expo-blur';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
} from 'react-native-reanimated';

import HomeScreen from '../screens/HomeScreen';
import ListaDeseosScreen from '../screens/WishlistScreen';
import Carrito from '../screens/Carrito';
import PerfilScreen from '../screens/Perfil';
import AdminMenuScreen from '../screens/AdminMenuScreen';

const Tab = createBottomTabNavigator();

const COLORS = {
  primary: '#01867D',
  secondary: '#FFDD00',
  dark: '#0B0217',
  muted: '#fffefeff',
};

function AnimatedTabIcon({ name, focused, color }) {
  const scale = useSharedValue(1);

  React.useEffect(() => {
    scale.value = withSpring(focused ? 1.25 : 1, {
      damping: 12,
      stiffness: 120,
    });
  }, [focused]);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  return (
    <Animated.View style={animatedStyle}>
      <Ionicons name={name} size={26} color={color} />
    </Animated.View>
  );
}

export default function BottomTabs() {
  return (
    <Tab.Navigator
      screenOptions={{
        headerShown: false,
        tabBarShowLabel: false,
        tabBarStyle: styles.tabBar,
        tabBarBackground: () => (
          <BlurView
            tint="dark"
            intensity={70}
            style={StyleSheet.absoluteFill}
          />
        ),
      }}
    >
      <Tab.Screen
        name="Inicio"
        component={HomeScreen}
        options={{
          tabBarIcon: ({ focused }) => (
            <AnimatedTabIcon
              name={focused ? 'home' : 'home-outline'}
              focused={focused}
              color={focused ? COLORS.secondary : COLORS.muted}
            />
          ),
        }}
      />

      <Tab.Screen
        name="Deseos"
        component={ListaDeseosScreen}
        options={{
          tabBarIcon: ({ focused }) => (
            <AnimatedTabIcon
              name={focused ? 'heart' : 'heart-outline'}
              focused={focused}
              color={focused ? COLORS.secondary : COLORS.muted}
            />
          ),
        }}
      />

      <Tab.Screen
        name="Carrito"
        component={Carrito}
        options={{
          tabBarIcon: ({ focused }) => (
            <View style={focused ? styles.fabFocused : styles.fab}>
              <AnimatedTabIcon
                name="cart-outline"
                focused={focused}
                color={COLORS.dark}
              />
            </View>
          ),
        }}
      />

      <Tab.Screen
        name="Perfil"
        component={PerfilScreen}
        options={{
          tabBarIcon: ({ focused }) => (
            <AnimatedTabIcon
              name={focused ? 'person' : 'person-outline'}
              focused={focused}
              color={focused ? COLORS.secondary : COLORS.muted}
            />
          ),
        }}
      />

      <Tab.Screen
        name="Admin"
        component={AdminMenuScreen}
        options={{
          tabBarIcon: ({ focused }) => (
            <AnimatedTabIcon
              name={focused ? 'settings' : 'settings-outline'}
              focused={focused}
              color={focused ? COLORS.secondary : COLORS.muted}
            />
          ),
        }}
      />
    </Tab.Navigator>
  );
}

const styles = StyleSheet.create({
  tabBar: {
    position: 'absolute',
    height: 78,
    backgroundColor: 'transparent',
    borderTopWidth: 0,
    elevation: 0,
  },

  fab: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: COLORS.secondary,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 36,
    shadowColor: COLORS.secondary,
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.35,
    shadowRadius: 12,
    elevation: 12,
  },

  fabFocused: {
    width: 66,
    height: 66,
    borderRadius: 33,
    backgroundColor: COLORS.secondary,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 40,
    shadowColor: COLORS.secondary,
    shadowOffset: { width: 0, height: 12 },
    shadowOpacity: 0.45,
    shadowRadius: 14,
    elevation: 14,
  },
});
