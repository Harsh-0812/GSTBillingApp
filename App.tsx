import React, { useEffect, useState } from 'react';
import { View, Text, ActivityIndicator } from 'react-native';
import { AppNavigator } from './src/navigation/AppNavigator';
import { initDb } from './src/database/db';

export default function App() {
  const [dbReady, setDbReady] = useState(false);

  useEffect(() => {
    const setupDb = async () => {
      try {
        await initDb();
        setDbReady(true);
      } catch (e) {
        console.error("Critical: Could not load DB", e);
      }
    };
    setupDb();
  }, []);

  if (!dbReady) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#0F172A' }}>
        <ActivityIndicator size="large" color="#3B82F6" />
        <Text style={{ color: '#F8FAFC', marginTop: 16 }}>Initializing Database...</Text>
      </View>
    );
  }

  return <AppNavigator />;
}
