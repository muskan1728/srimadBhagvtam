from fastapi import FastAPI, APIRouter, HTTPException, Query
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os
import logging
from pathlib import Path
from pydantic import BaseModel, Field
from typing import List, Optional
import uuid
from datetime import datetime


ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

# MongoDB connection
mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client['srimad_bhagavatam']

# Create the main app without a prefix
app = FastAPI()

# Create a router with the /api prefix
api_router = APIRouter(prefix="/api")


# Define Models
class Canto(BaseModel):
    canto_id: int
    canto_number: int
    canto_title: str

class Chapter(BaseModel):
    chapter_id: int
    canto_id: int
    chapter_number: int
    chapter_name: str

class Verse(BaseModel):
    verse_id: int
    chapter_id: int
    verse_number: int
    text: str
    synonyms: str
    translation: str
    purport: str

class BookmarkCreate(BaseModel):
    verse_id: int
    user_id: str = "default_user"  # For now, using default user

class Bookmark(BaseModel):
    verse_id: int
    user_id: str
    created_at: datetime = Field(default_factory=datetime.utcnow)


# Canto Routes
@api_router.get("/cantos", response_model=List[Canto])
async def get_cantos():
    """Get all cantos"""
    try:
        cantos = await db.cantos.find().sort("canto_number", 1).to_list(100)
        return [Canto(**{k: v for k, v in canto.items() if k != '_id'}) for canto in cantos]
    except Exception as e:
        logging.error(f"Error fetching cantos: {e}")
        raise HTTPException(status_code=500, detail=str(e))

@api_router.get("/cantos/{canto_number}", response_model=Canto)
async def get_canto(canto_number: int):
    """Get a specific canto by number"""
    try:
        canto = await db.cantos.find_one({"canto_number": canto_number})
        if not canto:
            raise HTTPException(status_code=404, detail="Canto not found")
        return Canto(**{k: v for k, v in canto.items() if k != '_id'})
    except HTTPException:
        raise
    except Exception as e:
        logging.error(f"Error fetching canto: {e}")
        raise HTTPException(status_code=500, detail=str(e))


# Chapter Routes
@api_router.get("/cantos/{canto_number}/chapters", response_model=List[Chapter])
async def get_chapters(canto_number: int):
    """Get all chapters for a specific canto"""
    try:
        # First find the canto
        canto = await db.cantos.find_one({"canto_number": canto_number})
        if not canto:
            raise HTTPException(status_code=404, detail="Canto not found")
        
        chapters = await db.chapters.find({"canto_id": canto['canto_id']}).sort("chapter_number", 1).to_list(1000)
        return [Chapter(**{k: v for k, v in chapter.items() if k != '_id'}) for chapter in chapters]
    except HTTPException:
        raise
    except Exception as e:
        logging.error(f"Error fetching chapters: {e}")
        raise HTTPException(status_code=500, detail=str(e))

@api_router.get("/chapters/{chapter_id}", response_model=Chapter)
async def get_chapter(chapter_id: int):
    """Get a specific chapter"""
    try:
        chapter = await db.chapters.find_one({"chapter_id": chapter_id})
        if not chapter:
            raise HTTPException(status_code=404, detail="Chapter not found")
        return Chapter(**{k: v for k, v in chapter.items() if k != '_id'})
    except HTTPException:
        raise
    except Exception as e:
        logging.error(f"Error fetching chapter: {e}")
        raise HTTPException(status_code=500, detail=str(e))


# Verse Routes
@api_router.get("/chapters/{chapter_id}/verses", response_model=List[Verse])
async def get_verses(chapter_id: int):
    """Get all verses for a specific chapter"""
    try:
        verses = await db.verses.find({"chapter_id": chapter_id}).sort("verse_number", 1).to_list(1000)
        return [Verse(**{k: v for k, v in verse.items() if k != '_id'}) for verse in verses]
    except Exception as e:
        logging.error(f"Error fetching verses: {e}")
        raise HTTPException(status_code=500, detail=str(e))

@api_router.get("/verses/{verse_id}", response_model=Verse)
async def get_verse(verse_id: int):
    """Get a specific verse by ID"""
    try:
        verse = await db.verses.find_one({"verse_id": verse_id})
        if not verse:
            raise HTTPException(status_code=404, detail="Verse not found")
        return Verse(**{k: v for k, v in verse.items() if k != '_id'})
    except HTTPException:
        raise
    except Exception as e:
        logging.error(f"Error fetching verse: {e}")
        raise HTTPException(status_code=500, detail=str(e))


# Search Route
@api_router.get("/search", response_model=Optional[Verse])
async def search_verse(
    canto: int = Query(..., description="Canto number"),
    chapter: int = Query(..., description="Chapter number"),
    verse: int = Query(..., description="Verse number")
):
    """Search for a verse by canto, chapter, and verse number"""
    try:
        # Find canto
        canto_doc = await db.cantos.find_one({"canto_number": canto})
        if not canto_doc:
            raise HTTPException(status_code=404, detail="Canto not found")
        
        # Find chapter
        chapter_doc = await db.chapters.find_one({
            "canto_id": canto_doc['canto_id'],
            "chapter_number": chapter
        })
        if not chapter_doc:
            raise HTTPException(status_code=404, detail="Chapter not found")
        
        # Find verse
        verse_doc = await db.verses.find_one({
            "chapter_id": chapter_doc['chapter_id'],
            "verse_number": verse
        })
        if not verse_doc:
            raise HTTPException(status_code=404, detail="Verse not found")
        
        return Verse(**{k: v for k, v in verse_doc.items() if k != '_id'})
    except HTTPException:
        raise
    except Exception as e:
        logging.error(f"Error searching verse: {e}")
        raise HTTPException(status_code=500, detail=str(e))


# Bookmark Routes
@api_router.post("/bookmarks")
async def add_bookmark(bookmark: BookmarkCreate):
    """Add a verse to bookmarks"""
    try:
        # Check if verse exists
        verse = await db.verses.find_one({"verse_id": bookmark.verse_id})
        if not verse:
            raise HTTPException(status_code=404, detail="Verse not found")
        
        # Check if already bookmarked
        existing = await db.bookmarks.find_one({
            "verse_id": bookmark.verse_id,
            "user_id": bookmark.user_id
        })
        if existing:
            return {"message": "Already bookmarked", "bookmark_id": str(existing['_id'])}
        
        # Add bookmark
        bookmark_data = {
            "verse_id": bookmark.verse_id,
            "user_id": bookmark.user_id,
            "created_at": datetime.utcnow()
        }
        result = await db.bookmarks.insert_one(bookmark_data)
        return {"message": "Bookmark added", "bookmark_id": str(result.inserted_id)}
    except HTTPException:
        raise
    except Exception as e:
        logging.error(f"Error adding bookmark: {e}")
        raise HTTPException(status_code=500, detail=str(e))

@api_router.get("/bookmarks")
async def get_bookmarks(user_id: str = "default_user"):
    """Get all bookmarked verses for a user"""
    try:
        bookmarks = await db.bookmarks.find({"user_id": user_id}).sort("created_at", -1).to_list(1000)
        
        # Fetch verse details for each bookmark
        verse_ids = [b['verse_id'] for b in bookmarks]
        verses = await db.verses.find({"verse_id": {"$in": verse_ids}}).to_list(1000)
        
        # Create a map for quick lookup
        verse_map = {v['verse_id']: Verse(**{k: v for k, v in v.items() if k != '_id'}) for v in verses}
        
        # Return verses in bookmark order
        result = []
        for bookmark in bookmarks:
            if bookmark['verse_id'] in verse_map:
                result.append(verse_map[bookmark['verse_id']])
        
        return result
    except Exception as e:
        logging.error(f"Error fetching bookmarks: {e}")
        raise HTTPException(status_code=500, detail=str(e))

@api_router.delete("/bookmarks/{verse_id}")
async def remove_bookmark(verse_id: int, user_id: str = "default_user"):
    """Remove a verse from bookmarks"""
    try:
        result = await db.bookmarks.delete_one({
            "verse_id": verse_id,
            "user_id": user_id
        })
        if result.deleted_count == 0:
            raise HTTPException(status_code=404, detail="Bookmark not found")
        return {"message": "Bookmark removed"}
    except HTTPException:
        raise
    except Exception as e:
        logging.error(f"Error removing bookmark: {e}")
        raise HTTPException(status_code=500, detail=str(e))

@api_router.get("/bookmarks/check/{verse_id}")
async def check_bookmark(verse_id: int, user_id: str = "default_user"):
    """Check if a verse is bookmarked"""
    try:
        bookmark = await db.bookmarks.find_one({
            "verse_id": verse_id,
            "user_id": user_id
        })
        return {"bookmarked": bookmark is not None}
    except Exception as e:
        logging.error(f"Error checking bookmark: {e}")
        raise HTTPException(status_code=500, detail=str(e))


# Include the router in the main app
app.include_router(api_router)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

# Configure logging
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)

@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()
