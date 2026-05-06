import React, { useRef, useState, useCallback } from 'react';
import { NavigationContainer, DefaultTheme } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import {
  View, Text, TouchableOpacity, StyleSheet, Linking, Platform,
  Animated, Modal, Pressable, Dimensions,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';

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
import MeuLinkScreen from '../screens/MeuLinkScreen';
import ConfigurarLinkScreen from '../screens/ConfigurarLinkScreen';
import PlaceholderScreen from '../screens/PlaceholderScreen';
import ServicosScreen from '../screens/ServicosScreen';
import ProdutosScreen from '../screens/ProdutosScreen';
import ClientesBanidosScreen from '../screens/ClientesBanidosScreen';

const Stack = createNativeStackNavigator();
const Tab = createBottomTabNavigator();

const SCREEN_WIDTH = Dimensions.get('window').width;
const DRAWER_WIDTH = SCREEN_WIDTH * 0.75;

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
  { label: 'Meu link', screen: 'ConfigurarLink' },
  { label: 'Serviços', screen: 'Servicos' },
  { label: 'Produtos', screen: 'Produtos' },
  { label: 'Clientes', screen: 'ClientesTab' },
  { label: 'Clientes banidos', screen: 'ClientesBanidos' },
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
        ? 'https://apps.apple.com/app/id6745417523'
        : 'https://play.google.com/store/apps/details?id=com.inbarber'
    ),
  },
  { label: 'Configurações', screen: 'Configuracoes' },
];

export const DrawerContext = React.createContext({ openDrawer: () => {} });

function SideDrawer({ visible, onClose, onNavigate }) {
  const translateX = useRef(new Animated.Value(-DRAWER_WIDTH)).current;
  const overlayOpacity = useRef(new Animated.Value(0)).current;

  React.useEffect(() => {
    if (visible) {
      Animated.parallel([
        Animated.spring(translateX, { toValue: 0, useNativeDriver: true, bounciness: 0 }),
        Animated.timing(overlayOpacity, { toValue: 1, duration: 250, useNativeDriver: true }),
      ]).start();
    } else {
      Animated.parallel([
        Animated.timing(translateX, { toValue: -DRAWER_WIDTH, duration: 220, useNativeDriver: true }),
        Animated.timing(overlayOpacity, { toValue: 0, duration: 220, useNativeDriver: true }),
      ]).start();
    }
  }, [visible]);

  function handleNav(screen, titulo) {
    onClose();
    onNavigate(screen, titulo);
  }

  return (
    <Modal transparent visible={visible} animationType="none" onRequestClose={onClose}>
      <View style={styles.drawerRoot}>
        <Animated.View style={[styles.overlay, { opacity: overlayOpacity }]}>
          <Pressable style={StyleSheet.absoluteFill} onPress={onClose} />
        </Animated.View>
        <Animated.View style={[styles.drawer, { transform: [{ translateX }] }]}>
          <Text style={styles.drawerLogo}>EasyBarber</Text>
          <View style={styles.drawerSep} />
          {DRAWER_ITEMS.map((item) => (
            <TouchableOpacity
              key={item.label}
              style={styles.drawerItem}
              onPress={() => handleNav(item.screen, item.titulo)}
            >
              <Text style={styles.drawerItemText}>{item.label}</Text>
            </TouchableOpacity>
          ))}
          <View style={styles.drawerSep} />
          {DRAWER_ACTIONS.map((item) => (
            <TouchableOpacity
              key={item.label}
              style={styles.drawerItem}
              onPress={() => {
                if (item.action) {
                  onClose();
                  item.action();
                } else {
                  handleNav(item.screen, item.titulo);
                }
              }}
            >
              <Text style={styles.drawerItemText}>{item.label}</Text>
            </TouchableOpacity>
          ))}
        </Animated.View>
      </View>
    </Modal>
  );
}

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
        name="ClientesTab"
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

function AuthenticatedApp({ navigation }) {
  const { isBlocked, loading } = useSubscription();
  const [drawerOpen, setDrawerOpen] = useState(false);

  const openDrawer = useCallback(() => setDrawerOpen(true), []);

  function handleDrawerNavigate(screen, titulo) {
    if (screen === 'ClientesTab') {
      navigation.navigate('Main', { screen: 'ClientesTab' });
    } else {
      navigation.navigate(screen, titulo ? { titulo } : undefined);
    }
  }

  if (loading) return null;

  return (
    <DrawerContext.Provider value={{ openDrawer }}>
      <Stack.Navigator screenOptions={{ headerShown: false }}>
        {isBlocked ? (
          <Stack.Screen name="Paywall" component={PaywallScreen} />
        ) : (
          <>
            <Stack.Screen name="Main" component={AppTabs} />
            <Stack.Screen name="Configuracoes" component={ConfiguracoesScreen} />
            <Stack.Screen name="MeuLink" component={MeuLinkScreen} />
            <Stack.Screen name="ConfigurarLink" component={ConfigurarLinkScreen} />
            <Stack.Screen name="Servicos" component={ServicosScreen} />
            <Stack.Screen name="Produtos" component={ProdutosScreen} />
            <Stack.Screen name="ClientesBanidos" component={ClientesBanidosScreen} />
            <Stack.Screen name="Cancelados" component={PlaceholderScreen} initialParams={{ titulo: 'Cancelados' }} />
            <Stack.Screen name="Recorrencias" component={PlaceholderScreen} initialParams={{ titulo: 'Minhas Recorrências' }} />
            <Stack.Screen name="Faturamento" component={PlaceholderScreen} initialParams={{ titulo: 'Faturamento' }} />
          </>
        )}
      </Stack.Navigator>
      <SideDrawer
        visible={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        onNavigate={handleDrawerNavigate}
      />
    </DrawerContext.Provider>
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

const styles = StyleSheet.create({
  drawerRoot: { flex: 1, flexDirection: 'row' },
  overlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0,0,0,0.6)',
  },
  drawer: {
    width: DRAWER_WIDTH,
    height: '100%',
    backgroundColor: colors.surface,
    paddingTop: 64,
    paddingHorizontal: 32,
  },
  drawerLogo: {
    fontSize: 28,
    fontWeight: '800',
    color: colors.primary,
    letterSpacing: 4,
    marginBottom: 32,
    textAlign: 'center',
  },
  drawerSep: {
    height: 1,
    backgroundColor: colors.border,
    marginVertical: 16,
  },
  drawerItem: { paddingVertical: 14 },
  drawerItemText: { fontSize: 16, color: colors.text, fontWeight: '400' },
});
