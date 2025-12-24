import Colors from '@/constants/colors';
import { useAuth } from '@/lib/auth-context';
import { supabase } from '@/lib/supabase';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, FlatList, ActivityIndicator, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { RefreshCw } from 'lucide-react-native';
import { LinearGradient } from 'expo-linear-gradient';

interface Booking {
  id: string;
  statut: 'en_attente' | 'accepte' | 'termine' | 'annule';
  date: string;
  heure: string;
  description: string;
  travailleurs: {
    nom: string;
    metier: string;
  };
}

export default function BookingsScreen() {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const [isRefreshing, setIsRefreshing] = useState(false);

  const handleRefresh = async () => {
    setIsRefreshing(true);
    try {
      await queryClient.invalidateQueries({ queryKey: ['bookings'] });
      console.log('[Refresh] Réservations rechargées');
    } finally {
      setIsRefreshing(false);
    }
  };

  const { data: bookings, isLoading } = useQuery({
    queryKey: ['bookings', user?.id],
    queryFn: async () => {
      const { data: clientData } = await supabase
        .from('clients')
        .select('id')
        .eq('user_id', user?.id)
        .single();

      if (!clientData) return [];

      const { data, error } = await supabase
        .from('services')
        .select(`
          *,
          travailleurs (nom, metier)
        `)
        .eq('client_id', clientData.id)
        .order('created_at', { ascending: false });

      if (error) throw error;
      return data as Booking[];
    },
    enabled: !!user,
  });

  useEffect(() => {
    if (!user) return;

    let channel: ReturnType<typeof supabase.channel> | null = null;

    const setupRealtimeSubscription = async () => {
      const { data: clientData } = await supabase
        .from('clients')
        .select('id')
        .eq('user_id', user.id)
        .single();

      if (!clientData) return;

      console.log('[Realtime] Setting up subscription for client:', clientData.id);

      channel = supabase
        .channel('client-bookings-changes')
        .on(
          'postgres_changes',
          {
            event: '*',
            schema: 'public',
            table: 'services',
            filter: `client_id=eq.${clientData.id}`,
          },
          (payload) => {
            console.log('[Realtime] Booking changed:', payload);
            queryClient.invalidateQueries({ queryKey: ['bookings'] });
          }
        )
        .subscribe((status) => {
          console.log('[Realtime] Subscription status:', status);
        });
    };

    setupRealtimeSubscription();

    return () => {
      if (channel) {
        console.log('[Realtime] Unsubscribing from client bookings');
        channel.unsubscribe();
      }
    };
  }, [user, queryClient]);

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'en_attente':
        return Colors.light.warning;
      case 'accepte':
        return Colors.light.success;
      case 'termine':
        return Colors.light.muted;
      case 'annule':
        return Colors.light.error;
      default:
        return Colors.light.muted;
    }
  };

  const getStatusLabel = (status: string) => {
    switch (status) {
      case 'en_attente':
        return 'En attente';
      case 'accepte':
        return 'Accepté';
      case 'termine':
        return 'Terminé';
      case 'annule':
        return 'Annulé';
      default:
        return status;
    }
  };

  const renderBooking = ({ item }: { item: Booking }) => (
    <TouchableOpacity style={styles.bookingCard}>
      <View style={styles.bookingHeader}>
        <View style={[styles.statusBadge, { backgroundColor: getStatusColor(item.statut) + '20' }]}>
          <Text style={[styles.statusText, { color: getStatusColor(item.statut) }]}>
            {getStatusLabel(item.statut)}
          </Text>
        </View>
        <Text style={styles.bookingDate}>
          {new Date(item.date).toLocaleDateString('fr-FR')} - {item.heure}
        </Text>
      </View>
      <Text style={styles.workerName}>{item.travailleurs?.nom}</Text>
      <Text style={styles.workerMetier}>{item.travailleurs?.metier}</Text>
      <Text style={styles.bookingDescription} numberOfLines={2}>
        {item.description}
      </Text>
    </TouchableOpacity>
  );

  if (isLoading) {
    return (
      <View style={styles.container}>
        <LinearGradient
          colors={[Colors.light.tint, '#3B82F6']}
          style={styles.headerGradient}
        />
        <SafeAreaView style={styles.safeArea} edges={['top']}>
          <View style={styles.headerContent}>
            <View style={styles.headerTextContainer}>
              <Text style={styles.headerTitle}>Mes réservations</Text>
            </View>
          </View>
        </SafeAreaView>
        <ActivityIndicator size="large" color={Colors.light.tint} style={styles.loader} />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <LinearGradient
        colors={[Colors.light.tint, '#3B82F6']}
        style={styles.headerGradient}
      />
      <SafeAreaView style={styles.safeArea} edges={['top']}>
        <View style={styles.headerContent}>
          <View style={styles.headerTextContainer}>
            <Text style={styles.headerTitle}>Mes réservations</Text>
            <Text style={styles.headerSubtitle}>{bookings?.length || 0} réservations</Text>
          </View>
          <TouchableOpacity
            style={[styles.refreshButton, isRefreshing && styles.refreshButtonActive]}
            onPress={handleRefresh}
            disabled={isRefreshing}
            activeOpacity={0.7}
          >
            <RefreshCw
              size={24}
              color="#FFFFFF"
              strokeWidth={2.5}
              style={[isRefreshing && styles.refreshIcon]}
            />
          </TouchableOpacity>
        </View>
      </SafeAreaView>

      <FlatList
        data={bookings}
        renderItem={renderBooking}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.list}
        ListEmptyComponent={
          <View style={styles.emptyState}>
            <Text style={styles.emptyStateText}>Aucune réservation</Text>
          </View>
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.light.background,
  },
  headerGradient: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: 160,
  },
  safeArea: {
    zIndex: 1,
  },
  headerContent: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 20,
  },
  headerTextContainer: {
    flex: 1,
  },
  headerTitle: {
    fontSize: 32,
    fontWeight: '800' as const,
    color: '#FFFFFF',
    marginBottom: 4,
  },
  headerSubtitle: {
    fontSize: 16,
    color: '#DBEAFE',
    fontWeight: '600' as const,
  },
  refreshButton: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: 'rgba(255, 255, 255, 0.25)',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  refreshButtonActive: {
    backgroundColor: 'rgba(255, 255, 255, 0.35)',
  },
  refreshIcon: {
    transform: [{ rotate: '360deg' }],
  },
  list: {
    padding: 20,
    gap: 12,
  },
  bookingCard: {
    backgroundColor: Colors.light.card,
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: Colors.light.border,
  },
  bookingHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  statusBadge: {
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 12,
  },
  statusText: {
    fontSize: 12,
    fontWeight: '600' as const,
  },
  bookingDate: {
    fontSize: 14,
    color: Colors.light.muted,
  },
  workerName: {
    fontSize: 18,
    fontWeight: '700' as const,
    color: Colors.light.text,
    marginBottom: 4,
  },
  workerMetier: {
    fontSize: 14,
    color: Colors.light.muted,
    marginBottom: 8,
  },
  bookingDescription: {
    fontSize: 14,
    color: Colors.light.text,
    lineHeight: 20,
  },
  loader: {
    marginTop: 40,
  },
  emptyState: {
    paddingVertical: 60,
    alignItems: 'center',
  },
  emptyStateText: {
    fontSize: 16,
    color: Colors.light.muted,
  },
});
