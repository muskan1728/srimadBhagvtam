from fastapi import FastAPI, APIRouter, HTTPException, Query
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
import sqlite3
from typing import List, Optional
from datetime import datetime
from pathlib import Path

# Path to your SQLite DB
DB_PATH = r"C:\Users\muska_tj35bp5\OneDrive\Documents\srimadBhagvtam\SrimadBhagavatam2.db"

# FastAPI app
app = FastAPI()
api_router = APIRouter(prefix="/api")


# ---------------------------
# Database Helper
# ---------------------------
def get_db():
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    return conn


# ---------------------------
# Pydantic Models
# ---------------------------
class Canto(BaseModel):
    id: int
    cantoNumber: int
    cantotitle: str


class Chapter(BaseModel):
    id: int
    cantoId: int
    chapterNumber: int
    chapterName: str


class Verse(BaseModel):
    id: int
    chapterId: int
    verseNumber: int
    text: str
    synonyms: str
    translation: str
    purport: str


# ===========================
# CANTO ROUTES
# ===========================
@api_router.get("/cantos", response_model=List[Canto])
async def get_cantos():
    conn = get_db()
    cur = conn.cursor()
    rows = cur.execute("SELECT * FROM Cantos ORDER BY cantoNumber ASC").fetchall()
    print(rows)
    conn.close()
    return [dict(r) for r in rows]


@api_router.get("/cantos/{canto_number}", response_model=Canto)
async def get_canto(canto_number: int):
    conn = get_db()
    cur = conn.cursor()
    row = cur.execute(
        "SELECT * FROM Cantos WHERE cantoNumber = ?", (canto_number,)
    ).fetchone()
    conn.close()

    if not row:
        raise HTTPException(status_code=404, detail="Canto not found")

    return dict(row)


@api_router.get("/cantos/{canto_number}/chapters", response_model=List[Chapter])
async def get_chapters(canto_number: int):
    conn = get_db()
    cur = conn.cursor()

    # Find the canto
    canto = cur.execute(
        "SELECT id FROM Cantos WHERE cantoNumber = ?", (canto_number,)
    ).fetchone()

    if not canto:
        raise HTTPException(status_code=404, detail="Canto not found")

    rows = cur.execute(
        "SELECT * FROM Chapters WHERE cantoId = ? ORDER BY chapterNumber ASC",
        (canto["id"],)
    ).fetchall()

    conn.close()
    return [dict(r) for r in rows]


# ===========================
# CHAPTER ROUTES
# ===========================
@api_router.get("/chapters/{chapter_id}", response_model=Chapter)
async def get_chapter(chapter_id: int):
    conn = get_db()
    cur = conn.cursor()
    row = cur.execute(
        "SELECT * FROM Chapters WHERE id = ?", (chapter_id,)
    ).fetchone()
    conn.close()

    if not row:
        raise HTTPException(status_code=404, detail="Chapter not found")

    return dict(row)


@api_router.get("/chapters/{chapter_id}/verses", response_model=List[Verse])
async def get_verses(chapter_id: int):
    conn = get_db()
    cur = conn.cursor()

    rows = cur.execute(
        "SELECT * FROM Verses WHERE chapterId = ? ORDER BY verseNumber ASC",
        (chapter_id,)
    ).fetchall()

    conn.close()
    return [dict(r) for r in rows]


# ===========================
# VERSE ROUTES
# ===========================
@api_router.get("/verses/{verse_id}", response_model=Verse)
async def get_verse(verse_id: int):
    conn = get_db()
    cur = conn.cursor()

    row = cur.execute(
        "SELECT * FROM Verses WHERE id = ?", (verse_id,)
    ).fetchone()

    conn.close()

    if not row:
        raise HTTPException(status_code=404, detail="Verse not found")

    return dict(row)


# ===========================
# SEARCH ROUTE
# ===========================
@api_router.get("/search", response_model=Optional[Verse])
async def search_verse(
    canto: int = Query(...),
    chapter: int = Query(...),
    verse: int = Query(...)
):
    conn = get_db()
    cur = conn.cursor()

    # Find canto
    canto_row = cur.execute(
        "SELECT id FROM Cantos WHERE cantoNumber = ?", (canto,)
    ).fetchone()
    if not canto_row:
        raise HTTPException(status_code=404, detail="Canto not found")

    # Find chapter
    chapter_row = cur.execute(
        "SELECT id FROM Chapters WHERE cantoId = ? AND chapterNumber = ?",
        (canto_row["id"], chapter)
    ).fetchone()
    if not chapter_row:
        raise HTTPException(status_code=404, detail="Chapter not found")

    # Find verse
    verse_row = cur.execute(
        "SELECT * FROM Verses WHERE chapterId = ? AND verseNumber = ?",
        (chapter_row["id"], verse)
    ).fetchone()

    conn.close()

    if not verse_row:
        raise HTTPException(status_code=404, detail="Verse not found")

    return dict(verse_row)


# ===========================
# CORS + ROUTER
# ===========================
app.include_router(api_router)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
    allow_credentials=True,
)
