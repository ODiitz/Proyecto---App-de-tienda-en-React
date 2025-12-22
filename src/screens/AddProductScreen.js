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
  Platform,
  ActivityIndicator,
  Image,
  KeyboardAvoidingView,
} from 'react-native';
import Ionicons from 'react-native-vector-icons/Ionicons';
import { database } from '../../FirebaseConfig';
import { ref, push, onValue } from 'firebase/database';

const COLORS = {
  primary: '#01867D',
  secondary: '#FFDD00',
  dark: '#0B0217',
  card: '#121212',
  text: '#FFFFFF',
  muted: '#BDBDBD',
  success: '#4CAF50',
};

const DEFAULT_IMAGE =
  'https://wallpapers.com/images/featured/fondos-de-ropa-ot7pkynbf8g28jsr.jpg';

export default function AddProductScreen({ navigation }) {
  const [nombre, setNombre] = useState('');
  const [precio, setPrecio] = useState('');
  const [stock, setStock] = useState('');
  const [descripcion, setDescripcion] = useState('');
  const [imagen, setImagen] = useState(DEFAULT_IMAGE);
  const [imagePreview, setImagePreview] = useState(DEFAULT_IMAGE);

  const [categorias, setCategorias] = useState([]);
  const [categoriaIndex, setCategoriaIndex] = useState(null);
  const [showCategorias, setShowCategorias] = useState(false);

  const [loading, setLoading] = useState(false);

  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(-30)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, { toValue: 1, duration: 600, useNativeDriver: true }),
      Animated.timing(slideAnim, { toValue: 0, duration: 600, useNativeDriver: true }),
    ]).start();
  }, []);

  useEffect(() => {
    if (!imagen.trim()) {
      setImagePreview(DEFAULT_IMAGE);
    } else {
      setImagePreview(imagen);
    }
  }, [imagen]);

  useEffect(() => {
    const categoriasRef = ref(database, 'categorias');
    onValue(categoriasRef, snapshot => {
      const data = snapshot.val() || {};
      setCategorias(Object.keys(data).map(key => ({ id: key, ...data[key] })));
    });
  }, []);

  const handleSave = async () => {
    if (!nombre || !precio || !stock || !descripcion || categoriaIndex === null) {
      Alert.alert('Campos incompletos', 'Completa todos los campos');
      return;
    }

    if (isNaN(precio) || isNaN(stock)) {
      Alert.alert('Datos inválidos', 'Precio y stock deben ser numéricos');
      return;
    }

    setLoading(true);
    try {
      await push(ref(database, 'productos'), {
        id: Date.now(),
        nombre,
        precio: Number(precio),
        stock: Number(stock),
        descripcion,
        imagen: imagePreview,
        categoriaId: categorias[categoriaIndex].id,
      });

      Alert.alert('Éxito', 'Producto agregado correctamente');
      navigation.goBack();
    } catch {
      Alert.alert('Error', 'No se pudo guardar el producto');
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      <Animated.View
        style={[styles.header, { opacity: fadeAnim, transform: [{ translateY: slideAnim }] }]}
      >
        <TouchableOpacity style={styles.backBtn} onPress={() => navigation.goBack()}>
          <Ionicons name="chevron-back" size={26} color={COLORS.text} />
        </TouchableOpacity>
        <View style={styles.headerCenter}>
          <Ionicons name="add-circle-outline" size={24} color={COLORS.secondary} />
          <Text style={styles.title}>Agregar Producto</Text>
        </View>
      </Animated.View>

      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        

      >
        <ScrollView
          contentContainerStyle={{ paddingTop: 150, paddingBottom: 60 }}
          keyboardShouldPersistTaps="handled"
        >
          <View style={styles.card}>
            <Image
              source={{ uri: imagePreview }}
              style={styles.image}
              onError={() => setImagePreview(DEFAULT_IMAGE)}
            />

            <Text style={styles.label}>Nombre</Text>
            <TextInput
              style={styles.input}
              value={nombre}
              onChangeText={setNombre}
              placeholder="Escribe el nombre del producto"
              placeholderTextColor={COLORS.muted}
            />

            <Text style={styles.label}>Precio</Text>
            <TextInput
              style={styles.input}
              value={precio}
              onChangeText={setPrecio}
              placeholder="Escribe el precio"
              placeholderTextColor={COLORS.muted}
              keyboardType="numeric"
            />

            <Text style={styles.label}>Stock</Text>
            <TextInput
              style={styles.input}
              value={stock}
              onChangeText={setStock}
              placeholder="Cantidad disponible"
              placeholderTextColor={COLORS.muted}
              keyboardType="numeric"
            />

            <Text style={styles.label}>Descripción</Text>
            <TextInput
              style={[styles.input, { height: 80 }]}
              value={descripcion}
              onChangeText={setDescripcion}
              placeholder="Descripción del producto"
              placeholderTextColor={COLORS.muted}
              multiline
            />

            <Text style={styles.label}>URL Imagen (Opcional)</Text>
            <TextInput
              style={styles.input}
              //value={imagen}
              onChangeText={setImagen}
              placeholder="https://..."
              placeholderTextColor={COLORS.muted}
            />

            <Text style={styles.label}>Categoría</Text>
            <TouchableOpacity style={styles.dropdown} onPress={() => setShowCategorias(!showCategorias)}>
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
              {loading ? <ActivityIndicator color={COLORS.dark} /> : <Text style={styles.saveButtonText}>Guardar Producto</Text>}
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

  header: {
    position: 'absolute',
    top: 0,
    width: '100%',
    paddingTop: 55,
    paddingBottom: 18,
    backgroundColor: 'rgba(11,2,23,0.96)',
    borderBottomLeftRadius: 22,
    borderBottomRightRadius: 22,
    zIndex: 10,
  },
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
