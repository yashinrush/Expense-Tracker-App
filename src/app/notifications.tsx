import React from 'react';
import { ScrollView, StyleSheet, Text, TouchableOpacity, View, useColorScheme, ActivityIndicator, Alert } from 'react-native';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { router } from 'expo-router';
import apiClient from '../api/client';
import GlassCard from '../components/GlassCard';

export default function Notifications() {
  const scheme = useColorScheme();
  const isDark = scheme === 'dark';
  const queryClient = useQueryClient();

  // Fetch notifications
  const { data: notifications, isLoading } = useQuery({
    queryKey: ['notifications'],
    queryFn: async () => {
      try {
        const response = await apiClient.get('/notifications');
        return response.data;
      } catch (err) {
        console.warn('Backend server not reachable. Displaying local notifications.');
        return [
          { id: 1, title: '🚨 Monthly Budget Warning', message: 'You have spent 83% of your Entertainment budget.', type: 'budget_exceeded', read: false, created_at: '2026-06-28 10:00' },
          { id: 2, title: '🔔 Bill Reminder due soon', message: 'Apartment Rent bill ($950) is due in 3 days.', type: 'bill_reminder', read: true, created_at: '2026-06-27 08:30' },
          { id: 3, title: '🎯 Savings Goal Check', message: 'Congratulations! You are halfway to achieving your Tokyo Trip goal!', type: 'goal_reached', read: true, created_at: '2026-06-26 15:45' },
        ];
      }
    }
  });

  // Mark read mutation
  const readMutation = useMutation({
    mutationFn: async (id: number) => {
      try {
        await apiClient.put(`/notifications/${id}/read`);
      } catch (err) {
        console.log(`Notification ${id} read locally (Mock Mode)`);
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['notifications'] });
    }
  });

  const handleMarkRead = (id: number) => {
    readMutation.mutate(id);
  };

  return (
    <View style={[styles.container, isDark ? styles.bgDark : styles.bgLight]}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()}>
          <Text style={styles.backBtn}>← Back</Text>
        </TouchableOpacity>
        <Text style={[styles.title, isDark ? styles.textWhite : styles.textBlack]}>Notifications</Text>
        <View style={{ width: 44 }} />
      </View>

      {isLoading ? (
        <ActivityIndicator size="large" color="#007AFF" style={styles.loader} />
      ) : (
        <ScrollView contentContainerStyle={styles.list}>
          {notifications && notifications.length > 0 ? (
            notifications.map((n: any) => (
              <TouchableOpacity key={n.id} onPress={() => handleMarkRead(n.id)} disabled={n.read}>
                <GlassCard style={[styles.card, !n.read ? styles.unreadCard : null]}>
                  <View style={styles.cardHeader}>
                    <Text style={[styles.cardTitle, isDark ? styles.textWhite : styles.textBlack, !n.read ? styles.boldText : null]}>
                      {n.title}
                    </Text>
                    {!n.read && <View style={styles.unreadDot} />}
                  </View>
                  <Text style={styles.message}>{n.message}</Text>
                  <Text style={styles.time}>{n.created_at}</Text>
                </GlassCard>
              </TouchableOpacity>
            ))
          ) : (
            <Text style={styles.emptyText}>No notifications found.</Text>
          )}
        </ScrollView>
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
  loader: {
    marginTop: 40,
  },
  list: {
    gap: 12,
    paddingBottom: 40,
  },
  card: {
    borderRadius: 20,
    gap: 6,
  },
  unreadCard: {
    borderColor: 'rgba(0, 122, 255, 0.25)',
    backgroundColor: 'rgba(0, 122, 255, 0.04)',
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  cardTitle: {
    fontSize: 15,
    fontWeight: '600',
  },
  boldText: {
    fontWeight: 'bold',
  },
  unreadDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#007AFF',
  },
  message: {
    fontSize: 13,
    color: '#8A8D9F',
    lineHeight: 18,
  },
  time: {
    fontSize: 11,
    color: '#8A8D9F',
    marginTop: 4,
  },
  emptyText: {
    textAlign: 'center',
    color: '#8A8D9F',
    fontSize: 14,
    marginTop: 40,
  },
});
