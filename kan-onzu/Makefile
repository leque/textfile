JIGMO_FONTS := Jigmo Jigmo2 Jigmo3
JIGMO_WOFF2 := $(addsuffix -subset.woff2,$(JIGMO_FONTS))

.PHONY: all clean jigmo-fonts

all: index.html jigmo-fonts

index.html: gen.ts data.csv
	deno run --allow-read gen.ts > $@

data.csv: ../kan-on-all/隋語廣韻全字表.csv ../kan-on-all/廣韻小韻日本漢音表.csv kan-on.sql
	csvq -s kan-on.sql -f csv > $@

jigmo-fonts: $(JIGMO_WOFF2)

%-subset.woff2: %.ttf unicodes.txt
	pyftsubset $< \
		--unicodes-file=unicodes.txt \
		--flavor=woff2 \
		--output-file=$@

unicodes.txt: extract.ts gen.ts data.csv
	deno run --allow-read --allow-write extract.ts

clean:
	rm -f data.csv
