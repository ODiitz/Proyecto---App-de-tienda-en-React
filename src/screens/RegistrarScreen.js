import { StatusBar } from 'expo-status-bar';
import { 
  StyleSheet, 
  Text, 
  View, 
  TextInput,
  Image,
  TouchableOpacity,
  KeyboardAvoidingView,
  Platform,
  Dimensions,
  ImageBackground
} from 'react-native';
import { LinearGradient as ExpoLinearGradient } from 'expo-linear-gradient';
import { useNavigation } from '@react-navigation/native';
import React, { useState } from 'react';

const { width } = Dimensions.get('window');

export default function RegisterScreen() {
  const [nombre, setNombre] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const navigation = useNavigation();

  return (
    <View style={styles.container}>
      <ImageBackground
        source={require('../../assets/wl2.jpg')}
        style={styles.backgroundImage}
        resizeMode="cover"
      >
        <KeyboardAvoidingView
          style={styles.innerContainer}
          behavior={Platform.OS === "ios" ? "padding" : "height"}
        >
          <Image 
            source={require('../../assets/ruser.png')}
            style={styles.logo}
          />
          <Text style={styles.brand}>Crea tu cuenta</Text>
          <Text style={styles.subtitle}>Regístrate y empieza a comprar</Text>

          <View style={styles.inputContainer}>
            <Image source={require('../../assets/user.png')} style={styles.icon} />
            <TextInput
              style={styles.input}
              placeholder="Nombre completo"
              onChangeText={setNombre}
              value={nombre}
              placeholderTextColor="#ccc"
            />
          </View>

          <View style={styles.inputContainer}>
            <Image source={require('../../assets/email.png')} style={styles.icon} />
            <TextInput
              style={styles.input}
              placeholder="Correo electrónico"
              onChangeText={setEmail}
              value={email}
              keyboardType="email-address"
              placeholderTextColor="#ccc"
            />
          </View>

          <View style={styles.inputContainer}>
            <Image source={require('../../assets/lock.png')} style={styles.icon} />
            <TextInput
              style={styles.input}
              placeholder="Contraseña"
              secureTextEntry
              onChangeText={setPassword}
              value={password}
              placeholderTextColor="#ccc"
            />
          </View>

          <TouchableOpacity style={{ width: '100%' }}>
            <ExpoLinearGradient
              colors={['#28a745', '#1e7e34']}
              start={[0, 0]}
              end={[1, 1]}
              style={styles.button}
            >
              <Text style={styles.buttonText}>Registrarse</Text>
            </ExpoLinearGradient>
          </TouchableOpacity>

          <TouchableOpacity onPress={() => navigation.goBack()}>
            <Text style={styles.linkText}>
              ¿Ya tienes cuenta? <Text style={styles.linkBold}>Inicia sesión</Text>
            </Text>
          </TouchableOpacity>

          <StatusBar style="light" />
        </KeyboardAvoidingView>
      </ImageBackground>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  backgroundImage: { ...StyleSheet.absoluteFillObject, width: '100%', height: '100%' },
  innerContainer: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 25, backgroundColor: 'rgba(0,0,0,0.35)' },
  logo: { width: 150, height: 150, marginBottom: 10, resizeMode: 'contain' },
  brand: { fontSize: 34, fontWeight: 'bold', color: '#fff', marginBottom: 5 },
  subtitle: { fontSize: 15, color: '#eee', marginBottom: 30, textAlign: 'center' },
  inputContainer: { flexDirection: 'row', alignItems: 'center', width: width * 0.85, height: 50, backgroundColor: 'rgba(255,255,255,0.85)', borderRadius: 14, marginVertical: 10, paddingHorizontal: 15, shadowColor: "#000", shadowOffset: { width: 0, height: 3 }, shadowOpacity: 0.2, shadowRadius: 4, elevation: 5 },
  icon: { width: 22, height: 22, marginRight: 10 },
  input: { flex: 1, fontSize: 16, color: '#333' },
  button: { height: 55, borderRadius: 14, justifyContent: 'center', alignItems: 'center', marginTop: 20, shadowColor: "#28a745", shadowOffset: { width: 0, height: 5 }, shadowOpacity: 0.5, shadowRadius: 6, elevation: 6 },
  buttonText: { color: '#fff', fontSize: 18, fontWeight: '600', letterSpacing: 0.5 },
  linkText: { marginTop: 15, fontSize: 15, color: '#eee' },
  linkBold: { color: '#28a745', fontWeight: 'bold' },
});
