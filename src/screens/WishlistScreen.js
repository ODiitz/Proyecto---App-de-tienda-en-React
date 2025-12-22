import { useEffect, useState, useRef } from 'react';
import {
  View,
  Text,
  FlatList,
  Image,
  TouchableOpacity,
  StyleSheet,
  Alert,
  Animated,
} from 'react-native';
import { getAuth } from 'firebase/auth';
import { database } from '../../FirebaseConfig';
import { ref, onValue, remove, get } from 'firebase/database';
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

export default function WishlistScreen() {
  const [wishlist, setWishlist] = useState([]);
  const navigation = useNavigation();

  const auth = getAuth();
  const user = auth.currentUser;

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
    if (!user) return;

    const wishlistRef = ref(database, `wishlist/${user.uid}`);

    const unsub = onValue(wishlistRef, snapshot => {
      if (!snapshot.exists()) {
        setWishlist([]);
        return;
      }

      const data = snapshot.val();
      const lista = Object.keys(data).map(key => ({
        key,
        firebaseKey: data[key].productoId,
        nombre: data[key].nombre,
        precio: data[key].precio,
        imagen: data[key].imagen,
      }));

      setWishlist(lista);
    });

    return () => unsub();
  }, []);

  const eliminar = key => {
    Alert.alert('Eliminar', '¿Quitar de tu wishlist?', [
      { text: 'Cancelar', style: 'cancel' },
      {
        text: 'Eliminar',
        style: 'destructive',
        onPress: () => remove(ref(database, `wishlist/${user.uid}/${key}`)),
      },
    ]);
  };

  const abrirDetalle = async item => {
    try {
      const snap = await get(ref(database, `productos/${item.firebaseKey}`));
      if (!snap.exists()) return;

      navigation.navigate('DetalleProducto', {
        product: { firebaseKey: item.firebaseKey, ...snap.val() },
      });
    } catch (e) {
      console.log(e);
    }
  };

  const renderItem = ({ item }) => (
    <TouchableOpacity style={styles.card} onPress={() => abrirDetalle(item)}>
      {item.imagen ? (
        <Image source={{ uri: item.imagen }} style={styles.image} />
      ) : (
        <View style={[styles.image, styles.noImage]}>
          <Ionicons name="image-outline" size={24} color={COLORS.muted} />
        </View>
      )}

      <View style={styles.info}>
        <Text style={styles.nombre}>{item.nombre}</Text>
        <Text style={styles.precio}>${Number(item.precio).toFixed(2)}</Text>
      </View>

      <TouchableOpacity onPress={() => eliminar(item.key)}>
        <Ionicons name="heart-dislike" size={22} color={COLORS.danger} />
      </TouchableOpacity>
    </TouchableOpacity>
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
          <Ionicons name="heart-outline" size={24} color={COLORS.secondary} />
          <Text style={styles.title}>Wishlist</Text>
        </View>
      </Animated.View>

      <FlatList
        data={wishlist}
        keyExtractor={item => item.key}
        renderItem={renderItem}
        contentContainerStyle={{ padding: 16, paddingTop: 160 }}
        ListEmptyComponent={
          <Text style={styles.empty}>Tu lista está vacía</Text>
        }
      />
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
    marginTop: 4,
  },

  empty: {
    marginTop: 80,
    textAlign: 'center',
    color: COLORS.muted,
    fontSize: 15,
  },
});
