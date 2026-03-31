import React, { useEffect } from 'react';
import { View, Text, ActivityIndicator } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { BottomTabs } from './BottomTabs';
import { useStore } from '../store/useStore';
import { hasUserPin, isSetupComplete } from '../storage/settings';
import { useTheme } from '../theme/useTheme';
import { PinScreen } from '../screens/PinScreen';
import { SetupScreen } from '../screens/SetupScreen';

const Stack = createNativeStackNavigator();

export const AppNavigator = () => {
  const { colors } = useTheme();
  const { isPinSet, isUnlocked, businessSetupComplete, setPinStatus, setBusinessSetup } = useStore();
  const [loading, setLoading] = React.useState(true);

  useEffect(() => {
    const checkStatus = async () => {
      const pinSet = await hasUserPin();
      const setupComplete = await isSetupComplete();
      setPinStatus(pinSet);
      setBusinessSetup(setupComplete);
      setLoading(false);
    };
    checkStatus();
  }, []);

  if (loading) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: colors.background }}>
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    );
  }

  return (
    <NavigationContainer>
      <Stack.Navigator screenOptions={{ headerShown: false, contentStyle: { backgroundColor: colors.background } }}>
        {!isPinSet || !isUnlocked ? (
          <Stack.Screen name="PinLock" component={PinScreen} />
        ) : !businessSetupComplete ? (
          <Stack.Screen name="Setup" component={SetupScreen} />
        ) : (
          <Stack.Screen name="Main" component={BottomTabs} />
        )}
      </Stack.Navigator>
    </NavigationContainer>
  );
};
