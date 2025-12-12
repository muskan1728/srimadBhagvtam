import Constants from 'expo-constants';

const BACKEND_URL = Constants.expoConfig?.extra?.EXPO_PUBLIC_BACKEND_URL || process.env.EXPO_PUBLIC_BACKEND_URL || 'http://localhost:8001';

export const API_BASE_URL = `${BACKEND_URL}/api`;

export const API_ENDPOINTS = {
  cantos: `${API_BASE_URL}/cantos`,
  chapters: (cantoNumber: number) => `${API_BASE_URL}/cantos/${cantoNumber}/chapters`,
  verses: (chapterId: number) => `${API_BASE_URL}/chapters/${chapterId}/verses`,
  verse: (verseId: number) => `${API_BASE_URL}/verses/${verseId}`,
  search: `${API_BASE_URL}/search`,
  bookmarks: `${API_BASE_URL}/bookmarks`,
  addBookmark: `${API_BASE_URL}/bookmarks`,
  removeBookmark: (verseId: number) => `${API_BASE_URL}/bookmarks/${verseId}`,
  checkBookmark: (verseId: number) => `${API_BASE_URL}/bookmarks/check/${verseId}`,
};
