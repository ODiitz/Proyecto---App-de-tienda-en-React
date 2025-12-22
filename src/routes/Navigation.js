import React from "react";
import { NavigationContainer } from "@react-navigation/native";
import { createNativeStackNavigator } from "@react-navigation/native-stack";

import LoginScreen from "../screens/LoginScreen";
import RegistrarScreen from "../screens/RegistrarScreen";
import DetalleProducto from "../screens/DetalleProducto";
import EditUserScreen from "../screens/EditUserScreen";
import ChangePasswordScreen from "../screens/ChangePassword";
import AddProduct from "../screens/AddProductScreen";
import AddCategoryScreen from "../screens/AddCategoryScreen";
import AdminMenuScreen from "../screens/AdminMenuScreen";

import BottomTabs from "./BottomTabs";
import EditProductScreen from "../screens/EditProduct";
import HistorialComprasScreen from "../screens/HistorialComprasScreen";
import InventarioScreen from "../screens/InventarioScreen";
import WhishlistScreen from "../screens/WishlistScreen";

const Stack = createNativeStackNavigator();

export default function Navigation() {
  return (
    <NavigationContainer>
      <Stack.Navigator
        initialRouteName="Login"
        screenOptions={{ headerShown: false }}
      >
        <Stack.Screen name="Login" component={LoginScreen} />
        <Stack.Screen name="Registrar" component={RegistrarScreen} />
        <Stack.Screen name="MainTabs" component={BottomTabs} />
        <Stack.Screen name="DetalleProducto" component={DetalleProducto} />
        <Stack.Screen name="EditUserScreen" component={EditUserScreen} />
        <Stack.Screen name="ChangePassword" component={ChangePasswordScreen} />
        <Stack.Screen name="AddProduct" component={AddProduct}/>
        <Stack.Screen name="AddCategory" component={AddCategoryScreen}/>
        <Stack.Screen name="AdminMenu" component={AdminMenuScreen} />
        <Stack.Screen name="EditProduct" component={EditProductScreen}/>
        <Stack.Screen name="HistorialCompras" component={HistorialComprasScreen}/>
        <Stack.Screen name="Inventarios" component={InventarioScreen}/>
        <Stack.Screen name="Whislist" component={WhishlistScreen}/>
      </Stack.Navigator>
    </NavigationContainer>
  );
}
