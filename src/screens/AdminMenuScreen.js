import React, { useEffect, useRef, useState } from 'react';
import {
  StyleSheet,
  Animated,
  KeyboardAvoidingView,
  Platform,
  View,
  Text,
  TouchableOpacity,
} from 'react-native';
import Ionicons from 'react-native-vector-icons/Ionicons';
import { database } from '../../FirebaseConfig';
import { getAuth } from 'firebase/auth';
import { ref, onValue } from 'firebase/database';

const COLORS = {
  primary: '#01867D',
  secondary: '#FFDD00',
  dark: '#0B0217',
  card: '#121212',
  text: '#FFFFFF',
  muted: '#BDBDBD',
};

export default function AdminMenuScreen({ navigation }) {
  const [role, setRole] = useState(null);

  const auth = getAuth();
  const user = auth.currentUser;

  useEffect(() => {
    if (!user) return;
    const roleRef = ref(database, `users/${user.uid}/rol`);
    onValue(roleRef, snap => setRole(snap.val()));
  }, []);

  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(40)).current;
  const float1 = useRef(new Animated.Value(0)).current;
  const float2 = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(float1, { toValue: -30, duration: 4500, useNativeDriver: true }),
        Animated.timing(float1, { toValue: 0, duration: 4500, useNativeDriver: true }),
      ])
    ).start();

    Animated.loop(
      Animated.sequence([
        Animated.timing(float2, { toValue: 25, duration: 5500, useNativeDriver: true }),
        Animated.timing(float2, { toValue: 0, duration: 5500, useNativeDriver: true }),
      ])
    ).start();

    Animated.parallel([
      Animated.timing(fadeAnim, { toValue: 1, duration: 600, useNativeDriver: true }),
      Animated.timing(slideAnim, { toValue: 0, duration: 600, useNativeDriver: true }),
    ]).start();
  }, []);

  const MenuButton = ({ icon, text, color, onPress }) => (
    <TouchableOpacity
      style={[styles.menuButton, { backgroundColor: color }]}
      onPress={onPress}
      activeOpacity={0.85}
    >
      <Ionicons name={icon} size={22} color={COLORS.dark} />
      <Text style={styles.menuButtonText}>{text}</Text>
    </TouchableOpacity>
  );

  return (
    <View style={styles.container}>
      <Animated.View style={[styles.circleYellow, { transform: [{ translateY: float1 }] }]} />
      <Animated.View style={[styles.circleGreen, { transform: [{ translateY: float2 }] }]} />

      <KeyboardAvoidingView
        style={{ flex: 1, justifyContent: 'center' }}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      >
        <Animated.View
          style={[
            styles.card,
            { opacity: fadeAnim, transform: [{ translateY: slideAnim }] },
          ]}
        >
          <View style={styles.iconWrapper}>
            <Ionicons name="settings-outline" size={60} color={COLORS.dark} />
          </View>

          <Text style={styles.title}>Menú Principal</Text>
          <Text style={styles.subtitle}>
            ¿Qué vamos a hacer hoy?
          </Text>

          {role === 'admin' && (
            <>
              <MenuButton
                icon="cube-outline"
                text="Agregar Producto"
                color={COLORS.secondary}
                onPress={() => navigation.navigate('AddProduct')}
              />

              <MenuButton
                icon="clipboard-outline"
                text="Inventarios"
                color="#FFA726"
                onPress={() => navigation.navigate('Inventarios')}
              />

              <MenuButton
                icon="layers-outline"
                text="Agregar Categoría"
                color="#42A5F5"
                onPress={() => navigation.navigate('AddCategory')}
              />
            </>
          )}

          <MenuButton
            icon="heart-outline"
            text="Lista de deseos"
            color="#EC53B0"
            onPress={() => navigation.navigate('Whislist')}
          />

          <MenuButton
            icon="receipt-outline"
            text="Historial de compras"
            color="#66BB6A"
            onPress={() => navigation.navigate('HistorialCompras')}
          />

          <TouchableOpacity
            style={styles.backButton}
            onPress={() => navigation.goBack()}
          >
            <Ionicons name="arrow-back-outline" size={20} color={COLORS.secondary} />
            <Text style={styles.backText}>Volver</Text>
          </TouchableOpacity>
        </Animated.View>
      </KeyboardAvoidingView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.dark,
    overflow: 'hidden',
  },

  circleYellow: {
    position: 'absolute',
    width: 280,
    height: 280,
    borderRadius: 140,
    top: -120,
    left: -120,
    backgroundColor: COLORS.secondary,
    opacity: 0.18,
  },

  circleGreen: {
    position: 'absolute',
    width: 240,
    height: 240,
    borderRadius: 120,
    bottom: -80,
    right: -80,
    backgroundColor: COLORS.primary,
    opacity: 0.22,
  },

  card: {
    backgroundColor: COLORS.card,
    padding: 28,
    borderRadius: 28,
    marginHorizontal: 20,
    elevation: 18,
  },

  iconWrapper: {
    width: 110,
    height: 110,
    borderRadius: 55,
    alignSelf: 'center',
    backgroundColor: COLORS.secondary,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 16,
  },

  title: {
    textAlign: 'center',
    fontSize: 22,
    fontWeight: '900',
    color: COLORS.text,
    marginBottom: 6,
  },

  subtitle: {
    textAlign: 'center',
    color: COLORS.muted,
    marginBottom: 20,
  },

  menuButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 14,
    paddingHorizontal: 18,
    borderRadius: 18,
    marginBottom: 14,
  },

  menuButtonText: {
    fontSize: 16,
    fontWeight: '800',
    color: COLORS.dark,
  },

  backButton: {
    marginTop: 6,
    paddingVertical: 14,
    borderRadius: 18,
    borderWidth: 1.5,
    borderColor: COLORS.secondary,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 8,
  },

  backText: {
    color: COLORS.secondary,
    fontWeight: '700',
    fontSize: 16,
  },
});
