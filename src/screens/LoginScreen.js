import React, { useState, useEffect } from 'react';
import {
  ImageBackground,
  Image,
  KeyboardAvoidingView,
  Platform,
  Dimensions,
  StyleSheet,
  TouchableOpacity,
  Text as RNText,
  View,
  Animated,
  Alert,
} from 'react-native';
import { ApplicationProvider, Input, Text } from '@ui-kitten/components';
import * as eva from '@eva-design/eva';
import { LinearGradient } from 'expo-linear-gradient';
import { StatusBar } from 'expo-status-bar';
import { useNavigation } from '@react-navigation/native';
import { signInWithEmailAndPassword } from 'firebase/auth';
import { auth } from '../../FirebaseConfig';

import * as Notifications from 'expo-notifications';
import * as Device from 'expo-device';

const { width } = Dimensions.get('window');

const COLORS = {
  primary: '#01867D',
  secondary: '#FFDD00',
  dark: '#0B0217',
  card: '#121212',
  text: '#FFFFFF',
  muted: '#BDBDBD',
  accent: '#00E5FF',
};

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
  }),
});

export default function LoginScreen() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [expoPushToken, setExpoPushToken] = useState(null);

  const navigation = useNavigation();

  useEffect(() => {
    registerForPushNotificationsAsync();
  }, []);

  const registerForPushNotificationsAsync = async () => {
    if (!Device.isDevice) {
      Alert.alert('Error', 'Las notificaciones requieren un dispositivo físico');
      return;
    }

    const { status: existingStatus } =
      await Notifications.getPermissionsAsync();

    let finalStatus = existingStatus;

    if (existingStatus !== 'granted') {
      const { status } = await Notifications.requestPermissionsAsync();
      finalStatus = status;
    }

    if (finalStatus !== 'granted') {
      Alert.alert('Permiso denegado', 'No se podrán enviar notificaciones');
      return;
    }

    const token = (await Notifications.getExpoPushTokenAsync()).data;
    setExpoPushToken(token);

    console.log('📲 Expo Push Token:', token);
  };

  const showWelcomeNotification = async () => {
    await Notifications.scheduleNotificationAsync({
      content: {
        title: '👋 Bienvenido a GU-SHOP',
        body: 'Has iniciado sesión correctamente',
        sound: true,
      },
      trigger: null,
    });
  };

  const validarAcceso = async () => {
    if (!email.trim() || !password.trim()) {
      Alert.alert('Error', 'Completa todos los campos');
      return;
    }

    setLoading(true);
    try {
      await signInWithEmailAndPassword(auth, email.trim(), password.trim());

      await showWelcomeNotification();

      navigation.navigate('MainTabs');
    } catch (error) {
      Alert.alert('Error', 'Correo o contraseña incorrectos');
    } finally {
      setLoading(false);
    }
  };

  const SocialButton = ({ color, icon, text }) => {
    const scale = new Animated.Value(1);

    return (
      <Animated.View style={{ transform: [{ scale }] }}>
        <TouchableOpacity
          activeOpacity={0.85}
          style={[styles.socialButton, { backgroundColor: color }]}
        >
          <Image source={icon} style={styles.socialIcon} />
          <RNText style={styles.socialText}>{text}</RNText>
        </TouchableOpacity>
      </Animated.View>
    );
  };

  return (
    <ApplicationProvider {...eva} theme={eva.dark}>
      <ImageBackground
        source={require('../../assets/wl.jpg')}
        style={styles.background}
      >
        <LinearGradient
          colors={['rgba(11,2,23,0.95)', 'rgba(11,2,23,0.75)']}
          style={styles.gradient}
        >
          <KeyboardAvoidingView
            behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
            style={styles.container}
          >
            <Image
              source={require('../../assets/gu-shop.png')}
              style={styles.logo}
            />

            <Text category="h1" style={styles.title}>
              Bienvenido(a)
            </Text>
            <Text appearance="hint" style={styles.subtitle}>
              Accede a tu cuenta y continúa
            </Text>

            <Input
              placeholder="Correo electrónico"
              value={email}
              onChangeText={setEmail}
              placeholderTextColor={COLORS.muted}
              accessoryLeft={() => (
                <Image
                  source={require('../../assets/user.png')}
                  style={styles.icon}
                />
              )}
              style={styles.input}
              textStyle={styles.inputText}
            />

            <Input
              placeholder="Contraseña"
              value={password}
              onChangeText={setPassword}
              secureTextEntry
              placeholderTextColor={COLORS.muted}
              accessoryLeft={() => (
                <Image
                  source={require('../../assets/lock.png')}
                  style={styles.icon}
                />
              )}
              style={[styles.input, { marginTop: 15 }]}
              textStyle={styles.inputText}
            />

            <TouchableOpacity
              onPress={validarAcceso}
              style={{ width: width * 0.9 }}
            >
              <LinearGradient
                colors={[COLORS.secondary, COLORS.secondary]}
                style={styles.buttonGradient}
              >
                <RNText style={styles.buttonText}>
                  {loading ? 'Ingresando...' : 'Iniciar Sesión'}
                </RNText>
              </LinearGradient>
            </TouchableOpacity>

            <View style={styles.socialContainer}>
              <SocialButton
                color="#DB4437"
                icon={require('../../assets/google-logo.png')}
                text="Continuar con Google"
              />
              <SocialButton
                color="#1877F2"
                icon={require('../../assets/facebook.png')}
                text="Continuar con Facebook"
              />
              <SocialButton
                color="#111"
                icon={require('../../assets/apple.png')}
                text="Continuar con Apple"
              />
            </View>

            <Text style={styles.registerText}>
              ¿No tienes cuenta?{' '}
              <Text
                style={styles.registerLink}
                onPress={() => navigation.navigate('Registrar')}
              >
                Regístrate
              </Text>
            </Text>

            <StatusBar style="light" />
          </KeyboardAvoidingView>
        </LinearGradient>
      </ImageBackground>
    </ApplicationProvider>
  );
}

const styles = StyleSheet.create({
  background: { flex: 1 },
  gradient: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 25 },
  container: { flex: 1, width: '100%', alignItems: 'center', justifyContent: 'center' },

  logo: { width: 150, height: 150, marginBottom: 15, resizeMode: 'contain' },

  title: { color: COLORS.text, fontWeight: 'bold', marginBottom: 5 },
  subtitle: { color: COLORS.muted, fontSize: 15, textAlign: 'center', marginBottom: 25 },

  input: {
    width: width * 0.9,
    height: 58,
    borderRadius: 14,
    backgroundColor: COLORS.card,
    paddingHorizontal: 10,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.08)',
  },
  inputText: { fontSize: 16, color: COLORS.text },

  icon: { width: 24, height: 24, marginRight: 10 },

  buttonGradient: {
    height: 60,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 20,
  },

  buttonText: { color: COLORS.dark, fontSize: 19, fontWeight: '800' },

  socialContainer: { marginTop: 20, width: width * 0.9 },

  socialButton: {
    flexDirection: 'row',
    alignItems: 'center',
    height: 55,
    borderRadius: 14,
    paddingHorizontal: 15,
    marginBottom: 15,
  },

  socialIcon: { width: 28, height: 28, marginRight: 12 },
  socialText: { color: '#fff', fontSize: 16, fontWeight: '600' },

  registerText: { marginTop: 18, textAlign: 'center', color: COLORS.muted },
  registerLink: { color: COLORS.secondary, fontWeight: 'bold' },
});
