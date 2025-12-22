import React, { useEffect, useState, useRef } from 'react';
import {
  StyleSheet,
  View,
  Text,
  TextInput,
  TouchableOpacity,
  Alert,
  Animated,
  KeyboardAvoidingView,
  Platform,
  ActivityIndicator,
} from 'react-native';
import Ionicons from 'react-native-vector-icons/Ionicons';
import { auth, database } from '../../FirebaseConfig';
import { ref, update, get } from 'firebase/database';
import { updateEmail } from 'firebase/auth';

const COLORS = {
  primary: '#01867D',
  secondary: '#FFDD00',
  dark: '#0B0217',
  card: '#121212',
  text: '#FFFFFF',
  muted: '#BDBDBD',
};

export default function EditPerfilScreen({ navigation }) {
  const [nombre, setNombre] = useState('');
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(40)).current;
  const float1 = useRef(new Animated.Value(0)).current;
  const float2 = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(float1, { toValue: -30, duration: 5000, useNativeDriver: true }),
        Animated.timing(float1, { toValue: 0, duration: 5000, useNativeDriver: true }),
      ])
    ).start();

    Animated.loop(
      Animated.sequence([
        Animated.timing(float2, { toValue: 25, duration: 6000, useNativeDriver: true }),
        Animated.timing(float2, { toValue: 0, duration: 6000, useNativeDriver: true }),
      ])
    ).start();

    const user = auth.currentUser;
    if (!user) {
      navigation.goBack();
      return;
    }

    get(ref(database, `users/${user.uid}`)).then(snapshot => {
      const data = snapshot.val();
      setNombre(data?.nombre || '');
      setEmail(user.email || '');
      setLoading(false);

      Animated.parallel([
        Animated.timing(fadeAnim, { toValue: 1, duration: 600, useNativeDriver: true }),
        Animated.timing(slideAnim, { toValue: 0, duration: 600, useNativeDriver: true }),
      ]).start();
    });
  }, []);

  const handleSave = async () => {
    if (!nombre || !email) {
      return Alert.alert('Campos requeridos', 'Completa todos los campos');
    }

    setSaving(true);
    const user = auth.currentUser;

    try {
      if (email !== user.email) {
        await updateEmail(user, email);
      }

      await update(ref(database, `users/${user.uid}`), {
        nombre,
        email,
      });

      Alert.alert('Perfil actualizado', 'Tus datos se guardaron correctamente', [
        { text: 'OK', onPress: () => navigation.goBack() },
      ]);
    } catch {
      Alert.alert(
        'Error',
        'Por seguridad vuelve a iniciar sesión para cambiar el correo'
      );
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <View style={styles.loader}>
        <ActivityIndicator size="large" color={COLORS.secondary} />
        <Text style={{ color: COLORS.text, marginTop: 10 }}>
          Cargando perfil...
        </Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Animated.View
        style={[styles.circleYellow, { transform: [{ translateY: float1 }] }]}
      />
      <Animated.View
        style={[styles.circleGreen, { transform: [{ translateY: float2 }] }]}
      />

      <View style={styles.header}>
        <TouchableOpacity style={styles.backBtn} onPress={() => navigation.goBack()}>
          <Ionicons name="chevron-back" size={26} color={COLORS.text} />
        </TouchableOpacity>

        <View style={styles.headerCenter}>
          <Ionicons name="person-outline" size={24} color={COLORS.secondary} />
          <Text style={styles.title}>Editar Perfil</Text>
        </View>
      </View>

      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={{ flex: 1 }}
      >
        <Animated.View
          style={[
            styles.card,
            {
              opacity: fadeAnim,
              transform: [{ translateY: slideAnim }],
            },
          ]}
        >
          <Ionicons
            name="person-circle-outline"
            size={90}
            color={COLORS.primary}
            style={{ alignSelf: 'center', marginBottom: 12 }}
          />

          <Text style={styles.subtitle}>
            Actualiza tu información personal
          </Text>

          <Text style={styles.label}>Nombre</Text>
          <TextInput
            style={styles.input}
            value={nombre}
            onChangeText={setNombre}
            placeholder="Nombre completo"
            placeholderTextColor={COLORS.muted}
          />

          <Text style={styles.label}>Correo electrónico</Text>
          <TextInput
            style={styles.input}
            value={email}
            onChangeText={setEmail}
            keyboardType="email-address"
            placeholder="correo@ejemplo.com"
            placeholderTextColor={COLORS.muted}
          />

          <TouchableOpacity
            style={styles.saveButton}
            onPress={handleSave}
            disabled={saving}
          >
            {saving ? (
              <ActivityIndicator color={COLORS.dark} />
            ) : (
              <Text style={styles.saveButtonText}>Guardar cambios</Text>
            )}
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.cancelButton}
            onPress={() => navigation.goBack()}
          >
            <Text style={styles.cancelButtonText}>Cancelar</Text>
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

  header: {
    paddingTop: 55,
    paddingBottom: 18,
    backgroundColor: 'rgba(11,2,23,0.96)',
    borderBottomLeftRadius: 22,
    borderBottomRightRadius: 22,
  },
  backBtn: {
    position: 'absolute',
    left: 16,
    top: 58,
  },
  headerCenter: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 10,
  },
  title: {
    color: COLORS.text,
    fontSize: 22,
    fontWeight: '900',
  },

  card: {
    backgroundColor: COLORS.card,
    margin: 16,
    marginTop: 30,
    padding: 26,
    borderRadius: 26,
    elevation: 14,
  },

  subtitle: {
    textAlign: 'center',
    color: COLORS.muted,
    marginBottom: 20,
  },

  label: {
    color: COLORS.text,
    marginBottom: 6,
    fontWeight: '600',
  },

  input: {
    backgroundColor: '#1A1A1A',
    borderRadius: 14,
    padding: 14,
    color: COLORS.text,
    borderWidth: 1,
    borderColor: '#333',
    marginBottom: 14,
  },

  saveButton: {
    backgroundColor: COLORS.secondary,
    paddingVertical: 15,
    borderRadius: 18,
    marginTop: 10,
  },
  saveButtonText: {
    color: COLORS.dark,
    textAlign: 'center',
    fontSize: 17,
    fontWeight: '800',
  },

  cancelButton: {
    paddingVertical: 14,
    borderRadius: 18,
    marginTop: 12,
    borderWidth: 1.5,
    borderColor: COLORS.secondary,
  },
  cancelButtonText: {
    textAlign: 'center',
    color: COLORS.secondary,
    fontSize: 16,
    fontWeight: '700',
  },

  loader: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: COLORS.dark,
  },
});
