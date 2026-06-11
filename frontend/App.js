import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { Ionicons } from '@expo/vector-icons';
import { StatusBar } from 'expo-status-bar';

import CarsScreen from './screens/cars/CarsScreen';
import CarDetailScreen from './screens/cars/CarDetailScreen';
import AddEditCarScreen from './screens/cars/AddEditCarScreen';
import LogDriveScreen from './screens/cars/LogDriveScreen';
import UsersScreen from './screens/users/UsersScreen';
import UserDetailScreen from './screens/users/UserDetailScreen';
import AddEditUserScreen from './screens/users/AddEditUserScreen';

const Tab = createBottomTabNavigator();
const CarsStack = createNativeStackNavigator();
const UsersStack = createNativeStackNavigator();

function CarsNavigator() {
  return (
    <CarsStack.Navigator
      screenOptions={{
        headerTintColor: '#1a73e8',
        headerTitleStyle: { fontWeight: '700' },
        headerBackTitle: '',
      }}
    >
      <CarsStack.Screen name="CarsList" component={CarsScreen} options={{ title: 'Cars' }} />
      <CarsStack.Screen name="CarDetail" component={CarDetailScreen} options={{ title: '' }} />
      <CarsStack.Screen name="AddEditCar" component={AddEditCarScreen} options={{ title: 'Add Car' }} />
      <CarsStack.Screen name="LogDrive" component={LogDriveScreen} options={{ title: 'Log Drive' }} />
    </CarsStack.Navigator>
  );
}

function UsersNavigator() {
  return (
    <UsersStack.Navigator
      screenOptions={{
        headerTintColor: '#1a73e8',
        headerTitleStyle: { fontWeight: '700' },
        headerBackTitle: '',
      }}
    >
      <UsersStack.Screen name="UsersList" component={UsersScreen} options={{ title: 'Users' }} />
      <UsersStack.Screen name="UserDetail" component={UserDetailScreen} options={{ title: '' }} />
      <UsersStack.Screen name="AddEditUser" component={AddEditUserScreen} options={{ title: 'Add User' }} />
    </UsersStack.Navigator>
  );
}

export default function App() {
  return (
    <NavigationContainer>
      <StatusBar style="dark" />
      <Tab.Navigator
        screenOptions={({ route }) => ({
          headerShown: false,
          tabBarIcon: ({ color, size }) => {
            const icons = { Cars: 'car', Users: 'people' };
            return <Ionicons name={icons[route.name]} size={size} color={color} />;
          },
          tabBarActiveTintColor: '#1a73e8',
          tabBarInactiveTintColor: '#80868b',
          tabBarStyle: {
            borderTopColor: '#f0f0f0',
            backgroundColor: '#fff',
            elevation: 8,
            shadowColor: '#000',
            shadowOpacity: 0.08,
            shadowRadius: 8,
          },
          tabBarLabelStyle: { fontWeight: '600', fontSize: 11 },
        })}
      >
        <Tab.Screen name="Cars" component={CarsNavigator} />
        <Tab.Screen name="Users" component={UsersNavigator} />
      </Tab.Navigator>
    </NavigationContainer>
  );
}
