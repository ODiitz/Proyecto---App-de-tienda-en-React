import React, { useEffect, useRef, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Animated,
  Image,
  TouchableOpacity,
  ScrollView,
  Alert,
  Dimensions,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import Ionicons from 'react-native-vector-icons/Ionicons';
import { database } from '../../FirebaseConfig';
import { ref, get, set, update, remove, onValue } from 'firebase/database';
import { getAuth } from 'firebase/auth';
import { useNavigation } from '@react-navigation/native';

const { width } = Dimensions.get('window');

const COLORS = {
  primary: '#01867D',
  secondary: '#FFDD00',
  dark: '#0B0217',
  card: '#121212',
  text: '#FFFFFF',
  muted: '#BDBDBD',
  success: '#4CAF50',
  danger: '#E53935',
};

export default function DetalleProductoScreen({ route }) {
  const { product } = route.params;
  const navigation = useNavigation();
  const auth = getAuth();
  const user = auth.currentUser;

  const [role, setRole] = useState(null);
  const [fabOpen, setFabOpen] = useState(false);

  const productKey = product?.firebaseKey;

  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(-30)).current;
  const float1 = useRef(new Animated.Value(0)).current;
  const float2 = useRef(new Animated.Value(0)).current;
  const scaleAnim = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    if (!user) return;
    const roleRef = ref(database, `users/${user.uid}/rol`);
    onValue(roleRef, snap => setRole(snap.val()));
  }, []);

  useEffect(() => {
    if (!productKey) {
      Alert.alert('Error', 'Producto inválido', [
        { text: 'OK', onPress: () => navigation.goBack() },
      ]);
    }
  }, []);

  useEffect(() => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(float1, { toValue: -30, duration: 5000, useNativeDriver: true }),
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

  const handleAddToCart = async () => {
    if (!user) return Alert.alert('Error', 'Debes iniciar sesión');
    if (product.stock <= 0) return Alert.alert('Sin stock', 'Producto agotado');

    Animated.sequence([
      Animated.timing(scaleAnim, { toValue: 0.9, duration: 100, useNativeDriver: true }),
      Animated.timing(scaleAnim, { toValue: 1, duration: 100, useNativeDriver: true }),
    ]).start();

    const itemRef = ref(database, `carritos/${user.uid}/${productKey}`);
    const snap = await get(itemRef);

    if (snap.exists()) {
      await update(itemRef, { cantidad: snap.val().cantidad + 1 });
    } else {
      await set(itemRef, {
        productoId: productKey,
        nombre: product.nombre,
        precio: product.precio,
        imagen: product.imagen,
        cantidad: 1,
      });
    }

    Alert.alert('Agregado', 'Producto añadido al carrito');
  };

  const handleEdit = () => {
    setFabOpen(false);
    navigation.navigate('EditProduct', {
      product: { ...product, firebaseKey: productKey },
    });
  };

  const handleDelete = () => {
    setFabOpen(false);
    Alert.alert('Eliminar producto', '¿Deseas eliminar este producto?', [
      { text: 'Cancelar', style: 'cancel' },
      {
        text: 'Eliminar',
        style: 'destructive',
        onPress: async () => {
          await remove(ref(database, `productos/${productKey}`));
          Alert.alert('Eliminado', 'Producto eliminado');
          navigation.goBack();
        },
      },
    ]);
  };

  return (
    <View style={styles.container}>
      <Animated.View style={[styles.circleYellow, { transform: [{ translateY: float1 }] }]} />
      <Animated.View style={[styles.circleGreen, { transform: [{ translateY: float2 }] }]} />

      <Animated.View
        style={[
          styles.header,
          { opacity: fadeAnim, transform: [{ translateY: slideAnim }] },
        ]}
      >
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Ionicons name="chevron-back" size={26} color={COLORS.text} />
        </TouchableOpacity>

        <View style={styles.headerCenter}>
          <Ionicons name="pricetag-outline" size={24} color={COLORS.text} />
          <Text style={styles.headerTitle}>Detalle</Text>
        </View>
      </Animated.View>

      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={{ flex: 1 }}
      >
        <ScrollView contentContainerStyle={{ paddingTop: 140, paddingBottom: 40 }}>
          <View style={styles.card}>
            <Image source={{ uri: product.imagen }} style={styles.image} />

            <View style={styles.info}>
              <Text style={styles.name}>{product.nombre}</Text>
              <Text style={styles.price}>${product.precio.toFixed(2)}</Text>

              <View style={styles.stockRow}>
                <Ionicons
                  name={product.stock > 0 ? 'checkmark-circle' : 'close-circle'}
                  size={20}
                  color={product.stock > 0 ? COLORS.success : COLORS.danger}
                />
                <Text
                  style={[
                    styles.stockText,
                    { color: product.stock > 0 ? COLORS.success : COLORS.danger },
                  ]}
                >
                  {product.stock > 0
                    ? `Stock disponible: ${product.stock}`
                    : 'Producto agotado'}
                </Text>
              </View>

              <Text style={styles.description}>{product.descripcion}</Text>

              <Animated.View style={{ transform: [{ scale: scaleAnim }] }}>
                <TouchableOpacity
                  style={[
                    styles.addBtn,
                    product.stock <= 0 && { backgroundColor: '#444' },
                  ]}
                  onPress={handleAddToCart}
                  disabled={product.stock <= 0}
                >
                  <Text style={styles.addText}>
                    {product.stock > 0 ? 'Agregar al carrito' : 'Sin stock'}
                  </Text>
                </TouchableOpacity>
              </Animated.View>
            </View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>

      {role === 'admin' && (
        <View style={styles.fabContainer}>
          {fabOpen && (
            <>
              <TouchableOpacity style={styles.fabAction} onPress={handleEdit}>
                <Ionicons name="pencil-outline" size={18} color="#fff" />
                <Text style={styles.fabText}>Editar</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[styles.fabAction, styles.deleteFab]}
                onPress={handleDelete}
              >
                <Ionicons name="trash-outline" size={18} color="#fff" />
                <Text style={styles.fabText}>Eliminar</Text>
              </TouchableOpacity>
            </>
          )}

          <TouchableOpacity
            style={styles.fabMain}
            onPress={() => setFabOpen(!fabOpen)}
          >
            <Ionicons
              name={fabOpen ? 'close-outline' : 'ellipsis-vertical-outline'}
              size={24}
              color="#fff"
            />
          </TouchableOpacity>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.dark, overflow: 'hidden' },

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

  header: {
    position: 'absolute',
    top: 0,
    width: '100%',
    paddingTop: 55,
    paddingBottom: 18,
    paddingHorizontal: 18,
    backgroundColor: '#0E0E0E',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    zIndex: 10,
  },
  headerCenter: { flexDirection: 'row', alignItems: 'center' },
  headerTitle: {
    fontSize: 22,
    fontWeight: '900',
    color: COLORS.text,
    marginLeft: 8,
  },

  card: {
    marginHorizontal: 16,
    borderRadius: 22,
    backgroundColor: COLORS.card,
    overflow: 'hidden',
    elevation: 14,
  },

  image: { width: '100%', height: width * 0.7 },

  info: { padding: 20 },

  name: {
    fontSize: 24,
    fontWeight: '900',
    color: COLORS.text,
    marginBottom: 4,
  },
  price: {
    fontSize: 20,
    fontWeight: '700',
    color: COLORS.secondary,
    marginBottom: 12,
  },

  stockRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 14 },
  stockText: { marginLeft: 8, fontWeight: '600' },

  description: {
    fontSize: 15,
    lineHeight: 22,
    color: COLORS.muted,
    marginBottom: 20,
  },

  addBtn: {
    backgroundColor: COLORS.secondary,
    paddingVertical: 14,
    borderRadius: 18,
    alignItems: 'center',
  },
  addText: {
    color: COLORS.dark,
    fontSize: 16,
    fontWeight: '900',
  },

  fabContainer: {
    position: 'absolute',
    bottom: 20,
    right: 16,
    alignItems: 'flex-end',
  },
  fabMain: {
    width: 58,
    height: 58,
    borderRadius: 29,
    backgroundColor: COLORS.primary,
    justifyContent: 'center',
    alignItems: 'center',
  },
  fabAction: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#2A2A2A',
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderRadius: 22,
    marginBottom: 10,
  },
  deleteFab: { backgroundColor: COLORS.danger },
  fabText: { color: '#fff', marginLeft: 8, fontWeight: '700' },
});
