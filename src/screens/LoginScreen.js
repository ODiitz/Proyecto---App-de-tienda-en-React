import React, { useState } from 'react';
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
  Animated
} from 'react-native';
import { ApplicationProvider, Input, Text } from '@ui-kitten/components';
import * as eva from '@eva-design/eva';
import { LinearGradient } from 'expo-linear-gradient';
import { StatusBar } from 'expo-status-bar';
import { useNavigation } from '@react-navigation/native';

const { width } = Dimensions.get('window');

export default function LoginScreen() {
  const [nombre, setNombre] = useState('');
  const [password, setPassword] = useState('');
  const navigation = useNavigation();

  async function connectBD() {
    try {
      const response = await fetch('http://10.159.9.203:3001/users');
      const data = await response.json();
      return data;
    } catch (error) {
      console.error('Error al conectar con la BD:', error);
      return [];
    }
  }

  const validarAcceso = async () => {
    const usuarios = await connectBD();
    const usuario = usuarios.find(
      (u) => u.username === nombre.trim() && u.password === password
    );
    if (usuario) {
      console.log('Acceso correcto');
      navigation.navigate('Home');
    } else {
      console.log('Acceso incorrecto');
    }
  };

  // Componente para botones sociales con animación
  const SocialButton = ({ color, icon, text }) => {
    const scale = new Animated.Value(1);

    const onPressIn = () => {
      Animated.spring(scale, {
        toValue: 0.95,
        useNativeDriver: true,
      }).start();
    };

    const onPressOut = () => {
      Animated.spring(scale, {
        toValue: 1,
        friction: 3,
        tension: 40,
        useNativeDriver: true,
      }).start();
    };

    return (
      <Animated.View style={{ transform: [{ scale }] }}>
        <TouchableOpacity
          activeOpacity={0.8}
          onPress={() => console.log(`Iniciar con ${text}`)}
          onPressIn={onPressIn}
          onPressOut={onPressOut}
          style={[styles.socialButton, { backgroundColor: color }]}
        >
          <Image source={icon} style={styles.socialIcon} />
          <RNText style={styles.socialText}>{text}</RNText>
        </TouchableOpacity>
      </Animated.View>
    );
  };

  return (
    <ApplicationProvider {...eva} theme={eva.light}>
      <ImageBackground
        source={require('../../assets/wl.jpg')}
        style={styles.background}
        resizeMode="cover"
      >
        <LinearGradient
          colors={['rgba(0,0,0,0.6)', 'rgba(0,0,0,0.3)']}
          style={styles.gradient}
        >
          <KeyboardAvoidingView
            behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
            style={styles.container}
          >
            <Image
              source={require('../../assets/tienda.png')}
              style={styles.logo}
            />
            <Text category="h1" style={styles.title}>Bienvenido(a)</Text>
            <Text appearance="hint" style={styles.subtitle}>
              Tu tienda favorita al alcance de un toque
            </Text>

            <Input
              placeholder="Nombre de usuario"
              value={nombre}
              onChangeText={setNombre}
              accessoryLeft={(props) => 
                <Image 
                  {...props} 
                  source={require('../../assets/user.png')} 
                  style={styles.icon} 
                />
              }
              style={styles.input}
              textStyle={styles.inputText}
            />

            <Input
              placeholder="Contraseña"
              value={password}
              onChangeText={setPassword}
              secureTextEntry
              accessoryLeft={(props) => 
                <Image 
                  {...props} 
                  source={require('../../assets/lock.png')} 
                  style={styles.icon} 
                />
              }
              style={[styles.input, { marginTop: 15 }]}
              textStyle={styles.inputText}
            />

            {/* Botón principal */}
            <TouchableOpacity onPress={validarAcceso} style={{ width: width * 0.9 }}>
              <LinearGradient
                colors={['#007bff', '#00c6ff']}
                start={[0, 0]}
                end={[1, 1]}
                style={styles.buttonGradient}
              >
                <RNText style={styles.buttonText}>Iniciar Sesión</RNText>
              </LinearGradient>
            </TouchableOpacity>

            {/* Botones sociales */}
            <View style={styles.socialContainer}>
              <SocialButton 
                color="#db4437" 
                icon={require('../../assets/google-logo.png')} 
                text="Continuar con Google" 
              />
              <SocialButton 
                color="#3b5998" 
                icon={require('../../assets/facebook.png')} 
                text="Continuar con Facebook" 
              />
              <SocialButton 
                color="#000" 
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
  title: { color: '#fff', fontWeight: 'bold', marginBottom: 5 },
  subtitle: { color: '#eee', fontSize: 15, textAlign: 'center', marginBottom: 25 },
  input: { 
    width: width * 0.9,
    height: 58,
    borderRadius: 14, 
    backgroundColor: 'rgba(255,255,255,0.95)', 
    paddingHorizontal: 10,
  },
  inputText: {
    fontSize: 16,
    paddingVertical: 8,
  },
  icon: { width: 24, height: 24, marginRight: 10},
  buttonGradient: {
    height: 60,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 20,
    shadowColor: '#007bff',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.5,
    shadowRadius: 8,
    elevation: 6,
  },
  buttonText: {
    color: '#fff',
    fontSize: 19,
    fontWeight: '700',
    letterSpacing: 0.8,
  },
  socialContainer: {
    marginTop: 20,
    width: width * 0.9,
  },
  socialButton: {
    flexDirection: 'row',
    alignItems: 'center',
    height: 55,
    borderRadius: 14,
    paddingHorizontal: 15,
    marginBottom: 15,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.25,
    shadowRadius: 5,
    elevation: 5,
  },
  socialIcon: { width: 28, height: 28, marginRight: 12, resizeMode: 'contain' },
  socialText: { color: '#fff', fontSize: 16, fontWeight: '600' },
  registerText: { marginTop: 18, textAlign: 'center', color: '#fff', fontSize: 15 },
  registerLink: { color: '#00ffcc', fontWeight: 'bold' },
});
