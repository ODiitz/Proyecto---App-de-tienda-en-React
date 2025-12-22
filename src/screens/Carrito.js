import React, { useEffect, useRef, useState } from 'react';
import {
  View,
  Text,
  Image,
  TouchableOpacity,
  StyleSheet,
  FlatList,
  Alert,
  Animated,
} from 'react-native';
import { getAuth } from 'firebase/auth';
import { database } from '../../FirebaseConfig';
import {
  ref,
  onValue,
  remove,
  update,
  get,
  push,
  set,
} from 'firebase/database';
import Ionicons from 'react-native-vector-icons/Ionicons';

const COLORS = {
  primary: '#01867D',
  secondary: '#FFDD00',
  dark: '#0B0217',
  card: '#121212',
  text: '#FFFFFF',
  muted: '#BDBDBD',
  danger: '#E53935',
};

export default function CarritoScreen({ navigation }) {
  const [carrito, setCarrito] = useState([]);

  const auth = getAuth();
  const user = auth.currentUser;
  if (!user) return null;

  const carritoRef = ref(database, `carritos/${user.uid}`);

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
    const unsub = onValue(carritoRef, snapshot => {
      const data = snapshot.val() || {};
      const arr = Object.keys(data).map(key => ({
        key,
        ...data[key],
      }));
      setCarrito(arr);
    });
    return () => unsub();
  }, []);

  const handleRemove = async key => {
    await remove(ref(database, `carritos/${user.uid}/${key}`));
  };

  const handleIncrement = async item => {
    try {
      const productRef = ref(database, `productos/${item.productoId}`);
      const snapshot = await get(productRef);

      if (!snapshot.exists()) {
        Alert.alert('Error', 'Producto no encontrado');
        return;
      }

      const stockDisponible = snapshot.val().stock;

      if (item.cantidad + 1 > stockDisponible) {
        Alert.alert(
          'Stock insuficiente',
          `Solo hay ${stockDisponible} unidades disponibles`
        );
        return;
      }

      await update(ref(database, `carritos/${user.uid}/${item.key}`), {
        cantidad: item.cantidad + 1,
      });
    } catch (error) {
      Alert.alert('Error', 'No se pudo actualizar la cantidad');
    }
  };

  // 🔥 DISMINUIR
  const handleDecrement = async item => {
    if (item.cantidad === 1) {
      await handleRemove(item.key);
    } else {
      await update(ref(database, `carritos/${user.uid}/${item.key}`), {
        cantidad: item.cantidad - 1,
      });
    }
  };

  const handleComprar = async () => {
    try {
      if (carrito.length === 0) return;
      for (let item of carrito) {
        const productRef = ref(database, `productos/${item.productoId}`);
        const snapshot = await get(productRef);

        if (!snapshot.exists()) {
          Alert.alert('Error', `Producto ${item.nombre} no existe`);
          return;
        }

        if (snapshot.val().stock < item.cantidad) {
          Alert.alert(
            'Stock insuficiente',
            `No hay stock suficiente de ${item.nombre}`
          );
          return;
        }
      }

      for (let item of carrito) {
        const productRef = ref(database, `productos/${item.productoId}`);
        const snap = await get(productRef);
        await update(productRef, {
          stock: snap.val().stock - item.cantidad,
        });
      }

      const historialRef = push(ref(database, `historialCompras/${user.uid}`));

      const total = carrito.reduce(
        (sum, item) => sum + item.precio * item.cantidad,
        0
      );

      await set(historialRef, {
        fecha: new Date().toISOString(),
        total,
        items: carrito,
      });

      await remove(carritoRef);
      Alert.alert('Compra realizada', 'Tu compra fue registrada 💛');
    } catch {
      Alert.alert('Error', 'No se pudo completar la compra');
    }
  };

  const renderItem = ({ item }) => (
    <View style={styles.card}>
      <Image source={{ uri: item.imagen }} style={styles.image} />

      <View style={{ flex: 1 }}>
        <Text style={styles.nombre}>{item.nombre}</Text>
        <Text style={styles.precio}>${item.precio.toFixed(2)}</Text>

        <View style={styles.qtyRow}>
          <TouchableOpacity onPress={() => handleDecrement(item)}>
            <Ionicons name="remove-circle-outline" size={26} color={COLORS.secondary} />
          </TouchableOpacity>

          <Text style={styles.cantidad}>{item.cantidad}</Text>

          <TouchableOpacity onPress={() => handleIncrement(item)}>
            <Ionicons name="add-circle-outline" size={26} color={COLORS.secondary} />
          </TouchableOpacity>
        </View>
      </View>

      <TouchableOpacity onPress={() => handleRemove(item.key)}>
        <Ionicons name="trash-outline" size={22} color={COLORS.danger} />
      </TouchableOpacity>
    </View>
  );

  const total = carrito.reduce((s, i) => s + i.precio * i.cantidad, 0);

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
        <TouchableOpacity style={styles.backBtn} onPress={() => navigation.goBack()}>
          <Ionicons name="chevron-back" size={26} color={COLORS.text} />
        </TouchableOpacity>

        <View style={styles.headerCenter}>
          <Ionicons name="cart-outline" size={24} color={COLORS.secondary} />
          <Text style={styles.title}>Carrito</Text>
        </View>
      </Animated.View>

      <FlatList
        data={carrito}
        keyExtractor={item => item.key}
        renderItem={renderItem}
        contentContainerStyle={{ paddingTop: 150, paddingBottom: 40, paddingHorizontal: 16 }}
        ListEmptyComponent={
          <Text style={styles.empty}>Tu carrito está vacío</Text>
        }
        ListFooterComponent={
          carrito.length > 0 && (
            <View style={styles.totalBox}>
              <Text style={styles.totalText}>Total: ${total.toFixed(2)}</Text>

              <TouchableOpacity style={styles.buyBtn} onPress={handleComprar}>
                <Text style={styles.buyText}>Comprar</Text>
              </TouchableOpacity>
            </View>
          )
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.dark, overflow: 'hidden' },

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
    backgroundColor: 'rgba(11,2,23,0.96)',
    borderBottomLeftRadius: 22,
    borderBottomRightRadius: 22,
    zIndex: 10,
  },

  backBtn: { position: 'absolute', left: 16, top: 58 },

  headerCenter: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 10,
  },

  title: { fontSize: 22, fontWeight: '900', color: COLORS.text },

  empty: {
    textAlign: 'center',
    marginTop: 40,
    color: COLORS.muted,
    fontSize: 16,
  },

  card: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.card,
    padding: 16,
    borderRadius: 22,
    marginBottom: 16,
    elevation: 12,
    bottom: 50,
  },

  image: {
    width: 70,
    height: 70,
    borderRadius: 16,
    marginRight: 14,
  },

  nombre: { fontSize: 16, fontWeight: '700', color: COLORS.text },
  precio: { fontSize: 15, color: COLORS.secondary },

  qtyRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginTop: 8,
  },

  cantidad: {
    fontSize: 16,
    fontWeight: '700',
    color: COLORS.text,
  },

  totalBox: {
    marginTop: 10,
    backgroundColor: COLORS.card,
    padding: 20,
    borderRadius: 22,
    elevation: 10,
    bottom: 60,
  },

  totalText: {
    fontSize: 20,
    fontWeight: '900',
    color: COLORS.text,
    textAlign: 'center',
    marginBottom: 12,
  },

  buyBtn: {
    backgroundColor: COLORS.secondary,
    paddingVertical: 14,
    borderRadius: 18,
    alignItems: 'center',
  },

  buyText: {
    color: COLORS.dark,
    fontSize: 18,
    fontWeight: '900',
  },
});
