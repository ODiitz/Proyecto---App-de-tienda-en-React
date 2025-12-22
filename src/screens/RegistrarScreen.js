import { StatusBar } from 'expo-status-bar';
import { 
  StyleSheet, Text, View, TextInput, Image, TouchableOpacity, 
  KeyboardAvoidingView, Platform, Dimensions, ImageBackground, Alert 
} from 'react-native';
import { LinearGradient as ExpoLinearGradient } from 'expo-linear-gradient';
import { useNavigation } from '@react-navigation/native';
import React, { useState } from 'react';
import { createUserWithEmailAndPassword } from "firebase/auth";
import { auth, database } from '../../FirebaseConfig';
import { ref, set } from "firebase/database";

const { width } = Dimensions.get('window');

const COLORS = {
  background: '#0B0217',
  card: '#121212',
  text: '#FFFFFF',
  muted: '#BDBDBD',
  primary: '#01867D',
  secondary: '#FFDD00',
};

export default function RegisterScreen() {
  const [nombre, setNombre] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [rol, setRol] = useState("usuario"); 
  const [loading, setLoading] = useState(false);
  const navigation = useNavigation();

  const isValidPassword = (password) => {
    return (
      /.{6,}/.test(password) &&
      /[A-Z]/.test(password) &&
      /[0-9]/.test(password) &&
      /[!@#$%^&*(),.?":{}|<>]/.test(password)
    );
  };

  const handleRegister = async () => {
    if (!nombre.trim() || !email.trim() || !password.trim()) {
      Alert.alert("Error", "Completa todos los campos");
      return;
    }

    if (!isValidPassword(password)) {
      Alert.alert(
        "Contraseña inválida",
        "Debe tener mínimo 6 caracteres, mayúscula, número y carácter especial"
      );
      return;
    }

    setLoading(true);

    try {
      const userCredential = await createUserWithEmailAndPassword(
        auth,
        email.trim(),
        password
      );

      const userId = userCredential.user.uid;

      await set(ref(database, `users/${userId}`), {
        nombre: nombre.trim(),
        email: email.trim(),
        rol,
        createdAt: new Date().toISOString()
      });

      Alert.alert("Éxito", "Cuenta creada correctamente", [
        { text: "OK", onPress: () => navigation.navigate("Login") }
      ]);

    } catch (error) {
      Alert.alert(
        "Error",
        error.code === "auth/email-already-in-use"
          ? "El correo ya está registrado"
          : "No se pudo registrar el usuario"
      );
    } finally {
      setLoading(false);
    }
  };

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
          <Image source={require('../../assets/ruser.png')} style={styles.logo} />

          <Text style={styles.brand}>Crea tu cuenta</Text>
          <Text style={styles.subtitle}>Regístrate y empieza a comprar</Text>

          <View style={styles.inputContainer}>
            <Image source={require('../../assets/user.png')} style={styles.icon} />
            <TextInput
              style={styles.input}
              placeholder="Nombre completo"
              placeholderTextColor={COLORS.muted}
              value={nombre}
              onChangeText={setNombre}
            />
          </View>

          <View style={styles.inputContainer}>
            <Image source={require('../../assets/email.png')} style={styles.icon} />
            <TextInput
              style={styles.input}
              placeholder="Correo electrónico"
              placeholderTextColor={COLORS.muted}
              value={email}
              onChangeText={setEmail}
              keyboardType="email-address"
              autoCapitalize="none"
            />
          </View>

          <View style={styles.inputContainer}>
            <Image source={require('../../assets/lock.png')} style={styles.icon} />
            <TextInput
              style={styles.input}
              placeholder="Contraseña segura"
              placeholderTextColor={COLORS.muted}
              secureTextEntry
              value={password}
              onChangeText={setPassword}
            />
          </View>

          <View style={styles.roleContainer}>
            <Text style={styles.roleLabel}>Rol:</Text>

            <TouchableOpacity
              style={[styles.roleButton, rol === "usuario" && styles.roleSelected]}
              onPress={() => setRol("usuario")}
            >
              <Text style={styles.roleText}>Usuario</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.roleButton, rol === "admin" && styles.roleSelected]}
              onPress={() => setRol("admin")}
            >
              <Text style={styles.roleText}>Administrador</Text>
            </TouchableOpacity>
          </View>

          <TouchableOpacity style={{ width: '100%' }} onPress={handleRegister}>
            <ExpoLinearGradient
              colors={[COLORS.secondary, COLORS.secondary]}
              style={styles.button}
            >
              <Text style={styles.buttonText}>
                {loading ? "Registrando..." : "Registrarse"}
              </Text>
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

  backgroundImage: {
    ...StyleSheet.absoluteFillObject,
    width: '100%',
    height: '100%',
  },

  innerContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 25,
    backgroundColor: 'rgba(11,2,23,0.85)', 
  },

  logo: { width: 150, height: 150, marginBottom: 10, resizeMode: 'contain' },

  brand: { fontSize: 34, fontWeight: 'bold', color: COLORS.text },
  subtitle: { color: COLORS.muted, marginBottom: 30 },

  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    width: width * 0.85,
    height: 52,
    backgroundColor: COLORS.card,
    borderRadius: 14,
    marginVertical: 10,
    paddingHorizontal: 15,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.08)',
  },

  icon: { width: 22, height: 22, marginRight: 10 },
  input: { flex: 1, fontSize: 16, color: COLORS.text },

  roleContainer: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 15,
    marginBottom: 10,
  },

  roleLabel: { color: COLORS.text, fontSize: 18, marginRight: 10 },

  roleButton: {
    paddingVertical: 6,
    paddingHorizontal: 15,
    borderRadius: 14,
    backgroundColor: COLORS.card,
    marginHorizontal: 5,
  },

  roleSelected: {
    backgroundColor: COLORS.primary,
  },

  roleText: { color: COLORS.text, fontWeight: "600" },

  button: {
    height: 55,
    borderRadius: 14,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 20,
  },

  buttonText: {
    color: COLORS.background,
    fontSize: 18,
    fontWeight: '700',
  },

  linkText: { marginTop: 15, color: COLORS.muted },
  linkBold: { color: COLORS.secondary, fontWeight: 'bold' },
});
