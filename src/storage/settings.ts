import AsyncStorage from '@react-native-async-storage/async-storage';

const APP_PIN_KEY = '@app_pin';
const APP_SETUP_MODE = '@app_setup_complete';

export const saveUserPin = async (pin: string): Promise<void> => {
  try {
    await AsyncStorage.setItem(APP_PIN_KEY, pin);
  } catch (e) {
    console.error('Failed to save the pin', e);
  }
};

export const getUserPin = async (): Promise<string | null> => {
  try {
    return await AsyncStorage.getItem(APP_PIN_KEY);
  } catch (e) {
    console.error('Failed to fetch the pin', e);
    return null;
  }
};

export const hasUserPin = async (): Promise<boolean> => {
  const pin = await getUserPin();
  return pin !== null && pin.length > 0;
};

export const setSetupComplete = async (status: boolean): Promise<void> => {
  try {
    await AsyncStorage.setItem(APP_SETUP_MODE, status ? 'true' : 'false');
  } catch (e) {
    console.error('Failed to save setup status', e);
  }
};

export const isSetupComplete = async (): Promise<boolean> => {
  try {
    const value = await AsyncStorage.getItem(APP_SETUP_MODE);
    return value === 'true';
  } catch (e) {
    console.error('Failed to fetch setup status', e);
    return false;
  }
};
