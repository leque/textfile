import * as csv from "jsr:@std/csv";

export type zi = { 小韻: string, 字: string, 漢音: string }

const data = csv.parse(await Deno.readTextFile("data.csv"), { skipFirstRow: true, strip: true }) as zi[];
const chars = new Set<string>();

for (const row of data) {
    for (const char of row.字) {
        chars.add(char);
    }
}

const codepoints = [...chars]
    .map(char => char.codePointAt(0)!);

const unicodeList = codepoints
    .map(cp => `U+${cp.toString(16).toUpperCase()}`)
    .join("\n");

await Deno.writeTextFile("unicodes.txt", unicodeList);
