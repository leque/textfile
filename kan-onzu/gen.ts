import * as csv from "jsr:@std/csv";

export type zi_ = { 聲母: string, 韻母: string, 等呼: string, 類: string, 開合: string, 聲調: string, }
export type zi = { 小韻: string, 字: string, 漢音: string } & zi_

const cols = [...'日來以云影匣曉俟生崇初莊船書常昌章邪心從清精疑群溪見娘澄徹知泥定透端明並滂幫'];

const main = async () => {
    const data = csv.parse(await Deno.readTextFile("data.csv"), { skipFirstRow: true, strip: true }) as zi[];

    const makeRow = (zs: zi[]) =>
        cols.map((c) => zs.find((zi) => zi.聲母 === c));

    const makeCell = (z: zi) =>
        `<ruby class="字">${z.字}<rt>${z.漢音}</rt></ruby>`;

    const makeCells = (開合: string[], 韻母: string, 聲調: string, 等: string) =>
        makeRow(
            data.filter(zi =>
                zi.韻母 === 韻母
                && zi.聲調 === 聲調
                && zi.等呼 === 等
                && 開合.includes(zi.開合)
            ))
            .map(zi => `<td>${zi ? makeCell(zi) : '○'}</td>`)
            .join('');
    const enclosed = (s: string) =>
        s === '　'
            ? ``
            : `<span class="enclosed"><span>${s}</span></span>`;
    const makeTbody = (開合: string[], 韻: string, 韻母s: string[], 等: string) => {
        const 声調s = [...'平上去入'];
        const rows = 韻母s.map((韻母, idx) =>
            `    <tr>`
            + (idx > 0
                ? ''
                : `<th class="等" rowspan="4">${等}等</th>`)
            + `<th class="声調">${声調s[idx]}</th>`
            + `<th class="韻母">${enclosed(韻母)}</th>`
            + makeCells(開合, 韻, 声調s[idx], 等)
            + `</tr>`
        ).join('\n');
        return `\
  <tbody>
${rows}
  </tbody>
`
    }

    const makeTable = (caption: string, 摂: string, 韻: string, 開合: string[], 韻母s: string[]) =>
        `\
<table border class="転図" id="${韻}${開合}">
  <caption>${caption}</caption>
  <thead>
    <tr class="声類">
      <td colspan="3" rowspan="2">${摂}</td>
      <th colspan="2">舌音歯</th>
      <th colspan="5">喉音</th>
      <th colspan="5">正歯音莊組</th>
      <th colspan="5">正歯音章組</th>
      <th colspan="5">歯頭音</th>
      <th colspan="4">牙音</th>
      <th colspan="4">舌上音</th>
      <th colspan="4">舌頭音</th>
      <th colspan="4">唇音</th>
    </tr>
    <tr class="声母">
      ${cols.map(s => `<th>${enclosed(s)}</th>`).join('')}
    </tr>
  </thead>
${makeTbody(開合, 韻, 韻母s, '一')}
${makeTbody(開合, 韻, 韻母s, '二')}
${makeTbody(開合, 韻, 韻母s, '三')}
${makeTbody(開合, 韻, 韻母s, '四')}
</table>`

    console.log(`\
<!DOCTYPE html>
<html lang="ja">
<head>
  <meta charset="utf-8">
  <title>漢音図</title>
  <link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/bootstrap-icons@1.13.1/font/bootstrap-icons.min.css">
  <link rel="stylesheet" type="text/css" href="./style.css" />
  <script defer src="script.js"></script>
</head>
<body>
  <h1>漢音図</h1>
  <ul>
    <li><a href="https://github.com/leque/textfile/tree/master/kan-on-all">https://github.com/leque/textfile/tree/master/kan-on-all</a>の日本漢音データを韻図上に表示したものです。</li>
    <li>使用フォント：<a href="https://kamichikoichi.github.io/jigmo/">Jigmoフォント</a></li>
  </ul>
`);
    const tbl: [string, string, string, string[]][] = [
        ['通', '東', '開', [...'東董送屋']],
        ['通', '冬', '開', [...'冬腫宋沃']],
        ['通', '鍾', '開', [...'鍾腫用燭']],

        ['江', '江', '開', [...'江講絳覺']],

        ['止', '支A', '開', [...'支紙寘　']],
        ['止', '支A', '合', [...'支紙寘　']],
        ['止', '支B', '開', [...'支紙寘　']],
        ['止', '支B', '合', [...'支紙寘　']],
        ['止', '脂A', '開', [...'脂旨至　']],
        ['止', '脂A', '合', [...'脂旨至　']],
        ['止', '脂B', '開', [...'脂旨至　']],
        ['止', '脂B', '合', [...'脂旨至　']],
        ['止', '之', '開', [...'之止志　']],
        ['止', '微', '開', [...'微尾未　']],
        ['止', '微', '合', [...'微尾未　']],

        ['遇', '魚', '開', [...'魚語御　']],
        ['遇', '虞', '合', [...'虞麌遇　']],
        ['遇', '模', '開', [...'模姥暮　']],

        ['蟹', '齊', '開', [...'齊薺霽　']],
        ['蟹', '齊', '合', [...'齊薺霽　']],
        ['蟹', '祭A', '開', [...'　　祭　']],
        ['蟹', '祭A', '合', [...'　　祭　']],
        ['蟹', '祭B', '開', [...'　　祭　']],
        ['蟹', '祭B', '合', [...'　　祭　']],
        ['蟹', '泰', '開', [...'　　泰　']],
        ['蟹', '泰', '合', [...'　　泰　']],
        ['蟹', '佳', '開', [...'佳蟹卦　']],
        ['蟹', '佳', '合', [...'佳蟹卦　']],
        ['蟹', '皆', '開', [...'皆駭怪　']],
        ['蟹', '皆', '合', [...'皆駭怪　']],
        ['蟹', '夬', '開', [...'　　夬　']],
        ['蟹', '夬', '合', [...'　　夬　']],
        ['蟹', '灰', '合', [...'灰賄隊　']],
        ['蟹', '咍', '開', [...'咍海代　']],
        ['蟹', '廢', '開', [...'　　廢　']],
        ['蟹', '廢', '合', [...'　　廢　']],

        ['臻', '眞A', '開', [...'眞軫震質']],
        // ['臻', '眞A', '合', [...'眞軫震質']],
        ['臻', '眞B', '開', [...'眞軫震質']],
        ['臻', '眞B', '合', [...'眞軫震質']],
        ['臻', '諄', '合', [...'諄準稕術']],
        ['臻', '臻', '開', [...'臻𧤛櫬櫛']],
        ['臻', '文', '合', [...'文吻問物']],
        ['臻', '欣', '開', [...'欣隱焮迄']],
        ['臻', '元', '開', [...'元阮願月']],
        ['臻', '元', '合', [...'元阮願月']],
        ['臻', '魂', '合', [...'魂混慁沒']],
        ['臻', '痕', '開', [...'痕很恨麧']],

        ['山', '寒', '開', [...'寒旱翰曷']],
        ['山', '桓', '合', [...'桓旱翰曷']],
        ['山', '刪', '開', [...'刪潸諫黠']],
        ['山', '刪', '合', [...'刪潸諫黠']],
        ['山', '山', '開', [...'山産襉鎋']],
        ['山', '山', '合', [...'山産襉鎋']],
        ['山', '先', '開', [...'先銑霰屑']],
        ['山', '先', '合', [...'先銑霰屑']],
        ['山', '仙A', '開', [...'仙獮線薛']],
        ['山', '仙A', '合', [...'仙獮線薛']],
        ['山', '仙B', '開', [...'仙獮線薛']],
        ['山', '仙B', '合', [...'仙獮線薛']],

        ['効', '蕭', '開', [...'蕭篠嘯　']],
        ['効', '宵A', '開', [...'宵小笑　']],
        ['効', '宵B', '開', [...'宵小笑　']],
        ['効', '肴', '開', [...'肴巧效　']],
        ['効', '豪', '開', [...'豪晧号　']],

        ['果', '歌', '開', [...'歌哿箇　']],
        ['果', '戈', '開', [...'戈果過　']],
        ['果', '戈', '合', [...'戈果過　']],

        ['假', '麻', '開', [...'麻馬禡　']],
        ['假', '麻', '合', [...'麻馬禡　']],

        ['宕', '陽', '開', [...'陽養漾藥']],
        ['宕', '陽', '合', [...'陽養漾藥']],
        ['宕', '唐', '開', [...'唐蕩宕鐸']],
        ['宕', '唐', '合', [...'唐蕩宕鐸']],

        ['梗', '庚', '開', [...'庚梗映陌']],
        ['梗', '庚', '合', [...'庚梗映陌']],
        ['梗', '耕', '開', [...'耕耿諍麥']],
        ['梗', '耕', '合', [...'耕耿諍麥']],
        ['梗', '清', '開', [...'清靜勁昔']],
        ['梗', '清', '合', [...'清靜勁昔']],
        ['梗', '青', '開', [...'青迥徑錫']],
        ['梗', '青', '合', [...'青迥徑錫']],

        ['曾', '蒸', '開', [...'蒸拯證職']],
        ['曾', '蒸', '合', [...'蒸拯證職']],
        ['曾', '登', '開', [...'登等嶝德']],
        ['曾', '登', '合', [...'登等嶝德']],

        ['流', '尤', '開', [...'尤有宥　']],
        ['流', '侯', '開', [...'侯厚候　']],
        ['流', '幽', '開', [...'幽黝幼　']],

        ['深', '侵A', '開', [...'侵寢沁緝']],
        ['深', '侵B', '開', [...'侵寢沁緝']],

        ['咸', '覃', '開', [...'覃感勘合']],
        ['咸', '談', '開', [...'談敢闞盍']],
        ['咸', '鹽A', '開', [...'鹽琰𧰟葉']],
        ['咸', '鹽B', '開', [...'鹽琰𧰟葉']],
        ['咸', '添', '開', [...'添忝㮇怗']],
        ['咸', '咸', '開', [...'咸豏陷洽']],
        ['咸', '銜', '開', [...'銜檻鑑狎']],
        ['咸', '嚴', '開', [...'嚴儼釅業']],
        ['咸', '凡', '合', [...'凡范梵乏']],
    ] as const;
    tbl.forEach(([摂, 韻, 開合, 韻母s], idx) => {
        console.log(makeTable(
            `${idx + 1}. ${韻}${開合}`,
            摂,
            韻,
            [開合],
            韻母s,
        ));
        console.log(`<div class="section-nav">`);
        const prev = tbl[idx - 1];
        console.log(prev
            ? `<a href="#${prev[1]}${prev[2]}" aria-label="前の韻"><i class="bi bi-caret-up-fill"></i></a>`
            : `<span aria-hidden="true"><i class="bi bi-caret-up-fill"></i></span>`);
        const next = tbl[idx + 1];
        console.log(next
            ? `<a href="#${next[1]}${next[2]}" aria-label="次の韻"><i class="bi bi-caret-down-fill"></i></a>`
            : `<span aria-hidden="true"><i class="bi bi-caret-down-fill"></i></span>`);
        console.log(
            `<a href="#${韻}${開合}" aria-label="この表へのリンク"><i class="bi bi-link-45deg"></i></a>`);
        console.log("</div>");
    });

    console.log(`\
<nav id="site-nav" aria-label="サイトナビゲーション">
  <button
    id="menu-toggle"
    type="button"
    aria-expanded="false"
    aria-controls="menu-panel"
    aria-label="メニューを開く"
  >
    <i class="bi bi-list"></i>
  </button>

  <div id="menu-panel" hidden>
    <ul>`);
    Map.groupBy(
        tbl.map(([摂, 韻, 開合, 韻母s], idx) => [idx, 摂, 韻, 開合, 韻母s] as const), (([_idx, 摂, _韻, _開合, _韻母s]) => 摂))
        .forEach((ts, 摂) => {
            console.log(`
      <li><b>${摂}摂</b>
        <ul>`)
            ts.forEach(([i, _摂, 韻, 開合, _韻母s], idx) => {
                console.log(`\
          <li><a href="#${韻}${開合}">${i + 1}. ${韻}${開合}</a></li>
`);
            });
            console.log(`
        </ul>
      </li>`)
        });
    console.log(`\
    </ul>
  </div>
</nav>`);

    console.log(`\
</body>
</html>`);
};

if (import.meta.main) {
    await main();
}
