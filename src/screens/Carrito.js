import { useState } from 'react';
import { View, Text, StyleSheet, FlatList, Image, TouchableOpacity, Dimensions, Alert } from 'react-native';

const { width } = Dimensions.get('window');

export default function CarritoScreen() {
  const [carrito, setCarrito] = useState([
    { id: 1, nombre: 'Leche Entera', precio: 15.0, cantidad: 2, imagen: '' },
    { id: 2, nombre: 'Yogurt Natural', precio: 20.0, cantidad: 1, imagen: '' }
  ]);

  const handleRemove = (id) => {
    setCarrito(prev => prev.filter(item => item.id !== id));
  };

  const handleComprar = () => {
    Alert.alert('Compra realizada', '¡Gracias por tu compra!');
    setCarrito([]);
  };

  const renderItem = ({ item }) => (
    <View style={styles.card}>
      <Image source={{ uri: item.imagen }} style={styles.image} />
      <View style={styles.cardContent}>
        <Text style={styles.name}>{item.nombre}</Text>
        <Text style={styles.price}>${item.precio.toFixed(2)}</Text>
        <Text style={styles.quantity}>Cantidad: {item.cantidad}</Text>
        <TouchableOpacity style={styles.removeButton} onPress={() => handleRemove(item.id)}>
          <Text style={styles.removeText}>Eliminar</Text>
        </TouchableOpacity>
      </View>
    </View>
  );

  const total = carrito.reduce((sum, item) => sum + item.precio * item.cantidad, 0);

  return (
    <FlatList
      data={carrito}
      keyExtractor={(item) => item.id.toString()}
      renderItem={renderItem}
      contentContainerStyle={{ padding: 15, paddingBottom: 40 }}
      ListHeaderComponent={<Text style={styles.title}>Carrito de Compras</Text>}
      ListEmptyComponent={<Text style={styles.emptyText}>Tu carrito está vacío.</Text>}
      ListFooterComponent={
        carrito.length > 0 && (
          <View style={styles.totalContainer}>
            <Text style={styles.totalText}>Total: ${total.toFixed(2)}</Text>
            <TouchableOpacity style={styles.buyButton} onPress={handleComprar}>
              <Text style={styles.buyButtonText}>Comprar</Text>
            </TouchableOpacity>
          </View>
        )
      }
    />
  );
}

const styles = StyleSheet.create({
  title: { fontSize: 28, fontWeight: 'bold', color: '#0059ff', marginBottom: 15, textAlign: 'center' },
  emptyText: { fontSize: 16, textAlign: 'center', marginTop: 50, color: '#666' },
  card: { flexDirection: 'row', backgroundColor: '#fff', borderRadius: 14, marginBottom: 15, overflow: 'hidden', elevation: 3 },
  image: { width: width * 0.3, height: width * 0.3, resizeMode: 'cover' },
  cardContent: { flex: 1, padding: 15, justifyContent: 'space-between' },
  name: { fontSize: 18, fontWeight: 'bold', color: '#333' },
  price: { fontSize: 16, fontWeight: '600', color: '#007bff', marginTop: 5 },
  quantity: { fontSize: 14, color: '#666', marginTop: 5 },
  removeButton: { marginTop: 10, backgroundColor: '#ff4d4d', paddingVertical: 6, borderRadius: 8, alignItems: 'center' },
  removeText: { color: '#fff', fontWeight: '600' },
  totalContainer: { marginTop: 20, alignItems: 'center' },
  totalText: { fontSize: 20, fontWeight: 'bold', marginBottom: 10 },
  buyButton: { backgroundColor: '#0059ff', paddingVertical: 12, paddingHorizontal: 50, borderRadius: 25 },
  buyButtonText: { color: '#fff', fontSize: 18, fontWeight: '600' },
});
