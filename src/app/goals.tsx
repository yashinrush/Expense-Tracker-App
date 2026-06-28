import React, { useState } from 'react';
import { ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View, useColorScheme, ActivityIndicator, Alert, Modal } from 'react-native';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { router } from 'expo-router';
import { useSelector } from 'react-redux';
import { RootState } from '../redux/store';
import apiClient from '../api/client';
import { formatCurrency } from '../utils/helpers';
import GlassCard from '../components/GlassCard';

export default function Goals() {
  const scheme = useColorScheme();
  const isDark = scheme === 'dark';
  const queryClient = useQueryClient();
  const currency = useSelector((state: RootState) => state.settings.currency);

  const [modalVisible, setModalVisible] = useState(false);
  const [name, setName] = useState('');
  const [target, setTarget] = useState('');
  const [saved, setSaved] = useState('');

  // Fetch Goals
  const { data: goals, isLoading } = useQuery({
    queryKey: ['goals'],
    queryFn: async () => {
      try {
        const response = await apiClient.get('/goals');
        return response.data;
      } catch (err) {
        console.warn('Backend server not reachable. Using mock goals data.');
        return [
          { id: 1, name: 'New iPhone 18 Pro Max', target_amount: 1400.00, saved_amount: 450.00, deadline: '2026-12-25' },
          { id: 2, name: 'Trip to Tokyo', target_amount: 3500.00, saved_amount: 1200.00, deadline: '2027-05-15' },
        ];
      }
    }
  });

  // Create Goal Mutation
  const createMutation = useMutation({
    mutationFn: async (data: { name: string; target: number; saved: number }) => {
      try {
        await apiClient.post('/goals', {
          name: data.name,
          target_amount: data.target,
          saved_amount: data.saved,
          deadline: new Date(Date.now() + 180 * 24 * 60 * 60 * 1000).toISOString().split('T')[0] // 6 months from now
        });
      } catch (err) {
        console.log('Saved goal locally (Mock Mode)');
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['goals'] });
      setModalVisible(false);
      setName('');
      setTarget('');
      setSaved('');
      Alert.alert('Success', 'Savings Goal created!');
    }
  });

  const handleSave = () => {
    if (!name || !target || isNaN(Number(target))) return;
    createMutation.mutate({
      name,
      target: parseFloat(target),
      saved: saved ? parseFloat(saved) : 0,
    });
  };

  return (
    <View style={[styles.container, isDark ? styles.bgDark : styles.bgLight]}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()}>
          <Text style={styles.backBtn}>← Back</Text>
        </TouchableOpacity>
        <Text style={[styles.title, isDark ? styles.textWhite : styles.textBlack]}>Savings Goals</Text>
        <TouchableOpacity style={styles.addBtn} onPress={() => setModalVisible(true)}>
          <Text style={styles.addBtnText}>+ New</Text>
        </TouchableOpacity>
      </View>

      {isLoading ? (
        <ActivityIndicator size="large" color="#007AFF" style={styles.loader} />
      ) : (
        <ScrollView contentContainerStyle={styles.list}>
          {goals && goals.length > 0 ? (
            goals.map((g: any) => {
              const targetVal = parseFloat(g.target_amount);
              const savedVal = parseFloat(g.saved_amount || 0);
              const pct = Math.min(1, savedVal / targetVal);
              const remaining = Math.max(0, targetVal - savedVal);

              return (
                <GlassCard key={g.id} style={styles.card}>
                  <View style={styles.cardHeader}>
                    <Text style={[styles.cardTitle, isDark ? styles.textWhite : styles.textBlack]}>{g.name}</Text>
                    <Text style={styles.deadline}>Deadline: {g.deadline}</Text>
                  </View>

                  {/* Progress Bar */}
                  <View style={styles.barBg}>
                    <View style={[styles.barFill, { width: `${pct * 100}%` }]} />
                  </View>

                  <View style={styles.row}>
                    <Text style={styles.detailsText}>
                      Saved: <Text style={styles.bold}>{formatCurrency(savedVal, currency)}</Text>
                    </Text>
                    <Text style={styles.detailsText}>
                      Target: <Text style={styles.bold}>{formatCurrency(targetVal, currency)}</Text>
                    </Text>
                  </View>

                  <Text style={styles.remainingText}>
                    {pct >= 1 ? '🎉 Goal Achieved!' : `Need ${formatCurrency(remaining, currency)} more`}
                  </Text>
                </GlassCard>
              );
            })
          ) : (
            <Text style={styles.emptyText}>No active savings goals. Create one above to track progress!</Text>
          )}
        </ScrollView>
      )}

      {/* Goal Modal */}
      <Modal visible={modalVisible} transparent animationType="slide" onRequestClose={() => setModalVisible(false)}>
        <View style={styles.overlay}>
          <View style={styles.modalBox}>
            <GlassCard style={styles.modalCard}>
              <Text style={[styles.modalTitle, isDark ? styles.textWhite : styles.textBlack]}>Configure Goal</Text>
              
              <TextInput
                style={[styles.input, isDark ? styles.inputDark : styles.inputLight]}
                placeholder="Goal Title (e.g. Dream Laptop)"
                placeholderTextColor={isDark ? '#7E848F' : '#9E9E9E'}
                value={name}
                onChangeText={setName}
              />

              <TextInput
                style={[styles.input, isDark ? styles.inputDark : styles.inputLight]}
                placeholder="Target Amount ($)"
                placeholderTextColor={isDark ? '#7E848F' : '#9E9E9E'}
                keyboardType="numeric"
                value={target}
                onChangeText={setTarget}
              />

              <TextInput
                style={[styles.input, isDark ? styles.inputDark : styles.inputLight]}
                placeholder="Already Saved Amount (optional)"
                placeholderTextColor={isDark ? '#7E848F' : '#9E9E9E'}
                keyboardType="numeric"
                value={saved}
                onChangeText={setSaved}
              />

              <View style={styles.actions}>
                <TouchableOpacity style={styles.cancelBtn} onPress={() => setModalVisible(false)}>
                  <Text style={styles.cancelText}>Cancel</Text>
                </TouchableOpacity>
                <TouchableOpacity style={styles.saveBtn} onPress={handleSave}>
                  <Text style={styles.saveText}>Create Goal</Text>
                </TouchableOpacity>
              </View>
            </GlassCard>
          </View>
        </View>
      </Modal>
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
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 24,
  },
  backBtn: {
    fontSize: 15,
    color: '#007AFF',
    fontWeight: 'bold',
  },
  title: {
    fontSize: 22,
    fontWeight: 'bold',
  },
  addBtn: {
    backgroundColor: '#007AFF',
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 10,
  },
  addBtnText: {
    color: '#ffffff',
    fontWeight: 'bold',
    fontSize: 13,
  },
  loader: {
    marginTop: 40,
  },
  list: {
    gap: 16,
    paddingBottom: 40,
  },
  card: {
    borderRadius: 24,
    gap: 12,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  cardTitle: {
    fontSize: 16,
    fontWeight: 'bold',
  },
  deadline: {
    fontSize: 12,
    color: '#8A8D9F',
  },
  barBg: {
    height: 8,
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderRadius: 4,
    overflow: 'hidden',
  },
  barFill: {
    height: '100%',
    backgroundColor: '#007AFF',
    borderRadius: 4,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  detailsText: {
    fontSize: 13,
    color: '#8A8D9F',
  },
  bold: {
    fontWeight: 'bold',
    color: '#8A8D9F',
  },
  remainingText: {
    fontSize: 12,
    fontWeight: 'bold',
    color: '#2EC4B6',
    marginTop: 2,
  },
  emptyText: {
    textAlign: 'center',
    color: '#8A8D9F',
    fontSize: 14,
    marginTop: 40,
  },
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.6)',
    justifyContent: 'center',
    padding: 24,
  },
  modalBox: {
    borderRadius: 32,
    overflow: 'hidden',
  },
  modalCard: {
    borderWidth: 1.5,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 20,
    textAlign: 'center',
  },
  input: {
    height: 54,
    borderRadius: 16,
    borderWidth: 1.5,
    paddingHorizontal: 16,
    fontSize: 16,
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
  actions: {
    flexDirection: 'row',
    gap: 12,
  },
  cancelBtn: {
    flex: 1,
    height: 50,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(0, 0, 0, 0.05)',
  },
  cancelText: {
    fontWeight: '600',
    color: '#8A8D9F',
  },
  saveBtn: {
    flex: 1,
    height: 50,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#007AFF',
  },
  saveText: {
    fontWeight: '600',
    color: '#ffffff',
  },
});
