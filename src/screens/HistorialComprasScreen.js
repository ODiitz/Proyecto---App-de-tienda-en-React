import { useEffect, useState, useRef } from 'react';
import {
  View,
  Text,
  FlatList,
  StyleSheet,
  Image,
  TouchableOpacity,
  Animated,
} from 'react-native';
import { getAuth } from 'firebase/auth';
import { database } from '../../FirebaseConfig';
import { ref, onValue } from 'firebase/database';
import { useNavigation } from '@react-navigation/native';
import Ionicons from 'react-native-vector-icons/Ionicons';

const COLORS = {
  primary: '#01867D',
  secondary: '#FFDD00',
  dark: '#0B0217',
  card: '#121212',
  text: '#FFFFFF',
  muted: '#BDBDBD',
};

export default function HistorialComprasScreen() {
  const [historial, setHistorial] = useState([]);
  const auth = getAuth();
  const user = auth.currentUser;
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
    if (!user) return;

    const historialRef = ref(database, `historialCompras/${user.uid}`);

    const unsub = onValue(historialRef, snapshot => {
      if (!snapshot.exists()) {
        setHistorial([]);
        return;
      }

      const data = snapshot.val();

      const lista = Object.keys(data)
        .map(key => ({
          id: key,
          fecha: data[key].fecha,
          total: data[key].total || 0,
          items: data[key].items ? Object.values(data[key].items) : [],
        }))
        .reverse();

      setHistorial(lista);
    });

    return () => unsub();
  }, [user]);

  const renderCompra = ({ item }) => (
    <View style={styles.card}>
      <Text style={styles.fecha}>
        {new Date(item.fecha).toLocaleString()}
      </Text>

      {item.items.map((prod, index) => (
        <View key={index} style={styles.row}>
          {prod.imagen ? (
            <Image source={{ uri: prod.imagen }} style={styles.image} />
          ) : (
            <View style={[styles.image, styles.noImage]}>
              <Ionicons name="image-outline" size={22} color={COLORS.muted} />
            </View>
          )}

          <View style={{ flex: 1 }}>
            <Text style={styles.nombre}>{prod.nombre}</Text>
            <Text style={styles.detalle}>
              ${prod.precio} × {prod.cantidad}
            </Text>
          </View>
        </View>
      ))}

      <Text style={styles.total}>
        Total: ${item.total.toFixed(2)}
      </Text>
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
          <Ionicons
            name="receipt-outline"
            size={24}
            color={COLORS.secondary}
          />
          <Text style={styles.title}>Historial de Compras</Text>
        </View>
      </Animated.View>

      <FlatList
        data={historial}
        keyExtractor={item => item.id}
        renderItem={renderCompra}
        contentContainerStyle={{ padding: 16, paddingTop: 160 }}
        ListEmptyComponent={
          <Text style={styles.empty}>No hay compras registradas</Text>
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
    backgroundColor: COLORS.card,
    padding: 18,
    borderRadius: 18,
    marginBottom: 16,
    elevation: 10,
  },

  fecha: {
    fontSize: 13,
    color: COLORS.muted,
    marginBottom: 10,
  },

  row: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 10,
  },

  image: {
    width: 56,
    height: 56,
    borderRadius: 12,
    marginRight: 12,
  },

  noImage: {
    backgroundColor: '#1E1E1E',
    justifyContent: 'center',
    alignItems: 'center',
  },

  nombre: {
    fontSize: 16,
    fontWeight: '700',
    color: COLORS.text,
  },

  detalle: {
    fontSize: 14,
    color: COLORS.muted,
  },

  total: {
    marginTop: 12,
    fontSize: 18,
    fontWeight: '900',
    color: COLORS.secondary,
    textAlign: 'right',
  },

  empty: {
    marginTop: 80,
    textAlign: 'center',
    color: COLORS.muted,
    fontSize: 15,
  },
});
