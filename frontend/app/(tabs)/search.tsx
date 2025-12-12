import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, SafeAreaView, KeyboardAvoidingView, Platform, ScrollView, Alert } from 'react-native';
import { useRouter } from 'expo-router';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useAppContext } from '../../contexts/AppContext';
import { API_ENDPOINTS } from '../../constants/api';

export default function SearchScreen() {
  const router = useRouter();
  const { isDarkMode, getFontSizeValue } = useAppContext();
  const [canto, setCanto] = useState('');
  const [chapter, setChapter] = useState('');
  const [verse, setVerse] = useState('');
  const [searching, setSearching] = useState(false);

  const handleSearch = async () => {
    if (!canto || !chapter || !verse) {
      Alert.alert('Missing Information', 'Please enter Canto, Chapter, and Verse numbers');
      return;
    }

    setSearching(true);
    try {
      const response = await fetch(
        `${API_ENDPOINTS.search}?canto=${canto}&chapter=${chapter}&verse=${verse}`
      );
      
      if (!response.ok) {
        Alert.alert('Not Found', 'Verse not found. Please check the numbers and try again.');
        return;
      }

      const data = await response.json();
      console.log('Search result:', data);
      router.push(`/verse-detail?verseId=${data.id}`);
    } catch (error) {
      console.error('Error searching:', error);
      Alert.alert('Error', 'Failed to search. Please try again.');
    } finally {
      setSearching(false);
    }
  };

  return (
    <SafeAreaView style={[styles.container, isDarkMode && styles.containerDark]}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.keyboardView}
      >
        <ScrollView contentContainerStyle={styles.scrollContent}>
          <View style={[styles.header, isDarkMode && styles.headerDark]}>
            <MaterialCommunityIcons name="magnify" size={32} color="#FF6B35" />
            <Text style={[styles.headerTitle, isDarkMode && styles.textDark]}>Search Verse</Text>
          </View>

          <View style={styles.content}>
            <Text style={[styles.instructionText, isDarkMode && styles.textDark, { fontSize: getFontSizeValue() }]}>
              Enter the Canto, Chapter, and Verse numbers to find a specific verse:
            </Text>

            <View style={styles.inputContainer}>
              <Text style={[styles.label, isDarkMode && styles.textDark]}>Canto Number</Text>
              <TextInput
                style={[styles.input, isDarkMode && styles.inputDark, { fontSize: getFontSizeValue() }]}
                placeholder="e.g., 1"
                placeholderTextColor={isDarkMode ? '#666' : '#999'}
                keyboardType="numeric"
                value={canto}
                onChangeText={setCanto}
              />
            </View>

            <View style={styles.inputContainer}>
              <Text style={[styles.label, isDarkMode && styles.textDark]}>Chapter Number</Text>
              <TextInput
                style={[styles.input, isDarkMode && styles.inputDark, { fontSize: getFontSizeValue() }]}
                placeholder="e.g., 1"
                placeholderTextColor={isDarkMode ? '#666' : '#999'}
                keyboardType="numeric"
                value={chapter}
                onChangeText={setChapter}
              />
            </View>

            <View style={styles.inputContainer}>
              <Text style={[styles.label, isDarkMode && styles.textDark]}>Verse Number</Text>
              <TextInput
                style={[styles.input, isDarkMode && styles.inputDark, { fontSize: getFontSizeValue() }]}
                placeholder="e.g., 1"
                placeholderTextColor={isDarkMode ? '#666' : '#999'}
                keyboardType="numeric"
                value={verse}
                onChangeText={setVerse}
              />
            </View>

            <TouchableOpacity
              style={[styles.searchButton, searching && styles.searchButtonDisabled]}
              onPress={handleSearch}
              disabled={searching}
            >
              <MaterialCommunityIcons name="magnify" size={24} color="#fff" />
              <Text style={styles.searchButtonText}>
                {searching ? 'Searching...' : 'Search Verse'}
              </Text>
            </TouchableOpacity>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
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
  keyboardView: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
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
  content: {
    padding: 16,
  },
  instructionText: {
    fontSize: 16,
    color: '#666',
    marginBottom: 24,
    lineHeight: 24,
  },
  inputContainer: {
    marginBottom: 20,
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
    marginBottom: 8,
  },
  input: {
    backgroundColor: '#fff',
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
    borderWidth: 1,
    borderColor: '#e0e0e0',
    color: '#333',
  },
  inputDark: {
    backgroundColor: '#1e1e1e',
    borderColor: '#333',
    color: '#fff',
  },
  searchButton: {
    flexDirection: 'row',
    backgroundColor: '#FF6B35',
    borderRadius: 8,
    padding: 16,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 12,
    gap: 8,
  },
  searchButtonDisabled: {
    opacity: 0.6,
  },
  searchButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
});
