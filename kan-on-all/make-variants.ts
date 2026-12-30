/* cache/ の元データを、kan-on.sql で結合する CSV に整形する。
 * パスは cache/ からの相対。[ ] 内は Unihan の項目名。
 *
 * cjkvi-variants/joyo-variants.txt,
 * cjkvi-variants/jp-old-style.txt,
 * Unihan/Unihan_Variants.txt [kJapaneseOldVariant]
 *   → 旧字体.csv (字,旧字体)
 *
 * Unihan/Unihan_Readings.txt [kFanqie],
 * Unihan/Unihan_DictionaryIndices.txt [kSBGY]
 *   → 反切.csv (字,反切)
 *     『宋本広韻』所収の字（kSBGY がある字）のみを対象とする
 *
 * cjkvi-variants/joyo-variants.txt,
 * cjkvi-variants/jp-old-style.txt,
 * cjkvi-variants/jinmei-variants.txt,
 * cjkvi-variants/hyogai-variants.txt,
 * cjkvi-variants/ucs-scs.txt,
 * Unihan/Unihan_Variants.txt [kJapaneseOldVariant, kJapaneseNewVariant]
 *   → 異体字_字体規格.csv (字,異体字)
 *
 * cjkvi-variants/koseki-variants.txt,
 * cjkvi-variants/jisx0212-variants.txt,
 * cjkvi-variants/jisx0213-variants.txt
 *   → 異体字_戸籍JIS.csv (字,異体字)
 *
 * usage: deno run --allow-read=cache --allow-write=cache make-variants.ts
 */
export {};

type Pair = [string, string];

const read = (path: string): string[] =>
    Deno.readTextFileSync(`cache/${path}`).split(/\r?\n/)
        .filter((line) => line !== "" && !line.startsWith("#"));

// 異体字セレクターを除き、互換漢字は統合漢字にする
const normalize = (s: string): string =>
    s.replace(/\p{Variation_Selector}/gu, "").normalize("NFC");

const isKanji = (s: string): boolean => /^\p{Unified_Ideograph}$/u.test(s);

const clean = (pairs: Pair[]): Pair[] =>
    pairs.map(([a, b]): Pair => [normalize(a), normalize(b)])
        .filter(([a, b]) => a !== b && isKanji(a) && isKanji(b));

const both = (pairs: Pair[]): Pair[] =>
    pairs.flatMap(([a, b]): Pair[] => [[a, b], [b, a]]);

// cjkvi-variants: 「字,関係,字」の行だけを使う（関係の定義行は1列目が「/」を含む）
const cjkvi = (name: string): Pair[] =>
    read(`cjkvi-variants/${name}`)
        .map((line) => line.split(","))
        .filter(([a]) => !a.includes("/"))
        .map(([a, _relation, b]): Pair => [a, b ?? ""]);

// cjkvi-variants/jp-old-style.txt: 「新字体<TAB>旧字体...」
const jpOldStyle = read("cjkvi-variants/jp-old-style.txt")
    .map((line) => line.split("\t"))
    .map(([a, b]): Pair => [a, b ?? ""]);

// Unihan: 「U+XXXX<TAB>項目<TAB>値」
const unihan = new Map<string, Map<string, string>>(
    ["kFanqie", "kSBGY", "kJapaneseOldVariant", "kJapaneseNewVariant"]
        .map((property) => [property, new Map()]),
);
const fromUPlus = (s: string): string =>
    String.fromCodePoint(parseInt(s.replace(/^U\+/, ""), 16));

for (const { name } of Deno.readDirSync("cache/Unihan")) {
    if (!/^Unihan_.*\.txt$/.test(name)) continue;
    for (const line of read(`Unihan/${name}`)) {
        const [cp, property, value] = line.split("\t");
        unihan.get(property)?.set(fromUPlus(cp), value);
    }
}
for (const [property, values] of unihan) {
    if (values.size === 0) throw new Error(`${property} not found in Unihan`);
}

const unihanVariant = (property: string): Pair[] =>
    [...unihan.get(property)!].flatMap(([c, value]) =>
        value.split(" ").map((v): Pair => [c, fromUPlus(v)]));

const kJapaneseOldVariant = unihanVariant("kJapaneseOldVariant");

const old = clean([
    ...cjkvi("joyo-variants.txt"),
    ...jpOldStyle,
    ...kJapaneseOldVariant,
]);

const standard = both(clean([
    ...cjkvi("joyo-variants.txt"),
    ...jpOldStyle,
    ...cjkvi("jinmei-variants.txt"),
    ...cjkvi("hyogai-variants.txt"),
    ...cjkvi("ucs-scs.txt"),
    ...kJapaneseOldVariant,
    ...unihanVariant("kJapaneseNewVariant"),
]));

const kosekiJis = both(clean([
    ...cjkvi("koseki-variants.txt"),
    ...cjkvi("jisx0212-variants.txt"),
    ...cjkvi("jisx0213-variants.txt"),
]));

const kSBGY = unihan.get("kSBGY")!;
const fanqie = [...unihan.get("kFanqie")!]
    .filter(([c]) => kSBGY.has(c))
    .flatMap(([c, value]) => value.split(" ").map((v): Pair => [c, v]));

const write = (name: string, header: Pair, pairs: Pair[]) => {
    const lines = [...new Set(pairs.map((pair) => pair.join(",")))].sort();
    Deno.writeTextFileSync(
        `cache/${name}`,
        [header.join(","), ...lines].join("\n") + "\n",
    );
};

write("旧字体.csv", ["字", "旧字体"], old);
write("反切.csv", ["字", "反切"], fanqie);
write("異体字_字体規格.csv", ["字", "異体字"], standard);
write("異体字_戸籍JIS.csv", ["字", "異体字"], kosekiJis);
