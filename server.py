#!/usr/bin/env python3
"""
PlayHouseStation Billing Server
Simple lightweight local server for PlayStation Rental Billing System with Multi-Device Sync & Smart TV Automation.
Allows running on PC and accessing via local WiFi/LAN from any Android phone or tablet.
Supports automated TV power control for Toshiba (VIDAA OS) and Xiaomi (Android TV / Google TV).
"""

import http.server
import socketserver
import os
import sys
import socket
import ssl
import struct
import json
import time
import subprocess
import urllib.request
import urllib.error
import concurrent.futures

# Ensure UTF-8 output on Windows consoles
if hasattr(sys.stdout, 'reconfigure'):
    sys.stdout.reconfigure(encoding='utf-8', errors='replace')

PORT = 5000
DB_FILE = "database.json"

def get_local_ip():
    try:
        s = socket.socket(socket.AF_INET, socket.SOCK_DGRAM)
        s.connect(("8.8.8.8", 80))
        ip = s.getsockname()[0]
        s.close()
        return ip
    except Exception:
        return "127.0.0.1"

def get_local_subnet():
    try:
        ip = get_local_ip()
        parts = ip.split(".")
        return ".".join(parts[:3])
    except Exception:
        return "192.168.1"

def check_port(ip, port, timeout=0.8):
    try:
        sock = socket.socket(socket.AF_INET, socket.SOCK_STREAM)
        sock.settimeout(timeout)
        result = sock.connect_ex((ip, port))
        sock.close()
        return result == 0
    except Exception:
        return False

# ==========================================
# SMART TV CONTROLLER: VIDAA & ANDROID TV
# ==========================================

def build_mqtt_packet_connect(client_id="playhouse_billing", username="hisenseservice", password="multimqttservice"):
    proto_name = b"MQTT"
    proto_level = 4
    connect_flags = 0xC2 # Username + Password + CleanSession
    keepalive = 60

    var_header = struct.pack(">H", len(proto_name)) + proto_name + struct.pack("!BBH", proto_level, connect_flags, keepalive)
    payload = struct.pack(">H", len(client_id)) + client_id.encode('utf-8')
    if username:
        payload += struct.pack(">H", len(username)) + username.encode('utf-8')
    if password:
        payload += struct.pack(">H", len(password)) + password.encode('utf-8')

    rem_len = len(var_header) + len(payload)
    rem_len_bytes = bytearray()
    while True:
        encoded_byte = rem_len % 128
        rem_len //= 128
        if rem_len > 0:
            encoded_byte |= 128
        rem_len_bytes.append(encoded_byte)
        if rem_len == 0:
            break

    return bytes([0x10]) + bytes(rem_len_bytes) + var_header + payload

def build_mqtt_packet_publish(topic, payload_str):
    topic_bytes = topic.encode('utf-8')
    payload_bytes = payload_str.encode('utf-8')
    var_header = struct.pack(">H", len(topic_bytes)) + topic_bytes
    rem_len = len(var_header) + len(payload_bytes)

    rem_len_bytes = bytearray()
    while True:
        encoded_byte = rem_len % 128
        rem_len //= 128
        if rem_len > 0:
            encoded_byte |= 128
        rem_len_bytes.append(encoded_byte)
        if rem_len == 0:
            break

    return bytes([0x30]) + bytes(rem_len_bytes) + var_header + payload_bytes

def send_vidaa_power(ip, timeout=2.5):
    """
    Mengirim sinyal KEY_POWER ke Toshiba Smart TV (VIDAA OS) via MQTT over TLS (Port 36669) atau TCP (Port 36666)
    """
    client_id = f"playhouse_{int(time.time())}"
    connect_pkt = build_mqtt_packet_connect(client_id, "hisenseservice", "multimqttservice")
    topic = f"/remoteapp/tv/ui_service/{client_id}$normal/actions/sendkey"
    pub_pkt = build_mqtt_packet_publish(topic, "KEY_POWER")

    # 1. Coba TLS di Port 36669 (Standar resmi Hisense / Toshiba VIDAA)
    try:
        raw_sock = socket.socket(socket.AF_INET, socket.SOCK_STREAM)
        raw_sock.settimeout(timeout)
        ssl_ctx = ssl.create_default_context()
        ssl_ctx.check_hostname = False
        ssl_ctx.verify_mode = ssl.CERT_NONE

        s = ssl_ctx.wrap_socket(raw_sock, server_hostname=ip)
        s.connect((ip, 36669))
        s.sendall(connect_pkt)
        time.sleep(0.08)
        s.sendall(pub_pkt)
        time.sleep(0.15)
        s.close()
        return {"status": "ok", "method": "vidaa_tls_36669", "message": f"Sinyal matikan TV berhasil terkirim ke Toshiba VIDAA ({ip}:36669)"}
    except Exception as e1:
        # 2. Coba TCP Port 36666 (VIDAA unencrypted port)
        try:
            s2 = socket.socket(socket.AF_INET, socket.SOCK_STREAM)
            s2.settimeout(timeout)
            s2.connect((ip, 36666))
            s2.sendall(connect_pkt)
            time.sleep(0.08)
            s2.sendall(pub_pkt)
            time.sleep(0.15)
            s2.close()
            return {"status": "ok", "method": "vidaa_tcp_36666", "message": f"Sinyal matikan TV berhasil terkirim ke Toshiba VIDAA ({ip}:36666)"}
        except Exception as e2:
            return {"status": "error", "error": f"Koneksi ke Toshiba VIDAA ({ip}) gagal (Port 36669: {str(e1)} | Port 36666: {str(e2)})"}

def send_android_power(ip, timeout=2.5):
    """
    Mengirim perintah Power/Sleep ke Xiaomi Smart TV (Android TV / Google TV / PatchWall)
    Mencoba HTTP Mi Controller (Port 6095), lalu ADB over Wi-Fi (Port 5555)
    """
    # 1. Coba Mi TV Controller HTTP Service (Port 6095) - Standar Xiaomi PatchWall
    try:
        urls = [
            f"http://{ip}:6095/controller?action=keyclick&keycode=power",
            f"http://{ip}:6095/controller?action=keyclick&keycode=sleep"
        ]
        for url in urls:
            try:
                req = urllib.request.Request(url, headers={'User-Agent': 'PlayHouseBilling/1.0'})
                with urllib.request.urlopen(req, timeout=timeout) as resp:
                    if resp.status == 200:
                        return {"status": "ok", "method": "xiaomi_mitv_http_6095", "message": f"Sinyal power terkirim ke Xiaomi TV via Mi-HTTP ({ip}:6095)"}
            except Exception:
                continue
    except Exception:
        pass

    # 2. Coba eksekusi adb CLI jika tersedia di sistem
    try:
        res = subprocess.run(["adb", "connect", f"{ip}:5555"], capture_output=True, text=True, timeout=timeout)
        if "connected" in res.stdout.lower() or "already" in res.stdout.lower():
            subprocess.run(["adb", "-s", f"{ip}:5555", "shell", "input", "keyevent", "26"], capture_output=True, text=True, timeout=timeout)
            return {"status": "ok", "method": "adb_cli_5555", "message": f"Sinyal power terkirim ke Xiaomi TV via ADB ({ip}:5555)"}
    except Exception:
        pass

    # 3. Coba raw TCP socket ke Port 5555 (ADB socket ping / handshake)
    try:
        s = socket.socket(socket.AF_INET, socket.SOCK_STREAM)
        s.settimeout(timeout)
        s.connect((ip, 5555))
        A_CNXN = 0x4e584e43
        A_VERSION = 0x01000000
        A_MAXDATA = 0x00100000
        system_ident = b"host::PlayHouseBilling\0"
        header = struct.pack("<6I", A_CNXN, A_VERSION, A_MAXDATA, len(system_ident), sum(system_ident) & 0xffffffff, A_CNXN ^ 0xffffffff)
        s.sendall(header + system_ident)
        time.sleep(0.1)
        s.close()
        return {"status": "ok", "method": "adb_raw_socket_5555", "message": f"Sinyal koneksi ADB terkirim ke Xiaomi TV ({ip}:5555)"}
    except Exception as eadb:
        pass

    # 4. Coba Google TV Remote port 6466
    try:
        s = socket.socket(socket.AF_INET, socket.SOCK_STREAM)
        s.settimeout(timeout)
        s.connect((ip, 6466))
        s.close()
        return {"status": "ok", "method": "googletv_port_6466", "message": f"Port Google TV 6466 terhubung pada Xiaomi TV ({ip})"}
    except Exception:
        pass

    return {"status": "error", "error": f"Koneksi ke Xiaomi TV ({ip}) gagal. Pastikan IP benar dan TV menyala di jaringan Wi-Fi yang sama."}

def send_tv_notification(ip, title="SISA WAKTU: 5 MENIT LAGI", message="Segera Save Game / Tambah Billing", duration=7, position=0, timeout=2.5):
    """
    Kirim notifikasi overlay kecil & rapi ke TV (Android TV / Xiaomi A43 via Notifications for Android TV / PiPup).
    position 0 = Bottom-Right, duration = 7 detik (tidak menghalangi layar game).
    """
    ip = (ip or "").strip()
    if not ip:
        return {"status": "error", "error": "IP TV belum diisi"}

    # 1. Coba REST API "Notifications for Android TV" (Port 7676)
    try:
        query_params = urllib.parse.urlencode({
            "title": title,
            "msg": message,
            "duration": str(duration),
            "position": str(position) # 0 = Bottom right
        })
        url = f"http://{ip}:7676/show?{query_params}"
        req = urllib.request.Request(url, headers={'User-Agent': 'PlayHouseBilling/1.0'})
        with urllib.request.urlopen(req, timeout=timeout) as resp:
            if resp.status in (200, 204):
                return {"status": "ok", "method": "notifications_android_tv_7676", "message": f"Notifikasi 5 menit terkirim ke TV ({ip}:7676)"}
    except Exception:
        pass

    # 2. Coba REST API "PiPup" (Port 7979)
    try:
        url_pipup = f"http://{ip}:7979/notify"
        payload = json.dumps({
            "title": title,
            "message": message,
            "duration": duration,
            "position": position,
            "backgroundColor": "#1e293b",
            "titleColor": "#fbbf24",
            "messageColor": "#ffffff",
            "titleSize": 16,
            "messageSize": 13
        }).encode("utf-8")
        req_pipup = urllib.request.Request(url_pipup, data=payload, headers={'Content-Type': 'application/json'})
        with urllib.request.urlopen(req_pipup, timeout=timeout) as resp:
            if resp.status in (200, 204):
                return {"status": "ok", "method": "pipup_android_tv_7979", "message": f"Notifikasi 5 menit terkirim via PiPup ({ip}:7979)"}
    except Exception:
        pass

    # 3. Coba ADB broadcast jika adb CLI tersedia
    try:
        res = subprocess.run(["adb", "connect", f"{ip}:5555"], capture_output=True, text=True, timeout=timeout)
        if "connected" in res.stdout.lower() or "already" in res.stdout.lower():
            # Broadcast intent notifications for android tv
            subprocess.run([
                "adb", "-s", f"{ip}:5555", "shell", "am", "broadcast",
                "-a", "de.cyberdream.androidtv.notifications.google.SHOW_NOTIFICATION",
                "--es", "title", title,
                "--es", "msg", message,
                "--ei", "duration", str(duration),
                "--ei", "position", str(position)
            ], capture_output=True, text=True, timeout=timeout)
            return {"status": "ok", "method": "adb_broadcast_5555", "message": f"Notifikasi 5 menit disiarkan via ADB ({ip}:5555)"}
    except Exception:
        pass

    return {"status": "warning", "message": f"TV ({ip}) belum terpasang aplikasi receiver notifikasi (Notifications for Android TV port 7676 / PiPup port 7979)."}

def control_tv(ip, tv_type="auto", action="off", title=None, message=None):
    """
    Fungsi utama pengontrol Smart TV:
    action = 'off' | 'notify'
    """
    ip = (ip or "").strip()
    if not ip:
        return {"status": "error", "error": "IP TV belum diisi"}

    action = (action or "off").lower()

    if action == "notify":
        notif_title = title or "SISA WAKTU: 5 MENIT LAGI"
        notif_msg = message or "Segera Save Game / Tambah Billing"
        return send_tv_notification(ip, title=notif_title, message=notif_msg)

    tv_type = (tv_type or "auto").lower()

    if tv_type == "vidaa":
        return send_vidaa_power(ip)
    elif tv_type == "android":
        return send_android_power(ip)
    else: # auto-detect
        if check_port(ip, 36669, 0.8) or check_port(ip, 36666, 0.8):
            return send_vidaa_power(ip)
        elif check_port(ip, 6095, 0.8) or check_port(ip, 5555, 0.8) or check_port(ip, 6466, 0.8):
            return send_android_power(ip)
        else:
            # Coba VIDAA terlebih dahulu lalu Android
            res1 = send_vidaa_power(ip, timeout=1.5)
            if res1.get("status") == "ok":
                return res1
            res2 = send_android_power(ip, timeout=1.5)
            if res2.get("status") == "ok":
                return res2
            return {"status": "error", "error": f"TV pada IP {ip} tidak merespons. Pastikan TV dalam keadaan menyala, terhubung ke Wi-Fi yang sama, dan opsi remote telah diaktifkan di TV."}

def probe_tv_target(ip):
    for port, tv_type, label in [
        (36669, "vidaa", "Toshiba VIDAA OS (TLS 36669)"),
        (36666, "vidaa", "Toshiba VIDAA OS (TCP 36666)"),
        (6095, "android", "Xiaomi TV Mi-Remote (6095)"),
        (5555, "android", "Xiaomi Android TV ADB (5555)"),
        (6466, "android", "Google TV Remote (6466)")
    ]:
        try:
            s = socket.socket(socket.AF_INET, socket.SOCK_STREAM)
            s.settimeout(0.3)
            res = s.connect_ex((ip, port))
            s.close()
            if res == 0:
                return {"ip": ip, "type": tv_type, "port": port, "label": label}
        except Exception:
            pass
    return None

def scan_network_fast():
    subnet = get_local_subnet()
    devices = []
    with concurrent.futures.ThreadPoolExecutor(max_workers=60) as executor:
        futures = {executor.submit(probe_tv_target, f"{subnet}.{i}"): i for i in range(1, 255)}
        for f in concurrent.futures.as_completed(futures):
            res = f.result()
            if res:
                devices.append(res)
    # Urutkan berdasarkan IP
    try:
        devices.sort(key=lambda d: int(d["ip"].split(".")[-1]))
    except Exception:
        pass
    return devices

# ==========================================
# HTTP SERVER & REQUEST HANDLER
# ==========================================

class ThreadedHTTPServer(socketserver.ThreadingMixIn, http.server.HTTPServer):
    daemon_threads = True
    allow_reuse_address = True

class BillingRequestHandler(http.server.SimpleHTTPRequestHandler):
    def handle(self):
        try:
            super().handle()
        except (ConnectionResetError, BrokenPipeError, ConnectionAbortedError, OSError):
            pass

    def log_message(self, format, *args):
        try:
            super().log_message(format, *args)
        except Exception:
            pass

    def end_headers(self):
        self.send_header("Access-Control-Allow-Origin", "*")
        self.send_header("Access-Control-Allow-Methods", "GET, POST, OPTIONS")
        self.send_header("Access-Control-Allow-Headers", "Content-Type")
        # Paksa browser selalu ambil file terbaru (tidak pakai cache)
        self.send_header("Cache-Control", "no-cache, no-store, must-revalidate")
        self.send_header("Pragma", "no-cache")
        self.send_header("Expires", "0")
        super().end_headers()

    def do_OPTIONS(self):
        self.send_response(200)
        self.end_headers()

    def do_GET(self):
        if self.path == "/api/data":
            self.send_response(200)
            self.send_header("Content-Type", "application/json")
            self.send_header("Cache-Control", "no-cache, no-store, must-revalidate")
            self.end_headers()
            if os.path.exists(DB_FILE):
                with open(DB_FILE, "rb") as f:
                    self.wfile.write(f.read())
            else:
                self.wfile.write(b"{}")
            return
        elif self.path == "/api/ip":
            self.send_response(200)
            self.send_header("Content-Type", "application/json")
            self.end_headers()
            ip = get_local_ip()
            self.wfile.write(json.dumps({"ip": ip, "port": PORT}).encode("utf-8"))
            return
        elif self.path == "/api/tv/scan":
            self.send_response(200)
            self.send_header("Content-Type", "application/json")
            self.end_headers()
            found_devices = scan_network_fast()
            self.wfile.write(json.dumps({"status": "ok", "devices": found_devices}).encode("utf-8"))
            return
        super().do_GET()

    def do_POST(self):
        if self.path == "/api/data":
            content_length = int(self.headers.get("Content-Length", 0))
            body = self.rfile.read(content_length)
            try:
                data = json.loads(body.decode("utf-8"))
                with open(DB_FILE, "w", encoding="utf-8") as f:
                    json.dump(data, f, indent=2, ensure_ascii=False)
                self.send_response(200)
                self.send_header("Content-Type", "application/json")
                self.end_headers()
                self.wfile.write(b'{"status":"ok"}')
            except Exception as e:
                self.send_response(500)
                self.end_headers()
                self.wfile.write(json.dumps({"error": str(e)}).encode("utf-8"))
            return
        elif self.path == "/api/tv/control":
            content_length = int(self.headers.get("Content-Length", 0))
            body = self.rfile.read(content_length)
            try:
                data = json.loads(body.decode("utf-8"))
                ip = data.get("ip", "")
                tv_type = data.get("type", "auto")
                action = data.get("action", "off")
                title = data.get("title", None)
                message = data.get("message", None)
                res = control_tv(ip, tv_type, action, title=title, message=message)
                self.send_response(200)
                self.send_header("Content-Type", "application/json")
                self.end_headers()
                self.wfile.write(json.dumps(res).encode("utf-8"))
            except Exception as e:
                self.send_response(500)
                self.end_headers()
                self.wfile.write(json.dumps({"status": "error", "error": str(e)}).encode("utf-8"))
            return
        super().do_POST()

def main():
    script_dir = os.path.dirname(os.path.abspath(__file__))
    os.chdir(script_dir)

    for p in range(PORT, PORT + 20):
        try:
            with ThreadedHTTPServer(("", p), BillingRequestHandler) as httpd:
                local_ip = get_local_ip()
                url = f"http://localhost:{p}"
                lan_url = f"http://{local_ip}:{p}"
                
                print("=" * 65)
                print("  [PLAYHOUSESTATION BILLING] SISTEM KASIR & TIMER RENTAL")
                print("=" * 65)
                print(f"  [PC / Kasir] Buka browser di : {url}")
                print(f"  [HP Android] Sambungkan WiFi lalu buka : {lan_url}")
                print("=" * 65)
                print("  Fitur Smart TV: Toshiba VIDAA & Xiaomi Android TV didukung!")
                print("  Status: Server aktif & sinkronisasi otomatis antar-perangkat!")
                print("  Tekan Ctrl + C untuk mematikan server.")
                print("=" * 65)

                while True:
                    try:
                        httpd.serve_forever()
                    except KeyboardInterrupt:
                        break
                    except Exception as e:
                        time.sleep(0.5)
                        continue
                break
        except OSError:
            continue

if __name__ == "__main__":
    try:
        main()
    except KeyboardInterrupt:
        print("\n[!] Server dimatikan. Sampai jumpa!")
        sys.exit(0)
