#!/bin/bash
# İki uygulamayı da derler: okul-panosu.apk (televizyon) ve pano-duzenle.apk (telefon).
# Gerekenler (Ubuntu): apt install aapt apksigner zipalign dalvik-exchange libandroid-23-java openjdk-21-jdk-headless
# ADRES: isteğe bağlı /exec adresi, APK'nın içine gömülür. PANO_KEYSTORE: imza dosyası (yoksa üretilir). İkisi de depoya konmaz.
set -euo pipefail
cd "$(dirname "$0")"
A=/usr/lib/android-sdk/platforms/android-23/android.jar
K=${PANO_KEYSTORE:-build/imza.jks}
mkdir -p build
[ -f "$K" ] || keytool -genkeypair -keystore "$K" -storepass okulpano -alias pano -keyalg RSA -keysize 2048 -validity 10000 -dname "CN=Okul Panosu"
derle() { # kaynak klasörü, çıktı adı
  local B=build/$2; rm -rf "$B"; mkdir -p "$B"/{gen,cls}
  cp -r "$1/assets" "$1/res" "$B/"; mkdir -p "$B/assets/fonts"; cp assets/fonts/* "$B/assets/fonts/"
  sed -i "s|@ADRES@|${ADRES:-}|" "$B/res/values/strings.xml"
  aapt package -f -m -J "$B/gen" -M "$1/AndroidManifest.xml" -S "$B/res" -A "$B/assets" -I $A -F "$B/ham.apk"
  javac -nowarn -source 8 -target 8 -bootclasspath $A -encoding UTF-8 -d "$B/cls" $(find "$1/src" ortak "$B/gen" -name '*.java')
  dalvik-exchange --dex --output="$B/classes.dex" "$B/cls"
  (cd "$B" && aapt add ham.apk classes.dex >/dev/null)
  zipalign -p 4 "$B/ham.apk" "$B/hiza.apk"
  apksigner sign --ks "$K" --ks-pass pass:okulpano --min-sdk-version 21 --out "build/$2.apk" "$B/hiza.apk"
  apksigner verify --min-sdk-version 21 "build/$2.apk" && echo "Hazır: build/$2.apk"
}
derle . okul-panosu
derle duzenle pano-duzenle
