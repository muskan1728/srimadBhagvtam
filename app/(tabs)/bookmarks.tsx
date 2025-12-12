import React, { useState, useEffect } from 'react';
import { View, Text, FlatList, TouchableOpacity, StyleSheet, SafeAreaView, ActivityIndicator } from 'react-native';
import { useRouter } from 'expo-router';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useAppContext } from '../../contexts/AppContext';
import { API_ENDPOINTS } from '../../constants/api';
import { useFocusEffect } from '@react-navigation/native';

interface Verse {
  verse_id: number;
  chapter_id: number;
  verse_number: number;
  text: string;
  synonyms: string;
  translation: string;
  purport: string;
}

export default function BookmarksScreen() {
  const router = useRouter();
  const { isDarkMode, getFontSizeValue } = useAppContext();
  const [bookmarks, setBookmarks] = useState<Verse[]>([]);
  const [loading, setLoading] = useState(true);

  useFocusEffect(
    React.useCallback(() => {
      fetchBookmarks();
    }, [])
  );

  const fetchBookmarks = async () => {
    try {
      const response = await fetch(API_ENDPOINTS.bookmarks);
      const data = await response.json();
      setBookmarks(data);
    } catch (error) {
      console.error('Error fetching bookmarks:', error);
    } finally {
      setLoading(false);
    }
  };

  const renderBookmark = ({ item }: { item: Verse }) => (
    <TouchableOpacity
      style={[styles.bookmarkCard, isDarkMode && styles.bookmarkCardDark]}
      onPress={() => router.push(`/verse-detail?verseId=${item.verse_id}`)}
    >
      <View style={styles.bookmarkHeader}>
        <MaterialCommunityIcons name="bookmark" size={20} color="#FF6B35" />
        <Text style={[styles.verseNumber, isDarkMode && styles.textDark]}>
          Verse {item.verse_number}
        </Text>
      </View>
      <Text
        style={[styles.verseText, isDarkMode && styles.textDark, { fontSize: getFontSizeValue() }]}
        numberOfLines={3}
      >
        {item.text}
      </Text>
      <Text
        style={[styles.translation, isDarkMode && styles.textSecondary, { fontSize: getFontSizeValue() - 2 }]}
        numberOfLines={2}
      >
        {item.translation}
      </Text>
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
        <MaterialCommunityIcons name="bookmark-multiple" size={32} color="#FF6B35" />
        <Text style={[styles.headerTitle, isDarkMode && styles.textDark]}>Bookmarks</Text>
      </View>
      {bookmarks.length === 0 ? (
        <View style={styles.emptyContainer}>
          <MaterialCommunityIcons name="bookmark-outline" size={64} color={isDarkMode ? '#444' : '#ccc'} />
          <Text style={[styles.emptyText, isDarkMode && styles.textSecondary]}>No bookmarks yet</Text>
          <Text style={[styles.emptySubtext, isDarkMode && styles.textSecondary]}>
            Bookmark verses to read them later
          </Text>
        </View>
      ) : (
        <FlatList
          data={bookmarks}
          renderItem={renderBookmark}
          keyExtractor={(item) => item.verse_id.toString()}
          contentContainerStyle={styles.listContent}
        />
      )}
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
  headerTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333',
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
  bookmarkCard: {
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
  bookmarkCardDark: {
    backgroundColor: '#1e1e1e',
  },
  bookmarkHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
    gap: 8,
  },
  verseNumber: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
  },
  verseText: {
    fontSize: 16,
    color: '#333',
    marginBottom: 8,
    lineHeight: 24,
  },
  translation: {
    fontSize: 14,
    color: '#666',
    lineHeight: 20,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 32,
  },
  emptyText: {
    fontSize: 18,
    fontWeight: '600',
    color: '#666',
    marginTop: 16,
  },
  emptySubtext: {
    fontSize: 14,
    color: '#999',
    marginTop: 8,
    textAlign: 'center',
  },
  loader: {
    flex: 1,
  },
});
