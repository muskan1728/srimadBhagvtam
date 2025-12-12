import React, { useState, useEffect } from 'react';
import { View, Text, FlatList, TouchableOpacity, StyleSheet, SafeAreaView, ActivityIndicator } from 'react-native';
import { useRouter } from 'expo-router';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useAppContext } from '../../contexts/AppContext';
import { API_ENDPOINTS } from '../../constants/api';

interface Canto {
  id: number;
  cantoNumber: number;
  cantotitle: string;
}

export default function HomeScreen() {
  const router = useRouter();
  const { isDarkMode, getFontSizeValue } = useAppContext();
  const [cantos, setCantos] = useState<Canto[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchCantos();
  }, []);

  const fetchCantos = async () => {
    try {
      const response = await fetch(API_ENDPOINTS.cantos);
      const data = await response.json();
      console.log('Fetched cantos:', data);
      setCantos(data);
    } catch (error) {
      console.error('Error fetching cantos:', error);
    } finally {
      setLoading(false);
    }
  };

  const renderCanto = ({ item }: { item: Canto }) => (
    <TouchableOpacity
      style={[styles.cantoCard, isDarkMode && styles.cantoCardDark]}
      onPress={() => router.push(`/canto-detail?cantoNumber=${item.cantoNumber}`)}
    >/
      <Image
        source={require("../../assets/images/app-image.png")}
        style={styles.cardImage}
      />
      {/* <View style={styles.cantoNumberBadge}>
        <Text style={styles.cantoNumberText}>{item.cantoNumber}</Text>
      </View>
      <View style={styles.cantoContent}>
        <Text style={[styles.cantoTitle, isDarkMode && styles.textDark, { fontSize: getFontSizeValue() + 2 }]}>
          {item.cantotitle}
        </Text>
        <MaterialCommunityIcons name="chevron-right" size={24} color={isDarkMode ? '#999' : '#666'} />
      </View> */}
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
        <MaterialCommunityIcons name="book-open-page-variant" size={32} color="#FF6B35" />
        <Text style={[styles.headerTitle, isDarkMode && styles.textDark]}>Srimad Bhagavatam</Text>
      </View>
      <FlatList
        data={cantos}
        numColumns={2}       // ← THIS CREATES THE GRID

        renderItem={renderCanto}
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
  cantoCard: {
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
  cantoCardDark: {
    backgroundColor: '#1e1e1e',
  },
  cantoNumberBadge: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: '#FF6B35',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 16,
  },
  cantoNumberText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: 'bold',
  },
  cantoContent: {
    flex: 1,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  cantoTitle: {
    flex: 1,
    fontSize: 18,
    fontWeight: '600',
    color: '#333',
  },
  loader: {
    flex: 1,
  },
  row: {
  justifyContent: "space-between",
  marginBottom: 16,
},

card: {
  width: "48%",
  backgroundColor: "#fff",
  borderRadius: 16,
  padding: 12,
  alignItems: "center",
  shadowColor: "#000",
  shadowOpacity: 0.1,
  shadowRadius: 4,
  elevation: 3,
},

cardDark: {
  backgroundColor: "#1e1e1e",
},

cardImage: {
  width: 80,
  height: 80,
  borderRadius: 12,
  marginBottom: 10,
},

cardNumber: {
  fontSize: 14,
  fontWeight: "bold",
  color: "#FF6B35",
  marginBottom: 6,
},

cardTitle: {
  fontSize: 16,
  fontWeight: "600",
  textAlign: "center",
  color: "#333",
},

});
