import React, { useState, useEffect } from 'react';
import { View, Text, ScrollView, TouchableOpacity, StyleSheet, SafeAreaView, ActivityIndicator, Alert, Share } from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useAppContext } from '../contexts/AppContext';
import { API_ENDPOINTS } from '../constants/api';
import AsyncStorage from '@react-native-async-storage/async-storage';

interface Verse {
  verse_id: number;
  chapter_id: number;
  verse_number: number;
  text: string;
  synonyms: string;
  translation: string;
  purport: string;
}

export default function VerseDetailScreen() {
  const router = useRouter();
  const { verseId } = useLocalSearchParams();
  const { isDarkMode, getFontSizeValue } = useAppContext();
  const [verse, setVerse] = useState<Verse | null>(null);
  const [loading, setLoading] = useState(true);
  const [isBookmarked, setIsBookmarked] = useState(false);

  useEffect(() => {
    if (verseId) {
      fetchVerse();
      checkBookmark();
    }
  }, [verseId]);

  const fetchVerse = async () => {
    try {
      const response = await fetch(API_ENDPOINTS.verse(Number(verseId)));
      const data = await response.json();
      setVerse(data);
    } catch (error) {
      console.error('Error fetching verse:', error);
      Alert.alert('Error', 'Failed to load verse');
    } finally {
      setLoading(false);
    }
  };

  const checkBookmark = async () => {
    try {
      const response = await fetch(API_ENDPOINTS.checkBookmark(Number(verseId)));
      const data = await response.json();
      setIsBookmarked(data.bookmarked);
    } catch (error) {
      console.error('Error checking bookmark:', error);
    }
  };

  const toggleBookmark = async () => {
    try {
      if (isBookmarked) {
        // Remove bookmark
        await fetch(`${API_ENDPOINTS.removeBookmark(Number(verseId))}?user_id=default_user`, {
          method: 'DELETE',
        });
        setIsBookmarked(false);
      } else {
        // Add bookmark
        await fetch(API_ENDPOINTS.addBookmark, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({ verse_id: Number(verseId), user_id: 'default_user' }),
        });
        setIsBookmarked(true);
      }
    } catch (error) {
      console.error('Error toggling bookmark:', error);
      Alert.alert('Error', 'Failed to update bookmark');
    }
  };

  const handleShare = async () => {
    if (!verse) return;

    try {
      const shareContent = `${verse.text}\n\n${verse.translation}\n\n- Srimad Bhagavatam, Verse ${verse.verse_number}`;
      await Share.share({
        message: shareContent,
      });
    } catch (error) {
      console.error('Error sharing:', error);
    }
  };

  if (loading) {
    return (
      <SafeAreaView style={[styles.container, isDarkMode && styles.containerDark]}>
        <ActivityIndicator size="large" color="#FF6B35" style={styles.loader} />
      </SafeAreaView>
    );
  }

  if (!verse) {
    return (
      <SafeAreaView style={[styles.container, isDarkMode && styles.containerDark]}>
        <Text style={[styles.errorText, isDarkMode && styles.textDark]}>Verse not found</Text>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={[styles.container, isDarkMode && styles.containerDark]}>
      <View style={[styles.header, isDarkMode && styles.headerDark]}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
          <MaterialCommunityIcons name="arrow-left" size={24} color="#FF6B35" />
        </TouchableOpacity>
        <Text style={[styles.headerTitle, isDarkMode && styles.textDark]}>Verse {verse.verse_number}</Text>
        <View style={styles.headerActions}>
          <TouchableOpacity onPress={toggleBookmark} style={styles.actionButton}>
            <MaterialCommunityIcons
              name={isBookmarked ? 'bookmark' : 'bookmark-outline'}
              size={24}
              color="#FF6B35"
            />
          </TouchableOpacity>
          <TouchableOpacity onPress={handleShare} style={styles.actionButton}>
            <MaterialCommunityIcons name="share-variant" size={24} color="#FF6B35" />
          </TouchableOpacity>
        </View>
      </View>

      <ScrollView contentContainerStyle={styles.content}>
        {/* Sanskrit Text */}
        <View style={[styles.section, isDarkMode && styles.sectionDark]}>
          <View style={styles.sectionHeader}>
            <MaterialCommunityIcons name="abjad-sanskrit" size={20} color="#FF6B35" />
            <Text style={[styles.sectionTitle, isDarkMode && styles.textDark]}>Sanskrit Text</Text>
          </View>
          <Text style={[styles.verseText, isDarkMode && styles.textDark, { fontSize: getFontSizeValue() + 2 }]}>
            {verse.text}
          </Text>
        </View>

        {/* Synonyms */}
        {verse.synonyms && (
          <View style={[styles.section, isDarkMode && styles.sectionDark]}>
            <View style={styles.sectionHeader}>
              <MaterialCommunityIcons name="book-alphabet" size={20} color="#FF6B35" />
              <Text style={[styles.sectionTitle, isDarkMode && styles.textDark]}>Synonyms</Text>
            </View>
            <Text style={[styles.contentText, isDarkMode && styles.textSecondary, { fontSize: getFontSizeValue() }]}>
              {verse.synonyms}
            </Text>
          </View>
        )}

        {/* Translation */}
        <View style={[styles.section, isDarkMode && styles.sectionDark]}>
          <View style={styles.sectionHeader}>
            <MaterialCommunityIcons name="translate" size={20} color="#FF6B35" />
            <Text style={[styles.sectionTitle, isDarkMode && styles.textDark]}>Translation</Text>
          </View>
          <Text style={[styles.contentText, isDarkMode && styles.textDark, { fontSize: getFontSizeValue() }]}>
            {verse.translation}
          </Text>
        </View>

        {/* Purport */}
        {verse.purport && (
          <View style={[styles.section, isDarkMode && styles.sectionDark]}>
            <View style={styles.sectionHeader}>
              <MaterialCommunityIcons name="text-box" size={20} color="#FF6B35" />
              <Text style={[styles.sectionTitle, isDarkMode && styles.textDark]}>Purport</Text>
            </View>
            <Text style={[styles.contentText, isDarkMode && styles.textDark, { fontSize: getFontSizeValue() }]}>
              {verse.purport}
            </Text>
          </View>
        )}
      </ScrollView>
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
    flex: 1,
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333',
  },
  headerActions: {
    flexDirection: 'row',
    gap: 12,
  },
  actionButton: {
    padding: 4,
  },
  textDark: {
    color: '#fff',
  },
  textSecondary: {
    color: '#999',
  },
  content: {
    padding: 16,
  },
  section: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  sectionDark: {
    backgroundColor: '#1e1e1e',
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
    gap: 8,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
  },
  verseText: {
    fontSize: 18,
    color: '#333',
    lineHeight: 28,
  },
  contentText: {
    fontSize: 16,
    color: '#333',
    lineHeight: 24,
  },
  loader: {
    flex: 1,
  },
  errorText: {
    fontSize: 18,
    color: '#333',
    textAlign: 'center',
    marginTop: 32,
  },
});
