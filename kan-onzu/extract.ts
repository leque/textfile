import * as csv from "jsr:@std/csv";
import { cols, tbl } from "./gen.ts";

export type zi = { 字: string }

const data = csv.parse(await Deno.readTextFile("data.csv"), { skipFirstRow: true, strip: true }) as zi[];
const chars = new Set<string>();

for (const row of data) {
    for (const char of row.字) {
        chars.add(char);
    }
}

for (const char of cols) {
    chars.add(char);
}

for (const [_摂, _韻, _開合, 韻母s] of tbl) {
    for (const char of 韻母s) {
        if (char !== '　') {
            chars.add(char);
        }
    }
}

const codepoints = [...chars]
    .map(char => char.codePointAt(0)!);

const unicodeList = codepoints
    .map(cp => `U+${cp.toString(16).toUpperCase()}`)
    .join("\n");

await Deno.writeTextFile("unicodes.txt", unicodeList);
