import Colors from '@/constants/colors';
import { supabase } from '@/lib/supabase';
import { useQuery } from '@tanstack/react-query';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Phone, MapPin, DollarSign, Star, Calendar } from 'lucide-react-native';
import React from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, ActivityIndicator } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

interface Worker {
  id: string;
  nom: string;
  metier: string;
  description: string;
  tarif: number;
  telephone: string;
  adresse: string;
  note_moyenne: number;
  nombre_evaluations: number;
  photo_url: string | null;
}

export default function WorkerDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();

  const { data: worker, isLoading } = useQuery({
    queryKey: ['worker', id],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('travailleurs')
        .select('*')
        .eq('id', id)
        .single();

      if (error) throw error;
      return data as Worker;
    },
  });

  if (isLoading) {
    return (
      <SafeAreaView style={styles.container}>
        <ActivityIndicator size="large" color={Colors.light.tint} style={styles.loader} />
      </SafeAreaView>
    );
  }

  if (!worker) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.errorState}>
          <Text style={styles.errorText}>Travailleur non trouvé</Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container} edges={['bottom']}>
      <ScrollView style={styles.scrollView} contentContainerStyle={styles.content}>
        <View style={styles.header}>
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>{worker.nom.charAt(0).toUpperCase()}</Text>
          </View>
          <Text style={styles.name}>{worker.nom}</Text>
          <Text style={styles.metier}>{worker.metier}</Text>
          <View style={styles.rating}>
            <Star size={20} color={Colors.light.warning} fill={Colors.light.warning} />
            <Text style={styles.ratingText}>
              {worker.note_moyenne.toFixed(1)} ({worker.nombre_evaluations} avis)
            </Text>
          </View>
        </View>

        <View style={styles.priceCard}>
          <DollarSign size={24} color={Colors.light.tint} />
          <View style={styles.priceInfo}>
            <Text style={styles.priceAmount}>{worker.tarif} DH</Text>
            <Text style={styles.priceLabel}>par heure</Text>
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Description</Text>
          <Text style={styles.description}>{worker.description}</Text>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Informations de contact</Text>
          <View style={styles.infoCard}>
            <View style={styles.infoItem}>
              <Phone size={20} color={Colors.light.muted} />
              <Text style={styles.infoText}>{worker.telephone}</Text>
            </View>
            <View style={styles.infoItem}>
              <MapPin size={20} color={Colors.light.muted} />
              <Text style={styles.infoText}>{worker.adresse}</Text>
            </View>
          </View>
        </View>

        <TouchableOpacity
          style={styles.bookButton}
          onPress={() => router.push(`/(client)/(tabs)/(home)/booking/${worker.id}` as any)}
        >
          <Calendar size={20} color="#FFFFFF" />
          <Text style={styles.bookButtonText}>Réserver ce service</Text>
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.light.background,
  },
  scrollView: {
    flex: 1,
  },
  content: {
    paddingHorizontal: 20,
    paddingBottom: 40,
  },
  header: {
    alignItems: 'center',
    paddingVertical: 32,
  },
  avatar: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: Colors.light.tint,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
  },
  avatarText: {
    fontSize: 40,
    fontWeight: '700' as const,
    color: '#FFFFFF',
  },
  name: {
    fontSize: 28,
    fontWeight: '700' as const,
    color: Colors.light.text,
    marginBottom: 4,
  },
  metier: {
    fontSize: 18,
    color: Colors.light.muted,
    marginBottom: 12,
  },
  rating: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  ratingText: {
    fontSize: 16,
    fontWeight: '600' as const,
    color: Colors.light.text,
  },
  priceCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#EFF6FF',
    borderRadius: 16,
    padding: 20,
    marginBottom: 24,
    borderWidth: 1,
    borderColor: Colors.light.tint,
  },
  priceInfo: {
    marginLeft: 12,
  },
  priceAmount: {
    fontSize: 24,
    fontWeight: '700' as const,
    color: Colors.light.tint,
  },
  priceLabel: {
    fontSize: 14,
    color: Colors.light.muted,
  },
  section: {
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: '700' as const,
    color: Colors.light.text,
    marginBottom: 12,
  },
  description: {
    fontSize: 16,
    color: Colors.light.text,
    lineHeight: 24,
    backgroundColor: Colors.light.card,
    borderRadius: 12,
    padding: 16,
    borderWidth: 1,
    borderColor: Colors.light.border,
  },
  infoCard: {
    backgroundColor: Colors.light.card,
    borderRadius: 12,
    padding: 16,
    gap: 12,
    borderWidth: 1,
    borderColor: Colors.light.border,
  },
  infoItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  infoText: {
    fontSize: 16,
    color: Colors.light.text,
    flex: 1,
  },
  bookButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 12,
    backgroundColor: Colors.light.tint,
    paddingVertical: 16,
    borderRadius: 12,
    marginTop: 12,
  },
  bookButtonText: {
    fontSize: 16,
    fontWeight: '600' as const,
    color: '#FFFFFF',
  },
  loader: {
    marginTop: 100,
  },
  errorState: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  errorText: {
    fontSize: 16,
    color: Colors.light.muted,
  },
});
