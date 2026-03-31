import React, { useState, useEffect } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, ScrollView, Alert } from 'react-native';
import { useTheme } from '../theme/useTheme';
import { getDb } from '../database/db';
import { saveUserPin } from '../storage/settings';
import { Ionicons } from '@expo/vector-icons';

export const SettingsScreen = () => {
  const { colors } = useTheme();
  
  const [form, setForm] = useState({
    businessName: '',
    gstin: '',
    phone: '',
    address: ''
  });
  
  const [pinForm, setPinForm] = useState({
    newPin: '',
    confirmPin: ''
  });

  useEffect(() => {
    loadProfile();
  }, []);

  const loadProfile = async () => {
    try {
      const db = await getDb();
      const profile = await db.getFirstAsync<{businessName: string, gstin: string, address: string, phone: string}>('SELECT * FROM BusinessProfile WHERE id = 1');
      if (profile) {
        setForm({
          businessName: profile.businessName || '',
          gstin: profile.gstin || '',
          phone: profile.phone || '',
          address: profile.address || ''
        });
      }
    } catch (e) {
      console.error(e);
    }
  };

  const handleUpdateProfile = async () => {
    if (!form.businessName || !form.gstin) {
      Alert.alert('Error', 'Business Name and GSTIN are required.');
      return;
    }
    
    try {
      const db = await getDb();
      await db.runAsync(
        'UPDATE BusinessProfile SET businessName = ?, gstin = ?, phone = ?, address = ? WHERE id = 1',
        [form.businessName, form.gstin, form.phone, form.address]
      );
      Alert.alert('Success', 'Business Profile updated successfully.');
    } catch (e) {
      console.error(e);
      Alert.alert('Error', 'Failed to update profile');
    }
  };

  const handleChangePin = async () => {
    if (pinForm.newPin.length < 4) {
      Alert.alert('Error', 'PIN must be at least 4 digits');
      return;
    }
    if (pinForm.newPin !== pinForm.confirmPin) {
      Alert.alert('Error', 'PINs do not match');
      return;
    }
    
    try {
      await saveUserPin(pinForm.newPin);
      Alert.alert('Success', 'App PIN updated successfully.');
      setPinForm({ newPin: '', confirmPin: '' });
    } catch (e) {
      console.error(e);
      Alert.alert('Error', 'Failed to change PIN');
    }
  };

  return (
    <ScrollView style={[styles.container, { backgroundColor: colors.background }]} contentContainerStyle={styles.content}>
      
      <View style={[styles.section, { backgroundColor: colors.surface, borderColor: colors.border }]}>
        <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 16 }}>
          <Ionicons name="business" size={24} color={colors.primary} style={{ marginRight: 8 }} />
          <Text style={[styles.sectionTitle, { color: colors.text }]}>Business Profile</Text>
        </View>

        <Text style={[styles.label, { color: colors.textSecondary }]}>Business Name *</Text>
        <TextInput 
          style={[styles.input, { backgroundColor: colors.background, color: colors.text, borderColor: colors.border }]} 
          placeholder="e.g. Acme Shoes"
          placeholderTextColor={colors.textSecondary}
          value={form.businessName}
          onChangeText={(text) => setForm({...form, businessName: text})}
        />

        <Text style={[styles.label, { color: colors.textSecondary }]}>GSTIN *</Text>
        <TextInput 
          style={[styles.input, { backgroundColor: colors.background, color: colors.text, borderColor: colors.border }]} 
          placeholder="22AAAAA0000A1Z5"
          placeholderTextColor={colors.textSecondary}
          autoCapitalize="characters"
          value={form.gstin}
          onChangeText={(text) => setForm({...form, gstin: text})}
        />

        <Text style={[styles.label, { color: colors.textSecondary }]}>Phone Number</Text>
        <TextInput 
          style={[styles.input, { backgroundColor: colors.background, color: colors.text, borderColor: colors.border }]} 
          placeholder="9876543210"
          placeholderTextColor={colors.textSecondary}
          keyboardType="phone-pad"
          value={form.phone}
          onChangeText={(text) => setForm({...form, phone: text})}
        />

        <Text style={[styles.label, { color: colors.textSecondary }]}>Address</Text>
        <TextInput 
          style={[styles.input, { backgroundColor: colors.background, color: colors.text, borderColor: colors.border, height: 80 }]} 
          placeholder="Full Business Address"
          placeholderTextColor={colors.textSecondary}
          multiline
          textAlignVertical="top"
          value={form.address}
          onChangeText={(text) => setForm({...form, address: text})}
        />

        <TouchableOpacity style={[styles.button, { backgroundColor: colors.primary }]} onPress={handleUpdateProfile}>
          <Text style={styles.buttonText}>Update Profile</Text>
        </TouchableOpacity>
      </View>

      <View style={[styles.section, { backgroundColor: colors.surface, borderColor: colors.border, marginTop: 16 }]}>
        <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 16 }}>
          <Ionicons name="lock-closed" size={24} color={colors.primary} style={{ marginRight: 8 }} />
          <Text style={[styles.sectionTitle, { color: colors.text }]}>Change PIN</Text>
        </View>

        <Text style={[styles.label, { color: colors.textSecondary }]}>New PIN</Text>
        <TextInput 
          style={[styles.input, { backgroundColor: colors.background, color: colors.text, borderColor: colors.border }]} 
          placeholder="Enter 4-digit PIN"
          placeholderTextColor={colors.textSecondary}
          keyboardType="number-pad"
          secureTextEntry
          maxLength={4}
          value={pinForm.newPin}
          onChangeText={(text) => setPinForm({...pinForm, newPin: text})}
        />

        <Text style={[styles.label, { color: colors.textSecondary }]}>Confirm New PIN</Text>
        <TextInput 
          style={[styles.input, { backgroundColor: colors.background, color: colors.text, borderColor: colors.border }]} 
          placeholder="Re-enter new PIN"
          placeholderTextColor={colors.textSecondary}
          keyboardType="number-pad"
          secureTextEntry
          maxLength={4}
          value={pinForm.confirmPin}
          onChangeText={(text) => setPinForm({...pinForm, confirmPin: text})}
        />

        <TouchableOpacity style={[styles.button, { backgroundColor: colors.secondary }]} onPress={handleChangePin}>
          <Text style={styles.buttonText}>Change PIN</Text>
        </TouchableOpacity>
      </View>
      <View style={{ height: 40 }} />
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1 },
  content: { padding: 16 },
  section: {
    padding: 16,
    borderRadius: 12,
    borderWidth: 1,
  },
  sectionTitle: { fontSize: 20, fontWeight: 'bold' },
  label: { fontSize: 14, fontWeight: '600', marginBottom: 6, marginTop: 12 },
  input: {
    borderWidth: 1,
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
  },
  button: {
    padding: 16,
    borderRadius: 8,
    alignItems: 'center',
    marginTop: 20,
  },
  buttonText: {
    color: '#FFF',
    fontSize: 16,
    fontWeight: 'bold',
  }
});
