#!/usr/bin/env bash
# Signs the app: tools/sign_app.sh <unsigned.apk> <signed.apk>. Runs on GitHub (.github/workflows/android-app.yml). The key and its password come from the two repository secrets
# LARA_KEY (the locked private key as base64) and LARA_KEY_PASSWORD; they are never printed and the key file is deleted again. Whatever key is used must be THE key, the one that belongs to
# app/signing_cert.pem (the public half, no secret, it is inside every app anyway): an app signed with another one could never be installed over the one on the phone, and Lara's save would be lost.
# Without the secrets the app is signed with a key made on the spot, good for the tests only. Last line of the output: "official" or "test only".
set -euo pipefail
in=$1 out=$2
cert=$(cd "$(dirname "$0")/.." && pwd)/app/signing_cert.pem
apksigner=$(ls -d "${ANDROID_HOME}"/build-tools/* | sort -V | tail -1)/apksigner
umask 077
work=$(mktemp -d); trap 'rm -rf "$work"' EXIT
stop() { echo "::error::$1"; exit 1; }
kind=official
if [ -z "${LARA_KEY:-}" ] || [ -z "${LARA_KEY_PASSWORD:-}" ]; then
  kind="test only" cert=$work/cert.pem
  openssl req -x509 -newkey ec -pkeyopt ec_paramgen_curve:P-256 -nodes -days 2 -subj "/CN=Test" -keyout "$work/key.pem" -out "$cert" 2>/dev/null
  openssl pkcs8 -topk8 -nocrypt -in "$work/key.pem" -outform DER -out "$work/key"
else
  LARA_KEY_PASSWORD=$(printf %s "$LARA_KEY_PASSWORD" | tr -d '[:space:]')   # a phone's paste may bring a space or a line break along
  export LARA_KEY_PASSWORD
  printf %s "$LARA_KEY" | tr -d '[:space:]' | base64 -d > "$work/locked" 2>/dev/null || stop "LARA_KEY is not complete. Paste it again, the whole text."
  openssl pkcs8 -topk8 -nocrypt -inform DER -in "$work/locked" -passin env:LARA_KEY_PASSWORD -outform DER -out "$work/key" 2>/dev/null || stop "The key and its password don't fit together. Paste both secrets again."
  [ "$(openssl pkey -inform DER -in "$work/key" -pubout)" = "$(openssl x509 -in "$cert" -noout -pubkey)" ] || stop "This is another key than the app's own. Nothing is published, so no save is lost. Paste the saved copy of the key again."
fi
"$apksigner" sign --key "$work/key" --cert "$cert" --out "$out" "$in"
rm -f "$out.idsig"
chmod 644 "$out"
made=$("$apksigner" verify --print-certs "$out" | grep -m1 -oiE 'SHA-256 digest: [0-9a-f]{64}' | grep -oE '[0-9a-f]{64}$')
[ "$made" = "$(openssl x509 -in "$cert" -outform DER | sha256sum | cut -d' ' -f1)" ] || { rm -f "$out"; stop "The signed app doesn't carry the app's own key."; }
echo "$kind"
