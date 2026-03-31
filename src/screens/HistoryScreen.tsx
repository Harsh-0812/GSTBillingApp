import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, Alert } from 'react-native';
import { useTheme } from '../theme/useTheme';
import { getInvoices, getInvoiceItems, Invoice } from '../database/invoiceApi';
import { printInvoice, shareInvoiceAsPDF } from '../utils/printService';
import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect } from '@react-navigation/native';

export const HistoryScreen = () => {
  const { colors } = useTheme();
  const [invoices, setInvoices] = useState<Invoice[]>([]);

  const loadData = async () => {
    try {
      const data = await getInvoices();
      setInvoices(data);
    } catch (e) { console.error(e) }
  };

  useFocusEffect(
    React.useCallback(() => {
      loadData();
    }, [])
  );

  const handlePrint = async (invoice: Invoice) => {
    try {
      const items = await getInvoiceItems(invoice.id!);
      await printInvoice(invoice, items);
    } catch (e) {
      Alert.alert('Error', 'Could not open printer screen');
    }
  };

  const handleShare = async (invoice: Invoice) => {
    try {
      const items = await getInvoiceItems(invoice.id!);
      await shareInvoiceAsPDF(invoice, items);
    } catch (e) {
      Alert.alert('Error', 'Could not generate PDF');
    }
  };

  const renderItem = ({ item }: { item: Invoice }) => (
    <View style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.border }]}>
      <View style={styles.cardHeader}>
        <Text style={[styles.invoiceName, { color: colors.text }]}>{item.invoiceNumber}</Text>
        <Text style={[styles.invoiceDate, { color: colors.textSecondary }]}>{new Date(item.date).toLocaleDateString()}</Text>
      </View>
      <Text style={[styles.customerName, { color: colors.textSecondary }]}>Cashier: {item.customerName}</Text>
      <View style={styles.cardFooter}>
        <Text style={[styles.total, { color: colors.primary }]}>₹{item.grandTotal.toFixed(2)}</Text>
        <View style={styles.actions}>
          <TouchableOpacity onPress={() => handleShare(item)} style={[styles.actionBtn, { backgroundColor: colors.surface, borderColor: colors.border }]}>
            <Ionicons name="share-outline" size={20} color={colors.primaryDark} />
          </TouchableOpacity>
          <TouchableOpacity onPress={() => handlePrint(item)} style={[styles.actionBtn, { backgroundColor: colors.primary }]}>
            <Ionicons name="print-outline" size={20} color="#FFF" />
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <Text style={[styles.title, { color: colors.text }]}>Invoice History</Text>
      <FlatList 
        data={invoices}
        keyExtractor={item => item.id!.toString()}
        renderItem={renderItem}
        contentContainerStyle={styles.list}
        ListEmptyComponent={<Text style={{ textAlign: 'center', color: colors.textSecondary, marginTop: 40 }}>No invoices generated yet.</Text>}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, paddingTop: 60 },
  title: { fontSize: 24, fontWeight: 'bold', paddingHorizontal: 20, marginBottom: 16 },
  list: { paddingHorizontal: 20, paddingBottom: 100 },
  card: { padding: 16, borderRadius: 12, borderWidth: 1, marginBottom: 12, elevation: 2 },
  cardHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  invoiceName: { fontSize: 16, fontWeight: 'bold' },
  invoiceDate: { fontSize: 14 },
  customerName: { fontSize: 14, marginTop: 4 },
  cardFooter: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 16 },
  total: { fontSize: 20, fontWeight: 'bold' },
  actions: { flexDirection: 'row', gap: 12 },
  actionBtn: { width: 44, height: 44, borderRadius: 22, justifyContent: 'center', alignItems: 'center', borderWidth: 1 }
});
