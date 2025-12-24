import { useRouter } from 'expo-router';
import { Users, Briefcase, Sparkles } from 'lucide-react-native';
import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, StatusBar } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { SafeAreaView } from 'react-native-safe-area-context';
import Colors from '@/constants/colors';

export default function WelcomeScreen() {
  const router = useRouter();

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" />
      <LinearGradient
        colors={['#1E3A8A', '#2A6EBB', '#3B82F6']}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={StyleSheet.absoluteFillObject}
      />
      <SafeAreaView style={styles.safeArea}>
        <View style={styles.content}>
          <View style={styles.header}>
            <View style={styles.logoContainer}>
              <Sparkles size={40} color="#FFD700" strokeWidth={2.5} />
            </View>
            <Text style={styles.logo}>Khadamati</Text>
            <Text style={styles.subtitle}>Services à domicile de qualité</Text>
            <Text style={styles.description}>
              Connectez-vous avec des professionnels qualifiés près de chez vous
            </Text>
          </View>

          <View style={styles.cardsContainer}>
            <TouchableOpacity 
              style={styles.card}
              onPress={() => router.push('/auth/signup?type=client' as any)}
              activeOpacity={0.9}
            >
              <LinearGradient
                colors={['#FFFFFF', '#F0F9FF']}
                style={styles.cardGradient}
              >
                <View style={[styles.iconContainer, { backgroundColor: Colors.light.tint }]}>
                  <Users size={28} color="#FFFFFF" strokeWidth={2.5} />
                </View>
                <Text style={styles.cardTitle}>Je suis un client</Text>
                <Text style={styles.cardDescription}>
                  Trouvez et réservez des professionnels pour vos besoins
                </Text>
              </LinearGradient>
            </TouchableOpacity>

            <TouchableOpacity 
              style={styles.card}
              onPress={() => router.push('/auth/signup?type=travailleur' as any)}
              activeOpacity={0.9}
            >
              <LinearGradient
                colors={['#FFFFFF', '#ECFDF5']}
                style={styles.cardGradient}
              >
                <View style={[styles.iconContainer, { backgroundColor: Colors.light.success }]}>
                  <Briefcase size={28} color="#FFFFFF" strokeWidth={2.5} />
                </View>
                <Text style={styles.cardTitle}>Je suis un travailleur</Text>
                <Text style={styles.cardDescription}>
                  Proposez vos services et trouvez des clients
                </Text>
              </LinearGradient>
            </TouchableOpacity>
          </View>

          <TouchableOpacity 
            style={styles.signinButton}
            onPress={() => router.push('/auth/signin' as any)}
          >
            <Text style={styles.signinText}>Déjà inscrit ? Se connecter</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  safeArea: {
    flex: 1,
  },
  content: {
    flex: 1,
    paddingHorizontal: 24,
    paddingTop: 20,
    justifyContent: 'center',
  },
  header: {
    alignItems: 'center',
    marginBottom: 48,
  },
  logoContainer: {
    marginBottom: 16,
  },
  logo: {
    fontSize: 48,
    fontWeight: '800' as const,
    color: '#FFFFFF',
    marginBottom: 12,
    letterSpacing: 1,
  },
  subtitle: {
    fontSize: 18,
    color: '#DBEAFE',
    fontWeight: '600' as const,
    marginBottom: 8,
  },
  description: {
    fontSize: 14,
    color: '#BFDBFE',
    textAlign: 'center',
    paddingHorizontal: 20,
    lineHeight: 20,
  },
  cardsContainer: {
    gap: 16,
    marginBottom: 32,
  },
  card: {
    borderRadius: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.2,
    shadowRadius: 16,
    elevation: 8,
    overflow: 'hidden',
  },
  cardGradient: {
    padding: 24,
    borderRadius: 20,
  },
  iconContainer: {
    width: 64,
    height: 64,
    borderRadius: 32,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 4,
  },
  cardTitle: {
    fontSize: 22,
    fontWeight: '800' as const,
    color: Colors.light.text,
    marginBottom: 8,
  },
  cardDescription: {
    fontSize: 15,
    color: Colors.light.muted,
    lineHeight: 22,
  },
  signinButton: {
    paddingVertical: 18,
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.15)',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.2)',
  },
  signinText: {
    fontSize: 16,
    color: '#FFFFFF',
    fontWeight: '700' as const,
  },
});
