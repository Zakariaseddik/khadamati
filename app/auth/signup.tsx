import { useAuth } from '@/lib/auth-context';
import Colors from '@/constants/colors';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Mail, Lock, User, Phone, MapPin, Briefcase, FileText, DollarSign } from 'lucide-react-native';
import React, { useState } from 'react';
import { View, Text, StyleSheet, TextInput, TouchableOpacity, Alert, ActivityIndicator, ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

export default function SignUpScreen() {
  const { type } = useLocalSearchParams<{ type: 'client' | 'travailleur' }>();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [nom, setNom] = useState('');
  const [telephone, setTelephone] = useState('');
  const [adresse, setAdresse] = useState('');
  const [metier, setMetier] = useState('');
  const [description, setDescription] = useState('');
  const [tarif, setTarif] = useState('');
  const [loading, setLoading] = useState(false);
  const { signUp } = useAuth();
  const router = useRouter();

  const handleSignUp = async () => {
    if (!email || !password || !nom || !telephone || !adresse) {
      Alert.alert('Erreur', 'Veuillez remplir tous les champs obligatoires');
      return;
    }

    if (type === 'travailleur' && (!metier || !description || !tarif)) {
      Alert.alert('Erreur', 'Veuillez remplir tous les champs professionnels');
      return;
    }

    setLoading(true);
    try {
      const userData = {
        nom,
        telephone,
        adresse,
        ...(type === 'travailleur' && {
          metier,
          description,
          tarif: parseFloat(tarif),
          photo_url: null,
        }),
      };
      await signUp(email, password, type, userData);
    } catch (error: any) {
      Alert.alert('Erreur', error.message || 'Échec de l&apos;inscription');
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView style={styles.scrollView} contentContainerStyle={styles.scrollContent}>
        <View style={styles.header}>
          <Text style={styles.title}>
            {type === 'client' ? 'Inscription Client' : 'Inscription Travailleur'}
          </Text>
          <Text style={styles.subtitle}>
            {type === 'client' 
              ? 'Créez votre compte pour réserver des services' 
              : 'Rejoignez notre réseau de professionnels'}
          </Text>
        </View>

        <View style={styles.form}>
          <View style={styles.inputContainer}>
            <User size={20} color={Colors.light.muted} style={styles.inputIcon} />
            <TextInput
              style={styles.input}
              placeholder="Nom complet"
              value={nom}
              onChangeText={setNom}
              placeholderTextColor={Colors.light.muted}
            />
          </View>

          <View style={styles.inputContainer}>
            <Mail size={20} color={Colors.light.muted} style={styles.inputIcon} />
            <TextInput
              style={styles.input}
              placeholder="Email"
              value={email}
              onChangeText={setEmail}
              keyboardType="email-address"
              autoCapitalize="none"
              placeholderTextColor={Colors.light.muted}
            />
          </View>

          <View style={styles.inputContainer}>
            <Lock size={20} color={Colors.light.muted} style={styles.inputIcon} />
            <TextInput
              style={styles.input}
              placeholder="Mot de passe"
              value={password}
              onChangeText={setPassword}
              secureTextEntry
              placeholderTextColor={Colors.light.muted}
            />
          </View>

          <View style={styles.inputContainer}>
            <Phone size={20} color={Colors.light.muted} style={styles.inputIcon} />
            <TextInput
              style={styles.input}
              placeholder="Téléphone"
              value={telephone}
              onChangeText={setTelephone}
              keyboardType="phone-pad"
              placeholderTextColor={Colors.light.muted}
            />
          </View>

          <View style={styles.inputContainer}>
            <MapPin size={20} color={Colors.light.muted} style={styles.inputIcon} />
            <TextInput
              style={styles.input}
              placeholder="Adresse"
              value={adresse}
              onChangeText={setAdresse}
              placeholderTextColor={Colors.light.muted}
            />
          </View>

          {type === 'travailleur' && (
            <>
              <View style={styles.inputContainer}>
                <Briefcase size={20} color={Colors.light.muted} style={styles.inputIcon} />
                <TextInput
                  style={styles.input}
                  placeholder="Métier (ex: Plombier)"
                  value={metier}
                  onChangeText={setMetier}
                  placeholderTextColor={Colors.light.muted}
                />
              </View>

              <View style={styles.inputContainer}>
                <FileText size={20} color={Colors.light.muted} style={styles.inputIcon} />
                <TextInput
                  style={[styles.input, styles.textArea]}
                  placeholder="Description de vos services"
                  value={description}
                  onChangeText={setDescription}
                  multiline
                  numberOfLines={3}
                  placeholderTextColor={Colors.light.muted}
                />
              </View>

              <View style={styles.inputContainer}>
                <DollarSign size={20} color={Colors.light.muted} style={styles.inputIcon} />
                <TextInput
                  style={styles.input}
                  placeholder="Tarif horaire (DH)"
                  value={tarif}
                  onChangeText={setTarif}
                  keyboardType="numeric"
                  placeholderTextColor={Colors.light.muted}
                />
              </View>
            </>
          )}

          <TouchableOpacity 
            style={styles.button}
            onPress={handleSignUp}
            disabled={loading}
          >
            {loading ? (
              <ActivityIndicator color="#FFFFFF" />
            ) : (
              <Text style={styles.buttonText}>S&apos;inscrire</Text>
            )}
          </TouchableOpacity>

          <TouchableOpacity 
            style={styles.backButton}
            onPress={() => router.back()}
          >
            <Text style={styles.backText}>Retour</Text>
          </TouchableOpacity>
        </View>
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
  scrollContent: {
    paddingHorizontal: 24,
    paddingTop: 20,
    paddingBottom: 40,
  },
  header: {
    marginBottom: 32,
  },
  title: {
    fontSize: 28,
    fontWeight: '700' as const,
    color: Colors.light.text,
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 14,
    color: Colors.light.muted,
  },
  form: {
    gap: 16,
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
    minHeight: 80,
    textAlignVertical: 'top',
  },
  button: {
    backgroundColor: Colors.light.tint,
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: 'center',
    marginTop: 8,
  },
  buttonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600' as const,
  },
  backButton: {
    paddingVertical: 12,
    alignItems: 'center',
  },
  backText: {
    color: Colors.light.tint,
    fontSize: 16,
    fontWeight: '600' as const,
  },
});
