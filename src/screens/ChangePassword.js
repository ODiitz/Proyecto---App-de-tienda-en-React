import React, { useEffect, useRef, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Alert,
  Animated,
  TextInput,
  TouchableOpacity,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import Ionicons from 'react-native-vector-icons/Ionicons';
import { auth } from '../../FirebaseConfig';
import { updatePassword } from 'firebase/auth';

const COLORS = {
  primary: '#01867D',
  secondary: '#FFDD00',
  dark: '#0B0217',
  card: '#121212',
  text: '#FFFFFF',
  muted: '#BDBDBD',
  danger: '#E53935',
  success: '#4CAF50',
};

export default function ChangePasswordScreen({ navigation }) {
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [loading, setLoading] = useState(false);
  const [securePass, setSecurePass] = useState(true);
  const [secureConfirm, setSecureConfirm] = useState(true);

  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(40)).current;
  const float1 = useRef(new Animated.Value(0)).current;
  const float2 = useRef(new Animated.Value(0)).current;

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

    Animated.parallel([
      Animated.timing(fadeAnim, { toValue: 1, duration: 600, useNativeDriver: true }),
      Animated.timing(slideAnim, { toValue: 0, duration: 600, useNativeDriver: true }),
    ]).start();
  }, []);

  const validLength = password.length >= 6;
  const hasUpper = /[A-Z]/.test(password);
  const hasNumber = /\d/.test(password);
  const hasSpecial = /[!@#$%^&*(),.?":{}|<>]/.test(password);

  const handleChange = async () => {
    if (!password || !confirm) {
      Alert.alert('Campos requeridos', 'Completa todos los campos');
      return;
    }

    if (password !== confirm) {
      Alert.alert('Error', 'Las contraseñas no coinciden');
      return;
    }

    if (!validLength || !hasUpper || !hasNumber || !hasSpecial) {
      Alert.alert(
        'Contraseña insegura',
        'Debe tener 6 caracteres, una mayúscula, un número y un carácter especial'
      );
      return;
    }

    try {
      setLoading(true);
      await updatePassword(auth.currentUser, password);
      Alert.alert('Éxito', 'Contraseña actualizada', [
        { text: 'OK', onPress: () => navigation.goBack() },
      ]);
    } catch {
      Alert.alert('Error', 'Debes volver a iniciar sesión');
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      <Animated.View style={[styles.circleYellow, { transform: [{ translateY: float1 }] }]} />
      <Animated.View style={[styles.circleGreen, { transform: [{ translateY: float2 }] }]} />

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
          <Ionicons
            name="shield-checkmark-outline"
            size={80}
            color={COLORS.secondary}
            style={styles.icon}
          />

          <Text style={styles.title}>Seguridad</Text>
          <Text style={styles.subtitle}>
            Actualiza tu contraseña de forma segura
          </Text>

          <View style={styles.inputBox}>
            <Ionicons name="lock-closed-outline" size={20} color={COLORS.muted} />
            <TextInput
              placeholder="Nueva contraseña"
              placeholderTextColor={COLORS.muted}
              secureTextEntry={securePass}
              value={password}
              onChangeText={setPassword}
              style={styles.input}
            />
            <Ionicons
              name={securePass ? 'eye-outline' : 'eye-off-outline'}
              size={20}
              color={COLORS.muted}
              onPress={() => setSecurePass(!securePass)}
            />
          </View>

          <Text style={styles.rules}>
            {validLength ? '✅' : '❌'} 6 caracteres mínimo{'\n'}
            {hasUpper ? '✅' : '❌'} 1 mayúscula{'\n'}
            {hasNumber ? '✅' : '❌'} 1 número{'\n'}
            {hasSpecial ? '✅' : '❌'} 1 carácter especial
          </Text>

          <View style={styles.inputBox}>
            <Ionicons name="checkmark-done-outline" size={20} color={COLORS.muted} />
            <TextInput
              placeholder="Confirmar contraseña"
              placeholderTextColor={COLORS.muted}
              secureTextEntry={secureConfirm}
              value={confirm}
              onChangeText={setConfirm}
              style={styles.input}
            />
            <Ionicons
              name={secureConfirm ? 'eye-outline' : 'eye-off-outline'}
              size={20}
              color={COLORS.muted}
              onPress={() => setSecureConfirm(!secureConfirm)}
            />
          </View>

          <TouchableOpacity
            style={styles.primaryBtn}
            onPress={handleChange}
            disabled={loading}
          >
            <Text style={styles.primaryText}>
              {loading ? 'Guardando...' : 'Guardar cambios'}
            </Text>
          </TouchableOpacity>

          <TouchableOpacity onPress={() => navigation.goBack()}>
            <Text style={styles.cancel}>Cancelar</Text>
          </TouchableOpacity>
        </Animated.View>
      </KeyboardAvoidingView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.dark, overflow: 'hidden' },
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

  card: {
    marginHorizontal: 20,
    padding: 26,
    backgroundColor: COLORS.card,
    borderRadius: 26,
    elevation: 14,
  },

  icon: { alignSelf: 'center', marginBottom: 10 },

  title: {
    textAlign: 'center',
    fontSize: 22,
    fontWeight: '900',
    color: COLORS.text,
    marginBottom: 4,
  },
  subtitle: {
    textAlign: 'center',
    fontSize: 14,
    color: COLORS.muted,
    marginBottom: 18,
  },

  inputBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#1B1B1B',
    borderRadius: 16,
    paddingHorizontal: 14,
    marginBottom: 10,
  },
  input: {
    flex: 1,
    color: COLORS.text,
    paddingVertical: 12,
    marginHorizontal: 10,
  },

  rules: {
    fontSize: 12,
    color: COLORS.muted,
    marginBottom: 12,
  },

  primaryBtn: {
    backgroundColor: COLORS.secondary,
    paddingVertical: 14,
    borderRadius: 18,
    alignItems: 'center',
    marginTop: 6,
  },
  primaryText: {
    color: COLORS.dark,
    fontSize: 17,
    fontWeight: '900',
  },

  cancel: {
    textAlign: 'center',
    marginTop: 14,
    color: COLORS.muted,
    fontSize: 15,
  },
});
