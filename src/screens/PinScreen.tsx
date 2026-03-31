import React, { useState } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Modal, TextInput, Alert } from 'react-native';
import { useStore } from '../store/useStore';
import { saveUserPin, getUserPin } from '../storage/settings';
import { useTheme } from '../theme/useTheme';
import { getDb } from '../database/db';

export const PinScreen = () => {
  const { isPinSet, setPinStatus, setUnlocked } = useStore();
  const { colors } = useTheme();
  const [pin, setPin] = useState('');
  const [error, setError] = useState('');

  const [showForgotModal, setShowForgotModal] = useState(false);
  const [gstinInput, setGstinInput] = useState('');

  const handlePress = async (num: string) => {
    if (pin.length < 4) {
      const newPin = pin + num;
      setPin(newPin);
      
      if (newPin.length === 4) {
        if (!isPinSet) {
          // Creating new PIN
          await saveUserPin(newPin);
          setPinStatus(true);
          setUnlocked(true);
        } else {
          // Verifying existing PIN
          const savedPin = await getUserPin();
          if (newPin === savedPin) {
            setUnlocked(true);
          } else {
            setError('Incorrect PIN');
            setTimeout(() => {
              setPin('');
              setError('');
            }, 1000);
          }
        }
      }
    }
  };

  const handleDelete = () => {
    setPin(pin.slice(0, -1));
    setError('');
  };

  const handleForgotPin = async () => {
    if (!gstinInput) {
      Alert.alert("Error", "Please enter your GSTIN");
      return;
    }
    
    try {
      const db = await getDb();
      const profile = await db.getFirstAsync<{gstin: string}>('SELECT gstin FROM BusinessProfile WHERE id = 1');
      
      if (profile && profile.gstin.trim().toUpperCase() === gstinInput.trim().toUpperCase()) {
        await saveUserPin('');
        setPinStatus(false);
        setPin('');
        setShowForgotModal(false);
        setGstinInput('');
        Alert.alert("Success", "PIN has been reset. Please create a new PIN.");
      } else {
        Alert.alert("Failed", "The GSTIN entered does not match your business profile.");
      }
    } catch (e) {
      console.error(e);
      Alert.alert("Error", "Could not verify GSTIN.");
    }
  };

  const renderDot = (index: number) => {
    const isFilled = index < pin.length;
    return (
      <View
        key={index}
        style={[
          styles.dot,
          { 
            borderColor: colors.primary,
            backgroundColor: isFilled ? colors.primary : 'transparent' 
          }
        ]}
      />
    );
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <Text style={[styles.title, { color: colors.text }]}>
        {!isPinSet ? 'Create a 4-digit PIN' : 'Enter your PIN'}
      </Text>
      <Text style={[styles.subtitle, { color: colors.textSecondary }]}>
        {!isPinSet ? 'To secure your billing data' : 'To unlock the app'}
      </Text>

      <View style={styles.dotsContainer}>
        {[0, 1, 2, 3].map(renderDot)}
      </View>

      <Text style={[styles.error, { color: colors.danger, opacity: error ? 1 : 0 }]}>
        {error || 'M'}
      </Text>

      <View style={styles.keypad}>
        {['1', '2', '3', '4', '5', '6', '7', '8', '9'].map((num) => (
          <TouchableOpacity key={num} style={[styles.key, { backgroundColor: colors.surface }]} onPress={() => handlePress(num)}>
            <Text style={[styles.keyText, { color: colors.text }]}>{num}</Text>
          </TouchableOpacity>
        ))}
        <View style={styles.key} />
        <TouchableOpacity style={[styles.key, { backgroundColor: colors.surface }]} onPress={() => handlePress('0')}>
          <Text style={[styles.keyText, { color: colors.text }]}>0</Text>
        </TouchableOpacity>
        <TouchableOpacity style={[styles.key, { backgroundColor: colors.background }]} onPress={handleDelete}>
          <Text style={[styles.keyText, { color: colors.text }]}>⌫</Text>
        </TouchableOpacity>
      </View>

      {isPinSet && (
        <TouchableOpacity style={{ marginTop: 24, padding: 10 }} onPress={() => setShowForgotModal(true)}>
          <Text style={{ color: colors.primary, fontSize: 16, fontWeight: '600' }}>Forgot PIN?</Text>
        </TouchableOpacity>
      )}

      <Modal visible={showForgotModal} animationType="fade" transparent>
        <View style={styles.modalOverlay}>
          <View style={[styles.modalContent, { backgroundColor: colors.surface }]}>
            <Text style={[styles.modalTitle, { color: colors.text }]}>Reset PIN</Text>
            <Text style={{ color: colors.textSecondary, marginBottom: 16 }}>
              Enter your Business GSTIN to verify ownership and reset your PIN.
            </Text>
            
            <TextInput 
              style={[styles.input, { backgroundColor: colors.background, color: colors.text, borderColor: colors.border }]} 
              placeholder="Enter GSTIN"
              placeholderTextColor={colors.textSecondary}
              autoCapitalize="characters"
              value={gstinInput}
              onChangeText={setGstinInput}
            />
            
            <View style={{ flexDirection: 'row', gap: 12, marginTop: 24 }}>
              <TouchableOpacity style={[styles.modalBtn, { backgroundColor: colors.background, borderColor: colors.border, borderWidth: 1 }]} onPress={() => setShowForgotModal(false)}>
                <Text style={{ color: colors.textSecondary, fontWeight: 'bold' }}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity style={[styles.modalBtn, { backgroundColor: colors.primary }]} onPress={handleForgotPin}>
                <Text style={{ color: '#fff', fontWeight: 'bold' }}>Verify & Reset</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  title: { fontSize: 28, fontWeight: 'bold', marginBottom: 8 },
  subtitle: { fontSize: 16, marginBottom: 40 },
  dotsContainer: { flexDirection: 'row', gap: 16, marginBottom: 30 },
  dot: { width: 20, height: 20, borderRadius: 10, borderWidth: 2 },
  error: { fontSize: 16, marginBottom: 20 },
  keypad: { width: 280, flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: 16 },
  key: { width: 75, height: 75, borderRadius: 37.5, alignItems: 'center', justifyContent: 'center' },
  keyText: { fontSize: 28, fontWeight: '600' },
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'center', padding: 20 },
  modalContent: { borderRadius: 12, padding: 24, elevation: 5 },
  modalTitle: { fontSize: 20, fontWeight: 'bold', marginBottom: 8 },
  input: { borderWidth: 1, borderRadius: 8, padding: 12, fontSize: 16 },
  modalBtn: { flex: 1, padding: 14, borderRadius: 8, alignItems: 'center' }
});
