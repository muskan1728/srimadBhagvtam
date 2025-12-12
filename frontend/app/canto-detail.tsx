import React, { useState, useEffect } from 'react';
import { View, Text, FlatList, TouchableOpacity, StyleSheet, SafeAreaView, ActivityIndicator } from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useAppContext } from '../contexts/AppContext';
import { API_ENDPOINTS } from '../constants/api';

interface Chapter {
  id: number;
  cantoId: number;
  chapterNumber: number;
  chapterName: string;
}

export default function CantoDetailScreen() {
  const router = useRouter();
  const { cantoNumber } = useLocalSearchParams();
  const { isDarkMode, getFontSizeValue } = useAppContext();
  const [chapters, setChapters] = useState<Chapter[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (cantoNumber) {
      fetchChapters();
    }
  }, [cantoNumber]);

  const fetchChapters = async () => {
    try {
      const response = await fetch(API_ENDPOINTS.chapters(Number(cantoNumber)));
      const data = await response.json();
      console.log('Fetched chapters:', data);
      setChapters(data);
    } catch (error) {
      console.error('Error fetching chapters:', error);
    } finally {
      setLoading(false);
    }
  };

  const renderChapter = ({ item }: { item: Chapter }) => (
    <TouchableOpacity
      style={[styles.chapterCard, isDarkMode && styles.chapterCardDark]}
      onPress={() => router.push(`/chapter-detail?chapterId=${item.id}`)}
    >
      <View style={styles.chapterNumberBadge}>
        <Text style={styles.chapterNumberText}>{item.chapterNumber}</Text>
      </View>
      <View style={styles.chapterContent}>
        <Text style={[styles.chapterName, isDarkMode && styles.textDark, { fontSize: getFontSizeValue() }]}>
          {item.chapterName}
        </Text>
        <MaterialCommunityIcons name="chevron-right" size={24} color={isDarkMode ? '#999' : '#666'} />
      </View>
    </TouchableOpacity>
  );

  if (loading) {
    return (
      <SafeAreaView style={[styles.container, isDarkMode && styles.containerDark]}>
        <ActivityIndicator size="large" color="#FF6B35" style={styles.loader} />
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={[styles.container, isDarkMode && styles.containerDark]}>
      <View style={[styles.header, isDarkMode && styles.headerDark]}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
          <MaterialCommunityIcons name="arrow-left" size={24} color="#FF6B35" />
        </TouchableOpacity>
        <Text style={[styles.headerTitle, isDarkMode && styles.textDark]}>Canto {cantoNumber}</Text>
      </View>
      <FlatList
        data={chapters}
        renderItem={renderChapter}
        keyExtractor={(item) => item.id.toString()}
        contentContainerStyle={styles.listContent}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  containerDark: {
    backgroundColor: '#121212',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
    gap: 12,
  },
  headerDark: {
    backgroundColor: '#1a1a1a',
    borderBottomColor: '#333',
  },
  backButton: {
    padding: 4,
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333',
  },
  textDark: {
    color: '#fff',
  },
  listContent: {
    padding: 16,
  },
  chapterCard: {
    flexDirection: 'row',
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  chapterCardDark: {
    backgroundColor: '#1e1e1e',
  },
  chapterNumberBadge: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#FF6B35',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 16,
  },
  chapterNumberText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
  chapterContent: {
    flex: 1,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  chapterName: {
    flex: 1,
    fontSize: 16,
    fontWeight: '500',
    color: '#333',
  },
  loader: {
    flex: 1,
  },
});
