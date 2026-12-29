D := kan-onzu
ROOT := ..

JIGMO_FONTS := $D/Jigmo $D/Jigmo2 $D/Jigmo3
JIGMO_WOFF2 := $(addsuffix -subset.woff2,$(JIGMO_FONTS))
TARGETS :=  $D/index.html $D/data.csv $D/unicodes.txt $(JIGMO_WOFF2)

SUBDIR_ALL += $D/all
SUBDIR_CLEAN += $D/clean

$D/all: $(TARGETS)

$D/clean: TARGETS := $(TARGETS)
$D/clean:
	$(RM) $(TARGETS)

.PHONY: $D/all $D/clean

$D/index.html: D := $D
$D/index.html: $D/gen.ts $D/data.csv
	deno run --allow-read $^ > $@

$D/data.csv: D := $D
$D/data.csv: $D/kan-on.sql kan-on-all/隋語廣韻全字表.csv kan-on-all/廣韻小韻日本漢音表.csv
	csvq -r $D -s $< -f csv > $@

%-subset.woff2: D := $D
%-subset.woff2: %.ttf $D/unicodes.txt
	pyftsubset $< \
		--unicodes-file=$D/unicodes.txt \
		--flavor=woff2 \
		--output-file=$@

$D/unicodes.txt: D := $D
$D/unicodes.txt: $D/extract.ts $D/gen.ts $D/data.csv
	deno run --allow-read --allow-write $D/extract.ts $D/data.csv $@
