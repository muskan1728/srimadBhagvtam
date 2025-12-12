import React, { useState, useEffect } from 'react';
import { View, Text, FlatList, TouchableOpacity, StyleSheet, SafeAreaView, ActivityIndicator } from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useAppContext } from '../contexts/AppContext';
import { API_ENDPOINTS } from '../constants/api';

interface Verse {
  id: number;
  chapterId: number;
  verseNumber: number;
  text: string;
  synonyms: string;
  translation: string;
  purport: string;
}

export default function ChapterDetailScreen() {
  const router = useRouter();
  const { chapterId } = useLocalSearchParams();
  const { isDarkMode, getFontSizeValue } = useAppContext();
  const [verses, setVerses] = useState<Verse[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (chapterId) {
      fetchVerses();
    }
  }, [chapterId]);

  const fetchVerses = async () => {
    try {
      const response = await fetch(API_ENDPOINTS.verses(Number(chapterId)));
      const data = await response.json();
      console.log('Fetched verses:', data);
      setVerses(data);
    } catch (error) {
      console.error('Error fetching verses:', error);
    } finally {
      setLoading(false);
    }
  };

  const renderVerse = ({ item }: { item: Verse }) => (
    <TouchableOpacity
      style={[styles.verseCard, isDarkMode && styles.verseCardDark]}
      onPress={() => router.push(`/verse-detail?verseId=${item.id}`)}
    >
      <View style={styles.verseHeader}>
        <View style={styles.verseNumberBadge}>
          <Text style={styles.verseNumberText}>{item.verseNumber}</Text>
        </View>
        <Text style={[styles.verseLabel, isDarkMode && styles.textDark]}>Verse</Text>
      </View>
      <Text
        style={[styles.verseText, isDarkMode && styles.textDark, { fontSize: getFontSizeValue() }]}
        numberOfLines={3}
      >
        {item.text}
      </Text>
      <View style={styles.verseFooter}>
        <Text style={[styles.readMore, { fontSize: getFontSizeValue() - 2 }]}>Read more</Text>
        <MaterialCommunityIcons name="chevron-right" size={20} color="#FF6B35" />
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
        <Text style={[styles.headerTitle, isDarkMode && styles.textDark]}>Verses</Text>
        <Text style={[styles.verseCount, isDarkMode && styles.textSecondary]}>({verses.length})</Text>
      </View>
      <FlatList
        data={verses}
        renderItem={renderVerse}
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
    gap: 8,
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
  verseCount: {
    fontSize: 18,
    color: '#666',
  },
  textDark: {
    color: '#fff',
  },
  textSecondary: {
    color: '#999',
  },
  listContent: {
    padding: 16,
  },
  verseCard: {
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
  verseCardDark: {
    backgroundColor: '#1e1e1e',
  },
  verseHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
    gap: 8,
  },
  verseNumberBadge: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#FF6B35',
    justifyContent: 'center',
    alignItems: 'center',
  },
  verseNumberText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: 'bold',
  },
  verseLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
  },
  verseText: {
    fontSize: 16,
    color: '#333',
    lineHeight: 24,
    marginBottom: 8,
  },
  verseFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'flex-end',
    gap: 4,
  },
  readMore: {
    fontSize: 14,
    color: '#FF6B35',
    fontWeight: '600',
  },
  loader: {
    flex: 1,
  },
});
