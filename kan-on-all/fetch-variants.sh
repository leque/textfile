#!/bin/sh
# 異体字・反切の元データを cache/ に取得する。
# 元データはリポジトリに含めない。取得先を変更するときは URL とハッシュを一緒に修正すること。
set -eu
cd "$(dirname "$0")"

# https://github.com/cjkvi/cjkvi-variants (MIT License)
cjkvi_rev=e4f1da248c9737a243f9930b5dc497cef5d5ae16
cjkvi_url="https://raw.githubusercontent.com/cjkvi/cjkvi-variants/$cjkvi_rev"
# https://www.unicode.org/ucd/ (Unicode License v3)
unihan_url=https://www.unicode.org/Public/18.0.0/ucd/Unihan.zip

mkdir -p cache/cjkvi-variants cache/Unihan

sha256() {
    if command -v sha256sum >/dev/null 2>&1; then
        sha256sum "$1"
    else
        shasum -a 256 "$1"
    fi | cut -d' ' -f1
}

# fetch SHA256 URL FILE
fetch() {
    if [ -f "$3" ] && [ "$(sha256 "$3")" = "$1" ]; then
        return
    fi
    echo "fetching $2" >&2
    curl -fsSL -o "$3.tmp" "$2"
    if [ "$(sha256 "$3.tmp")" != "$1" ]; then
        echo "checksum mismatch: $2" >&2
        exit 1
    fi
    mv "$3.tmp" "$3"
}

while read -r sum name; do
    fetch "$sum" "$cjkvi_url/$name" "cache/cjkvi-variants/$name"
done <<EOF
da0666d333c330c07efa2184cdc596bb0de245f65b775c0c805b2b11e6b13c4b joyo-variants.txt
712a953f28bd11e142ea3b0e8cc686097b46971fb0ce26149ba2109fe4919206 jp-old-style.txt
a4dbe76597ca64e6eb2e2b3ec41bab037cb9f443151d02d97a8edfbd9befc6bb jinmei-variants.txt
1fb13dfcd96ca212096621cdef5bd27f270ebf8f1fc5834425033be248ce6b3e hyogai-variants.txt
23ac40dd12b5d70454197030d01ce017839fa8c99f9e68ddf04ba983761cbc3c ucs-scs.txt
c33703056001b7b3a01ff860695017ef9cdad0407ee68217fffe538ad68ca032 koseki-variants.txt
e671cc5b17963ed3599e3e8ff151c2f002d275957aa3c9026e618b7430d99983 jisx0212-variants.txt
5803b937c0dedc49bce5a192ab2f1fe3177e8637d94ff2e4e02c62c43d5fc35a jisx0213-variants.txt
EOF

fetch 4c93ea9c1f636451729a840978f1667a53886af37ba854fdcce109721c63d43e \
    "$unihan_url" cache/Unihan.zip
unzip -oq cache/Unihan.zip -d cache/Unihan
