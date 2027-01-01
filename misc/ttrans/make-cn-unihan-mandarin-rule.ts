/* usage:
deno run --check --allow-read make-cn-unihan-mandarin-rule.ts \
    path/to/Unihan/Unihan_Readings.txt \
    > cn-unihan-mandarin-rule.js
*/
export {};

type state = 'init' | 'in-header' | 'body'

const lines = Deno.readTextFileSync(Deno.args[0]).split(/\r?\n/);

// 読み → その読みを持つ字を並べた文字列
const groups: Map<string, string> = new Map();

let state : state = 'init';

for (const line of lines) {
    if (line === '#') {
        switch (state) {
            case 'init':
                state = 'in-header';
                console.log('/// ********** DO NOT EDIT **********');
                console.log('/// Generated from');
                break;
            case 'in-header':
                state = 'body';
                console.log(`\
const cnUnihanMandarinRule0 = expandRule([`);
                break;
            case 'body':
                // do nothing
                break;
        }
    }
    if (line.startsWith('# ') && state === 'in-header') {
        console.log('///   ' + line.substring(2));
    }
    const m = line.match(/^U\+([0-9A-Z]+)\tkMandarin\t([^ ]*)/);
    if (m) {
        const cp = parseInt(m[1], 16);
        const reading = m[2];
        groups.set(reading, (groups.get(reading) ?? '') + String.fromCodePoint(cp));
    }
}

for (const group of groups) {
    console.log("  " + JSON.stringify(group) + ",");
}

console.log("]);");

console.log(`
const cnUnihanMandarinRule = compileRule(cnUnihanMandarinRule0);

const cnUnihanMandarinMediaRule = composeRule(cnUnihanMandarinRule, cnMediaRule);
const cnUnihanMandarinEduRule = composeRule(cnUnihanMandarinRule, cnEduRule);
const cnUnihanMandarinEduToneRule = composeRule(cnUnihanMandarinRule, cnEduToneRule);`);
