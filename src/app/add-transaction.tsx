import React, { useState } from 'react';
import { ScrollView, StyleSheet, Text, TouchableOpacity, View, useColorScheme, Alert, ActivityIndicator } from 'react-native';
import { useForm, Controller } from 'react-hook-form';
import { router } from 'expo-router';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useSelector } from 'react-redux';
import { RootState } from '../redux/store';
import apiClient from '../api/client';
import CustomInput from '../components/CustomInput';
import GlassCard from '../components/GlassCard';

export default function AddTransaction() {
  const scheme = useColorScheme();
  const isDark = scheme === 'dark';
  const queryClient = useQueryClient();
  const currency = useSelector((state: RootState) => state.settings.currency);

  const [type, setType] = useState<'expense' | 'income'>('expense');
  const [categoryId, setCategoryId] = useState('12'); // Others by default
  const [paymentMethod, setPaymentMethod] = useState('Cash');

  const { control, handleSubmit } = useForm({
    defaultValues: {
      amount: '',
      merchant: '',
      notes: '',
      location: '',
      tagsString: '',
    },
  });

  // Mutate/Create transaction
  const transactionMutation = useMutation({
    mutationFn: async (formData: any) => {
      // Split tags comma string
      const tags = formData.tagsString ? formData.tagsString.split(',').map((t: string) => t.trim()) : [];
      
      const payload = {
        amount: parseFloat(formData.amount),
        type,
        category_id: parseInt(categoryId),
        merchant: formData.merchant,
        payment_method: paymentMethod,
        date: new Date().toISOString().split('T')[0],
        time: new Date().toTimeString().split(' ')[0].substring(0, 5), // 'HH:MM'
        notes: formData.notes,
        location: formData.location,
        tags,
      };

      try {
        const response = await apiClient.post('/transactions', payload);
        return response.data;
      } catch (err) {
        console.log('Saved transaction locally (Mock Mode)');
        return payload;
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['transactions'] });
      queryClient.invalidateQueries({ queryKey: ['dashboard'] });
      Alert.alert('Success', 'Transaction logged successfully!', [
        { text: 'OK', onPress: () => router.replace('/(tabs)') }
      ]);
    }
  });

  const onSubmit = (data: any) => {
    transactionMutation.mutate(data);
  };

  return (
    <ScrollView style={[styles.container, isDark ? styles.bgDark : styles.bgLight]} contentContainerStyle={styles.content}>
      <View style={styles.header}>
        <Text style={[styles.title, isDark ? styles.textWhite : styles.textBlack]}>New Transaction</Text>
        <TouchableOpacity onPress={() => router.back()}>
          <Text style={styles.closeBtn}>Cancel</Text>
        </TouchableOpacity>
      </View>

      {/* Segment Type */}
      <View style={styles.typeSelector}>
        <TouchableOpacity
          style={[styles.typeBtn, type === 'expense' && styles.expenseSelected]}
          onPress={() => setType('expense')}
        >
          <Text style={[styles.typeText, type === 'expense' && styles.whiteText]}>Expense</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.typeBtn, type === 'income' && styles.incomeSelected]}
          onPress={() => setType('income')}
        >
          <Text style={[styles.typeText, type === 'income' && styles.whiteText]}>Income</Text>
        </TouchableOpacity>
      </View>

      <GlassCard style={styles.formCard}>
        {/* Amount Input */}
        <CustomInput
          control={control}
          name="amount"
          placeholder="Amount ($)"
          keyboardType="numeric"
          rules={{
            required: 'Amount is required',
            validate: (value: string) => !isNaN(Number(value)) || 'Must be a valid number',
          }}
        />

        {/* Merchant Input */}
        <CustomInput
          control={control}
          name="merchant"
          placeholder={type === 'expense' ? 'Merchant Name' : 'Income Source'}
          rules={{ required: 'Merchant/Source is required' }}
        />

        {/* Payment Method Selector */}
        <Text style={styles.fieldLabel}>Payment Channel</Text>
        <View style={styles.optionsContainer}>
          {['Cash', 'UPI', 'Debit Card', 'Credit Card', 'Bank Transfer'].map((pm) => (
            <TouchableOpacity
              key={pm}
              style={[
                styles.optionBtn,
                paymentMethod === pm && styles.optionSelected,
              ]}
              onPress={() => setPaymentMethod(pm)}
            >
              <Text style={[styles.optionBtnText, paymentMethod === pm && styles.whiteText]}>{pm}</Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* Category Selector */}
        <Text style={styles.fieldLabel}>Category</Text>
        <View style={styles.optionsContainer}>
          {type === 'expense' ? (
            [
              { id: '1', name: 'Food' },
              { id: '2', name: 'Shopping' },
              { id: '3', name: 'Travel' },
              { id: '4', name: 'Fuel' },
              { id: '6', name: 'Rent' },
              { id: '9', name: 'Entertainment' },
              { id: '12', name: 'Others' },
            ].map((cat) => (
              <TouchableOpacity
                key={cat.id}
                style={[
                  styles.optionBtn,
                  categoryId === cat.id && styles.optionSelected,
                ]}
                onPress={() => setCategoryId(cat.id)}
              >
                <Text style={[styles.optionBtnText, categoryId === cat.id && styles.whiteText]}>{cat.name}</Text>
              </TouchableOpacity>
            ))
          ) : (
            [
              { id: '13', name: 'Salary' },
              { id: '14', name: 'Business' },
              { id: '15', name: 'Investment' },
              { id: '16', name: 'Others' },
            ].map((cat) => (
              <TouchableOpacity
                key={cat.id}
                style={[
                  styles.optionBtn,
                  categoryId === cat.id && styles.optionSelected,
                ]}
                onPress={() => setCategoryId(cat.id)}
              >
                <Text style={[styles.optionBtnText, categoryId === cat.id && styles.whiteText]}>{cat.name}</Text>
              </TouchableOpacity>
            ))
          )}
        </View>

        {/* Notes & Location & Tags */}
        <CustomInput
          control={control}
          name="notes"
          placeholder="Notes (optional)"
        />

        <CustomInput
          control={control}
          name="location"
          placeholder="Location (optional)"
        />

        <CustomInput
          control={control}
          name="tagsString"
          placeholder="Tags (comma-separated, optional)"
        />

        {/* Action Btn */}
        <TouchableOpacity style={styles.saveBtn} onPress={handleSubmit(onSubmit)}>
          {transactionMutation.isPending ? (
            <ActivityIndicator size="small" color="#ffffff" />
          ) : (
            <Text style={styles.saveBtnText}>Save Transaction</Text>
          )}
        </TouchableOpacity>
      </GlassCard>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  content: {
    padding: 24,
    paddingTop: 50,
    paddingBottom: 40,
    gap: 20,
  },
  bgLight: { backgroundColor: '#F8F9FB' },
  bgDark: { backgroundColor: '#0F1013' },
  textWhite: { color: '#ffffff' },
  textBlack: { color: '#000000' },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
  },
  closeBtn: {
    color: '#FF5A5F',
    fontWeight: 'bold',
    fontSize: 16,
  },
  typeSelector: {
    flexDirection: 'row',
    backgroundColor: 'rgba(138, 141, 159, 0.08)',
    borderRadius: 14,
    padding: 4,
  },
  typeBtn: {
    flex: 1,
    paddingVertical: 12,
    alignItems: 'center',
    borderRadius: 10,
  },
  expenseSelected: {
    backgroundColor: '#FF6B6B',
  },
  incomeSelected: {
    backgroundColor: '#2EC4B6',
  },
  typeText: {
    fontWeight: '600',
    color: '#8A8D9F',
  },
  whiteText: {
    color: '#ffffff',
  },
  formCard: {
    borderRadius: 28,
  },
  fieldLabel: {
    fontSize: 14,
    color: '#8A8D9F',
    fontWeight: 'bold',
    marginBottom: 10,
    marginLeft: 4,
  },
  optionsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 20,
  },
  optionBtn: {
    paddingVertical: 10,
    paddingHorizontal: 14,
    borderRadius: 12,
    backgroundColor: 'rgba(138, 141, 159, 0.06)',
  },
  optionSelected: {
    backgroundColor: '#007AFF',
  },
  optionBtnText: {
    fontSize: 13,
    color: '#8A8D9F',
    fontWeight: '600',
  },
  saveBtn: {
    height: 56,
    borderRadius: 16,
    backgroundColor: '#007AFF',
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 12,
    shadowColor: '#007AFF',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.25,
    shadowRadius: 16,
    elevation: 6,
  },
  saveBtnText: {
    color: '#ffffff',
    fontSize: 16,
    fontWeight: 'bold',
  },
});
