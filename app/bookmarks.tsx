import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  Image,
  Alert,
  SafeAreaView,
  StyleSheet,
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Ionicons } from '@expo/vector-icons';
import { useRouter, useFocusEffect } from 'expo-router';

export default function BookmarksScreen() {
  const router = useRouter();
  const [bookmarks, setBookmarks] = useState([]);
  const [loading, setLoading] = useState(true);

  useFocusEffect(
    React.useCallback(() => {
      loadBookmarks();
    }, [])
  );

  const loadBookmarks = async () => {
    try {
      const savedBookmarks = await AsyncStorage.getItem('bookmarks');
      if (savedBookmarks) {
        setBookmarks(JSON.parse(savedBookmarks));
      }
    } catch (error) {
      console.error('Error loading bookmarks:', error);
    } finally {
      setLoading(false);
    }
  };

  const removeBookmark = async (articleUrl) => {
    try {
      const updatedBookmarks = bookmarks.filter(
        (bookmark) => bookmark.url !== articleUrl
      );
      setBookmarks(updatedBookmarks);
      await AsyncStorage.setItem('bookmarks', JSON.stringify(updatedBookmarks));
      
      // Trigger a storage change event to notify other tabs
      await AsyncStorage.setItem('bookmarksLastModified', Date.now().toString());
      
      // Show success feedback without blocking UI
      setTimeout(() => {
        Alert.alert('Success', 'Bookmark removed!');
      }, 100);
    } catch (error) {
      Alert.alert('Error', 'Failed to remove bookmark');
    }
  };

  const openArticle = (article) => {
    router.push({
      pathname: '/webview',
      params: { article: JSON.stringify(article) }
    });
  };

  const renderBookmarkItem = ({ item }) => (
    <View style={styles.bookmarkItem}>
      <TouchableOpacity onPress={() => openArticle(item)} style={styles.articleTouchable}>
        <Image source={{ uri: item.image }} style={styles.bookmarkImage} />
        <View style={styles.bookmarkContent}>
          <Text style={styles.bookmarkTitle} numberOfLines={2}>
            {item.title}
          </Text>
          <Text style={styles.bookmarkDescription} numberOfLines={2}>
            {item.description}
          </Text>
          <View style={styles.bookmarkFooter}>
            <Text style={styles.bookmarkDate}>
              Saved on {new Date(item.bookmarkedAt).toLocaleDateString()}
            </Text>
          </View>
        </View>
      </TouchableOpacity>
      <TouchableOpacity
        style={styles.removeButton}
        onPress={(e) => {
          e.stopPropagation();
          removeBookmark(item.url);
        }}
        hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
      >
        <Ionicons name="trash-outline" size={20} color="#ff4444" />
      </TouchableOpacity>
    </View>
  );

  const renderEmptyState = () => (
    <View style={styles.emptyState}>
      <Ionicons name="bookmark-outline" size={64} color="#ccc" />
      <Text style={styles.emptyStateTitle}>No Bookmarks Yet</Text>
      <Text style={styles.emptyStateDescription}>
        Save articles from the news feed to read them later
      </Text>
    </View>
  );

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Bookmarks</Text>
        <Text style={styles.count}>{bookmarks.length} saved</Text>
      </View>

      <FlatList
        data={bookmarks}
        renderItem={renderBookmarkItem}
        keyExtractor={(item, index) => index.toString()}
        contentContainerStyle={styles.bookmarksList}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={renderEmptyState}
      />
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
  count: {
    fontSize: 14,
    color: '#666',
  },
  bookmarksList: {
    padding: 15,
    flexGrow: 1,
  },
  bookmarkItem: {
    backgroundColor: 'white',
    borderRadius: 12,
    marginBottom: 15,
    overflow: 'hidden',
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 3,
    position: 'relative',
  },
  articleTouchable: {
    flex: 1,
  },
  bookmarkImage: {
    width: '100%',
    height: 150,
    backgroundColor: '#f0f0f0',
  },
  bookmarkContent: {
    padding: 15,
  },
  bookmarkTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 8,
    lineHeight: 22,
  },
  bookmarkDescription: {
    fontSize: 14,
    color: '#666',
    lineHeight: 20,
    marginBottom: 12,
  },
  bookmarkFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  bookmarkDate: {
    fontSize: 12,
    color: '#999',
  },
  removeButton: {
    position: 'absolute',
    top: 10,
    right: 10,
    backgroundColor: 'rgba(255, 255, 255, 0.9)',
    padding: 8,
    borderRadius: 20,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.2,
    shadowRadius: 2,
  },
  emptyState: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 40,
  },
  emptyStateTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#999',
    marginTop: 16,
    marginBottom: 8,
  },
  emptyStateDescription: {
    fontSize: 14,
    color: '#999',
    textAlign: 'center',
    lineHeight: 20,
  },
});