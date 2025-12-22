import React, { useEffect, useState } from 'react';
import {
  ImageBackground,
  Image,
  Dimensions,
  FlatList,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
  Alert,
  View,
  RefreshControl,
} from 'react-native';
import { ApplicationProvider, Layout, Input, Text } from '@ui-kitten/components';
import * as eva from '@eva-design/eva';
import { useNavigation } from '@react-navigation/native';
import Ionicons from 'react-native-vector-icons/Ionicons';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
} from 'react-native-reanimated';

import { database } from '../../FirebaseConfig';
import { ref, onValue, get, set, update } from 'firebase/database';
import { getAuth } from 'firebase/auth';

const { width } = Dimensions.get('window');

const COLORS = {
  primary: '#01867D',
  secondary: '#FFDD00',
  dark: '#0B0217',
  card: '#121212',
  text: '#FFFFFF',
  muted: '#BDBDBD',
};

export default function HomeScreen() {
  const [productos, setProductos] = useState([]);
  const [categorias, setCategorias] = useState([]);
  const [selectedCategoria, setSelectedCategoria] = useState(null);
  const [searchText, setSearchText] = useState('');
  const [filteredProductos, setFilteredProductos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [cartCount, setCartCount] = useState(0);

  const navigation = useNavigation();
  const auth = getAuth();

  const cartScale = useSharedValue(1);

  const cartAnimatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: cartScale.value }],
  }));

  useEffect(() => {
    onValue(ref(database, 'productos'), snap => {
      const data = snap.val() || {};
      setProductos(Object.keys(data).map(k => ({ firebaseKey: k, ...data[k] })));
      setLoading(false);
    });

    onValue(ref(database, 'categorias'), snap => {
      const data = snap.val() || {};
      setCategorias(Object.keys(data).map(k => ({ id: k, ...data[k] })));
    });
  }, []);

  useEffect(() => {
    const uid = auth.currentUser?.uid;
    if (!uid) return;

    onValue(ref(database, `carritos/${uid}`), snap => {
      const data = snap.val() || {};
      const total = Object.values(data).reduce(
        (sum, item) => sum + (item.cantidad || 0),
        0
      );
      setCartCount(total);
    });
  }, []);

  useEffect(() => {
    if (categorias.length && !selectedCategoria) {
      setSelectedCategoria(categorias[0].id);
    }
  }, [categorias]);

  useEffect(() => {
    setFilteredProductos(
      productos.filter(
        p =>
          String(p.categoriaId) === String(selectedCategoria) &&
          p.nombre.toLowerCase().includes(searchText.toLowerCase())
      )
    );
  }, [productos, selectedCategoria, searchText]);

  const recargarDatos = async () => {
    setRefreshing(true);
    try {
      const productosSnap = await get(ref(database, 'productos'));
      const categoriasSnap = await get(ref(database, 'categorias'));

      const productosData = productosSnap.val() || {};
      const categoriasData = categoriasSnap.val() || {};

      setProductos(
        Object.keys(productosData).map(k => ({
          firebaseKey: k,
          ...productosData[k],
        }))
      );

      setCategorias(
        Object.keys(categoriasData).map(k => ({
          id: k,
          ...categoriasData[k],
        }))
      );
    } catch (error) {
      Alert.alert('Error', 'No se pudo recargar');
    } finally {
      setRefreshing(false);
    }
  };

  const agregarAlCarrito = async (producto) => {
    const uid = auth.currentUser?.uid;
    if (!uid) return Alert.alert('Error', 'Debes iniciar sesión');

    cartScale.value = withSpring(1.3, {}, () => {
      cartScale.value = withSpring(1);
    });

    const itemRef = ref(database, `carritos/${uid}/${producto.firebaseKey}`);
    const snap = await get(itemRef);

    if (snap.exists()) {
      await update(itemRef, { cantidad: snap.val().cantidad + 1 });
    } else {
      await set(itemRef, {
        productoId: producto.firebaseKey,
        nombre: producto.nombre,
        precio: producto.precio,
        imagen: producto.imagen,
        cantidad: 1,
      });
    }
  };

  const agregarWishlist = async (producto) => {
    const uid = auth.currentUser?.uid;
    if (!uid) return Alert.alert('Error', 'Debes iniciar sesión');

    await set(ref(database, `wishlist/${uid}/${producto.firebaseKey}`), {
      productoId: producto.firebaseKey,
      nombre: producto.nombre,
      precio: producto.precio,
      imagen: producto.imagen,
    });
  };

  const ProductoItem = ({ item }) => (
    <View style={styles.card}>
      <TouchableOpacity
        onPress={() => navigation.navigate('DetalleProducto', { product: item })}
      >
        <Image source={{ uri: item.imagen }} style={styles.image} />
        <View style={styles.cardContent}>
          <Text style={styles.name}>{item.nombre}</Text>
          <Text style={styles.price}>${Number(item.precio).toFixed(2)}</Text>
          <Text style={styles.description} numberOfLines={2}>
            {item.descripcion}
          </Text>
        </View>
      </TouchableOpacity>

      <TouchableOpacity style={styles.addButton} onPress={() => agregarAlCarrito(item)}>
        <Ionicons name="cart-outline" size={20} color={COLORS.dark} />
      </TouchableOpacity>

      <TouchableOpacity style={styles.wishButton} onPress={() => agregarWishlist(item)}>
        <Ionicons name="heart-outline" size={20} color={COLORS.secondary} />
      </TouchableOpacity>
    </View>
  );

  return (
    <ApplicationProvider {...eva} theme={eva.light}>
      <ImageBackground source={require('../../assets/wlh.jpg')} style={styles.background}>
        <Layout style={styles.overlay}>

          <View style={styles.topBar}>
            <Text style={styles.title}>Explora tu estilo</Text>
            <TouchableOpacity onPress={() => navigation.navigate('Perfil')}>
              <Ionicons name="person-circle-outline" size={42} color={COLORS.secondary} />
            </TouchableOpacity>
          </View>

          <View style={styles.searchContainer}>
            <Input
              placeholder="Buscar productos..."
              value={searchText}
              onChangeText={setSearchText}
              style={styles.searchInput}
              textStyle={{ color: COLORS.text }}
              placeholderTextColor={COLORS.muted}
            />

            <Animated.View style={[styles.cartCircle, cartAnimatedStyle]}>
              <TouchableOpacity onPress={() => navigation.navigate('Carrito')}>
                <Ionicons name="cart-outline" size={22} color={COLORS.dark} />
                {cartCount > 0 && (
                  <View style={styles.badge}>
                    <Text style={styles.badgeText}>{cartCount}</Text>
                  </View>
                )}
              </TouchableOpacity>
            </Animated.View>
          </View>

          <View style={styles.categoryCard}>
            <Text style={styles.categoryTitle}>Categorías</Text>

            <ScrollView horizontal showsHorizontalScrollIndicator={false}>
              {categorias.map(c => (
                <TouchableOpacity
                  key={c.id}
                  style={[
                    styles.categoriaButton,
                    selectedCategoria === c.id && styles.categoriaSelected,
                  ]}
                  onPress={() => setSelectedCategoria(c.id)}
                >
                  <Text
                    style={[
                      styles.categoriaText,
                      selectedCategoria === c.id && { color: COLORS.dark },
                    ]}
                  >
                    {c.nombre}
                  </Text>
                </TouchableOpacity>
              ))}
            </ScrollView>
          </View>

          {loading ? (
            <ActivityIndicator size="large" color={COLORS.secondary} />
          ) : (
            <FlatList
              data={filteredProductos}
              keyExtractor={item => item.firebaseKey}
              renderItem={({ item }) => <ProductoItem item={item} />}
              contentContainerStyle={{ paddingBottom: 120, paddingTop: 10 }}
              showsVerticalScrollIndicator={false}
              refreshControl={
                <RefreshControl
                  refreshing={refreshing}
                  onRefresh={recargarDatos}
                  tintColor={COLORS.secondary}
                />
              }
            />
          )}

        </Layout>
      </ImageBackground>
    </ApplicationProvider>
  );
}

const styles = StyleSheet.create({
  background: { flex: 1 },
  overlay: {
    flex: 1,
    paddingTop: 50,
    paddingHorizontal: 16,
    backgroundColor: 'rgba(11,2,23,0.93)',
  },

  topBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 16,
    alignItems: 'center',
  },

  title: {
    fontSize: 26,
    fontWeight: '900',
    color: COLORS.text,
  },

  searchContainer: {
    flexDirection: 'row',
    marginBottom: 16,
    alignItems: 'center',
  },

  searchInput: {
    flex: 1,
    borderRadius: 14,
    backgroundColor: COLORS.card,
  },

  cartCircle: {
    marginLeft: 12,
    width: 46,
    height: 46,
    borderRadius: 23,
    backgroundColor: COLORS.secondary,
    justifyContent: 'center',
    alignItems: 'center',
  },

  badge: {
    position: 'absolute',
    top: -6,
    right: -6,
    backgroundColor: 'red',
    width: 18,
    height: 18,
    borderRadius: 9,
    justifyContent: 'center',
    alignItems: 'center',
  },

  badgeText: {
    color: '#fff',
    fontSize: 10,
    fontWeight: 'bold',
  },

  categoryCard: {
    backgroundColor: COLORS.card,
    borderRadius: 22,
    paddingVertical: 14,
    paddingHorizontal: 12,
    marginBottom: 20,
  },

  categoryTitle: {
    color: COLORS.text,
    fontWeight: '800',
    fontSize: 16,
    marginBottom: 10,
    marginLeft: 6,
  },

  categoriaButton: {
    paddingVertical: 10,
    paddingHorizontal: 22,
    backgroundColor: '#1E1E1E',
    borderRadius: 22,
    marginRight: 10,
  },

  categoriaSelected: {
    backgroundColor: COLORS.secondary,
  },

  categoriaText: {
    fontWeight: '700',
    color: COLORS.text,
  },

  card: {
    backgroundColor: COLORS.card,
    borderRadius: 22,
    marginBottom: 22,
    overflow: 'hidden',
  },

  image: {
    width: '100%',
    height: width * 0.55,
  },

  cardContent: {
    padding: 16,
  },

  name: {
    color: COLORS.text,
    fontWeight: '700',
    fontSize: 16,
  },

  price: {
    color: COLORS.secondary,
    fontWeight: '800',
    marginTop: 4,
  },

  description: {
    color: COLORS.muted,
    marginTop: 6,
  },

  addButton: {
    position: 'absolute',
    top: 12,
    right: 12,
    backgroundColor: COLORS.secondary,
    width: 38,
    height: 38,
    borderRadius: 19,
    justifyContent: 'center',
    alignItems: 'center',
  },

  wishButton: {
    position: 'absolute',
    top: 12,
    left: 12,
    backgroundColor: COLORS.card,
    width: 38,
    height: 38,
    borderRadius: 19,
    justifyContent: 'center',
    alignItems: 'center',
  },
});

