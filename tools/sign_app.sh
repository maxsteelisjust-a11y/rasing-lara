#!/usr/bin/env bash
# Signs the app: tools/sign_app.sh <unsigned.apk> <signed.apk>. Runs on GitHub (.github/workflows/android-app.yml). The key and its password come from the two repository secrets
# LARA_KEY (the key file as base64) and LARA_KEY_PASSWORD; they are never printed and the key file is deleted again. Whatever key is used must be THE key (app/signing_key.sha256 is its public
# fingerprint, no secret): an app signed with another one could never be installed over the one on the phone, and Lara's save would be lost.
# Without the secrets the app is signed with a key made on the spot, good for the tests only. Last line of the output: "official" or "test only".
set -euo pipefail
in=$1 out=$2
here=$(cd "$(dirname "$0")/.." && pwd)
tools=$(ls -d "${ANDROID_HOME}"/build-tools/* | sort -V | tail -1)
umask 077
work=$(mktemp -d); trap 'rm -rf "$work"' EXIT
kind=official
if [ -z "${LARA_KEY:-}" ] || [ -z "${LARA_KEY_PASSWORD:-}" ]; then
  kind="test only"
  LARA_KEY_PASSWORD=only-for-the-tests
  keytool -genkeypair -keystore "$work/key" -storetype PKCS12 -alias lara -keyalg EC -groupname secp256r1 -validity 2 -dname "CN=Test" -storepass "$LARA_KEY_PASSWORD" 2>/dev/null
else
  LARA_KEY_PASSWORD=$(printf %s "$LARA_KEY_PASSWORD" | tr -d '[:space:]')   # a phone's paste may bring a space or a line break along
  printf %s "$LARA_KEY" | tr -d '[:space:]' | base64 -d > "$work/key" 2>/dev/null || { echo "::error::LARA_KEY is not complete. Paste it again, the whole long text."; exit 1; }
fi
export LARA_KEY_PASSWORD
"$tools/zipalign" -f -P 16 4 "$in" "$work/aligned.apk"
"$tools/apksigner" sign --ks "$work/key" --ks-type PKCS12 --ks-key-alias lara --ks-pass env:LARA_KEY_PASSWORD --out "$out" "$work/aligned.apk" 2>/dev/null \
  || { echo "::error::The key and its password don't fit together. Paste both secrets again."; exit 1; }
rm -f "$out.idsig"
chmod 644 "$out"
finger=$("$tools/apksigner" verify --print-certs "$out" | grep -m1 -oiE 'SHA-256 digest: [0-9a-f]{64}' | grep -oE '[0-9a-f]{64}$')
if [ "$kind" = official ] && [ "$finger" != "$(tr -d '[:space:]' < "$here/app/signing_key.sha256")" ]; then
  rm -f "$out"; echo "::error::This is another key than the app's own. Nothing is published, so no save is lost. Paste the saved copy of the key again."; exit 1
fi
echo "$kind"
