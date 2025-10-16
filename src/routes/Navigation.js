import React from "react";
import { NavigationContainer } from "@react-navigation/native";
import { createNativeStackNavigator } from "@react-navigation/native-stack";

import LoginScreen from "../screens/LoginScreen";
import HomeScreen from "../screens/HomeScreen";
import LacteosScreen from "../screens/DetalleProducto"; 
import DetalleProducto from "../screens/DetalleProducto";
import Carrito from "../screens/Carrito";
import RegistrarScreen from "../screens/RegistrarScreen";
import Perfil from "../screens/Perfil";

const Stack = createNativeStackNavigator();

export default function Navigation() {
  return (
    <NavigationContainer>
      <Stack.Navigator initialRouteName="Login" screenOptions={{ headerShown: false }}>
        <Stack.Screen name="Login" component={LoginScreen} />
        <Stack.Screen name="Home" component={HomeScreen} />
        <Stack.Screen name="DetalleProducto" component={DetalleProducto} />
        <Stack.Screen name="Carrito" component={Carrito}/>
        <Stack.Screen name="Registrar" component={RegistrarScreen}/>
        <Stack.Screen name="Perfil" component={Perfil}/>
      </Stack.Navigator>
    </NavigationContainer>
  );
}
