D := kan-on-all
ROOT := ..
TARGETS :=  $D/日本漢音表.csv

SUBDIR_ALL += $D/all
SUBDIR_CLEAN += $D/clean

$D/all: $(TARGETS)

$D/clean: TARGETS := $(TARGETS)
$D/clean: D := $D
$D/clean:
	$(RM) $(TARGETS)
	$(RM) -r $D/cache

.PHONY: $D/all $D/clean

$D/cache/fetched: D := $D
$D/cache/fetched: $D/fetch-variants.sh
	$<
	touch $@

$D/cache/variants: D := $D
$D/cache/variants: $D/make-variants.ts $D/cache/fetched
	cd $D && deno run --check --allow-read=cache --allow-write=cache make-variants.ts
	touch $@

$D/日本漢音表.csv: D := $D
$D/日本漢音表.csv: \
		$D/kan-on.sql \
		$D/隋語廣韻全字表.csv \
		$D/廣韻小韻日本漢音表.csv \
		$D/例外.csv \
		$D/cache/variants
	cd $D && sqlite3 -batch -bail -list -separator , -header \
		-cmd '.import --csv 隋語廣韻全字表.csv 隋語廣韻全字表.csv' \
		-cmd '.import --csv 廣韻小韻日本漢音表.csv 廣韻小韻日本漢音表.csv' \
		-cmd '.import --csv 例外.csv 例外.csv' \
		-cmd '.import --csv cache/旧字体.csv 旧字体.csv' \
		-cmd '.import --csv cache/反切.csv 反切.csv' \
		-cmd '.import --csv cache/異体字_字体規格.csv 異体字_字体規格.csv' \
		-cmd '.import --csv cache/異体字_戸籍JIS.csv 異体字_戸籍JIS.csv' \
		:memory: < kan-on.sql > $(@F).tmp
	mv $@.tmp $@
