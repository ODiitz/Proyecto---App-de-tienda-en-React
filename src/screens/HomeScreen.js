import { useEffect, useState } from 'react';
import { 
  ImageBackground, 
  Image, 
  Dimensions, 
  FlatList, 
  ScrollView, 
  TouchableOpacity, 
  StyleSheet 
} from 'react-native';
import { ApplicationProvider, Layout, Input, Text } from '@ui-kitten/components';
import * as eva from '@eva-design/eva';
import { useNavigation } from '@react-navigation/native';

const { width } = Dimensions.get('window');

export default function HomeScreen() {
  const [productos, setProductos] = useState([]);
  const [categorias, setCategorias] = useState([]);
  const [selectedCategoria, setSelectedCategoria] = useState(null);
  const [searchText, setSearchText] = useState('');
  const [filteredProductos, setFilteredProductos] = useState([]);
  const navigation = useNavigation();

  useEffect(() => {
    const fetchData = async () => {
      try {
        const responseProductos = await fetch('http://10.159.9.203:3001/Productos');
        const dataProductos = await responseProductos.json();
        setProductos(dataProductos);

        const responseCategorias = await fetch('http://10.159.9.203:3001/Categorias');
        const dataCategorias = await responseCategorias.json();
        setCategorias(dataCategorias);

        if (dataCategorias.length > 0) setSelectedCategoria(dataCategorias[0].id);
      } catch (error) {
        console.error("Error al obtener los datos:", error);
      }
    };
    fetchData();
  }, []);

  useEffect(() => {
    if (selectedCategoria === null) return;
    const filtered = productos
      .filter(p => String(p.categoriaId) === String(selectedCategoria))
      .filter(p => p.nombre.toLowerCase().includes(searchText.toLowerCase()));
    setFilteredProductos(filtered);
  }, [searchText, selectedCategoria, productos]);

  const handlePress = (producto) => navigation.navigate('DetalleProducto', { product: producto });
  const handleCarritoGlobal = () => navigation.navigate('Carrito');
  const handlePerfil = () => navigation.navigate('Perfil');
  const handleAddToCart = (producto) => console.log(`Agregado al carrito: ${producto.nombre}`);

  const ProductoItem = ({ item }) => (
    <Layout style={styles.card}>
      <TouchableOpacity onPress={() => handlePress(item)}>
        <Image source={{ uri: item.imagen }} style={styles.image} />
        <Layout style={styles.cardContent}>
          <Text category="s1" style={styles.name}>{item.nombre}</Text>
          <Text category="s2" style={styles.price}>${item.precio.toFixed(2)}</Text>
          <Text category="c1" style={styles.description} numberOfLines={2}>{item.descripcion}</Text>
        </Layout>
      </TouchableOpacity>

      <TouchableOpacity style={styles.addButton} onPress={() => handleAddToCart(item)}>
        <Image source={require('../../assets/carrito.png')} style={styles.addIcon} />
      </TouchableOpacity>
    </Layout>
  );

  return (
    <ApplicationProvider {...eva} theme={eva.light}>
      <ImageBackground 
        source={require('../../assets/wlh.jpg')} 
        style={styles.background} 
        resizeMode="cover"
      >
        <Layout style={[styles.overlay, { backgroundColor: 'rgba(255, 255, 255, 0.36)' }]}>

          <Layout style={[styles.topBar, { backgroundColor: 'transparent' }]}>
            <Text category="h5" style={styles.title}>Empieza a comprar</Text>
            <TouchableOpacity onPress={handlePerfil} style={styles.userButton}>
              <Image source={require('../../assets/userIT.png')} style={styles.userIcon} />
            </TouchableOpacity>
          </Layout>

          <Layout style={[styles.searchContainer, { backgroundColor: 'transparent' }]}>
            <Input
              placeholder="Buscar productos..."
              value={searchText}
              onChangeText={setSearchText}
              style={styles.searchInput}
              status="basic"
              size="large"
            />
            <TouchableOpacity style={styles.cartButton} onPress={handleCarritoGlobal}>
              <Layout style={styles.cartCircle}>
                <Image source={require('../../assets/carrito.png')} style={styles.cartIcon} />
              </Layout>
            </TouchableOpacity>
          </Layout>

          <Layout style={[styles.categoriasWrapper, { backgroundColor: 'transparent' }]}>
            <ScrollView horizontal showsHorizontalScrollIndicator={false}>
              {categorias.map(c => (
                <TouchableOpacity
                  key={c.id}
                  style={[styles.categoriaButton, selectedCategoria === c.id && styles.categoriaSelected]}
                  onPress={() => setSelectedCategoria(c.id)}
                >
                  <Text style={[styles.categoriaText, selectedCategoria === c.id && styles.categoriaTextSelected]}>
                    {c.nombre}
                  </Text>
                </TouchableOpacity>
              ))}
            </ScrollView>
          </Layout>

          {filteredProductos.length === 0 ? (
            <Text style={{ textAlign: "center", marginTop: 20, color: '#333' }}>No hay productos disponibles.</Text>
          ) : (
            <FlatList
              data={filteredProductos}
              keyExtractor={(item) => item.id.toString()}
              renderItem={({ item }) => <ProductoItem item={item} />}
              contentContainerStyle={{ paddingBottom: 40, paddingTop: 10 }}
            />
          )}
        </Layout>
      </ImageBackground>
    </ApplicationProvider>
  );
}

const styles = StyleSheet.create({
  background: { flex: 1, width: '100%', height: '100%' },
  overlay: { flex: 1, paddingTop: 40, paddingHorizontal: 15 },
  topBar: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 10 },
  title: { fontWeight: 'bold', color: '#000', textAlign: 'center' },
  userButton: { width: 40, height: 40 },
  userIcon: { width: '100%', height: '100%', resizeMode: 'contain' },

  searchContainer: { flexDirection: 'row', alignItems: 'center', marginBottom: 20 },
  searchInput: { flex: 1, borderRadius: 12 },
  cartButton: { marginLeft: 10 },
  cartCircle: {
    width: 45,
    height: 45,
    borderRadius: 25,
    backgroundColor: '#007bff',
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 6,
  },
  cartIcon: { width: 22, height: 22, tintColor: '#fff', resizeMode: 'contain' },

  categoriasWrapper: { marginBottom: 15, paddingVertical: 5, borderRadius: 14 },
  categoriaButton: { 
    paddingVertical: 6, 
    paddingHorizontal: 18, 
    backgroundColor: '#f2f2f2', 
    borderRadius: 20, 
    marginRight: 10 
  },
  categoriaSelected: { backgroundColor: '#007bff', shadowColor: '#007bff', shadowOpacity: 0.3, shadowRadius: 4 },
  categoriaText: { color: '#333', fontWeight: '600' },
  categoriaTextSelected: { color: '#fff' },

  card: { 
    backgroundColor: '#fff', 
    borderRadius: 16, 
    marginBottom: 20, 
    overflow: 'hidden', 
    elevation: 4, 
    shadowColor: '#000', 
    shadowOffset: { width: 0, height: 3 }, 
    shadowOpacity: 0.15, 
    shadowRadius: 5,
    marginHorizontal: 4
  },
  image: { width: '100%', height: width * 0.45, resizeMode: 'cover' },
  cardContent: { padding: 15 },
  name: { fontWeight: 'bold', marginBottom: 5, color: '#222', fontSize: 16 },
  price: { fontWeight: 'bold', color: '#007bff', marginBottom: 5 },
  description: { color: '#666', fontSize: 13 },
  addButton: { 
    position: 'absolute', 
    top: 10, 
    right: 10, 
    width: 40, 
    height: 40, 
    backgroundColor: '#007bff', 
    borderRadius: 20, 
    justifyContent: 'center', 
    alignItems: 'center', 
    elevation: 5 
  },
  addIcon: { width: 22, height: 22, tintColor: '#fff', resizeMode: 'contain' }
});
