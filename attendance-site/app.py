"""Classroom attendance on a teacher's computer. Requires Python 3.10+."""
import argparse
import base64
import csv
from datetime import datetime, timedelta, timezone
import hashlib
import hmac
from http import HTTPStatus
from http.cookies import SimpleCookie, CookieError
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
import io
import ipaddress
import json
import os
from pathlib import Path
import re
import secrets
import socket
import ssl
import sys
import tempfile
import threading
import time
from unicodedata import normalize
from urllib.parse import quote, unquote, urlsplit
import webbrowser

from workbook import AttendanceWorkbook, WorkbookError, normalize_id

ROOT = Path(__file__).resolve().parent
ASSETS = ROOT / "web"
TAIPEI = timezone(timedelta(hours=8))
MAX_UPLOAD = 5_000_000
COOKIE = "classroom_session"
XLSX_TYPE = "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
CODE_LENGTH = 12
STATIC = {
    "/": ("index.html", "text/html; charset=utf-8"),
    "/teacher": ("teacher.html", "text/html; charset=utf-8"),
    "/style.css": ("style.css", "text/css; charset=utf-8"),
    "/student.js": ("student.js", "text/javascript; charset=utf-8"),
    "/teacher.js": ("teacher.js", "text/javascript; charset=utf-8"),
    "/api.js": ("api.js", "text/javascript; charset=utf-8"),
}


def now():
    return datetime.now(TAIPEI)


def atomic_write(path, data):
    with tempfile.NamedTemporaryFile(dir=path.parent, delete=False) as handle:
        pending = Path(handle.name)
        try:
            handle.write(data)
            handle.flush()
            os.fsync(handle.fileno())
        except OSError:
            handle.close()
            pending.unlink(missing_ok=True)
            raise
    try:
        os.replace(pending, path)
    finally:
        pending.unlink(missing_ok=True)


def b64(data):
    return base64.urlsafe_b64encode(data).decode("ascii").rstrip("=")


def report_cell(value):
    return "'" + value if value.lstrip().startswith(("=", "+", "-", "@")) else value


class Attendance:
    def __init__(self, folder):
        self.folder = folder
        self.state_path = folder / "state.json"
        self._lock = threading.RLock()
        self._failures = {}
        if self.state_path.exists():
            self.state = json.loads(self.state_path.read_text(encoding="utf-8"))
        else:
            self.state = {"key": secrets.token_hex(32), "filename": None, "sessions": []}
            self._save(self.state)
        self.key = bytes.fromhex(self.state["key"])
        self.book = self._read_workbook() if self.state["filename"] else None

    def _save(self, state):
        atomic_write(self.state_path, json.dumps(state, ensure_ascii=False).encode())
        self.state = state

    def _read_workbook(self):
        return AttendanceWorkbook((self.folder / "attendance.xlsx").read_bytes())

    def _session(self):
        sessions = self.state["sessions"]
        return sessions[-1] if sessions else None

    def import_workbook(self, filename, payload):
        if not filename.lower().endswith(".xlsx"):
            raise WorkbookError("請選擇 .xlsx 檔案。")
        filename = re.sub(r'[\x00-\x1f\x7f<>:"/\\|?*]', "_", filename)[-180:]
        book = AttendanceWorkbook(payload)
        with self._lock:
            if self.book is not None:
                raise WorkbookError("此網站已載入名單。")
            atomic_write(self.folder / "attendance.xlsx", payload)
            self._save({**self.state, "filename": filename})
            self.book = book

    def start(self, label):
        label = label.strip()
        if not label or len(label) > 60 or any(ord(c) < 32 for c in label):
            raise WorkbookError("請輸入 1 到 60 字的場次名稱。")
        with self._lock:
            if self.book is None:
                raise WorkbookError("請先載入 Excel 名單。")
            if (current := self._session()) and current["open"]:
                raise WorkbookError("請先結束目前的點名。")
            session = {"id": secrets.token_hex(8), "label": label, "open": True, "started": now().isoformat(timespec="seconds")}
            self._save({**self.state, "sessions": [*self.state["sessions"], session]})

    def close(self):
        with self._lock:
            session = self._session()
            if session and session["open"]:
                sessions = [*self.state["sessions"][:-1], {**session, "open": False}]
                self._save({**self.state, "sessions": sessions})

    def teacher_status(self):
        with self._lock:
            session = self._session()
            statuses = [row[3] for row in self.book.records.values() if session and row[5] == session["id"]] if self.book else []
            return {
                "filename": self.state["filename"],
                "rosterCount": len(self.book.roster) if self.book else 0,
                "session": session,
                "sessions": self.state["sessions"],
                "count": statuses.count("出席"),
                "leaveCount": statuses.count("請假"),
            }

    def _signature(self, purpose, value):
        return hmac.digest(self.key, f"{purpose}:{value}".encode(), hashlib.sha256)

    def _code(self, session, student_id):
        return base64.b32encode(self._signature("code", f"{session['id']}:{student_id}")).decode()[:CODE_LENGTH]

    def _identity(self, cookie, session):
        student_id, _, signature = cookie.partition(".")
        if student_id not in self.book.roster or not re.fullmatch(r"[A-Za-z0-9_-]{43}", signature):
            return ""
        expected = b64(self._signature("cookie", f"{session['id']}:{student_id}"))
        if hmac.compare_digest(signature, expected):
            return student_id
        return ""

    def snapshot(self, cookie):
        with self._lock:
            session = self._session()
            active = bool(session and session["open"])
            student_id = self._identity(cookie, session) if active else ""
            existing = self.book.records.get((session["id"], student_id)) if student_id else None
            return {
                "open": active,
                "label": session["label"] if session else "",
                "signedIn": bool(student_id),
                "recordedAt": existing[4] if existing else None,
                "status": existing[3] if existing else None,
            }

    def sign_in(self, code, address):
        with self._lock:
            session = self._session()
            if not session or not session["open"]:
                return HTTPStatus.CONFLICT, ""
            current = time.monotonic()
            self._failures = {
                peer: (count, end) for peer, (count, end) in self._failures.items() if end > current
            }
            attempts, end = self._failures.get(address, (0, current + 60))
            if attempts >= 30:
                return HTTPStatus.TOO_MANY_REQUESTS, ""
            if re.fullmatch(r"[A-Z2-7]{12}", code):
                for student_id in self.book.roster:
                    if hmac.compare_digest(code, self._code(session, student_id)):
                        signature = b64(self._signature("cookie", f"{session['id']}:{student_id}"))
                        return HTTPStatus.OK, f"{student_id}.{signature}"
            self._failures[address] = (attempts + 1, end)
            return HTTPStatus.UNAUTHORIZED, ""

    def submit(self, cookie, candidate):
        with self._lock:
            session = self._session()
            if not session or not session["open"]:
                return HTTPStatus.CONFLICT, {"error": "目前沒有開放點名。"}
            student_id = self._identity(cookie, session)
            if not student_id:
                return HTTPStatus.UNAUTHORIZED, {"error": "請重新登入。"}
            if normalize_id(candidate) != student_id:
                return HTTPStatus.BAD_REQUEST, {"error": "學號與此登入代碼不符，請確認後再試。"}
            existing = self.book.records.get((session["id"], student_id))
            if existing:
                return HTTPStatus.OK, {"recordedAt": existing[4], "status": existing[3], "duplicate": True}
            timestamp = self._record(session, student_id, "出席")
            return HTTPStatus.OK, {"recordedAt": timestamp, "status": "出席", "duplicate": False}

    def _record(self, session, student_id, status):
        timestamp = now().isoformat(timespec="seconds")
        payload = self.book.record(session, student_id, timestamp, status)
        updated = AttendanceWorkbook(payload)
        atomic_write(self.folder / "attendance.xlsx", payload)
        self.book = updated
        return timestamp

    def mark_leave(self, session_id, candidate):
        with self._lock:
            session = next((s for s in self.state["sessions"] if s["id"] == session_id), None)
            if session is None:
                raise WorkbookError("請選擇有效的點名場次。")
            student_id = normalize_id(candidate)
            if student_id not in self.book.roster:
                raise WorkbookError("名單中找不到這個學號。")
            existing = self.book.records.get((session_id, student_id))
            if not existing or existing[3] != "請假":
                self._record(session, student_id, "請假")
            return {"studentId": student_id, "label": session["label"], "replaced": bool(existing and existing[3] == "出席")}

    def codes(self):
        with self._lock:
            session = self._session()
            if not session or not session["open"]:
                raise WorkbookError("目前沒有開放的點名。")
            result = io.StringIO(newline="")
            writer = csv.writer(result)
            writer.writerow(("學號", "姓名", "信箱", "登入代碼"))
            for student_id, (name, email) in self.book.roster.items():
                raw = self._code(session, student_id)
                code = "-".join(raw[i:i + 4] for i in range(0, CODE_LENGTH, 4))
                writer.writerow((student_id, report_cell(name), report_cell(email), code))
            return result.getvalue().encode("utf-8-sig")

    def download(self):
        with self._lock:
            if self.book is None:
                raise WorkbookError("請先載入 Excel 名單。")
            return self.state["filename"], self.book.payload


class Handler(BaseHTTPRequestHandler):
    def setup(self):
        super().setup()
        self.connection.settimeout(15)

    def log_message(self, fmt, *args):
        if "error" in fmt.lower():
            super().log_message(fmt, *args)

    @property
    def app(self):
        return self.server.attendance

    @property
    def scheme(self):
        return self.server.scheme

    def _teacher(self):
        return ipaddress.ip_address(self.client_address[0]).is_loopback

    def _reply(self, status, data, content_type, headers=None):
        self.send_response(status)
        self.send_header("Content-Type", content_type)
        self.send_header("Content-Length", str(len(data)))
        self.send_header("Cache-Control", "no-store")
        self.send_header("X-Content-Type-Options", "nosniff")
        self.send_header("Referrer-Policy", "no-referrer")
        self.send_header("Content-Security-Policy",
                         "default-src 'self'; base-uri 'none'; frame-ancestors 'none'; form-action 'self'")
        for key, val in (headers or {}).items():
            self.send_header(key, val)
        self.end_headers()
        self.wfile.write(data)

    def _json(self, status, data, headers=None):
        self._reply(status, json.dumps(data, ensure_ascii=False).encode("utf-8"),
                    "application/json; charset=utf-8", headers)

    def _download(self, filename, data, content_type):
        self._reply(200, data, content_type, {
            "Content-Disposition": "attachment; filename*=UTF-8''" + quote(filename, safe=""),
        })

    def _cookie(self):
        jar = SimpleCookie()
        try:
            jar.load(self.headers.get("Cookie", ""))
        except CookieError:
            return ""
        return jar[COOKIE].value if COOKIE in jar else ""

    def _set_cookie(self, value):
        secure = "; Secure" if self.scheme == "https" else ""
        max_age = 86_400 if value else 0
        return {"Set-Cookie": f"{COOKIE}={value}; Path=/; Max-Age={max_age}; HttpOnly; SameSite=Strict{secure}"}

    def _body(self, maximum, content_type):
        if self.headers.get_content_type() != content_type:
            raise WorkbookError("請求格式不正確。")
        try:
            size = int(self.headers.get("Content-Length", "0"))
        except ValueError as exc:
            raise WorkbookError("請求長度不正確。") from exc
        if not 0 < size <= maximum:
            raise WorkbookError("檔案或輸入內容超過限制。")
        return self.rfile.read(size)

    def _fields(self, *keys):
        try:
            data = json.loads(self._body(2048, "application/json"))
        except (UnicodeError, json.JSONDecodeError) as exc:
            raise WorkbookError("請求格式不正確。") from exc
        if not isinstance(data, dict) or any(not isinstance(data.get(key), str) for key in keys):
            raise WorkbookError("請填寫必要欄位。")
        return tuple(data[key] for key in keys)

    def _path(self):
        return urlsplit(self.path).path

    def _authorized(self, path):
        host = self.headers.get("Host", "").lower()
        if host not in self.server.allowed_hosts:
            self._json(400, {"error": "網址不正確。"})
            return False
        if path.startswith(("/teacher", "/api/teacher")) and (
            not self._teacher() or host not in self.server.teacher_hosts
        ):
            self._json(404, {"error": "找不到頁面。"})
            return False
        if self.command == "POST" and self.headers.get("Origin", "").lower() != f"{self.scheme}://{host}":
            self._json(403, {"error": "請從點名頁面操作。"})
            return False
        return True

    def do_GET(self):
        path = self._path()
        if not self._authorized(path):
            return
        try:
            if path in STATIC:
                filename, content_type = STATIC[path]
                self._reply(200, (ASSETS / filename).read_bytes(), content_type)
            elif path == "/api/student":
                self._json(200, self.app.snapshot(self._cookie()))
            elif path == "/api/teacher":
                self._json(200, {**self.app.teacher_status(), "studentUrl": self.server.student_url})
            elif path == "/api/teacher/codes":
                self._download("學生登入代碼.csv", self.app.codes(), "text/csv; charset=utf-8")
            elif path == "/api/teacher/workbook":
                name, data = self.app.download()
                self._download(name, data, XLSX_TYPE)
            else:
                self._json(404, {"error": "找不到頁面。"})
        except WorkbookError as exc:
            self._json(400, {"error": str(exc)})

    def do_POST(self):
        path = self._path()
        if not self._authorized(path):
            return
        try:
            self._dispatch_post(path)
        except WorkbookError as exc:
            self._json(400, {"error": str(exc)})
        except OSError as exc:
            print(f"Attendance write failed: {type(exc).__name__}, errno={exc.errno}", file=sys.stderr)
            self._json(503, {"error": "寫入失敗。請老師確認 Excel 檔案已關閉，再重新提交。"})

    def _dispatch_post(self, path):
        if path == "/api/login":
            code, = self._fields("code")
            code = re.sub(r"[\s-]", "", normalize("NFKC", code)).upper()
            status, value = self.app.sign_in(code, self.client_address[0])
            if value:
                self._json(200, self.app.snapshot(value), self._set_cookie(value))
                return
            errors = {
                HTTPStatus.UNAUTHORIZED: "登入代碼不正確，請確認後再試。",
                HTTPStatus.CONFLICT: "目前沒有開放點名。",
                HTTPStatus.TOO_MANY_REQUESTS: "嘗試次數過多，請稍後重試。",
            }
            self._json(status, {"error": errors[status]})
        elif path == "/api/logout":
            self._json(200, {}, self._set_cookie(""))
        elif path == "/api/attendance":
            student_id, = self._fields("studentId")
            status, result = self.app.submit(self._cookie(), student_id)
            self._json(status, result)
        elif path == "/api/teacher/upload":
            self.app.import_workbook(unquote(self.headers.get("X-Workbook-Filename", "")),
                                     self._body(MAX_UPLOAD, XLSX_TYPE))
            self._json(200, self.app.teacher_status())
        elif path == "/api/teacher/start":
            self.app.start(*self._fields("label"))
            self._json(200, self.app.teacher_status())
        elif path == "/api/teacher/close":
            self.app.close()
            self._json(200, self.app.teacher_status())
        elif path == "/api/teacher/leave":
            result = self.app.mark_leave(*self._fields("sessionId", "studentId"))
            self._json(200, {**self.app.teacher_status(), **result})
        else:
            self._json(404, {"error": "找不到頁面。"})


def local_ip():
    with socket.socket(socket.AF_INET, socket.SOCK_DGRAM) as probe:
        try:
            probe.connect(("192.0.2.1", 80))
            return probe.getsockname()[0]
        except OSError:
            return "127.0.0.1"


def lock_directory(path):
    lock = path.open("a+b")
    lock.seek(0)
    try:
        if os.name == "nt":
            import msvcrt
            msvcrt.locking(lock.fileno(), msvcrt.LK_NBLCK, 1)
        else:
            import fcntl
            fcntl.flock(lock, fcntl.LOCK_EX | fcntl.LOCK_NB)
    except OSError:
        lock.close()
        raise SystemExit("此資料夾已有一個點名網站正在執行。")
    return lock


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--host", default="0.0.0.0")
    parser.add_argument("--port", type=int, default=18765)
    parser.add_argument("--data-dir", type=Path, default=ROOT / "private")
    parser.add_argument("--workbook", type=Path)
    parser.add_argument("--student-url", help="從學生裝置可存取的完整網址")
    parser.add_argument("--open-teacher", action="store_true", help="在此電腦開啟教師管理頁")
    parser.add_argument("--cert", type=Path)
    parser.add_argument("--key", type=Path)
    args = parser.parse_args()
    if bool(args.cert) != bool(args.key):
        parser.error("--cert 和 --key 必須一起提供")
    if args.workbook and args.workbook.stat().st_size > MAX_UPLOAD:
        parser.error("Excel 檔案需小於 5 MB。")
    args.data_dir.mkdir(mode=0o700, parents=True, exist_ok=True)

    with lock_directory(args.data_dir / "server.lock"), ThreadingHTTPServer((args.host, args.port), Handler) as server:
        server.attendance = Attendance(args.data_dir)
        if args.workbook and server.attendance.book is None:
            server.attendance.import_workbook(args.workbook.name, args.workbook.read_bytes())
        server.scheme = "https" if args.cert else "http"
        if args.cert:
            context = ssl.SSLContext(ssl.PROTOCOL_TLS_SERVER)
            context.load_cert_chain(args.cert, args.key)
            server.socket = context.wrap_socket(server.socket, server_side=True)
        port = server.server_port
        host = local_ip() if args.host == "0.0.0.0" else args.host
        server.student_url = args.student_url or f"{server.scheme}://{host}:{port}/"
        parsed = urlsplit(server.student_url)
        if parsed.scheme not in ("http", "https") or not parsed.netloc or parsed.username:
            parser.error("--student-url 必須是完整的 HTTP 或 HTTPS 網址。")
        server.teacher_hosts = {f"127.0.0.1:{port}", f"localhost:{port}"}
        server.allowed_hosts = server.teacher_hosts | {f"{host}:{port}", parsed.netloc.lower()}
        teacher_url = f"{server.scheme}://127.0.0.1:{port}/teacher"
        print(f"Teacher: {teacher_url}", flush=True)
        print(f"Student: {server.student_url}", flush=True)
        if args.open_teacher:
            webbrowser.open(teacher_url)
        try:
            server.serve_forever()
        except KeyboardInterrupt:
            pass


if __name__ == "__main__":
    main()

