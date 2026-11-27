.PHONY: clean

index.html: gen.ts data.csv
	deno run --allow-read gen.ts > $@

data.csv: ../kan-on-all/隋語廣韻全字表.csv ../kan-on-all/廣韻小韻日本漢音表.csv kan-on.sql
	csvq -s kan-on.sql -f csv > $@

clean:
	rm -f data.csv
