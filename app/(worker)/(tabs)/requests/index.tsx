import Colors from '@/constants/colors';
import { useAuth } from '@/lib/auth-context';
import { supabase } from '@/lib/supabase';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, ActivityIndicator, TouchableOpacity, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Check, X, Clock, Phone, MapPin, Calendar, RefreshCw } from 'lucide-react-native';
import { LinearGradient } from 'expo-linear-gradient';

interface Request {
  id: string;
  statut: 'en_attente' | 'accepte' | 'termine' | 'annule';
  date: string;
  heure: string;
  description: string;
  clients: {
    nom: string;
    telephone: string;
    adresse: string;
  };
}

export default function RequestsScreen() {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const [filter, setFilter] = useState<'en_attente' | 'accepte' | 'all'>('en_attente');
  const [isRefreshing, setIsRefreshing] = useState(false);

  const { data: requests, isLoading } = useQuery({
    queryKey: ['worker-requests', user?.id],
    queryFn: async () => {
      const { data: workerData } = await supabase
        .from('travailleurs')
        .select('id')
        .eq('user_id', user?.id)
        .single();

      if (!workerData) return [];

      const { data, error } = await supabase
        .from('services')
        .select(`
          *,
          clients (nom, telephone, adresse)
        `)
        .eq('travailleur_id', workerData.id)
        .order('created_at', { ascending: false });

      if (error) throw error;
      return data as Request[];
    },
    enabled: !!user,
  });

  useEffect(() => {
    if (!user) return;

    let channel: ReturnType<typeof supabase.channel> | null = null;

    const setupRealtimeSubscription = async () => {
      const { data: workerData } = await supabase
        .from('travailleurs')
        .select('id')
        .eq('user_id', user.id)
        .single();

      if (!workerData) return;

      console.log('[Realtime] Setting up subscription for worker:', workerData.id);

      channel = supabase
        .channel('worker-requests-changes')
        .on(
          'postgres_changes',
          {
            event: '*',
            schema: 'public',
            table: 'services',
            filter: `travailleur_id=eq.${workerData.id}`,
          },
          (payload) => {
            console.log('[Realtime] Service changed:', payload);
            queryClient.invalidateQueries({ queryKey: ['worker-requests'] });
          }
        )
        .subscribe((status) => {
          console.log('[Realtime] Subscription status:', status);
        });
    };

    setupRealtimeSubscription();

    return () => {
      if (channel) {
        console.log('[Realtime] Unsubscribing from worker requests');
        channel.unsubscribe();
      }
    };
  }, [user, queryClient]);

  const updateStatusMutation = useMutation({
    mutationFn: async ({ id, status }: { id: string; status: string }) => {
      const { error } = await supabase
        .from('services')
        .update({ statut: status })
        .eq('id', id);

      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['worker-requests'] });
    },
  });

  const handleAccept = (id: string) => {
    Alert.alert(
      'Accepter la demande',
      'Confirmez-vous l\'acceptation de cette demande ?',
      [
        { text: 'Annuler', style: 'cancel' },
        {
          text: 'Accepter',
          onPress: () => updateStatusMutation.mutate({ id, status: 'accepte' }),
        },
      ]
    );
  };

  const handleReject = (id: string) => {
    Alert.alert(
      'Refuser la demande',
      'Confirmez-vous le refus de cette demande ?',
      [
        { text: 'Annuler', style: 'cancel' },
        {
          text: 'Refuser',
          style: 'destructive',
          onPress: () => updateStatusMutation.mutate({ id, status: 'annule' }),
        },
      ]
    );
  };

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
        return 'Refusé';
      default:
        return status;
    }
  };

  const renderRequest = (item: Request) => (
    <View style={styles.requestCard}>
      <LinearGradient
        colors={['#FFFFFF', '#F8FAFC']}
        style={styles.requestCardGradient}
      >
        <View style={styles.requestHeader}>
          <View style={[styles.statusBadge, { backgroundColor: getStatusColor(item.statut) + '20' }]}>
            <Text style={[styles.statusText, { color: getStatusColor(item.statut) }]}>
              {getStatusLabel(item.statut)}
            </Text>
          </View>
        </View>

        <View style={styles.clientSection}>
          <LinearGradient
            colors={[Colors.light.tint, '#3B82F6']}
            style={styles.clientAvatar}
          >
            <Text style={styles.clientAvatarText}>{item.clients?.nom.charAt(0).toUpperCase()}</Text>
          </LinearGradient>
          <View style={styles.clientInfoSection}>
            <Text style={styles.clientName}>{item.clients?.nom}</Text>
            <View style={styles.clientDetail}>
              <Phone size={14} color={Colors.light.muted} />
              <Text style={styles.clientDetailText}>{item.clients?.telephone}</Text>
            </View>
            <View style={styles.clientDetail}>
              <MapPin size={14} color={Colors.light.muted} />
              <Text style={styles.clientDetailText} numberOfLines={1}>{item.clients?.adresse}</Text>
            </View>
          </View>
        </View>

        <View style={styles.appointmentInfo}>
          <View style={styles.appointmentItem}>
            <Calendar size={16} color={Colors.light.tint} />
            <Text style={styles.appointmentText}>
              {new Date(item.date).toLocaleDateString('fr-FR', { weekday: 'short', day: 'numeric', month: 'short' })}
            </Text>
          </View>
          <View style={styles.appointmentItem}>
            <Clock size={16} color={Colors.light.tint} />
            <Text style={styles.appointmentText}>{item.heure}</Text>
          </View>
        </View>

        <View style={styles.descriptionSection}>
          <Text style={styles.descriptionLabel}>Description</Text>
          <Text style={styles.requestDescription}>{item.description}</Text>
        </View>

        {item.statut === 'en_attente' && (
          <View style={styles.actions}>
            <TouchableOpacity
              style={[styles.actionButton, styles.rejectButton]}
              onPress={() => handleReject(item.id)}
              disabled={updateStatusMutation.isPending}
              activeOpacity={0.7}
            >
              <X size={20} color={Colors.light.error} strokeWidth={2.5} />
              <Text style={styles.rejectText}>Refuser</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.actionButton, styles.acceptButton]}
              onPress={() => handleAccept(item.id)}
              disabled={updateStatusMutation.isPending}
              activeOpacity={0.7}
            >
              <LinearGradient
                colors={[Colors.light.success, '#2ECC71']}
                style={styles.acceptButtonGradient}
              >
                <Check size={20} color="#FFFFFF" strokeWidth={2.5} />
                <Text style={styles.acceptText}>Accepter</Text>
              </LinearGradient>
            </TouchableOpacity>
          </View>
        )}
      </LinearGradient>
    </View>
  );

  const filteredRequests = requests?.filter(req => {
    if (filter === 'all') return true;
    return req.statut === filter;
  });

  const pendingCount = requests?.filter(r => r.statut === 'en_attente').length || 0;
  const acceptedCount = requests?.filter(r => r.statut === 'accepte').length || 0;

  const handleRefresh = async () => {
    setIsRefreshing(true);
    try {
      await queryClient.invalidateQueries({ queryKey: ['worker-requests'] });
      console.log('[Refresh] Demandes rechargées');
    } finally {
      setIsRefreshing(false);
    }
  };

  return (
    <View style={styles.container}>
      <LinearGradient
        colors={[Colors.light.success, '#2ECC71']}
        style={styles.headerGradient}
      />
      <SafeAreaView style={styles.safeArea} edges={['top']}>
        <View style={styles.headerContent}>
          <View style={styles.headerTextContainer}>
            <Text style={styles.headerTitle}>Mes demandes</Text>
            <Text style={styles.headerSubtitle}>{pendingCount} en attente</Text>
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

      <View style={styles.filterContainer}>
        <TouchableOpacity
          style={[styles.filterButton, filter === 'en_attente' && styles.filterButtonActive]}
          onPress={() => setFilter('en_attente')}
          activeOpacity={0.7}
        >
          <Text style={[styles.filterButtonText, filter === 'en_attente' && styles.filterButtonTextActive]}>
            En attente ({pendingCount})
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.filterButton, filter === 'accepte' && styles.filterButtonActive]}
          onPress={() => setFilter('accepte')}
          activeOpacity={0.7}
        >
          <Text style={[styles.filterButtonText, filter === 'accepte' && styles.filterButtonTextActive]}>
            Acceptées ({acceptedCount})
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.filterButton, filter === 'all' && styles.filterButtonActive]}
          onPress={() => setFilter('all')}
          activeOpacity={0.7}
        >
          <Text style={[styles.filterButtonText, filter === 'all' && styles.filterButtonTextActive]}>
            Toutes
          </Text>
        </TouchableOpacity>
      </View>

      {isLoading ? (
        <ActivityIndicator size="large" color={Colors.light.success} style={styles.loader} />
      ) : (
        <ScrollView 
          style={styles.scrollView}
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          {filteredRequests && filteredRequests.length > 0 ? (
            filteredRequests.map((item) => (
              <View key={item.id}>
                {renderRequest(item)}
              </View>
            ))
          ) : (
            <View style={styles.emptyState}>
              <Text style={styles.emptyStateText}>Aucune demande</Text>
              <Text style={styles.emptyStateSubtext}>Les nouvelles demandes apparaîtront ici</Text>
            </View>
          )}
        </ScrollView>
      )}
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
    height: 180,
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
  headerTitle: {
    fontSize: 32,
    fontWeight: '800' as const,
    color: '#FFFFFF',
    marginBottom: 4,
  },
  headerSubtitle: {
    fontSize: 16,
    color: '#E8F8F5',
    fontWeight: '600' as const,
  },
  filterContainer: {
    flexDirection: 'row',
    gap: 8,
    paddingHorizontal: 20,
    paddingVertical: 16,
  },
  filterButton: {
    flex: 1,
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderRadius: 12,
    backgroundColor: Colors.light.card,
    alignItems: 'center',
    borderWidth: 2,
    borderColor: 'transparent',
  },
  filterButtonActive: {
    backgroundColor: Colors.light.lightGreen,
    borderColor: Colors.light.success,
  },
  filterButtonText: {
    fontSize: 13,
    fontWeight: '600' as const,
    color: Colors.light.muted,
  },
  filterButtonTextActive: {
    color: Colors.light.success,
    fontWeight: '700' as const,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    padding: 20,
    gap: 16,
  },
  requestCard: {
    borderRadius: 20,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.08,
    shadowRadius: 12,
    elevation: 4,
    marginBottom: 16,
  },
  requestCardGradient: {
    padding: 20,
    borderWidth: 1,
    borderColor: Colors.light.border,
    borderRadius: 20,
  },
  requestHeader: {
    flexDirection: 'row',
    justifyContent: 'flex-start',
    alignItems: 'center',
    marginBottom: 16,
  },
  statusBadge: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
  },
  statusText: {
    fontSize: 13,
    fontWeight: '700' as const,
  },
  clientSection: {
    flexDirection: 'row',
    marginBottom: 16,
    alignItems: 'center',
  },
  clientAvatar: {
    width: 56,
    height: 56,
    borderRadius: 28,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
    shadowColor: Colors.light.tint,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 4,
  },
  clientAvatarText: {
    fontSize: 24,
    fontWeight: '800' as const,
    color: '#FFFFFF',
  },
  clientInfoSection: {
    flex: 1,
  },
  clientName: {
    fontSize: 20,
    fontWeight: '800' as const,
    color: Colors.light.text,
    marginBottom: 6,
  },
  clientDetail: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 4,
  },
  clientDetailText: {
    fontSize: 14,
    color: Colors.light.muted,
    fontWeight: '500' as const,
    flex: 1,
  },
  appointmentInfo: {
    flexDirection: 'row',
    gap: 16,
    marginBottom: 16,
    padding: 12,
    backgroundColor: Colors.light.lightBlue,
    borderRadius: 12,
  },
  appointmentItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  appointmentText: {
    fontSize: 14,
    fontWeight: '700' as const,
    color: Colors.light.tint,
  },
  descriptionSection: {
    marginBottom: 16,
  },
  descriptionLabel: {
    fontSize: 13,
    fontWeight: '700' as const,
    color: Colors.light.muted,
    marginBottom: 6,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  requestDescription: {
    fontSize: 15,
    color: Colors.light.text,
    lineHeight: 22,
  },
  actions: {
    flexDirection: 'row',
    gap: 12,
  },
  actionButton: {
    flex: 1,
    borderRadius: 14,
    overflow: 'hidden',
  },
  rejectButton: {
    backgroundColor: Colors.light.card,
    borderWidth: 2,
    borderColor: Colors.light.error,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 14,
  },
  acceptButton: {
    shadowColor: Colors.light.success,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 4,
  },
  acceptButtonGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 14,
  },
  rejectText: {
    fontSize: 15,
    fontWeight: '700' as const,
    color: Colors.light.error,
  },
  acceptText: {
    fontSize: 15,
    fontWeight: '700' as const,
    color: '#FFFFFF',
  },
  loader: {
    marginTop: 40,
  },
  emptyState: {
    paddingVertical: 60,
    alignItems: 'center',
  },
  emptyStateText: {
    fontSize: 18,
    fontWeight: '700' as const,
    color: Colors.light.text,
    marginBottom: 8,
  },
  emptyStateSubtext: {
    fontSize: 15,
    color: Colors.light.muted,
  },
});
