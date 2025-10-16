import React from 'react';
import { View, Text, StyleSheet, Image, TouchableOpacity, Dimensions, ScrollView, ImageBackground } from 'react-native';

const { width } = Dimensions.get('window');

export default function PerfilScreen() {

  const handleButtonPress = (title) => console.log(title);

  return (
    <ImageBackground
      source={require('../../assets/wl2.jpg')}
      style={styles.background}
      resizeMode="cover"
    >
      <ScrollView contentContainerStyle={styles.container}>
        <View style={styles.header}>
          <Image
            source={require('../../assets/userP.png')}
            style={styles.avatar}
          />
          <Text style={styles.name}>Usuario</Text>
          <Text style={styles.email}>xdleo311@gmail.com</Text>
        </View>

        <View style={styles.buttonsContainer}>
          <TouchableOpacity style={styles.button} onPress={() => handleButtonPress('Editar Perfil')}>
            <Text style={styles.buttonText}>Editar Perfil</Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.button} onPress={() => handleButtonPress('Cambiar Contraseña')}>
            <Text style={styles.buttonText}>Cambiar Contraseña</Text>
          </TouchableOpacity>

          <TouchableOpacity style={[styles.button, styles.logoutButton]} onPress={() => handleButtonPress('Cerrar Sesión')}>
            <Text style={[styles.buttonText, styles.logoutText]}>Cerrar Sesión</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </ImageBackground>
  );
}

const styles = StyleSheet.create({
  background: { flex: 1, width: '100%', height: '100%' },
  container: { flexGrow: 1, alignItems: 'center', paddingTop: 50, paddingBottom: 40 },
  header: { alignItems: 'center', marginBottom: 40 },
  avatar: { width: 130, height: 130, borderRadius: 65, borderWidth: 3, borderColor: '#fff', marginBottom: 15 },
  name: { fontSize: 28, fontWeight: 'bold', color: '#fff', marginBottom: 5 },
  email: { fontSize: 16, color: '#eee' },
  buttonsContainer: { width: width * 0.85 },
  button: { backgroundColor: '#0059ff', paddingVertical: 15, borderRadius: 12, marginBottom: 15, alignItems: 'center', shadowColor: '#000', shadowOffset: { width: 0, height: 3 }, shadowOpacity: 0.3, shadowRadius: 4, elevation: 5 },
  buttonText: { color: '#fff', fontSize: 18, fontWeight: '600' },
  logoutButton: { backgroundColor: '#ff4d4d' },
  logoutText: { color: '#fff' }
});
