import Colors from '@/constants/colors';
import { useAuth } from '@/lib/auth-context';
import { supabase } from '@/lib/supabase';
import { useMutation, useQuery } from '@tanstack/react-query';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Calendar, Clock, FileText } from 'lucide-react-native';
import React, { useState } from 'react';
import { View, Text, StyleSheet, TextInput, TouchableOpacity, Alert, ScrollView, ActivityIndicator } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

export default function BookingScreen() {
  const { workerId } = useLocalSearchParams<{ workerId: string }>();
  const { user } = useAuth();
  const router = useRouter();

  const [date, setDate] = useState('');
  const [heure, setHeure] = useState('');
  const [description, setDescription] = useState('');

  const { data: worker, isLoading } = useQuery({
    queryKey: ['worker', workerId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('travailleurs')
        .select('*')
        .eq('id', workerId)
        .single();

      if (error) throw error;
      return data;
    },
  });

  const createBookingMutation = useMutation({
    mutationFn: async () => {
      const { data: clientData } = await supabase
        .from('clients')
        .select('id')
        .eq('user_id', user?.id)
        .single();

      if (!clientData) throw new Error('Client non trouvé');

      const { error } = await supabase.from('services').insert({
        client_id: clientData.id,
        travailleur_id: workerId,
        statut: 'en_attente',
        date,
        heure,
        description,
      });

      if (error) throw error;
    },
    onSuccess: () => {
      Alert.alert(
        'Succès',
        'Votre demande a été envoyée au travailleur',
        [
          {
            text: 'OK',
            onPress: () => router.replace('/(client)/(tabs)/bookings' as any),
          },
        ]
      );
    },
    onError: (error: any) => {
      Alert.alert('Erreur', error.message || 'Échec de la réservation');
    },
  });

  const handleSubmit = () => {
    if (!date || !heure || !description) {
      Alert.alert('Erreur', 'Veuillez remplir tous les champs');
      return;
    }

    createBookingMutation.mutate();
  };

  if (isLoading) {
    return (
      <SafeAreaView style={styles.container}>
        <ActivityIndicator size="large" color={Colors.light.tint} style={styles.loader} />
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container} edges={['bottom']}>
      <ScrollView style={styles.scrollView} contentContainerStyle={styles.content}>
        <View style={styles.workerCard}>
          <View style={styles.workerAvatar}>
            <Text style={styles.workerAvatarText}>{worker?.nom.charAt(0).toUpperCase()}</Text>
          </View>
          <Text style={styles.workerName}>{worker?.nom}</Text>
          <Text style={styles.workerMetier}>{worker?.metier}</Text>
          <Text style={styles.workerPrice}>{worker?.tarif} DH/heure</Text>
        </View>

        <Text style={styles.formTitle}>Détails de la réservation</Text>

        <View style={styles.form}>
          <View style={styles.inputContainer}>
            <Calendar size={20} color={Colors.light.muted} style={styles.inputIcon} />
            <TextInput
              style={styles.input}
              placeholder="Date (ex: 2025-01-15)"
              value={date}
              onChangeText={setDate}
              placeholderTextColor={Colors.light.muted}
            />
          </View>

          <View style={styles.inputContainer}>
            <Clock size={20} color={Colors.light.muted} style={styles.inputIcon} />
            <TextInput
              style={styles.input}
              placeholder="Heure (ex: 14:00)"
              value={heure}
              onChangeText={setHeure}
              placeholderTextColor={Colors.light.muted}
            />
          </View>

          <View style={styles.inputContainer}>
            <FileText size={20} color={Colors.light.muted} style={styles.inputIcon} />
            <TextInput
              style={[styles.input, styles.textArea]}
              placeholder="Description du service souhaité"
              value={description}
              onChangeText={setDescription}
              multiline
              numberOfLines={4}
              placeholderTextColor={Colors.light.muted}
            />
          </View>
        </View>

        <TouchableOpacity
          style={styles.submitButton}
          onPress={handleSubmit}
          disabled={createBookingMutation.isPending}
        >
          {createBookingMutation.isPending ? (
            <ActivityIndicator color="#FFFFFF" />
          ) : (
            <Text style={styles.submitButtonText}>Envoyer la demande</Text>
          )}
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
  workerCard: {
    backgroundColor: Colors.light.card,
    borderRadius: 16,
    padding: 24,
    alignItems: 'center',
    marginTop: 20,
    marginBottom: 32,
    borderWidth: 1,
    borderColor: Colors.light.border,
  },
  workerAvatar: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: Colors.light.tint,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
  },
  workerAvatarText: {
    fontSize: 32,
    fontWeight: '700' as const,
    color: '#FFFFFF',
  },
  workerName: {
    fontSize: 24,
    fontWeight: '700' as const,
    color: Colors.light.text,
    marginBottom: 4,
  },
  workerMetier: {
    fontSize: 16,
    color: Colors.light.muted,
    marginBottom: 8,
  },
  workerPrice: {
    fontSize: 18,
    fontWeight: '600' as const,
    color: Colors.light.tint,
  },
  formTitle: {
    fontSize: 20,
    fontWeight: '700' as const,
    color: Colors.light.text,
    marginBottom: 16,
  },
  form: {
    gap: 16,
    marginBottom: 24,
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.light.card,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: Colors.light.border,
    paddingHorizontal: 16,
  },
  inputIcon: {
    marginRight: 12,
  },
  input: {
    flex: 1,
    paddingVertical: 16,
    fontSize: 16,
    color: Colors.light.text,
  },
  textArea: {
    paddingTop: 16,
    paddingBottom: 16,
    minHeight: 120,
    textAlignVertical: 'top',
  },
  submitButton: {
    backgroundColor: Colors.light.tint,
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: 'center',
  },
  submitButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600' as const,
  },
  loader: {
    marginTop: 100,
  },
});
