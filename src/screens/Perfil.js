import React, { useEffect, useState, useRef } from 'react';
import {
  StyleSheet,
  Animated,
  KeyboardAvoidingView,
  Platform,
  TouchableOpacity,
  View,
} from 'react-native';
import { Text, Spinner } from '@ui-kitten/components';
import Icon from 'react-native-vector-icons/Ionicons';
import { auth, database } from '../../FirebaseConfig';
import { ref, onValue } from 'firebase/database';

const COLORS = {
  primary: '#01867D',
  secondary: '#FFDD00',
  dark: '#0B0217',
  card: '#121212',
  text: '#FFFFFF',
  muted: '#BDBDBD',
  danger: '#FF4D4D',
  success: '#2ECC71',
};

export default function PerfilScreen({ navigation }) {
  const [userData, setUserData] = useState(null);
  const [loading, setLoading] = useState(true);

  const float1 = useRef(new Animated.Value(0)).current;
  const float2 = useRef(new Animated.Value(0)).current;
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(40)).current;

  useEffect(() => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(float1, { toValue: -25, duration: 5000, useNativeDriver: true }),
        Animated.timing(float1, { toValue: 0, duration: 5000, useNativeDriver: true }),
      ])
    ).start();

    Animated.loop(
      Animated.sequence([
        Animated.timing(float2, { toValue: 30, duration: 6000, useNativeDriver: true }),
        Animated.timing(float2, { toValue: 0, duration: 6000, useNativeDriver: true }),
      ])
    ).start();

    const user = auth.currentUser;

    if (!user) {
      setUserData({ nombre: 'Invitado', email: 'No disponible' });
      setLoading(false);
      return;
    }

    const userRef = ref(database, `users/${user.uid}`);
    const unsubscribe = onValue(userRef, snapshot => {
      const data = snapshot.val();
      setUserData({
        nombre: data?.nombre || user.email,
        email: data?.email || user.email,
      });
      setLoading(false);

      Animated.parallel([
        Animated.timing(fadeAnim, { toValue: 1, duration: 600, useNativeDriver: true }),
        Animated.timing(slideAnim, { toValue: 0, duration: 600, useNativeDriver: true }),
      ]).start();
    });

    return () => unsubscribe();
  }, []);

  const handleLogout = async () => {
    await auth.signOut();
    navigation.replace('Login');
  };

  if (loading) {
    return (
      <View style={styles.loader}>
        <Spinner size="giant" />
        <Text style={{ marginTop: 10, color: COLORS.text }}>
          Cargando perfil...
        </Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Animated.View style={[styles.circleYellow, { transform: [{ translateY: float1 }] }]} />
      <Animated.View style={[styles.circleGreen, { transform: [{ translateY: float2 }] }]} />

      <TouchableOpacity style={styles.backButton} onPress={() => navigation.goBack()}>
        <Icon name="arrow-back-outline" size={24} color={COLORS.dark} />
      </TouchableOpacity>

      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.flex}
      >
        <Animated.View
          style={[
            styles.card,
            { opacity: fadeAnim, transform: [{ translateY: slideAnim }] },
          ]}
        >
          <Icon
            name="person-circle-outline"
            size={120}
            color={COLORS.secondary}
            style={styles.avatar}
          />

          <Text style={styles.name}>{userData.nombre}</Text>
          <Text style={styles.email}>{userData.email}</Text>

          <ActionButton
            icon="create-outline"
            title="Editar Perfil"
            color={COLORS.primary}
            onPress={() => navigation.navigate('EditUserScreen')}
          />

          <ActionButton
            icon="lock-closed-outline"
            title="Cambiar Contraseña"
            color={COLORS.success}
            onPress={() => navigation.navigate('ChangePassword')}
          />

          <ActionButton
            icon="log-out-outline"
            title="Cerrar Sesión"
            color={COLORS.danger}
            onPress={handleLogout}
          />
        </Animated.View>
      </KeyboardAvoidingView>
    </View>
  );
}

const ActionButton = ({ icon, title, onPress, color }) => (
  <TouchableOpacity style={styles.actionWrapper} onPress={onPress}>
    <View style={styles.actionButton}>
      <View style={[styles.actionIcon, { backgroundColor: `${color}30` }]}>
        <Icon name={icon} size={22} color={color} />
      </View>

      <Text style={styles.actionText}>{title}</Text>

      <Icon name="chevron-forward-outline" size={20} color={COLORS.muted} />
    </View>
  </TouchableOpacity>
);

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.dark,
    overflow: 'hidden',
  },
  flex: { flex: 1, justifyContent: 'center' },

  circleYellow: {
    position: 'absolute',
    width: 260,
    height: 260,
    borderRadius: 130,
    top: -120,
    left: -120,
    backgroundColor: COLORS.secondary,
    opacity: 0.18,
  },
  circleGreen: {
    position: 'absolute',
    width: 220,
    height: 220,
    borderRadius: 110,
    bottom: -80,
    right: -80,
    backgroundColor: COLORS.primary,
    opacity: 0.22,
  },

  backButton: {
    position: 'absolute',
    top: 45,
    left: 20,
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: COLORS.secondary,
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 10,
  },

  card: {
    marginHorizontal: 20,
    padding: 26,
    backgroundColor: COLORS.card,
    borderRadius: 26,
    alignItems: 'center',
    elevation: 14,
  },

  avatar: { marginBottom: 10 },

  name: {
    fontSize: 22,
    fontWeight: '900',
    color: COLORS.text,
    marginBottom: 4,
  },
  email: {
    fontSize: 14,
    color: COLORS.muted,
    marginBottom: 24,
  },

  actionWrapper: { width: '100%', marginBottom: 12 },
  actionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#1B1B1B',
    paddingVertical: 14,
    paddingHorizontal: 16,
    borderRadius: 16,
  },
  actionIcon: {
    width: 42,
    height: 42,
    borderRadius: 21,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 14,
  },
  actionText: {
    flex: 1,
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.text,
  },

  loader: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: COLORS.dark,
  },
});
