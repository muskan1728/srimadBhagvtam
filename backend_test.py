#!/usr/bin/env python3
"""
Srimad Bhagavatam Backend API Test Suite
Tests all backend endpoints for the Srimad Bhagavatam application
"""

import requests
import json
import sys
from typing import Dict, Any, List

# Backend URL from environment
BACKEND_URL = "https://bhagvatam-reader.preview.emergentagent.com/api"

class SrimadBhagavatamTester:
    def __init__(self):
        self.base_url = BACKEND_URL
        self.test_results = []
        self.session = requests.Session()
        
    def log_test(self, test_name: str, success: bool, message: str, details: Dict = None):
        """Log test results"""
        result = {
            "test": test_name,
            "success": success,
            "message": message,
            "details": details or {}
        }
        self.test_results.append(result)
        status = "✅ PASS" if success else "❌ FAIL"
        print(f"{status}: {test_name} - {message}")
        if details and not success:
            print(f"   Details: {details}")
    
    def test_get_cantos(self):
        """Test GET /api/cantos - Should return 12 cantos"""
        try:
            response = self.session.get(f"{self.base_url}/cantos", timeout=10)
            
            if response.status_code != 200:
                self.log_test("Get All Cantos", False, f"HTTP {response.status_code}", 
                            {"response": response.text})
                return False
            
            cantos = response.json()
            
            if not isinstance(cantos, list):
                self.log_test("Get All Cantos", False, "Response is not a list", 
                            {"response_type": type(cantos).__name__})
                return False
            
            if len(cantos) != 12:
                self.log_test("Get All Cantos", False, f"Expected 12 cantos, got {len(cantos)}")
                return False
            
            # Check structure of first canto
            if cantos:
                first_canto = cantos[0]
                required_fields = ['canto_id', 'canto_number', 'canto_title']
                missing_fields = [field for field in required_fields if field not in first_canto]
                
                if missing_fields:
                    self.log_test("Get All Cantos", False, f"Missing fields: {missing_fields}")
                    return False
                
                # Check if canto has Hindi title
                if not first_canto.get('canto_title'):
                    self.log_test("Get All Cantos", False, "Canto title is empty")
                    return False
            
            self.log_test("Get All Cantos", True, f"Successfully retrieved {len(cantos)} cantos")
            return True
            
        except requests.exceptions.RequestException as e:
            self.log_test("Get All Cantos", False, f"Request failed: {str(e)}")
            return False
        except Exception as e:
            self.log_test("Get All Cantos", False, f"Unexpected error: {str(e)}")
            return False
    
    def test_get_chapters_for_canto(self, canto_number: int = 1):
        """Test GET /api/cantos/{canto_number}/chapters"""
        try:
            response = self.session.get(f"{self.base_url}/cantos/{canto_number}/chapters", timeout=10)
            
            if response.status_code != 200:
                self.log_test("Get Chapters for Canto", False, f"HTTP {response.status_code}", 
                            {"response": response.text})
                return False
            
            chapters = response.json()
            
            if not isinstance(chapters, list):
                self.log_test("Get Chapters for Canto", False, "Response is not a list")
                return False
            
            if len(chapters) == 0:
                self.log_test("Get Chapters for Canto", False, "No chapters found for canto 1")
                return False
            
            # Check structure of first chapter
            if chapters:
                first_chapter = chapters[0]
                required_fields = ['chapter_id', 'canto_id', 'chapter_number', 'chapter_name']
                missing_fields = [field for field in required_fields if field not in first_chapter]
                
                if missing_fields:
                    self.log_test("Get Chapters for Canto", False, f"Missing fields: {missing_fields}")
                    return False
            
            self.log_test("Get Chapters for Canto", True, f"Successfully retrieved {len(chapters)} chapters for canto {canto_number}")
            return True
            
        except requests.exceptions.RequestException as e:
            self.log_test("Get Chapters for Canto", False, f"Request failed: {str(e)}")
            return False
        except Exception as e:
            self.log_test("Get Chapters for Canto", False, f"Unexpected error: {str(e)}")
            return False
    
    def test_get_verses_for_chapter(self, chapter_id: int = 1):
        """Test GET /api/chapters/{chapter_id}/verses"""
        try:
            response = self.session.get(f"{self.base_url}/chapters/{chapter_id}/verses", timeout=10)
            
            if response.status_code != 200:
                self.log_test("Get Verses for Chapter", False, f"HTTP {response.status_code}", 
                            {"response": response.text})
                return False
            
            verses = response.json()
            
            if not isinstance(verses, list):
                self.log_test("Get Verses for Chapter", False, "Response is not a list")
                return False
            
            if len(verses) == 0:
                self.log_test("Get Verses for Chapter", False, "No verses found for chapter 1")
                return False
            
            # Check structure of first verse
            if verses:
                first_verse = verses[0]
                required_fields = ['verse_id', 'chapter_id', 'verse_number', 'text', 'synonyms', 'translation', 'purport']
                missing_fields = [field for field in required_fields if field not in first_verse]
                
                if missing_fields:
                    self.log_test("Get Verses for Chapter", False, f"Missing fields: {missing_fields}")
                    return False
                
                # Check if verse has Sanskrit text
                if not first_verse.get('text'):
                    self.log_test("Get Verses for Chapter", False, "Verse text (Sanskrit) is empty")
                    return False
                
                # Check if verse has translation
                if not first_verse.get('translation'):
                    self.log_test("Get Verses for Chapter", False, "Verse translation is empty")
                    return False
                
                # Check if verse has purport
                if not first_verse.get('purport'):
                    self.log_test("Get Verses for Chapter", False, "Verse purport is empty")
                    return False
            
            self.log_test("Get Verses for Chapter", True, f"Successfully retrieved {len(verses)} verses for chapter {chapter_id}")
            return True
            
        except requests.exceptions.RequestException as e:
            self.log_test("Get Verses for Chapter", False, f"Request failed: {str(e)}")
            return False
        except Exception as e:
            self.log_test("Get Verses for Chapter", False, f"Unexpected error: {str(e)}")
            return False
    
    def test_get_single_verse(self, verse_id: int = 1):
        """Test GET /api/verses/{verse_id}"""
        try:
            response = self.session.get(f"{self.base_url}/verses/{verse_id}", timeout=10)
            
            if response.status_code != 200:
                self.log_test("Get Single Verse", False, f"HTTP {response.status_code}", 
                            {"response": response.text})
                return False
            
            verse = response.json()
            
            if not isinstance(verse, dict):
                self.log_test("Get Single Verse", False, "Response is not a dictionary")
                return False
            
            required_fields = ['verse_id', 'chapter_id', 'verse_number', 'text', 'synonyms', 'translation', 'purport']
            missing_fields = [field for field in required_fields if field not in verse]
            
            if missing_fields:
                self.log_test("Get Single Verse", False, f"Missing fields: {missing_fields}")
                return False
            
            # Validate content
            if not verse.get('text'):
                self.log_test("Get Single Verse", False, "Sanskrit text is empty")
                return False
            
            if not verse.get('translation'):
                self.log_test("Get Single Verse", False, "Translation is empty")
                return False
            
            if not verse.get('purport'):
                self.log_test("Get Single Verse", False, "Purport is empty")
                return False
            
            self.log_test("Get Single Verse", True, f"Successfully retrieved verse {verse_id} with all content")
            return True
            
        except requests.exceptions.RequestException as e:
            self.log_test("Get Single Verse", False, f"Request failed: {str(e)}")
            return False
        except Exception as e:
            self.log_test("Get Single Verse", False, f"Unexpected error: {str(e)}")
            return False
    
    def test_search_verse(self, canto: int = 1, chapter: int = 1, verse: int = 1):
        """Test GET /api/search?canto=1&chapter=1&verse=1"""
        try:
            params = {"canto": canto, "chapter": chapter, "verse": verse}
            response = self.session.get(f"{self.base_url}/search", params=params, timeout=10)
            
            if response.status_code != 200:
                self.log_test("Search Verse", False, f"HTTP {response.status_code}", 
                            {"response": response.text, "params": params})
                return False
            
            verse_data = response.json()
            
            if not isinstance(verse_data, dict):
                self.log_test("Search Verse", False, "Response is not a dictionary")
                return False
            
            required_fields = ['verse_id', 'chapter_id', 'verse_number', 'text', 'synonyms', 'translation', 'purport']
            missing_fields = [field for field in required_fields if field not in verse_data]
            
            if missing_fields:
                self.log_test("Search Verse", False, f"Missing fields: {missing_fields}")
                return False
            
            # Verify this is the correct verse
            if verse_data.get('verse_number') != verse:
                self.log_test("Search Verse", False, f"Expected verse {verse}, got verse {verse_data.get('verse_number')}")
                return False
            
            self.log_test("Search Verse", True, f"Successfully found verse {canto}.{chapter}.{verse}")
            return True
            
        except requests.exceptions.RequestException as e:
            self.log_test("Search Verse", False, f"Request failed: {str(e)}")
            return False
        except Exception as e:
            self.log_test("Search Verse", False, f"Unexpected error: {str(e)}")
            return False
    
    def test_add_bookmark(self, verse_id: int = 1, user_id: str = "default_user"):
        """Test POST /api/bookmarks"""
        try:
            payload = {"verse_id": verse_id, "user_id": user_id}
            response = self.session.post(f"{self.base_url}/bookmarks", 
                                       json=payload, timeout=10)
            
            if response.status_code not in [200, 201]:
                self.log_test("Add Bookmark", False, f"HTTP {response.status_code}", 
                            {"response": response.text, "payload": payload})
                return False
            
            result = response.json()
            
            if not isinstance(result, dict):
                self.log_test("Add Bookmark", False, "Response is not a dictionary")
                return False
            
            if "message" not in result:
                self.log_test("Add Bookmark", False, "No message in response")
                return False
            
            self.log_test("Add Bookmark", True, f"Successfully added bookmark for verse {verse_id}")
            return True
            
        except requests.exceptions.RequestException as e:
            self.log_test("Add Bookmark", False, f"Request failed: {str(e)}")
            return False
        except Exception as e:
            self.log_test("Add Bookmark", False, f"Unexpected error: {str(e)}")
            return False
    
    def test_get_bookmarks(self, user_id: str = "default_user"):
        """Test GET /api/bookmarks?user_id=default_user"""
        try:
            params = {"user_id": user_id}
            response = self.session.get(f"{self.base_url}/bookmarks", params=params, timeout=10)
            
            if response.status_code != 200:
                self.log_test("Get Bookmarks", False, f"HTTP {response.status_code}", 
                            {"response": response.text})
                return False
            
            bookmarks = response.json()
            
            if not isinstance(bookmarks, list):
                self.log_test("Get Bookmarks", False, "Response is not a list")
                return False
            
            # Should have at least one bookmark from previous test
            if len(bookmarks) == 0:
                self.log_test("Get Bookmarks", False, "No bookmarks found (expected at least 1 from previous test)")
                return False
            
            # Check structure of first bookmark
            if bookmarks:
                first_bookmark = bookmarks[0]
                required_fields = ['verse_id', 'chapter_id', 'verse_number', 'text', 'synonyms', 'translation', 'purport']
                missing_fields = [field for field in required_fields if field not in first_bookmark]
                
                if missing_fields:
                    self.log_test("Get Bookmarks", False, f"Missing fields in bookmark: {missing_fields}")
                    return False
            
            self.log_test("Get Bookmarks", True, f"Successfully retrieved {len(bookmarks)} bookmarks")
            return True
            
        except requests.exceptions.RequestException as e:
            self.log_test("Get Bookmarks", False, f"Request failed: {str(e)}")
            return False
        except Exception as e:
            self.log_test("Get Bookmarks", False, f"Unexpected error: {str(e)}")
            return False
    
    def test_check_bookmark_status(self, verse_id: int = 1, user_id: str = "default_user"):
        """Test GET /api/bookmarks/check/{verse_id}?user_id=default_user"""
        try:
            params = {"user_id": user_id}
            response = self.session.get(f"{self.base_url}/bookmarks/check/{verse_id}", 
                                      params=params, timeout=10)
            
            if response.status_code != 200:
                self.log_test("Check Bookmark Status", False, f"HTTP {response.status_code}", 
                            {"response": response.text})
                return False
            
            result = response.json()
            
            if not isinstance(result, dict):
                self.log_test("Check Bookmark Status", False, "Response is not a dictionary")
                return False
            
            if "bookmarked" not in result:
                self.log_test("Check Bookmark Status", False, "No 'bookmarked' field in response")
                return False
            
            if not isinstance(result["bookmarked"], bool):
                self.log_test("Check Bookmark Status", False, "'bookmarked' field is not boolean")
                return False
            
            # Should be True since we added a bookmark in previous test
            if not result["bookmarked"]:
                self.log_test("Check Bookmark Status", False, f"Expected verse {verse_id} to be bookmarked, but it's not")
                return False
            
            self.log_test("Check Bookmark Status", True, f"Verse {verse_id} is correctly marked as bookmarked")
            return True
            
        except requests.exceptions.RequestException as e:
            self.log_test("Check Bookmark Status", False, f"Request failed: {str(e)}")
            return False
        except Exception as e:
            self.log_test("Check Bookmark Status", False, f"Unexpected error: {str(e)}")
            return False
    
    def test_remove_bookmark(self, verse_id: int = 1, user_id: str = "default_user"):
        """Test DELETE /api/bookmarks/{verse_id}?user_id=default_user"""
        try:
            params = {"user_id": user_id}
            response = self.session.delete(f"{self.base_url}/bookmarks/{verse_id}", 
                                         params=params, timeout=10)
            
            if response.status_code not in [200, 204]:
                self.log_test("Remove Bookmark", False, f"HTTP {response.status_code}", 
                            {"response": response.text})
                return False
            
            result = response.json()
            
            if not isinstance(result, dict):
                self.log_test("Remove Bookmark", False, "Response is not a dictionary")
                return False
            
            if "message" not in result:
                self.log_test("Remove Bookmark", False, "No message in response")
                return False
            
            self.log_test("Remove Bookmark", True, f"Successfully removed bookmark for verse {verse_id}")
            return True
            
        except requests.exceptions.RequestException as e:
            self.log_test("Remove Bookmark", False, f"Request failed: {str(e)}")
            return False
        except Exception as e:
            self.log_test("Remove Bookmark", False, f"Unexpected error: {str(e)}")
            return False
    
    def run_all_tests(self):
        """Run all backend tests in sequence"""
        print(f"🚀 Starting Srimad Bhagavatam Backend API Tests")
        print(f"🔗 Backend URL: {self.base_url}")
        print("=" * 60)
        
        # Test basic endpoints first
        self.test_get_cantos()
        self.test_get_chapters_for_canto(1)
        self.test_get_verses_for_chapter(1)
        self.test_get_single_verse(1)
        self.test_search_verse(1, 1, 1)
        
        # Test bookmark functionality
        self.test_add_bookmark(1, "default_user")
        self.test_get_bookmarks("default_user")
        self.test_check_bookmark_status(1, "default_user")
        self.test_remove_bookmark(1, "default_user")
        
        # Summary
        print("=" * 60)
        passed = sum(1 for result in self.test_results if result["success"])
        total = len(self.test_results)
        
        print(f"📊 Test Summary: {passed}/{total} tests passed")
        
        if passed == total:
            print("🎉 All tests passed!")
            return True
        else:
            print("❌ Some tests failed. Check the details above.")
            failed_tests = [result for result in self.test_results if not result["success"]]
            print("\nFailed Tests:")
            for test in failed_tests:
                print(f"  - {test['test']}: {test['message']}")
            return False

def main():
    """Main function to run tests"""
    tester = SrimadBhagavatamTester()
    success = tester.run_all_tests()
    
    # Exit with appropriate code
    sys.exit(0 if success else 1)

if __name__ == "__main__":
    main()