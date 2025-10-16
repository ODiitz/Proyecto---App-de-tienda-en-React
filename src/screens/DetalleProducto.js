import { View, Text, Image, StyleSheet, TouchableOpacity, ScrollView, Dimensions, ImageBackground } from 'react-native';
import { useNavigation } from '@react-navigation/native';

const { width } = Dimensions.get('window');

export default function DetalleProducto({ route }) {
  const { product } = route.params;
  const navigation = useNavigation();

  const handleAddToCart = () => {
    console.log(`Agregado al carrito: ${product.nombre}`);
    
  };

  return (
    <ImageBackground
      source={require('../../assets/wl.jpg')} 
      style={styles.background}
      resizeMode="cover"
    >
      <ScrollView contentContainerStyle={styles.container}>
        
        <Image source={{ uri: product.imagen }} style={styles.image} />

        <View style={styles.content}>
          <Text style={styles.name}>{product.nombre}</Text>
          <Text style={styles.price}>${product.precio.toFixed(2)}</Text>
          <Text style={styles.description}>{product.descripcion}</Text>

          <TouchableOpacity style={styles.addButton} onPress={handleAddToCart}>
            <Text style={styles.addButtonText}>Agregar al carrito</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>

      <TouchableOpacity style={styles.backButton} onPress={() => navigation.goBack()}>
        <Text style={styles.backText}>← Volver</Text>
      </TouchableOpacity>
    </ImageBackground>
  );
}

const styles = StyleSheet.create({
  background: {
    flex: 1,
    width: '100%',
    height: '100%',
  },
  container: {
    paddingBottom: 20,
  },
  image: {
    width: '100%',
    height: width * 0.8,
    resizeMode: 'cover',
    borderBottomLeftRadius: 20,
    borderBottomRightRadius: 20,
  },
  content: {
    padding: 20,
    backgroundColor: 'rgba(255,255,255,0.95)',
    marginTop: -20,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
  },
  name: {
    fontSize: 26,
    fontWeight: 'bold',
    color: '#0059ff',
    marginBottom: 10,
  },
  price: {
    fontSize: 22,
    fontWeight: '600',
    color: '#007bff',
    marginBottom: 15,
  },
  description: {
    fontSize: 16,
    color: '#333',
    lineHeight: 22,
    marginBottom: 20,
  },
  addButton: {
    backgroundColor: '#0059ff',
    paddingVertical: 12,
    borderRadius: 25,
    alignItems: 'center',
  },
  addButtonText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: '600',
  },
  backButton: {
    position: 'absolute',
    top: 50,
    left: 20,
    backgroundColor: 'rgba(0,0,0,0.4)',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 10,
  },
  backText: {
    color: '#fff',
    fontSize: 16,
  },
});
