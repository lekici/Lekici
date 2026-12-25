#!/bin/bash
# Gerekenler (Ubuntu): apt install aapt apksigner zipalign dalvik-exchange libandroid-23-java openjdk-21-jdk-headless
# İmza dosyası: PANO_KEYSTORE (yoksa yeni üretilir; depoya konmaz)
set -euo pipefail
cd "$(dirname "$0")"
A=/usr/lib/android-sdk/platforms/android-23/android.jar
K=${PANO_KEYSTORE:-build/imza.jks}
mkdir -p build; rm -rf build/gen build/cls build/*.apk build/classes.dex; mkdir -p build/gen build/cls
aapt package -f -m -J build/gen -M AndroidManifest.xml -S res -A assets -I $A -F build/ham.apk
javac -nowarn -source 8 -target 8 -bootclasspath $A -encoding UTF-8 -d build/cls $(find src build/gen -name '*.java')
dalvik-exchange --dex --output=build/classes.dex build/cls
(cd build && aapt add ham.apk classes.dex >/dev/null)
zipalign -p 4 build/ham.apk build/hiza.apk
[ -f "$K" ] || keytool -genkeypair -keystore "$K" -storepass okulpano -alias pano -keyalg RSA -keysize 2048 -validity 10000 -dname "CN=Okul Panosu"
apksigner sign --ks "$K" --ks-pass pass:okulpano --min-sdk-version 21 --out build/okul-panosu.apk build/hiza.apk
apksigner verify --verbose --min-sdk-version 21 build/okul-panosu.apk | head -4
