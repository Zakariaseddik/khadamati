import Colors from '@/constants/colors';
import { SERVICES_CATEGORIES } from '@/constants/services';
import { supabase } from '@/lib/supabase';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useRouter } from 'expo-router';
import { Search, Wrench, Zap, Paintbrush, Sparkles, Flower2, Hammer, Wind, Key, Star, Clock, RefreshCw } from 'lucide-react-native';
import React, { useState } from 'react';
import { View, Text, StyleSheet, TextInput, TouchableOpacity, ActivityIndicator, ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';

const ICON_MAP: Record<string, any> = {
  wrench: Wrench,
  zap: Zap,
  paintbrush: Paintbrush,
  sparkles: Sparkles,
  flower: Flower2,
  hammer: Hammer,
  wind: Wind,
  key: Key,
};

interface Worker {
  id: string;
  nom: string;
  metier: string;
  description: string;
  tarif: number;
  note_moyenne: number;
  nombre_evaluations: number;
  photo_url: string | null;
}

export default function HomeScreen() {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const router = useRouter();
  const queryClient = useQueryClient();

  const { data: workers, isLoading } = useQuery({
    queryKey: ['workers', selectedCategory],
    queryFn: async () => {
      let query = supabase
        .from('travailleurs')
        .select('*');
      
      if (selectedCategory) {
        query = query.ilike('metier', `%${selectedCategory}%`);
      }
      
      const { data, error } = await query;
      if (error) throw error;
      return data as Worker[];
    },
  });

  const filteredWorkers = workers?.filter(worker =>
    worker.nom.toLowerCase().includes(searchQuery.toLowerCase()) ||
    worker.metier.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleRefresh = async () => {
    setIsRefreshing(true);
    try {
      await queryClient.invalidateQueries({ queryKey: ['workers'] });
      console.log('[Refresh] Données des travailleurs rechargées');
    } finally {
      setIsRefreshing(false);
    }
  };

  const renderCategory = ({ item }: { item: typeof SERVICES_CATEGORIES[number] }) => {
    const IconComponent = ICON_MAP[item.icon] || Wrench;
    const isActive = selectedCategory === item.name;
    
    return (
      <TouchableOpacity
        style={[
          styles.categoryCard,
          isActive && styles.categoryCardActive,
        ]}
        onPress={() => setSelectedCategory(isActive ? null : item.name)}
        activeOpacity={0.7}
      >
        <LinearGradient
          colors={isActive ? [Colors.light.tint, '#3B82F6'] : ['#FFFFFF', '#F8FAFC']}
          style={styles.categoryGradient}
        >
          <View style={[
            styles.categoryIcon,
            isActive && styles.categoryIconActive,
          ]}>
            <IconComponent 
              size={24} 
              color={isActive ? '#FFFFFF' : Colors.light.tint} 
              strokeWidth={2.5}
            />
          </View>
          <Text style={[styles.categoryName, isActive && styles.categoryNameActive]}>
            {item.name}
          </Text>
          <Text style={[styles.categoryDescription, isActive && styles.categoryDescriptionActive]}>
            {item.description}
          </Text>
        </LinearGradient>
      </TouchableOpacity>
    );
  };

  const renderWorker = ({ item }: { item: Worker }) => (
    <TouchableOpacity
      style={styles.workerCard}
      onPress={() => router.push(`/(client)/(tabs)/(home)/worker/${item.id}` as any)}
      activeOpacity={0.7}
    >
      <LinearGradient
        colors={['#FFFFFF', '#F8FAFC']}
        style={styles.workerCardGradient}
      >
        <View style={styles.workerHeader}>
          <LinearGradient
            colors={[Colors.light.tint, '#3B82F6']}
            style={styles.workerAvatar}
          >
            <Text style={styles.workerAvatarText}>{item.nom.charAt(0).toUpperCase()}</Text>
          </LinearGradient>
          <View style={styles.workerInfo}>
            <Text style={styles.workerName}>{item.nom}</Text>
            <View style={styles.workerMetierContainer}>
              <Text style={styles.workerMetier}>{item.metier}</Text>
            </View>
            <View style={styles.workerRating}>
              <Star size={14} color="#FFA500" fill="#FFA500" />
              <Text style={styles.workerRatingText}>
                {item.note_moyenne.toFixed(1)}
              </Text>
              <Text style={styles.workerRatingCount}>({item.nombre_evaluations})</Text>
            </View>
          </View>
          <View style={styles.workerPriceContainer}>
            <Text style={styles.workerPriceAmount}>{item.tarif}</Text>
            <Text style={styles.workerPriceCurrency}>DH/h</Text>
          </View>
        </View>
        <Text style={styles.workerDescription} numberOfLines={2}>
          {item.description}
        </Text>
        <View style={styles.workerFooter}>
          <View style={styles.workerBadge}>
            <Clock size={14} color={Colors.light.success} />
            <Text style={styles.workerBadgeText}>Disponible</Text>
          </View>
        </View>
      </LinearGradient>
    </TouchableOpacity>
  );

  return (
    <View style={styles.container}>
      <LinearGradient
        colors={[Colors.light.tint, '#3B82F6']}
        style={styles.headerGradient}
      />
      <SafeAreaView style={styles.safeArea} edges={['top']}>
        <View style={styles.headerContent}>
          <View style={styles.welcomeSection}>
            <View style={styles.welcomeTextContainer}>
              <View>
                <Text style={styles.welcomeText}>Bonjour 👋</Text>
                <Text style={styles.welcomeSubtext}>Trouvez le professionnel qu&apos;il vous faut</Text>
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
          </View>
          <View style={styles.searchContainer}>
            <Search size={20} color={Colors.light.muted} style={styles.searchIcon} />
            <TextInput
              style={styles.searchInput}
              placeholder="Rechercher un service..."
              value={searchQuery}
              onChangeText={setSearchQuery}
              placeholderTextColor={Colors.light.muted}
            />
          </View>
        </View>
      </SafeAreaView>

      <ScrollView 
        style={styles.scrollView}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {!searchQuery && (
          <View style={styles.categoriesSection}>
            <Text style={styles.sectionTitle}>Catégories</Text>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.categoriesList}
            >
              {SERVICES_CATEGORIES.map((item) => (
                <View key={item.id}>
                  {renderCategory({ item })}
                </View>
              ))}
            </ScrollView>
          </View>
        )}

        <View style={styles.workersSection}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>
              {selectedCategory ? `${selectedCategory}s disponibles` : 'Professionnels disponibles'}
            </Text>
            <Text style={styles.sectionCount}>
              {filteredWorkers?.length || 0} trouvés
            </Text>
          </View>
          {isLoading ? (
            <ActivityIndicator size="large" color={Colors.light.tint} style={styles.loader} />
          ) : (
            <View style={styles.workersList}>
              {filteredWorkers && filteredWorkers.length > 0 ? (
                filteredWorkers.map((item) => (
                  <View key={item.id}>
                    {renderWorker({ item })}
                  </View>
                ))
              ) : (
                <View style={styles.emptyState}>
                  <Text style={styles.emptyStateText}>Aucun professionnel trouvé</Text>
                  <Text style={styles.emptyStateSubtext}>Essayez une autre recherche</Text>
                </View>
              )}
            </View>
          )}
        </View>
      </ScrollView>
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
    height: 220,
  },
  safeArea: {
    zIndex: 1,
  },
  headerContent: {
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 20,
  },
  welcomeSection: {
    marginBottom: 20,
  },
  welcomeTextContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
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
  welcomeText: {
    fontSize: 28,
    fontWeight: '800' as const,
    color: '#FFFFFF',
    marginBottom: 4,
  },
  welcomeSubtext: {
    fontSize: 15,
    color: '#DBEAFE',
    fontWeight: '500' as const,
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.light.card,
    borderRadius: 16,
    paddingHorizontal: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 12,
    elevation: 4,
  },
  searchIcon: {
    marginRight: 12,
  },
  searchInput: {
    flex: 1,
    paddingVertical: 16,
    fontSize: 16,
    color: Colors.light.text,
    fontWeight: '500' as const,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingTop: 16,
    paddingBottom: 24,
  },
  categoriesSection: {
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 22,
    fontWeight: '800' as const,
    color: Colors.light.text,
    paddingHorizontal: 20,
    marginBottom: 16,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    marginBottom: 16,
  },
  sectionCount: {
    fontSize: 14,
    fontWeight: '600' as const,
    color: Colors.light.muted,
  },
  categoriesList: {
    paddingHorizontal: 20,
    gap: 12,
  },
  categoryCard: {
    width: 140,
    borderRadius: 16,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
  },
  categoryCardActive: {
    shadowColor: Colors.light.tint,
    shadowOpacity: 0.3,
  },
  categoryGradient: {
    padding: 16,
    borderRadius: 16,
  },
  categoryIcon: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: Colors.light.lightBlue,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },
  categoryIconActive: {
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
  },
  categoryName: {
    fontSize: 15,
    fontWeight: '700' as const,
    color: Colors.light.text,
    marginBottom: 4,
  },
  categoryNameActive: {
    color: '#FFFFFF',
  },
  categoryDescription: {
    fontSize: 12,
    color: Colors.light.muted,
    lineHeight: 16,
  },
  categoryDescriptionActive: {
    color: '#DBEAFE',
  },
  workersSection: {
    flex: 1,
  },
  workersList: {
    gap: 16,
    paddingHorizontal: 20,
  },
  workerCard: {
    borderRadius: 20,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.08,
    shadowRadius: 12,
    elevation: 4,
  },
  workerCardGradient: {
    padding: 20,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: Colors.light.border,
  },
  workerHeader: {
    flexDirection: 'row',
    marginBottom: 12,
  },
  workerAvatar: {
    width: 60,
    height: 60,
    borderRadius: 30,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
    shadowColor: Colors.light.tint,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 4,
  },
  workerAvatarText: {
    fontSize: 26,
    fontWeight: '800' as const,
    color: '#FFFFFF',
  },
  workerInfo: {
    flex: 1,
    justifyContent: 'center',
  },
  workerName: {
    fontSize: 19,
    fontWeight: '800' as const,
    color: Colors.light.text,
    marginBottom: 4,
  },
  workerMetierContainer: {
    marginBottom: 6,
  },
  workerMetier: {
    fontSize: 14,
    color: Colors.light.muted,
    fontWeight: '500' as const,
  },
  workerRating: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  workerRatingText: {
    fontSize: 15,
    fontWeight: '700' as const,
    color: Colors.light.text,
  },
  workerRatingCount: {
    fontSize: 14,
    color: Colors.light.muted,
    fontWeight: '500' as const,
  },
  workerPriceContainer: {
    alignItems: 'flex-end',
    justifyContent: 'center',
  },
  workerPriceAmount: {
    fontSize: 24,
    fontWeight: '800' as const,
    color: Colors.light.tint,
  },
  workerPriceCurrency: {
    fontSize: 13,
    color: Colors.light.muted,
    fontWeight: '600' as const,
  },
  workerDescription: {
    fontSize: 14,
    color: Colors.light.text,
    lineHeight: 21,
    marginBottom: 12,
  },
  workerFooter: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  workerBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: Colors.light.lightGreen,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
  },
  workerBadgeText: {
    fontSize: 13,
    fontWeight: '600' as const,
    color: Colors.light.success,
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
