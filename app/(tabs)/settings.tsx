import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet, SafeAreaView, ScrollView, Switch } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useAppContext } from '../../contexts/AppContext';

export default function SettingsScreen() {
  const { isDarkMode, toggleDarkMode, fontSize, setFontSize, getFontSizeValue } = useAppContext();

  const fontSizeOptions: Array<{ label: string; value: 'small' | 'medium' | 'large' }> = [
    { label: 'Small', value: 'small' },
    { label: 'Medium', value: 'medium' },
    { label: 'Large', value: 'large' },
  ];

  return (
    <SafeAreaView style={[styles.container, isDarkMode && styles.containerDark]}>
      <View style={[styles.header, isDarkMode && styles.headerDark]}>
        <MaterialCommunityIcons name="cog" size={32} color="#FF6B35" />
        <Text style={[styles.headerTitle, isDarkMode && styles.textDark]}>Settings</Text>
      </View>

      <ScrollView contentContainerStyle={styles.content}>
        {/* Dark Mode Section */}
        <View style={[styles.section, isDarkMode && styles.sectionDark]}>
          <View style={styles.sectionHeader}>
            <MaterialCommunityIcons name="theme-light-dark" size={24} color="#FF6B35" />
            <Text style={[styles.sectionTitle, isDarkMode && styles.textDark]}>Appearance</Text>
          </View>
          <View style={styles.settingRow}>
            <Text style={[styles.settingLabel, isDarkMode && styles.textDark, { fontSize: getFontSizeValue() }]}>
              Dark Mode
            </Text>
            <Switch
              value={isDarkMode}
              onValueChange={toggleDarkMode}
              trackColor={{ false: '#ccc', true: '#FF6B35' }}
              thumbColor={isDarkMode ? '#fff' : '#f4f3f4'}
            />
          </View>
        </View>

        {/* Font Size Section */}
        <View style={[styles.section, isDarkMode && styles.sectionDark]}>
          <View style={styles.sectionHeader}>
            <MaterialCommunityIcons name="format-size" size={24} color="#FF6B35" />
            <Text style={[styles.sectionTitle, isDarkMode && styles.textDark]}>Text Size</Text>
          </View>
          <View style={styles.fontSizeContainer}>
            {fontSizeOptions.map((option) => (
              <TouchableOpacity
                key={option.value}
                style={[
                  styles.fontSizeButton,
                  fontSize === option.value && styles.fontSizeButtonActive,
                  isDarkMode && styles.fontSizeButtonDark,
                  fontSize === option.value && isDarkMode && styles.fontSizeButtonActiveDark,
                ]}
                onPress={() => setFontSize(option.value)}
              >
                <Text
                  style={[
                    styles.fontSizeButtonText,
                    fontSize === option.value && styles.fontSizeButtonTextActive,
                    isDarkMode && styles.textDark,
                  ]}
                >
                  {option.label}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* Preview Section */}
        <View style={[styles.section, isDarkMode && styles.sectionDark]}>
          <View style={styles.sectionHeader}>
            <MaterialCommunityIcons name="eye" size={24} color="#FF6B35" />
            <Text style={[styles.sectionTitle, isDarkMode && styles.textDark]}>Preview</Text>
          </View>
          <Text style={[styles.previewText, isDarkMode && styles.textDark, { fontSize: getFontSizeValue() }]}>
            यदा यदा हि धर्मस्य ग्लानिर्भवति भारत।
          </Text>
          <Text style={[styles.previewText, isDarkMode && styles.textSecondary, { fontSize: getFontSizeValue() }]}>
            Whenever and wherever there is a decline in religious practice, O descendant of Bharata, and a predominant rise of irreligion—at that time I descend Myself.
          </Text>
        </View>

        {/* About Section */}
        <View style={[styles.section, isDarkMode && styles.sectionDark]}>
          <View style={styles.sectionHeader}>
            <MaterialCommunityIcons name="information" size={24} color="#FF6B35" />
            <Text style={[styles.sectionTitle, isDarkMode && styles.textDark]}>About</Text>
          </View>
          <Text style={[styles.aboutText, isDarkMode && styles.textSecondary]}>
            Srimad Bhagavatam App
          </Text>
          <Text style={[styles.aboutText, isDarkMode && styles.textSecondary]}>
            Version 1.0.0
          </Text>
          <Text style={[styles.aboutText, isDarkMode && styles.textSecondary, { marginTop: 12 }]}>
            A comprehensive collection of all 12 Cantos, 335 Chapters, and 13,000 Verses of Srimad Bhagavatam.
          </Text>
        </View>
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
    marginBottom: 16,
    gap: 12,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#333',
  },
  settingRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  settingLabel: {
    fontSize: 16,
    color: '#333',
  },
  fontSizeContainer: {
    flexDirection: 'row',
    gap: 12,
  },
  fontSizeButton: {
    flex: 1,
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 8,
    backgroundColor: '#f5f5f5',
    borderWidth: 2,
    borderColor: 'transparent',
    alignItems: 'center',
  },
  fontSizeButtonDark: {
    backgroundColor: '#2a2a2a',
  },
  fontSizeButtonActive: {
    backgroundColor: '#FFE5DB',
    borderColor: '#FF6B35',
  },
  fontSizeButtonActiveDark: {
    backgroundColor: '#3a2a20',
  },
  fontSizeButtonText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
  },
  fontSizeButtonTextActive: {
    color: '#FF6B35',
  },
  previewText: {
    fontSize: 16,
    color: '#333',
    marginBottom: 12,
    lineHeight: 24,
  },
  aboutText: {
    fontSize: 14,
    color: '#666',
    marginBottom: 4,
  },
});
