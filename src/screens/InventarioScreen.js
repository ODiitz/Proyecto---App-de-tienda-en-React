import { useEffect, useState, useRef } from 'react';
import {
  View,
  Text,
  FlatList,
  StyleSheet,
  Image,
  TouchableOpacity,
  Alert,
  Animated,
} from 'react-native';
import { database } from '../../FirebaseConfig';
import { ref, onValue, remove } from 'firebase/database';
import Ionicons from 'react-native-vector-icons/Ionicons';
import { useNavigation } from '@react-navigation/native';

const COLORS = {
  primary: '#01867D',
  secondary: '#FFDD00',
  dark: '#0B0217',
  card: '#121212',
  text: '#FFFFFF',
  muted: '#BDBDBD',
  danger: '#FF5C5C',
};

export default function InventarioScreen() {
  const [productos, setProductos] = useState([]);
  const navigation = useNavigation();

  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(-30)).current;
  const float1 = useRef(new Animated.Value(0)).current;
  const float2 = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(float1, { toValue: -30, duration: 4500, useNativeDriver: true }),
        Animated.timing(float1, { toValue: 0, duration: 4500, useNativeDriver: true }),
      ])
    ).start();

    Animated.loop(
      Animated.sequence([
        Animated.timing(float2, { toValue: 25, duration: 5500, useNativeDriver: true }),
        Animated.timing(float2, { toValue: 0, duration: 5500, useNativeDriver: true }),
      ])
    ).start();

    Animated.parallel([
      Animated.timing(fadeAnim, { toValue: 1, duration: 600, useNativeDriver: true }),
      Animated.timing(slideAnim, { toValue: 0, duration: 600, useNativeDriver: true }),
    ]).start();
  }, []);

  useEffect(() => {
    const productosRef = ref(database, 'productos');

    const unsub = onValue(productosRef, snapshot => {
      if (!snapshot.exists()) {
        setProductos([]);
        return;
      }

      const data = snapshot.val();
      const lista = Object.keys(data).map(key => ({
        firebaseKey: key,
        ...data[key],
      }));

      setProductos(lista);
    });

    return () => unsub();
  }, []);

  const eliminarProducto = (key, nombre) => {
    Alert.alert(
      'Eliminar producto',
      `¿Deseas eliminar "${nombre}" del inventario?`,
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Eliminar',
          style: 'destructive',
          onPress: () => remove(ref(database, `productos/${key}`)),
        },
      ]
    );
  };

  const renderItem = ({ item }) => (
    <View style={styles.card}>
      {item.imagen ? (
        <Image source={{ uri: item.imagen }} style={styles.image} />
      ) : (
        <View style={[styles.image, styles.noImage]}>
          <Ionicons name="image-outline" size={24} color={COLORS.muted} />
        </View>
      )}

      <View style={styles.info}>
        <Text style={styles.nombre}>{item.nombre}</Text>
        <Text style={styles.precio}>${item.precio}</Text>
        <Text
          style={[
            styles.stock,
            { color: item.stock > 0 ? COLORS.primary : COLORS.danger },
          ]}
        >
          Stock: {item.stock}
        </Text>
      </View>

      <View style={styles.actions}>
        <TouchableOpacity
          onPress={() =>
            navigation.navigate('EditProduct', { product: item })
          }
        >
          <Ionicons name="create-outline" size={22} color={COLORS.secondary} />
        </TouchableOpacity>

        <TouchableOpacity
          onPress={() => eliminarProducto(item.firebaseKey, item.nombre)}
        >
          <Ionicons name="trash-outline" size={22} color={COLORS.danger} />
        </TouchableOpacity>
      </View>
    </View>
  );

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
        <TouchableOpacity
          style={styles.backBtn}
          onPress={() => navigation.goBack()}
        >
          <Ionicons name="chevron-back" size={26} color={COLORS.text} />
        </TouchableOpacity>

        <View style={styles.headerCenter}>
          <Ionicons name="cube-outline" size={24} color={COLORS.secondary} />
          <Text style={styles.title}>Inventario</Text>
        </View>
      </Animated.View>

      <FlatList
        data={productos}
        keyExtractor={item => item.firebaseKey}
        renderItem={renderItem}
        contentContainerStyle={{ padding: 16, paddingTop: 160 }}
        ListEmptyComponent={
          <Text style={styles.empty}>No hay productos registrados</Text>
        }
      />

      <TouchableOpacity
        style={styles.fab}
        onPress={() => navigation.navigate('AddProduct')}
      >
        <Ionicons name="add" size={28} color={COLORS.dark} />
      </TouchableOpacity>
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
    width: 300,
    height: 300,
    borderRadius: 150,
    top: -130,
    left: -130,
    backgroundColor: COLORS.secondary,
    opacity: 0.18,
  },
  circleGreen: {
    position: 'absolute',
    width: 260,
    height: 260,
    borderRadius: 130,
    bottom: -90,
    right: -90,
    backgroundColor: COLORS.primary,
    opacity: 0.22,
  },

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
    flexDirection: 'row',
    backgroundColor: COLORS.card,
    borderRadius: 18,
    padding: 14,
    marginBottom: 14,
    alignItems: 'center',
    elevation: 10,
  },

  image: {
    width: 68,
    height: 68,
    borderRadius: 12,
    marginRight: 12,
  },
  noImage: {
    backgroundColor: '#1E1E1E',
    justifyContent: 'center',
    alignItems: 'center',
  },

  info: { flex: 1 },

  nombre: {
    fontSize: 16,
    fontWeight: '700',
    color: COLORS.text,
  },

  precio: {
    fontSize: 15,
    fontWeight: '800',
    color: COLORS.secondary,
    marginVertical: 2,
  },

  stock: {
    fontSize: 13,
    fontWeight: '600',
  },

  actions: {
    justifyContent: 'space-between',
    height: 60,
  },

  fab: {
    position: 'absolute',
    bottom: 30,
    right: 20,
    backgroundColor: COLORS.secondary,
    width: 58,
    height: 58,
    borderRadius: 29,
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 10,
  },

  empty: {
    marginTop: 80,
    textAlign: 'center',
    color: COLORS.muted,
    fontSize: 15,
  },
});
