D := misc/ttrans
ROOT := ../..
TARGETS :=  $D/ttrans.js $D/ctrans.js $D/ja-kannon-rule.js

SUBDIR_ALL += $D/all
SUBDIR_CLEAN += $D/clean

$D/all: $(TARGETS)

$D/clean: TARGETS := $(TARGETS)
$D/clean:
	$(RM) $(TARGETS)

.PHONY: $D/all $D/clean

$D/ttrans.js: D := $D
$D/ttrans.js: \
		$D/_ttrans.js \
		$D/make-ja-hepburn-rule.ts \
		$D/make-ja-kunrei-rule.ts \
		$D/make-ja-old-hepburn-rule.ts \
		$D/make-ja-waapuro-hepburn-rule.ts \
		$D/make-ja-waapuro-kunrei-rule.ts \
		$D/make-ja-waapuro-kunrei-joudai-rule.ts \
		$D/make-latin-kana-rule.ts \
		$D/make-latin-kana-pedantic-rule.ts \
		$D/make-latin-kana-mod-rule.ts \
		$D/make-ja-chem-kana-rule.ts \
		$D/build.sh
	cd $D && ./build.sh ttrans

$D/ctrans.js: D := $D
$D/ctrans.js: \
		$D/_ctrans.js \
		$D/make-cn-media-rule.ts \
		$D/make-cn-edu-rule.ts \
		$D/make-cn-edu+tone-rule.ts \
		$D/cn-unihan-mandarin-rule.js \
		$D/ja-kannon-rule.js \
		$D/build.sh
	cd $D && ./build.sh ctrans

$D/ja-kannon-rule.js: D := $D
$D/ja-kannon-rule.js: $D/make-ja-kannon-rule.sh kan-on-all/日本漢音廣韻全字表.csv
	cd $D && ./make-ja-kannon-rule.sh
