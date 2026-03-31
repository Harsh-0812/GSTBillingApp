import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, RefreshControl } from 'react-native';
import { useTheme } from '../theme/useTheme';
import { getDashboardStats } from '../database/invoiceApi';
import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect } from '@react-navigation/native';
import { getDb } from '../database/db';

export const DashboardScreen = () => {
  const { colors } = useTheme();
  const [stats, setStats] = useState({ todaySales: 0, monthlySales: 0, totalInvoices: 0 });
  const [businessName, setBusinessName] = useState('My Business');
  const [refreshing, setRefreshing] = useState(false);

  const loadData = async () => {
    try {
      const data = await getDashboardStats();
      setStats(data);
      
      const db = await getDb();
      const profile = await db.getFirstAsync<{businessName: string}>('SELECT businessName FROM BusinessProfile WHERE id = 1');
      if (profile?.businessName) setBusinessName(profile.businessName);
    } catch(e) { console.error(e) }
  };

  useFocusEffect(
    React.useCallback(() => {
      loadData();
    }, [])
  );

  const onRefresh = async () => {
    setRefreshing(true);
    await loadData();
    setRefreshing(false);
  };

  return (
    <ScrollView 
      style={[styles.container, { backgroundColor: colors.background }]}
      contentContainerStyle={styles.content}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
    >
      <View style={styles.header}>
        <Ionicons name="storefront" size={40} color={colors.primary} />
        <View style={styles.headerTextContainer}>
          <Text style={[styles.welcomeText, { color: colors.textSecondary }]}>Welcome back,</Text>
          <Text style={[styles.businessText, { color: colors.text }]}>{businessName}</Text>
        </View>
      </View>

      <View style={[styles.summaryCard, { backgroundColor: colors.primary }]}>
        <Text style={styles.summaryTitle}>Today's Sales</Text>
        <Text style={styles.summaryValue}>₹{stats.todaySales.toFixed(2)}</Text>
      </View>

      <View style={styles.statsGrid}>
        <View style={[styles.statBox, { backgroundColor: colors.surface, borderColor: colors.border }]}>
          <Ionicons name="stats-chart" size={28} color={colors.secondary} />
          <Text style={[styles.statLabel, { color: colors.textSecondary }]}>Monthly Sales</Text>
          <Text style={[styles.statNum, { color: colors.text }]}>₹{stats.monthlySales.toFixed(2)}</Text>
        </View>
        <View style={[styles.statBox, { backgroundColor: colors.surface, borderColor: colors.border }]}>
          <Ionicons name="document-text" size={28} color={colors.primaryDark} />
          <Text style={[styles.statLabel, { color: colors.textSecondary }]}>Total Invoices</Text>
          <Text style={[styles.statNum, { color: colors.text }]}>{stats.totalInvoices}</Text>
        </View>
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1 },
  content: { padding: 20, paddingTop: 60 },
  header: { flexDirection: 'row', alignItems: 'center', marginBottom: 30 },
  headerTextContainer: { marginLeft: 16 },
  welcomeText: { fontSize: 16 },
  businessText: { fontSize: 24, fontWeight: 'bold' },
  summaryCard: {
    padding: 24,
    borderRadius: 16,
    alignItems: 'center',
    marginBottom: 20,
    elevation: 4,
    shadowColor: '#3B82F6',
    shadowOpacity: 0.3,
    shadowOffset: { width: 0, height: 4 },
  },
  summaryTitle: { color: 'rgba(255,255,255,0.8)', fontSize: 16, marginBottom: 8 },
  summaryValue: { color: '#FFF', fontSize: 40, fontWeight: 'bold' },
  statsGrid: { flexDirection: 'row', justifyContent: 'space-between' },
  statBox: {
    width: '48%',
    padding: 20,
    borderRadius: 16,
    borderWidth: 1,
    alignItems: 'flex-start',
  },
  statLabel: { fontSize: 14, marginTop: 12, marginBottom: 4 },
  statNum: { fontSize: 22, fontWeight: 'bold' },
});
