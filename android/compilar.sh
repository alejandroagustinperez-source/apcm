#!/bin/sh
# Compila la app con las herramientas de Ubuntu:
#   apt-get install aapt apksigner zipalign dalvik-exchange android-sdk-platform-23
# Uso: ./compilar.sh /ruta/a/llave.jks CONTRASEÑA_DE_LA_LLAVE
# La llave NO va en el repositorio (es público). Sin la misma llave no se puede actualizar una app ya instalada.
set -e
cd "$(dirname "$0")"
JAR=/usr/lib/android-sdk/platforms/android-23/android.jar
T=$(mktemp -d)
mkdir -p "$T/clases" "$T/gen"
aapt2 compile --dir res -o "$T/res.zip"
aapt2 link -I $JAR --manifest AndroidManifest.xml --min-sdk-version 24 --target-sdk-version 33 --version-code 2 --version-name 1.1 --java "$T/gen" -o "$T/base.apk" "$T/res.zip"
javac -nowarn -source 8 -target 8 -bootclasspath $JAR -d "$T/clases" $(find src "$T/gen" -name '*.java')
dalvik-exchange --dex --min-sdk-version=24 --output="$T/classes.dex" "$T/clases"
(cd "$T" && zip -q base.apk classes.dex)
zipalign -f 4 "$T/base.apk" "$T/alineada.apk"
apksigner sign --ks "$1" --ks-pass "pass:$2" --out pantalla-apcm.apk "$T/alineada.apk"
rm -rf "$T"
