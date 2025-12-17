import "./global.css"
import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  Image,
  Alert,
  RefreshControl,
  Modal,
  SafeAreaView,
  StyleSheet,
} from 'react-native';
import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Ionicons } from '@expo/vector-icons';

const cities = [
  'New York',
  'London',
  'Tokyo',
  'Paris',
  'Sydney',
  'Mumbai',
  'Toronto',
  'Berlin',
];

import { useRouter, useFocusEffect } from 'expo-router';

export default function Index() {
  const router = useRouter();
  const [selectedCity, setSelectedCity] = useState('New York');
  const [news, setNews] = useState([]);
  const [loading, setLoading] = useState(false);
  const [showCityPicker, setShowCityPicker] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [bookmarkedUrls, setBookmarkedUrls] = useState(new Set());

  const API_KEY = '6c5c8f4b7d4f4c6eb5f5b8e0d1b6c3a7';

  useEffect(() => {
    loadSavedCity();
    loadBookmarks();
  }, []);

  useEffect(() => {
    fetchNews();
  }, [selectedCity]);

  // Refresh bookmarks when tab comes into focus
  useFocusEffect(
    React.useCallback(() => {
      loadBookmarks();
    }, [])
  );

  const loadBookmarks = async () => {
    try {
      const existingBookmarks = await AsyncStorage.getItem('bookmarks');
      if (existingBookmarks) {
        const bookmarks = JSON.parse(existingBookmarks);
        const urls = new Set(bookmarks.map(bookmark => bookmark.url));
        setBookmarkedUrls(urls);
      }
    } catch (error) {
      console.error('Error loading bookmarks:', error);
    }
  };

  const loadSavedCity = async () => {
    try {
      const savedCity = await AsyncStorage.getItem('selectedCity');
      if (savedCity) {
        setSelectedCity(savedCity);
      }
    } catch (error) {
      console.error('Error loading saved city:', error);
    }
  };

  const saveCity = async (city) => {
    try {
      await AsyncStorage.setItem('selectedCity', city);
    } catch (error) {
      console.error('Error saving city:', error);
    }
  };

  const fetchNews = async () => {
    setLoading(true);
    try {
      const response = await axios.get(
        `https://gnews.io/api/v4/search?q=${selectedCity}&lang=en&country=us&max=20&apikey=${API_KEY}`
      );
      setNews(response.data.articles || []);
    } catch (error) {
      // Silently fall back to sample data for frontend demo
      setSampleNews();
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const setSampleNews = () => {
    const sampleArticles = [
      {
        title: `${selectedCity} City Council Announces New Public Transport Initiative`,
        description: 'The city council has unveiled plans for expanding public transportation to reduce traffic congestion and improve air quality.',
        image: 'https://images.unsplash.com/photo-1544620347-c4fd4a3d5957?w=400&h=200&fit=crop&crop=center',
        url: 'https://example.com/transport-news',
        publishedAt: new Date().toISOString(),
      },
      {
        title: `${selectedCity} Weather Update: Clear Skies Ahead`,
        description: 'Weather services predict clear skies and sunny conditions for the next few days with temperatures reaching 75°F.',
        image: 'https://images.unsplash.com/photo-1504608524841-42fe6f032b4b?w=400&h=200&fit=crop&crop=center',
        url: 'https://example.com/weather-news',
        publishedAt: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
      },
      {
        title: `${selectedCity} Tech Hub Opens New Innovation Center`,
        description: 'A new innovation center has opened to support local startups and entrepreneurs with state-of-the-art facilities.',
        image: 'https://images.unsplash.com/photo-1497366216548-37526070297c?w=400&h=200&fit=crop&crop=center',
        url: 'https://example.com/tech-news',
        publishedAt: new Date(Date.now() - 4 * 60 * 60 * 1000).toISOString(),
      },
      {
        title: `${selectedCity} Parks Department Unveils Green Initiative`,
        description: 'New sustainability program aims to plant 10,000 trees across the city over the next two years.',
        image: 'https://images.unsplash.com/photo-1441974231531-c6227db76b6e?w=400&h=200&fit=crop&crop=center',
        url: 'https://example.com/parks-news',
        publishedAt: new Date(Date.now() - 6 * 60 * 60 * 1000).toISOString(),
      },
      {
        title: `${selectedCity} Downtown Festival This Weekend`,
        description: 'Annual downtown festival featuring local musicians, food vendors, and family activities returns this Saturday.',
        image: 'https://images.unsplash.com/photo-1533174072545-7a4b6ad7a6c3?w=400&h=200&fit=crop&crop=center',
        url: 'https://example.com/festival-news',
        publishedAt: new Date(Date.now() - 8 * 60 * 60 * 1000).toISOString(),
      },
      {
        title: `${selectedCity} Sports Team Wins Championship`,
        description: 'Local basketball team defeats rivals in thrilling final game to claim the regional championship title.',
        image: 'https://images.unsplash.com/photo-1546519638-68e109498ffc?w=400&h=200&fit=crop&crop=center',
        url: 'https://example.com/sports-news',
        publishedAt: new Date(Date.now() - 10 * 60 * 60 * 1000).toISOString(),
      },
    ];
    setNews(sampleArticles);
  };

  const onRefresh = () => {
    setRefreshing(true);
    fetchNews();
  };

  const handleCityChange = (city) => {
    setSelectedCity(city);
    saveCity(city);
    setShowCityPicker(false);
  };

  const toggleBookmark = async (article) => {
    try {
      const existingBookmarks = await AsyncStorage.getItem('bookmarks');
      const bookmarks = existingBookmarks ? JSON.parse(existingBookmarks) : [];
      
      const isAlreadyBookmarked = bookmarks.some(bookmark => bookmark.url === article.url);
      
      if (isAlreadyBookmarked) {
        // Remove bookmark
        const updatedBookmarks = bookmarks.filter(bookmark => bookmark.url !== article.url);
        await AsyncStorage.setItem('bookmarks', JSON.stringify(updatedBookmarks));
        setBookmarkedUrls(prev => {
          const newSet = new Set(prev);
          newSet.delete(article.url);
          return newSet;
        });
        // Trigger storage change event  
        await AsyncStorage.setItem('bookmarksLastModified', Date.now().toString());
        Alert.alert('Success', 'Bookmark removed!');
      } else {
        // Add bookmark
        bookmarks.push({ ...article, bookmarkedAt: new Date().toISOString() });
        await AsyncStorage.setItem('bookmarks', JSON.stringify(bookmarks));
        setBookmarkedUrls(prev => new Set([...prev, article.url]));
        // Trigger storage change event
        await AsyncStorage.setItem('bookmarksLastModified', Date.now().toString());
        Alert.alert('Success', 'Article saved to bookmarks!');
      }
    } catch (error) {
      Alert.alert('Error', 'Failed to update bookmark');
    }
  };

  const openArticle = (article) => {
    router.push({
      pathname: '/webview',
      params: { article: JSON.stringify(article) }
    });
  };

  const renderNewsItem = ({ item }) => {
    const isBookmarked = bookmarkedUrls.has(item.url);
    
    return (
      <TouchableOpacity style={styles.newsItem} onPress={() => openArticle(item)}>
        <Image source={{ uri: item.image }} style={styles.newsImage} />
        <View style={styles.newsContent}>
          <Text style={styles.newsTitle} numberOfLines={2}>
            {item.title}
          </Text>
          <Text style={styles.newsDescription} numberOfLines={3}>
            {item.description}
          </Text>
          <View style={styles.newsFooter}>
            <Text style={styles.newsDate}>
              {new Date(item.publishedAt).toLocaleDateString()}
            </Text>
            <TouchableOpacity
              style={[
                styles.bookmarkButton,
                isBookmarked && styles.bookmarkButtonActive
              ]}
              onPress={() => toggleBookmark(item)}
            >
              <Ionicons 
                name={isBookmarked ? "bookmark" : "bookmark-outline"} 
                size={20} 
                color={isBookmarked ? "white" : "#999"} 
              />
            </TouchableOpacity>
          </View>
        </View>
      </TouchableOpacity>
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>City Pulse</Text>
        <TouchableOpacity
          style={styles.cityButton}
          onPress={() => setShowCityPicker(true)}
        >
          <Text style={styles.cityButtonText}>{selectedCity}</Text>
          <Ionicons name="chevron-down" size={16} color="#007AFF" />
        </TouchableOpacity>
      </View>

      <FlatList
        data={news}
        renderItem={renderNewsItem}
        keyExtractor={(item, index) => index.toString()}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
        contentContainerStyle={styles.newsList}
        showsVerticalScrollIndicator={false}
      />

      <Modal
        animationType="slide"
        transparent={true}
        visible={showCityPicker}
        onRequestClose={() => setShowCityPicker(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Select City</Text>
              <TouchableOpacity
                style={styles.closeIcon}
                onPress={() => setShowCityPicker(false)}
              >
                <Ionicons name="close" size={24} color="#666" />
              </TouchableOpacity>
            </View>
            
            <FlatList
              data={cities}
              renderItem={({ item }) => (
                <TouchableOpacity
                  style={[
                    styles.cityOption,
                    selectedCity === item && styles.cityOptionSelected
                  ]}
                  onPress={() => handleCityChange(item)}
                >
                  <Text style={[
                    styles.cityOptionText,
                    selectedCity === item && styles.cityOptionTextSelected
                  ]}>
                    {item}
                  </Text>
                  {selectedCity === item && (
                    <Ionicons name="checkmark" size={20} color="#007AFF" />
                  )}
                </TouchableOpacity>
              )}
              keyExtractor={(item) => item}
              showsVerticalScrollIndicator={false}
              style={styles.cityList}
            />
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
    backgroundColor: 'white',
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333',
  },
  cityButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f0f0f0',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 20,
  },
  cityButtonText: {
    color: '#007AFF',
    fontWeight: '600',
    marginRight: 4,
  },
  newsList: {
    padding: 15,
  },
  newsItem: {
    backgroundColor: 'white',
    borderRadius: 12,
    marginBottom: 15,
    overflow: 'hidden',
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 3,
  },
  newsImage: {
    width: '100%',
    height: 200,
    backgroundColor: '#f0f0f0',
  },
  newsContent: {
    padding: 15,
  },
  newsTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 8,
    lineHeight: 22,
  },
  newsDescription: {
    fontSize: 14,
    color: '#666',
    lineHeight: 20,
    marginBottom: 12,
  },
  newsFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  newsDate: {
    fontSize: 12,
    color: '#999',
  },
  bookmarkButton: {
    padding: 8,
    borderRadius: 16,
  },
  bookmarkButtonActive: {
    backgroundColor: '#007AFF',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContent: {
    backgroundColor: 'white',
    borderRadius: 20,
    padding: 0,
    margin: 20,
    maxHeight: '70%',
    minWidth: 300,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
  },
  closeIcon: {
    padding: 4,
  },
  cityList: {
    maxHeight: 300,
  },
  cityOption: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#f5f5f5',
  },
  cityOptionSelected: {
    backgroundColor: '#f0f8ff',
  },
  cityOptionText: {
    fontSize: 16,
    color: '#333',
  },
  cityOptionTextSelected: {
    color: '#007AFF',
    fontWeight: '600',
  },
});
