import AsyncStorage from '@react-native-async-storage/async-storage';
import { Logger } from '$/utils/logger';

type JsonValue =
  | string
  | number
  | boolean
  | null
  | Record<string, unknown>
  | JsonValue[];

const cache = new Map<string, JsonValue>();

const hydrate = async () => {
  try {
    const keys = await AsyncStorage.getAllKeys();
    if (!keys.length) {
      return;
    }
    const entries = await AsyncStorage.getMany([...keys]);
    Object.entries(entries).forEach(([key, value]) => {
      if (value !== null) {
        try {
          cache.set(key, JSON.parse(value) as JsonValue);
        } catch {
          cache.set(key, value);
        }
      }
    });
  } catch (error) {
    Logger.error('AppStorage hydrate error', error);
  }
};

export const appStorageReady = hydrate();

const serialize = (value: JsonValue) => JSON.stringify(value);

const setItem = (key: string, data: JsonValue): Promise<void> => {
  cache.set(key, data);
  return AsyncStorage.setItem(key, serialize(data)).catch(err => {
    Logger.error('AppStorage setItem error', err);
  });
};

const getItem = (key: string): JsonValue | null => {
  return cache.has(key) ? (cache.get(key) ?? null) : null;
};

const getItemAsync = async (key: string): Promise<JsonValue | null> => {
  await appStorageReady;
  return getItem(key);
};

const removeItem = (key: string): Promise<void> => {
  cache.delete(key);
  return AsyncStorage.removeItem(key).catch(err => {
    Logger.error('AppStorage removeItem error', err);
  });
};

const AppStorage = {
  setItem,
  getItem,
  getItemAsync,
  removeItem,
};

export default AppStorage;
