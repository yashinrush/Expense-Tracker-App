import React, { useState } from 'react';
import { Modal, StyleSheet, Text, TextInput, TouchableOpacity, View, useColorScheme } from 'react-native';
import GlassCard from './GlassCard';

interface QuickAddModalProps {
  visible: boolean;
  onClose: () => void;
  onSave: (data: { amount: number; merchant: string; type: 'income' | 'expense' }) => void;
}

export const QuickAddModal: React.FC<QuickAddModalProps> = ({ visible, onClose, onSave }) => {
  const scheme = useColorScheme();
  const isDark = scheme === 'dark';
  
  const [amount, setAmount] = useState('');
  const [merchant, setMerchant] = useState('');
  const [type, setType] = useState<'income' | 'expense'>('expense');

  const handleSave = () => {
    if (!amount || isNaN(Number(amount)) || !merchant) return;
    onSave({
      amount: parseFloat(amount),
      merchant,
      type,
    });
    setAmount('');
    setMerchant('');
    onClose();
  };

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <View style={styles.overlay}>
        <View style={styles.modalContainer}>
          <GlassCard style={styles.card}>
            <Text style={[styles.title, isDark ? styles.textDark : styles.textLight]}>Quick Transaction</Text>
            
            {/* Type Selector */}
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

            {/* Inputs */}
            <TextInput
              style={[styles.input, isDark ? styles.inputDark : styles.inputLight]}
              placeholder="Amount ($)"
              placeholderTextColor={isDark ? '#7E848F' : '#9E9E9E'}
              keyboardType="numeric"
              value={amount}
              onChangeText={setAmount}
            />

            <TextInput
              style={[styles.input, isDark ? styles.inputDark : styles.inputLight]}
              placeholder="Merchant / Source"
              placeholderTextColor={isDark ? '#7E848F' : '#9E9E9E'}
              value={merchant}
              onChangeText={setMerchant}
            />

            {/* Actions */}
            <View style={styles.actions}>
              <TouchableOpacity style={styles.cancelBtn} onPress={onClose}>
                <Text style={styles.cancelText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.saveBtn} onPress={handleSave}>
                <Text style={styles.saveText}>Save</Text>
              </TouchableOpacity>
            </View>
          </GlassCard>
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.6)',
    justifyContent: 'flex-end',
  },
  modalContainer: {
    padding: 16,
    paddingBottom: 40,
  },
  card: {
    borderRadius: 32,
    borderWidth: 1.5,
  },
  title: {
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 20,
    textAlign: 'center',
  },
  textLight: { color: '#000000' },
  textDark: { color: '#ffffff' },
  typeSelector: {
    flexDirection: 'row',
    backgroundColor: 'rgba(0, 0, 0, 0.05)',
    borderRadius: 12,
    padding: 4,
    marginBottom: 16,
  },
  typeBtn: {
    flex: 1,
    paddingVertical: 10,
    alignItems: 'center',
    borderRadius: 8,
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
    height: 52,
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
    height: 52,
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

export default QuickAddModal;
