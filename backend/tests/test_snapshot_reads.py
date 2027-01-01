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

    async def test_bootstrap_requires_complete_schema_and_admin(self):
        store = FirestoreSQLiteSnapshotStore("sqlite:///unused.db")
        with tempfile.TemporaryDirectory() as folder:
            path = Path(folder) / "setup.db"
            with sqlite3.connect(path) as conn:
                conn.executescript("""
                    CREATE TABLE admin_users(email TEXT);
                    CREATE TABLE admin_roles(id INTEGER, name TEXT);
                    CREATE TABLE admin_permissions(role_id INTEGER, permission_name TEXT);
                    INSERT INTO admin_roles VALUES(1,'SUPER_ADMIN');
                    INSERT INTO admin_permissions VALUES(1,'*');
                    INSERT INTO admin_users VALUES('admin@example.org');
                """)
            conn.close()
            with patch.object(store, "_read_bytes_sync", return_value=path.read_bytes()):
                self.assertTrue(await store.initialized({"admin_roles"}, "admin@example.org"))
                self.assertFalse(await store.initialized({"missing"}, "admin@example.org"))
                self.assertFalse(await store.initialized({"admin_roles"}, "other@example.org"))

    async def test_cache_validates_pointer_and_checksum(self):
        import gzip
        import hashlib
        from unittest.mock import MagicMock
        store = FirestoreSQLiteSnapshotStore("sqlite:///unused.db")
        client = MagicMock()
        collection = client.collection.return_value
        pointer = collection.document.return_value.get.return_value
        chunk = MagicMock()
        stream = collection.where.return_value.stream
        stream.return_value = [chunk]
        def publish(data):
            pointer.to_dict.return_value = {"slot":"A","chunkCount":1,"sha256":hashlib.sha256(data).hexdigest()}
            chunk.to_dict.return_value = {"index":0,"payload":gzip.compress(data)}
        with patch.object(store, "_client", return_value=client):
            publish(b"first")
            self.assertEqual(store._read_bytes_sync(), b"first")
            self.assertEqual(store._read_bytes_sync(), b"first")
            self.assertEqual(stream.call_count, 1)
            publish(b"second")
            self.assertEqual(store._read_bytes_sync(), b"second")
            publish(b"third")
            chunk.to_dict.return_value["payload"] = gzip.compress(b"wrong")
            with self.assertRaisesRegex(RuntimeError, "checksum"):
                store._read_bytes_sync()
