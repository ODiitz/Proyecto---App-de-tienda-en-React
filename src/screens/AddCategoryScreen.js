import React, { useState, useRef, useEffect } from 'react';
import {
  StyleSheet,
  View,
  Text,
  TextInput,
  Alert,
  ScrollView,
  TouchableOpacity,
  Animated,
  KeyboardAvoidingView,
  Platform,
  ActivityIndicator,
} from 'react-native';
import Ionicons from 'react-native-vector-icons/Ionicons';
import { database } from '../../FirebaseConfig';
import { ref, push } from 'firebase/database';

const COLORS = {
  primary: '#01867D',
  secondary: '#FFDD00',
  dark: '#0B0217',
  card: '#121212',
  text: '#FFFFFF',
  muted: '#BDBDBD',
};

export default function AddCategoryScreen({ navigation }) {
  const [nombre, setNombre] = useState('');
  const [loading, setLoading] = useState(false);

  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(-30)).current;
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

  const handleSave = async () => {
    if (!nombre.trim()) {
      Alert.alert('Campo vacío', 'Ingresa el nombre de la categoría');
      return;
    }

    setLoading(true);

    try {
      await push(ref(database, 'categorias'), {
        id: Date.now(),
        nombre: nombre.trim(),
      });

      Alert.alert('Éxito', 'Categoría agregada correctamente');
      navigation.goBack();
    } catch (error) {
      Alert.alert('Error', 'No se pudo guardar la categoría');
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      <Animated.View
        style={[styles.circleYellow, { transform: [{ translateY: float1 }] }]}
      />
      <Animated.View
        style={[styles.circleGreen, { transform: [{ translateY: float2 }] }]}
      />

      <Animated.View
        style={[
          styles.header,
          { opacity: fadeAnim, transform: [{ translateY: slideAnim }] },
        ]}
      >
        <TouchableOpacity style={styles.backBtn} onPress={() => navigation.goBack()}>
          <Ionicons name="chevron-back" size={26} color={COLORS.text} />
        </TouchableOpacity>

        <View style={styles.headerCenter}>
          <Ionicons name="layers-outline" size={24} color={COLORS.secondary} />
          <Text style={styles.title}>Agregar Categoría</Text>
        </View>
      </Animated.View>

      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={{ flex: 1 }}
      >
        <ScrollView contentContainerStyle={{ paddingTop: 150, paddingBottom: 60 }}>
          <View style={styles.card}>
            <Text style={styles.label}>Nombre de la categoría</Text>

            <TextInput
              style={styles.input}
              placeholder="Ej. Sudaderas, Bufandas..."
              placeholderTextColor={COLORS.muted}
              value={nombre}
              onChangeText={setNombre}
            />

            <TouchableOpacity style={styles.saveButton} onPress={handleSave}>
              {loading ? (
                <ActivityIndicator color={COLORS.dark} />
              ) : (
                <Text style={styles.saveButtonText}>Guardar Categoría</Text>
              )}
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.cancelButton}
              onPress={() => navigation.goBack()}
            >
              <Text style={styles.cancelButtonText}>Cancelar</Text>
            </TouchableOpacity>
          </View>
        </ScrollView>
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
    position: 'absolute',
    top: 0,
    width: '100%',
    paddingTop: 55,
    paddingBottom: 18,
    paddingHorizontal: 18,
    backgroundColor: 'rgba(11,2,23,0.96)',
    borderBottomLeftRadius: 22,
    borderBottomRightRadius: 22,
    elevation: 10,
    zIndex: 10,
  },

  backBtn: {
    position: 'absolute',
    left: 16,
    top: 58,
    padding: 6,
  },

  headerCenter: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 10,
  },

  title: {
    fontSize: 22,
    fontWeight: '900',
    color: COLORS.text,
  },

  card: {
    backgroundColor: COLORS.card,
    padding: 26,
    borderRadius: 26,
    marginHorizontal: 16,
    shadowColor: '#000',
    shadowOpacity: 0.4,
    shadowRadius: 20,
    elevation: 16,
  },

  label: {
    fontSize: 15,
    fontWeight: '600',
    color: COLORS.text,
    marginBottom: 8,
  },

  input: {
    backgroundColor: '#1A1A1A',
    borderRadius: 14,
    padding: 14,
    fontSize: 16,
    color: COLORS.text,
    borderWidth: 1,
    borderColor: '#333',
    marginBottom: 18,
  },

  saveButton: {
    backgroundColor: COLORS.secondary,
    paddingVertical: 15,
    borderRadius: 18,
    marginTop: 6,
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
});
