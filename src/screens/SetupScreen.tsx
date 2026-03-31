import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, ScrollView } from 'react-native';
import { useStore } from '../store/useStore';
import { setSetupComplete } from '../storage/settings';
import { useTheme } from '../theme/useTheme';
import { getDb } from '../database/db';

export const SetupScreen = () => {
  const { setBusinessSetup } = useStore();
  const { colors } = useTheme();
  const [form, setForm] = useState({
    businessName: '',
    gstin: '',
    phone: '',
    address: ''
  });

  const handleSave = async () => {
    if (!form.businessName || !form.gstin) {
      alert('Business Name and GSTIN are required.');
      return;
    }
    
    try {
      const db = await getDb();
      await db.runAsync(
        'INSERT OR REPLACE INTO BusinessProfile (id, businessName, gstin, phone, address) VALUES (1, ?, ?, ?, ?)',
        [form.businessName, form.gstin, form.phone, form.address]
      );
      
      await setSetupComplete(true);
      setBusinessSetup(true);
    } catch (e) {
      console.error(e);
      alert('Failed to save profile');
    }
  };

  return (
    <ScrollView style={[styles.container, { backgroundColor: colors.background }]} contentContainerStyle={styles.content}>
      <Text style={[styles.title, { color: colors.text }]}>Business Setup</Text>
      <Text style={[styles.subtitle, { color: colors.textSecondary }]}>Enter details for your GST Invoices</Text>

      <View style={styles.form}>
        <Text style={[styles.label, { color: colors.text }]}>Business Name *</Text>
        <TextInput 
          style={[styles.input, { backgroundColor: colors.surface, color: colors.text, borderColor: colors.border }]} 
          placeholder="e.g. Acme Shoes"
          placeholderTextColor={colors.textSecondary}
          value={form.businessName}
          onChangeText={(text) => setForm({...form, businessName: text})}
        />

        <Text style={[styles.label, { color: colors.text }]}>GSTIN *</Text>
        <TextInput 
          style={[styles.input, { backgroundColor: colors.surface, color: colors.text, borderColor: colors.border }]} 
          placeholder="22AAAAA0000A1Z5"
          placeholderTextColor={colors.textSecondary}
          autoCapitalize="characters"
          value={form.gstin}
          onChangeText={(text) => setForm({...form, gstin: text})}
        />

        <Text style={[styles.label, { color: colors.text }]}>Phone Number</Text>
        <TextInput 
          style={[styles.input, { backgroundColor: colors.surface, color: colors.text, borderColor: colors.border }]} 
          placeholder="9876543210"
          placeholderTextColor={colors.textSecondary}
          keyboardType="phone-pad"
          value={form.phone}
          onChangeText={(text) => setForm({...form, phone: text})}
        />

        <Text style={[styles.label, { color: colors.text }]}>Address</Text>
        <TextInput 
          style={[styles.input, { backgroundColor: colors.surface, color: colors.text, borderColor: colors.border, height: 100 }]} 
          placeholder="Full Business Address"
          placeholderTextColor={colors.textSecondary}
          multiline
          textAlignVertical="top"
          value={form.address}
          onChangeText={(text) => setForm({...form, address: text})}
        />

        <TouchableOpacity style={[styles.button, { backgroundColor: colors.primary }]} onPress={handleSave}>
          <Text style={styles.buttonText}>Complete Setup</Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1 },
  content: { padding: 24, paddingTop: 60 },
  title: { fontSize: 28, fontWeight: 'bold' },
  subtitle: { fontSize: 16, marginTop: 8, marginBottom: 32 },
  form: { gap: 16 },
  label: { fontSize: 14, fontWeight: '600', marginBottom: -8, zIndex: 1 },
  input: {
    borderWidth: 1,
    borderRadius: 8,
    padding: 16,
    fontSize: 16,
  },
  button: {
    padding: 18,
    borderRadius: 8,
    alignItems: 'center',
    marginTop: 16,
  },
  buttonText: {
    color: '#FFF',
    fontSize: 16,
    fontWeight: 'bold',
  }
});
