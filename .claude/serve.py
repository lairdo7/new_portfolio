# -*- coding: utf-8 -*-
"""Static file server that answers Range requests.

http.server does not, so <video> cannot seek against it, which makes any
in/out trim impossible to test locally. GitHub Pages does answer them.
"""
import os
import re
import sys
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer


class RangeHandler(SimpleHTTPRequestHandler):
    def end_headers(self):
        self.send_header("Accept-Ranges", "bytes")
        self.send_header("Cache-Control", "no-store")
        SimpleHTTPRequestHandler.end_headers(self)

    def send_head(self):
        header = self.headers.get("Range")
        if not header:
            return SimpleHTTPRequestHandler.send_head(self)

        match = re.match(r"bytes=(\d*)-(\d*)$", header.strip())
        if not match:
            return SimpleHTTPRequestHandler.send_head(self)

        path = self.translate_path(self.path)
        if not os.path.isfile(path):
            return SimpleHTTPRequestHandler.send_head(self)

        size = os.path.getsize(path)
        first, last = match.group(1), match.group(2)

        if first:
            start = int(first)
            stop = int(last) if last else size - 1
        else:
            # "bytes=-500": the final 500 bytes.
            start = max(0, size - int(last or 0))
            stop = size - 1

        if start >= size:
            self.send_response(416)
            self.send_header("Content-Range", "bytes */%d" % size)
            self.end_headers()
            return None

        stop = min(stop, size - 1)
        length = stop - start + 1

        handle = open(path, "rb")
        handle.seek(start)

        self.send_response(206)
        self.send_header("Content-Type", self.guess_type(path))
        self.send_header("Content-Range", "bytes %d-%d/%d" % (start, stop, size))
        self.send_header("Content-Length", str(length))
        self.end_headers()

        return _Slice(handle, length)


class QuietServer(ThreadingHTTPServer):
    """A browser abandoning a video mid-stream is normal, not an error.

    Seeking or navigating away resets the connection, which otherwise
    surfaces as a traceback and can take the process down with it.
    """

    daemon_threads = True

    def handle_error(self, request, client_address):
        pass


class _Slice(object):
    """Reads at most `length` bytes, so copyfile stops at the range end."""

    def __init__(self, handle, length):
        self.handle = handle
        self.left = length

    def read(self, amount=-1):
        if self.left <= 0:
            return b""
        if amount is None or amount < 0 or amount > self.left:
            amount = self.left
        chunk = self.handle.read(amount)
        self.left -= len(chunk)
        return chunk

    def close(self):
        self.handle.close()


if __name__ == "__main__":
    port = int(sys.argv[1])
    root = sys.argv[2]
    os.chdir(root)
    # Videos hold their connection open for the whole clip, so a
    # single-threaded server starves every other request behind them.
    QuietServer(("127.0.0.1", port), RangeHandler).serve_forever()
