import asyncio
import sqlite3
import tempfile
import unittest
from pathlib import Path
from unittest.mock import patch
from fastapi import HTTPException, Request
from sqlalchemy import text
from sqlalchemy.exc import OperationalError
from app import database as db
from app.firestore_sqlite import FirestoreSQLiteSnapshotStore


class SnapshotReads(unittest.IsolatedAsyncioTestCase):
    async def test_parallel_readers(self):
        with tempfile.TemporaryDirectory() as folder:
            path = Path(folder) / "source.db"
            with sqlite3.connect(path) as conn:
                conn.execute("CREATE TABLE sample (id INTEGER)")
            conn.close()
            store = FirestoreSQLiteSnapshotStore("sqlite:///unused.db")

            async def read(route):
                request = Request({"type": "http", "method": "GET", "path": route, "headers": []})
                dependency = db.get_db(request)
                try:
                    session = await anext(dependency)
                    self.assertEqual(await session.scalar(text("SELECT count(*) FROM sample")), 0)
                    with self.assertRaises(OperationalError):
                        await session.execute(text("DELETE FROM sample"))
                finally:
                    await dependency.aclose()

            with patch.object(db, "snapshot_store", store), patch.object(store, "_read_bytes_sync", return_value=path.read_bytes()) as fetch:
                await asyncio.gather(*(read(route) for route in db._READ_PATHS))
                fetch.return_value = None
                with self.assertRaises(HTTPException) as error:
                    await read("/api/jobs")
                self.assertEqual(error.exception.status_code, 503)
                self.assertNotIn("/api/jobs/1", db._READ_PATHS)
