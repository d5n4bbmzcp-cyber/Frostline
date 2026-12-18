#!/usr/bin/env python3
"""Krátkodobé spustenie Frostline cez domácu Wi-Fi na Macu."""
import argparse
import ipaddress
import re
import secrets
import socket
import subprocess
import tempfile
import time
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path

ROOT = Path(__file__).resolve().parent
PORT = 8765
PRIVATE = [ipaddress.ip_network(n) for n in ('10.0.0.0/8', '172.16.0.0/12', '192.168.0.0/16')]
MIME = {'.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8',
        '.css': 'text/css; charset=utf-8', '.woff2': 'font/woff2'}


def lan_address():
    names = sorted(n for _, n in socket.if_nameindex() if re.fullmatch(r'en\d+', n))
    for name in names:
        ip = subprocess.run(['/usr/sbin/ipconfig', 'getifaddr', name], text=True,
                            capture_output=True).stdout.strip()
        if ip and any(ipaddress.ip_address(ip) in subnet for subnet in PRIVATE):
            return ip
    raise SystemExit('Pripoj Mac k domácej Wi-Fi a spusti Telefon.command znova.')


def game_files(prefix):
    # Obsluhujeme iba presné adresy herných súborov uložených pri štarte do pamäte.
    html = (ROOT / 'index.html').read_text(encoding='utf-8')
    names = re.findall(r'(?:src|href)="((?:vendor/)?[\w.-]+\.(?:js|css))"', html)
    names.extend('vendor/' + f.name for f in (ROOT / 'vendor').glob('barlow-*.woff2'))
    files = {}
    for name in ['index.html', *names]:
        path = ROOT / name
        if path.resolve() != path or not path.is_file():
            raise SystemExit('V priečinku hry chýba platný súbor ' + name)
        files[prefix + name] = (MIME[path.suffix], path.read_bytes())
    files[prefix] = files[prefix + 'index.html']
    return files


class GameRequest(BaseHTTPRequestHandler):
    timeout = 8

    def do_GET(self):
        item = self.server.files.get(self.path.partition('?')[0])
        if not item:
            self.send_error(404)
            return
        mime, data = item
        self.send_response(200)
        self.send_header('Content-Type', mime)
        self.send_header('Content-Length', str(len(data)))
        self.send_header('Referrer-Policy', 'no-referrer')
        self.send_header('Cache-Control', 'no-store')
        self.send_header('X-Content-Type-Options', 'nosniff')
        self.end_headers()
        if self.command == 'GET':
            self.wfile.write(data)

    do_HEAD = do_GET

    def log_message(self, *args):
        pass


# Vygeneruj QR kód cez Core Image priamo na Macu. Adresa zostane lokálna.
QR_CODE = r"""
#import <Foundation/Foundation.h>
#import <CoreImage/CoreImage.h>
int main(int argc, char **argv) {
  @autoreleasepool {
    NSData *message = [NSData dataWithBytes:argv[1] length:strlen(argv[1])];
    CIImage *qr = [CIFilter filterWithName:@"CIQRCodeGenerator"
                      withInputParameters:@{@"inputMessage":message}].outputImage;
    if (!qr) return 1;
    CIImage *white = [[CIImage imageWithColor:[CIColor whiteColor]]
                       imageByCroppingToRect:CGRectInset(qr.extent, -4, -4)];
    CIImage *image = [[[qr imageByCompositingOverImage:white] imageBySamplingNearest]
                       imageByApplyingTransform:CGAffineTransformMakeScale(10,10)];
    CIContext *ctx = [CIContext contextWithOptions:@{kCIContextUseSoftwareRenderer:@YES}];
    NSURL *url = [NSURL fileURLWithPath:@(argv[2])];
    return ![ctx writePNGRepresentationOfImage:image toURL:url format:kCIFormatRGBA8
               colorSpace:CGColorSpaceCreateWithName(kCGColorSpaceSRGB) options:@{} error:nil];
  }
}
"""


def make_qr(url, dest, tmp):
    encoder = str(tmp / 'qr')
    cmd = ['/usr/bin/clang', '-x', 'objective-c', '-framework', 'Foundation',
           '-framework', 'CoreImage', '-framework', 'CoreGraphics', '-', '-o', encoder]
    subprocess.run(cmd, input=QR_CODE, text=True, check=True, timeout=20, capture_output=True)
    subprocess.run([encoder, url, str(dest)], check=True, timeout=10)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--qr', type=Path, help='Uložiť QR kód ako PNG bez otvorenia náhľadu.')
    dest = parser.parse_args().qr
    host = lan_address()
    prefix = '/' + secrets.token_urlsafe(16) + '/'
    url = f'http://{host}:{PORT}{prefix}'
    try:
        server = ThreadingHTTPServer((host, PORT), GameRequest)
    except OSError as err:
        raise SystemExit(f'Spustenie hry na porte {PORT} sa nepodarilo. Skontroluj, či už nebeží. ({err})')
    with server, tempfile.TemporaryDirectory() as tmp:
        server.files = game_files(prefix)
        print('FROSTLINE  /  TELEFÓN\n\nPripoj telefón k rovnakej Wi-Fi ako Mac.')
        print('Naskenuj QR kód alebo otvor túto adresu v prehliadači telefónu.\n', url, flush=True)
        print('\nMac nechaj prebudený. Zdieľanie sa vypne po 2 hodinách alebo po stlačení Ctrl+C.', flush=True)
        try:
            png = dest.resolve() if dest else Path(tmp) / 'Frostline.png'
            make_qr(url, png, Path(tmp))
            if dest:
                print('QR kód je uložený v', png, flush=True)
            else:
                subprocess.run(['/usr/bin/open', '-a', 'Preview', str(png)], check=True)
        except (OSError, subprocess.SubprocessError):
            print('QR kód sa nepodarilo zobraziť. Použi adresu vyššie.', flush=True)
        server.timeout = 1
        end = time.time() + 7200
        while time.time() < end:
            server.handle_request()


if __name__ == '__main__':
    try:
        main()
    except KeyboardInterrupt:
        pass
    print('\nZdieľanie hry cez Wi-Fi sa skončilo.')
