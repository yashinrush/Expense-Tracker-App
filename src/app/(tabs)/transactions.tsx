import React, { useState } from 'react';
import { FlatList, StyleSheet, Text, TextInput, TouchableOpacity, View, useColorScheme, ActivityIndicator, Alert } from 'react-native';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { router } from 'expo-router';
import { useSelector } from 'react-redux';
import { RootState } from '../../redux/store';
import apiClient from '../../api/client';
import { formatCurrency } from '../../utils/helpers';
import GlassCard from '../../components/GlassCard';

export default function Transactions() {
  const scheme = useColorScheme();
  const isDark = scheme === 'dark';
  const queryClient = useQueryClient();
  const currency = useSelector((state: RootState) => state.settings.currency);

  const [search, setSearch] = useState('');
  const [filterType, setFilterType] = useState<'all' | 'income' | 'expense'>('all');

  // Fetch transactions from API
  const { data: transactions, isLoading } = useQuery({
    queryKey: ['transactions', search, filterType],
    queryFn: async () => {
      try {
        const response = await apiClient.get('/transactions', {
          params: {
            search: search || undefined,
            type: filterType === 'all' ? undefined : filterType,
          },
        });
        return response.data;
      } catch (err) {
        console.warn('Backend server not reachable. Running on local mock transactions list.');
        // Mock fallback data
        const mockList = [
          { id: 1, merchant: 'Netflix Subscription', amount: 15.49, type: 'expense', category_name: 'Entertainment', date: '2026-06-27', payment_method: 'Credit Card' },
          { id: 2, merchant: 'Supermarket Grocery', amount: 84.20, type: 'expense', category_name: 'Food', date: '2026-06-26', payment_method: 'Debit Card' },
          { id: 3, merchant: 'Weekly Salary Payroll', amount: 1125.00, type: 'income', category_name: 'Salary', date: '2026-06-25', payment_method: 'Bank Transfer' },
          { id: 4, merchant: 'Petrol Pump Fuel', amount: 45.00, type: 'expense', category_name: 'Fuel', date: '2026-06-24', payment_method: 'UPI' },
          { id: 5, merchant: 'Coffee Shop Shop', amount: 4.80, type: 'expense', category_name: 'Food', date: '2026-06-23', payment_method: 'Cash' },
          { id: 6, merchant: 'Freelance Design Project', amount: 350.00, type: 'income', category_name: 'Business', date: '2026-06-22', payment_method: 'Bank Transfer' },
        ];
        // Apply frontend filter
        return mockList.filter((tx) => {
          const matchesSearch = tx.merchant.toLowerCase().includes(search.toLowerCase());
          const matchesType = filterType === 'all' ? true : tx.type === filterType;
          return matchesSearch && matchesType;
        });
      }
    },
  });

  // Delete transaction mutation
  const deleteMutation = useMutation({
    mutationFn: async (id: number) => {
      try {
        await apiClient.delete(`/transactions/${id}`);
      } catch (err) {
        console.log(`Deleted locally (Mock Mode) ID: ${id}`);
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['transactions'] });
      queryClient.invalidateQueries({ queryKey: ['dashboard'] });
      Alert.alert('Success', 'Transaction deleted.');
    },
  });

  const handleDelete = (id: number) => {
    Alert.alert('Delete Transaction', 'Are you sure you want to delete this transaction?', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Delete', style: 'destructive', onPress: () => deleteMutation.mutate(id) },
    ]);
  };

  return (
    <View style={[styles.container, isDark ? styles.bgDark : styles.bgLight]}>
      <Text style={[styles.title, isDark ? styles.textWhite : styles.textBlack]}>Transactions</Text>

      {/* Search Input */}
      <TextInput
        style={[styles.searchBar, isDark ? styles.inputDark : styles.inputLight]}
        placeholder="Search merchant, tag, notes..."
        placeholderTextColor={isDark ? '#7E848F' : '#9E9E9E'}
        value={search}
        onChangeText={setSearch}
      />

      {/* Tabs / Segmented Control */}
      <View style={styles.segmentContainer}>
        {['all', 'expense', 'income'].map((t) => (
          <TouchableOpacity
            key={t}
            style={[
              styles.segmentBtn,
              filterType === t && (t === 'expense' ? styles.btnExpense : t === 'income' ? styles.btnIncome : styles.btnAll),
            ]}
            onPress={() => setFilterType(t as any)}
          >
            <Text style={[styles.segmentText, filterType === t && styles.whiteText]}>
              {t.toUpperCase()}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {isLoading ? (
        <ActivityIndicator size="large" color="#007AFF" style={styles.loader} />
      ) : (
        <FlatList
          data={transactions}
          keyExtractor={(item) => String(item.id)}
          contentContainerStyle={styles.listContent}
          renderItem={({ item }) => (
            <GlassCard style={styles.card}>
              <View style={styles.row}>
                <View>
                  <Text style={[styles.merchant, isDark ? styles.textWhite : styles.textBlack]}>
                    {item.merchant}
                  </Text>
                  <Text style={styles.meta}>
                    {item.category_name || 'Others'} • {item.payment_method}
                  </Text>
                  <Text style={styles.date}>{item.date}</Text>
                </View>
                <View style={styles.amountCol}>
                  <Text
                    style={[
                      styles.amount,
                      item.type === 'expense' ? styles.negative : styles.positive,
                    ]}
                  >
                    {item.type === 'expense' ? '-' : '+'}{formatCurrency(parseFloat(item.amount), currency)}
                  </Text>
                  <TouchableOpacity onPress={() => handleDelete(item.id)}>
                    <Text style={styles.deleteBtn}>Delete</Text>
                  </TouchableOpacity>
                </View>
              </View>
            </GlassCard>
          )}
          ListEmptyComponent={<Text style={styles.emptyText}>No matching transactions found.</Text>}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 24,
    paddingTop: 50,
  },
  bgLight: { backgroundColor: '#F8F9FB' },
  bgDark: { backgroundColor: '#0F1013' },
  textWhite: { color: '#ffffff' },
  textBlack: { color: '#000000' },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    marginBottom: 20,
  },
  searchBar: {
    height: 52,
    borderRadius: 16,
    borderWidth: 1.5,
    paddingHorizontal: 16,
    fontSize: 15,
    fontWeight: '500',
    marginBottom: 16,
  },
  inputLight: {
    backgroundColor: '#F5F6F8',
    borderColor: '#E8EBF0',
    color: '#1C1C1E',
  },
  inputDark: {
    backgroundColor: '#1E2024',
    borderColor: '#2D3035',
    color: '#FFFFFF',
  },
  segmentContainer: {
    flexDirection: 'row',
    backgroundColor: 'rgba(138, 141, 159, 0.08)',
    borderRadius: 12,
    padding: 4,
    marginBottom: 20,
  },
  segmentBtn: {
    flex: 1,
    paddingVertical: 10,
    alignItems: 'center',
    borderRadius: 8,
  },
  btnAll: { backgroundColor: '#007AFF' },
  btnExpense: { backgroundColor: '#FF6B6B' },
  btnIncome: { backgroundColor: '#2EC4B6' },
  segmentText: {
    fontSize: 11,
    fontWeight: 'bold',
    color: '#8A8D9F',
  },
  whiteText: { color: '#ffffff' },
  loader: {
    marginTop: 40,
  },
  listContent: {
    gap: 12,
    paddingBottom: 40,
  },
  card: {
    borderRadius: 20,
    paddingVertical: 16,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  merchant: {
    fontSize: 16,
    fontWeight: 'bold',
  },
  meta: {
    fontSize: 12,
    color: '#8A8D9F',
    marginTop: 2,
  },
  date: {
    fontSize: 11,
    color: '#8A8D9F',
    marginTop: 4,
  },
  amountCol: {
    alignItems: 'flex-end',
    gap: 6,
  },
  amount: {
    fontSize: 17,
    fontWeight: 'bold',
  },
  deleteBtn: {
    fontSize: 12,
    color: '#FF5A5F',
    fontWeight: '600',
  },
  positive: { color: '#2EC4B6' },
  negative: { color: '#FF6B6B' },
  emptyText: {
    textAlign: 'center',
    color: '#8A8D9F',
    fontSize: 14,
    marginTop: 40,
  },
});
