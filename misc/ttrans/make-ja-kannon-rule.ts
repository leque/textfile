/* usage:
deno run --check --allow-read make-ja-kannon-rule.ts \
    path/to/日本漢音表.csv \
    > ja-kannon-rule.js
*/
export {};

const rows = Deno.readTextFileSync(Deno.args[0])
    .split(/\r?\n/)
    .slice(1)
    .filter((line) => line !== "")
    .map((line) => line.split(","));

// 字 → 読みの並び
const readings = new Map<string, string[]>();
for (const [char, reading] of rows) {
    readings.set(char, [...(readings.get(char) ?? []), reading]);
}

// 空白で区切った読みの並び → その読みの並びを持つ字を並べた文字列
const groups = new Map<string, string>();
for (const [char, rs] of readings) {
    const key = rs.join(" ");
    groups.set(key, (groups.get(key) ?? "") + char);
}

console.log("const jaKannonRule0 = expandRule([");
for (const group of groups) {
    console.log("  " + JSON.stringify(group) + ",");
}
console.log("]);");
console.log();
console.log("const jaKannonRule = compileRule(jaKannonRule0);");
