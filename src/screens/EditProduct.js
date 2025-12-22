import React, { useState, useEffect, useRef } from 'react';
import {
  StyleSheet,
  View,
  Text,
  TextInput,
  Image,
  Alert,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  Animated,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import Ionicons from 'react-native-vector-icons/Ionicons';
import { database } from '../../FirebaseConfig';
import { ref, update, onValue } from 'firebase/database';

const COLORS = {
  primary: '#01867D',
  secondary: '#FFDD00',
  dark: '#0B0217',
  card: '#121212',
  text: '#FFFFFF',
  muted: '#BDBDBD',
};

export default function EditProductScreen({ route, navigation }) {
  const { product } = route.params;

  if (!product || !product.firebaseKey) {
    return (
      <View style={{ padding: 30 }}>
        <Text style={{ color: 'red', fontSize: 18 }}>
          Error: este producto no contiene una key válida.
        </Text>
      </View>
    );
  }

  const [nombre, setNombre] = useState(product.nombre);
  const [precio, setPrecio] = useState(String(product.precio));
  const [stock, setStock] = useState(String(product.stock));
  const [descripcion, setDescripcion] = useState(product.descripcion);
  const [imagen, setImagen] = useState(product.imagen);
  const [imagePreview, setImagePreview] = useState(product.imagen);

  const [categorias, setCategorias] = useState([]);
  const [categoriaIndex, setCategoriaIndex] = useState(null);
  const [showCategorias, setShowCategorias] = useState(false);

  const [loading, setLoading] = useState(false);

  const defaultImage =
    'https://media.istockphoto.com/id/2173059563/vector/coming-soon-image-on-white-background-no-photo-available.jpg';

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

  useEffect(() => {
    if (!imagen.trim()) {
      setImagePreview(defaultImage);
    } else {
      setImagePreview(imagen);
    }
  }, [imagen]);

  useEffect(() => {
    const categoriasRef = ref(database, 'categorias');
    onValue(categoriasRef, snapshot => {
      const data = snapshot.val() || {};
      const arr = Object.keys(data).map(key => ({ id: key, ...data[key] }));
      setCategorias(arr);
      const idx = arr.findIndex(c => c.id === product.categoriaId);
      if (idx !== -1) setCategoriaIndex(idx);
    });
  }, []);

  const handleSave = async () => {
    if (!nombre || !precio || !stock || !descripcion || categoriaIndex === null) {
      return Alert.alert('Campos incompletos', 'Completa todos los campos');
    }

    if (isNaN(precio) || isNaN(stock)) {
      return Alert.alert('Datos inválidos', 'Precio y Stock deben ser números');
    }

    setLoading(true);
    try {
      await update(ref(database, `productos/${product.firebaseKey}`), {
        nombre,
        precio: Number(precio),
        stock: Number(stock),
        descripcion,
        imagen: imagePreview,
        categoriaId: categorias[categoriaIndex].id,
      });
      Alert.alert('Actualizado', 'Producto actualizado correctamente');
      navigation.goBack();
    } catch {
      Alert.alert('Error', 'No se pudo actualizar el producto');
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      <Animated.View style={[styles.circleYellow, { transform: [{ translateY: float1 }] }]} />
      <Animated.View style={[styles.circleGreen, { transform: [{ translateY: float2 }] }]} />

      <Animated.View style={[styles.header, { opacity: fadeAnim, transform: [{ translateY: slideAnim }] }]}>
        <TouchableOpacity style={styles.backBtn} onPress={() => navigation.goBack()}>
          <Ionicons name="chevron-back" size={26} color={COLORS.text} />
        </TouchableOpacity>

        <View style={styles.headerCenter}>
          <Ionicons name="create-outline" size={24} color={COLORS.secondary} />
          <Text style={styles.title}>Editar Producto</Text>
        </View>
      </Animated.View>

      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={{ flex: 1 }}>
        <ScrollView contentContainerStyle={{ paddingTop: 150, paddingBottom: 60 }}>
          <View style={styles.card}>
            <Image
              source={{ uri: imagePreview }}
              style={styles.image}
              onError={() => setImagePreview(defaultImage)}
            />

            <Text style={styles.label}>Nombre</Text>
            <TextInput style={styles.input} value={nombre} onChangeText={setNombre} />

            <Text style={styles.label}>Precio</Text>
            <TextInput style={styles.input} keyboardType="numeric" value={precio} onChangeText={setPrecio} />

            <Text style={styles.label}>Stock</Text>
            <TextInput style={styles.input} keyboardType="numeric" value={stock} onChangeText={setStock} />

            <Text style={styles.label}>Descripción</Text>
            <TextInput
              style={[styles.input, { height: 80 }]}
              multiline
              value={descripcion}
              onChangeText={setDescripcion}
            />

            <Text style={styles.label}>URL Imagen</Text>
            <TextInput
              style={styles.input}
              value={imagen}
              onChangeText={setImagen}
              placeholder="https://..."
              placeholderTextColor={COLORS.muted}
            />

            <Text style={styles.label}>Categoría</Text>
            <TouchableOpacity
              style={styles.dropdown}
              onPress={() => setShowCategorias(!showCategorias)}
            >
              <Text style={styles.dropdownText}>
                {categoriaIndex !== null ? categorias[categoriaIndex]?.nombre : 'Selecciona una categoría'}
              </Text>
              <Ionicons
                name={showCategorias ? 'chevron-up' : 'chevron-down'}
                size={20}
                color={COLORS.text}
              />
            </TouchableOpacity>

            {showCategorias &&
              categorias.map((cat, index) => (
                <TouchableOpacity
                  key={cat.id}
                  style={styles.dropdownItem}
                  onPress={() => {
                    setCategoriaIndex(index);
                    setShowCategorias(false);
                  }}
                >
                  <Text style={styles.dropdownItemText}>{cat.nombre}</Text>
                </TouchableOpacity>
              ))}

            <TouchableOpacity style={styles.saveButton} onPress={handleSave}>
              {loading ? <ActivityIndicator color={COLORS.dark} /> : <Text style={styles.saveButtonText}>Guardar Cambios</Text>}
            </TouchableOpacity>

            <TouchableOpacity style={styles.cancelButton} onPress={() => navigation.goBack()}>
              <Text style={styles.cancelButtonText}>Cancelar</Text>
            </TouchableOpacity>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.dark, overflow: 'hidden' },

  circleYellow: { position: 'absolute', width: 280, height: 280, borderRadius: 140, top: -120, left: -120, backgroundColor: COLORS.secondary, opacity: 0.18 },
  circleGreen: { position: 'absolute', width: 240, height: 240, borderRadius: 120, bottom: -80, right: -80, backgroundColor: COLORS.primary, opacity: 0.22 },

  header: { position: 'absolute', top: 0, width: '100%', paddingTop: 55, paddingBottom: 18, backgroundColor: 'rgba(11,2,23,0.96)', borderBottomLeftRadius: 22, borderBottomRightRadius: 22, zIndex: 10 },
  backBtn: { position: 'absolute', left: 16, top: 58 },
  headerCenter: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 10 },
  title: { fontSize: 22, fontWeight: '900', color: COLORS.text },

  card: { backgroundColor: COLORS.card, padding: 26, borderRadius: 26, marginHorizontal: 16, elevation: 16 },
  image: { width: '100%', height: 160, borderRadius: 16, marginBottom: 16 },
  label: { color: COLORS.text, fontWeight: '600', marginBottom: 6 },
  input: { backgroundColor: '#1A1A1A', borderRadius: 14, padding: 14, color: COLORS.text, borderWidth: 1, borderColor: '#333', marginBottom: 14 },

  dropdown: { flexDirection: 'row', justifyContent: 'space-between', backgroundColor: '#1A1A1A', borderRadius: 14, padding: 14, borderWidth: 1, borderColor: '#333', marginBottom: 8 },
  dropdownText: { color: COLORS.text },
  dropdownItem: { backgroundColor: '#1A1A1A', padding: 12, borderRadius: 10, borderWidth: 1, borderColor: '#333', marginBottom: 6 },
  dropdownItemText: { color: COLORS.text },

  saveButton: { backgroundColor: COLORS.secondary, paddingVertical: 15, borderRadius: 18, marginTop: 10 },
  saveButtonText: { color: COLORS.dark, textAlign: 'center', fontSize: 17, fontWeight: '800' },

  cancelButton: { paddingVertical: 14, borderRadius: 18, marginTop: 12, borderWidth: 1.5, borderColor: COLORS.secondary },
  cancelButtonText: { textAlign: 'center', color: COLORS.secondary, fontSize: 16, fontWeight: '700' },
});
