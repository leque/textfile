D := kan-on-all
ROOT := ..
TARGETS :=  $D/日本漢音廣韻全字表.csv

SUBDIR_ALL += $D/all
SUBDIR_CLEAN += $D/clean

$D/all: $(TARGETS)

$D/clean: TARGETS := $(TARGETS)
$D/clean:
	$(RM) $(TARGETS)

.PHONY: $D/all $D/clean

$D/日本漢音廣韻全字表.csv: D := $D
$D/日本漢音廣韻全字表.csv: \
		$D/kan-on.sql \
		$D/隋語廣韻全字表.csv \
		$D/廣韻小韻日本漢音表.csv \
		$D/itaiji.csv
	csvq -r $D -s $< -f csv -o $@
