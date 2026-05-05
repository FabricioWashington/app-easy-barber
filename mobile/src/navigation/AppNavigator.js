import React from 'react';
import { NavigationContainer, DefaultTheme } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createDrawerNavigator } from '@react-navigation/drawer';
import {
  View, Text, TouchableOpacity, StyleSheet, Linking, Platform,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';

import { useAuth } from '../hooks/useAuth';
import { useSubscription } from '../hooks/useSubscription';
import { colors } from '../theme/colors';

import WelcomeScreen from '../screens/WelcomeScreen';
import LoginScreen from '../screens/LoginScreen';
import RegisterScreen from '../screens/RegisterScreen';
import PaywallScreen from '../screens/PaywallScreen';
import AgendaScreen from '../screens/AgendaScreen';
import NovoAgendamentoScreen from '../screens/NovoAgendamentoScreen';
import ClientesScreen from '../screens/ClientesScreen';
import ConfiguracoesScreen from '../screens/ConfiguracoesScreen';
import PlaceholderScreen from '../screens/PlaceholderScreen';

const Stack = createNativeStackNavigator();
const Tab = createBottomTabNavigator();
const Drawer = createDrawerNavigator();

const navTheme = {
  ...DefaultTheme,
  colors: {
    ...DefaultTheme.colors,
    background: colors.background,
    card: colors.surface,
    border: colors.border,
    text: colors.text,
  },
};

const DRAWER_ITEMS = [
  { label: 'Meu link', screen: 'MeuLink', titulo: 'Meu Link' },
  { label: 'Clientes', screen: 'ClientesDrawer' },
  { label: 'Cancelados', screen: 'Cancelados', titulo: 'Cancelados' },
  { label: 'Minhas recorrências', screen: 'Recorrencias', titulo: 'Minhas Recorrências' },
  { label: 'Faturamento', screen: 'Faturamento', titulo: 'Faturamento' },
];

const DRAWER_ACTIONS = [
  { label: 'Ajuda p/ configurar', action: () => Linking.openURL('https://wa.me/5511999999999') },
  { label: 'Reportar erro', action: () => Linking.openURL('mailto:suporte@inbarber.com') },
  {
    label: 'Avaliar app',
    action: () => Linking.openURL(
      Platform.OS === 'ios'
        ? 'https://apps.apple.com/app/idXXXXXXXXX'
        : 'https://play.google.com/store/apps/details?id=com.inbarber'
    ),
  },
  { label: 'Configurações', screen: 'Configuracoes' },
];

function CustomDrawerContent() {
  const navigation = useNavigation();

  function navTo(screen, titulo) {
    navigation.closeDrawer();
    if (screen === 'ClientesDrawer') {
      navigation.navigate('App', { screen: 'Clientes' });
    } else {
      navigation.navigate(screen, titulo ? { titulo } : undefined);
    }
  }

  return (
    <View style={drawerStyles.container}>
      <Text style={drawerStyles.logo}>INBARBER</Text>
      <View style={drawerStyles.separator} />
      {DRAWER_ITEMS.map((item) => (
        <TouchableOpacity
          key={item.label}
          style={drawerStyles.item}
          onPress={() => navTo(item.screen, item.titulo)}
        >
          <Text style={drawerStyles.itemText}>{item.label}</Text>
        </TouchableOpacity>
      ))}
      <View style={drawerStyles.separator} />
      {DRAWER_ACTIONS.map((item) => (
        <TouchableOpacity
          key={item.label}
          style={drawerStyles.item}
          onPress={() => {
            if (item.action) {
              navigation.closeDrawer();
              item.action();
            } else {
              navTo(item.screen, item.titulo);
            }
          }}
        >
          <Text style={drawerStyles.itemText}>{item.label}</Text>
        </TouchableOpacity>
      ))}
    </View>
  );
}

const drawerStyles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.surface,
    paddingTop: 64,
    paddingHorizontal: 32,
  },
  logo: {
    fontSize: 28,
    fontWeight: '800',
    color: colors.primary,
    letterSpacing: 4,
    marginBottom: 32,
    textAlign: 'center',
  },
  separator: {
    height: 1,
    backgroundColor: colors.border,
    marginVertical: 16,
  },
  item: {
    paddingVertical: 14,
  },
  itemText: {
    fontSize: 16,
    color: colors.text,
    fontWeight: '400',
  },
});

function AppTabs() {
  return (
    <Tab.Navigator
      screenOptions={{
        headerShown: false,
        tabBarShowLabel: false,
        tabBarStyle: {
          backgroundColor: colors.surface,
          borderTopWidth: 1,
          borderTopColor: colors.border,
          height: 64,
          paddingBottom: 8,
        },
      }}
    >
      <Tab.Screen
        name="Agenda"
        component={AgendaScreen}
        options={{
          tabBarIcon: ({ focused }) => (
            <Ionicons
              name={focused ? 'calendar' : 'calendar-outline'}
              size={24}
              color={focused ? colors.primary : colors.textSubtle}
            />
          ),
        }}
      />
      <Tab.Screen
        name="NovoAgendamento"
        component={NovoAgendamentoScreen}
        options={{
          tabBarIcon: ({ focused }) => (
            <View style={{
              width: 46, height: 46, borderRadius: 23,
              backgroundColor: focused ? colors.primary : colors.surfaceElevated,
              borderWidth: 1,
              borderColor: focused ? colors.primary : colors.border,
              alignItems: 'center', justifyContent: 'center', marginBottom: 8,
            }}>
              <Ionicons name="add" size={24} color={focused ? colors.background : colors.textMuted} />
            </View>
          ),
        }}
      />
      <Tab.Screen
        name="Clientes"
        component={ClientesScreen}
        options={{
          tabBarIcon: ({ focused }) => (
            <Ionicons
              name={focused ? 'people' : 'people-outline'}
              size={24}
              color={focused ? colors.primary : colors.textSubtle}
            />
          ),
        }}
      />
    </Tab.Navigator>
  );
}

function AppDrawer() {
  return (
    <Drawer.Navigator
      drawerContent={() => <CustomDrawerContent />}
      screenOptions={{
        headerShown: false,
        drawerType: 'slide',
        drawerPosition: 'left',
        drawerStyle: { width: '75%' },
        overlayColor: 'rgba(0,0,0,0.6)',
        swipeEdgeWidth: 60,
      }}
    >
      <Drawer.Screen name="App" component={AppTabs} />
      <Drawer.Screen name="Configuracoes" component={ConfiguracoesScreen} />
      <Drawer.Screen name="MeuLink" component={PlaceholderScreen} initialParams={{ titulo: 'Meu Link' }} />
      <Drawer.Screen name="Cancelados" component={PlaceholderScreen} initialParams={{ titulo: 'Cancelados' }} />
      <Drawer.Screen name="Recorrencias" component={PlaceholderScreen} initialParams={{ titulo: 'Minhas Recorrências' }} />
      <Drawer.Screen name="Faturamento" component={PlaceholderScreen} initialParams={{ titulo: 'Faturamento' }} />
    </Drawer.Navigator>
  );
}

function AuthenticatedApp() {
  const { isBlocked, loading } = useSubscription();
  if (loading) return null;

  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      {isBlocked
        ? <Stack.Screen name="Paywall" component={PaywallScreen} />
        : <Stack.Screen name="Authenticated" component={AppDrawer} />
      }
    </Stack.Navigator>
  );
}

export default function AppNavigator() {
  const { user, loading } = useAuth();
  if (loading) return null;

  return (
    <NavigationContainer theme={navTheme}>
      <Stack.Navigator screenOptions={{ headerShown: false }}>
        {user ? (
          <Stack.Screen name="AuthenticatedRoot" component={AuthenticatedApp} />
        ) : (
          <>
            <Stack.Screen name="Welcome" component={WelcomeScreen} />
            <Stack.Screen name="Login" component={LoginScreen} />
            <Stack.Screen name="Register" component={RegisterScreen} />
          </>
        )}
      </Stack.Navigator>
    </NavigationContainer>
  );
}
