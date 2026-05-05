import AsyncStorage from '@react-native-async-storage/async-storage';

const TOKEN_KEY = '@barber:token';
const USER_KEY = '@barber:user';

export const saveToken = (t) => AsyncStorage.setItem(TOKEN_KEY, t);
export const getToken = () => AsyncStorage.getItem(TOKEN_KEY);
export const saveUser = (u) => AsyncStorage.setItem(USER_KEY, JSON.stringify(u));
export const getUser = async () => {
  const raw = await AsyncStorage.getItem(USER_KEY);
  return raw ? JSON.parse(raw) : null;
};
export const clearAuth = () => AsyncStorage.multiRemove([TOKEN_KEY, USER_KEY]);
