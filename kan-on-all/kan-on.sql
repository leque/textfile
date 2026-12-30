-- 上から順に見て、最初に見つかった資料の漢音を採る。
-- 各 CSV の出典は README.adoc と make-variants.ts を参照。
-- 小韻はあるが漢音が空欄のときは '' とし、後の資料には進まない。
WITH
廣韻 AS (
  SELECT z.`字`, z.`反切`, k.`漢音`, CAST(k.`小韻` AS INTEGER) AS 小韻
    FROM `隋語廣韻全字表.csv` AS z
         INNER JOIN `廣韻小韻日本漢音表.csv` AS k ON z.`小韻` = k.`小韻`
),
廣韻反切 AS (SELECT DISTINCT 反切, 漢音, 小韻 FROM 廣韻),
_1例外 AS (SELECT `字`, `漢音`, rowid AS 小韻 FROM `例外.csv`),
_2旧字体 AS (
  SELECT v.`字`, g.漢音, g.小韻
    FROM `旧字体.csv` AS v INNER JOIN 廣韻 AS g ON v.`旧字体` = g.字
),
_3隋語廣韻全字表 AS (SELECT 字, 漢音, 小韻 FROM 廣韻),
_4反切 AS (
  SELECT v.`字`, g.漢音, g.小韻
    FROM `反切.csv` AS v INNER JOIN 廣韻反切 AS g ON v.`反切` = g.反切
),
_5異体字_字体規格 AS (
  SELECT v.`字`, g.漢音, g.小韻
    FROM `異体字_字体規格.csv` AS v INNER JOIN 廣韻 AS g ON v.`異体字` = g.字
),
_6異体字_戸籍JIS AS (
  SELECT v.`字`, g.漢音, g.小韻
    FROM `異体字_戸籍JIS.csv` AS v INNER JOIN 廣韻 AS g ON v.`異体字` = g.字
),
全字 AS (
  SELECT 字 FROM _1例外
  UNION SELECT 字 FROM _2旧字体
  UNION SELECT 字 FROM _3隋語廣韻全字表
  UNION SELECT 字 FROM _4反切
  UNION SELECT 字 FROM _5異体字_字体規格
  UNION SELECT 字 FROM _6異体字_戸籍JIS
),
結合 AS (
  SELECT 全字.字,
         COALESCE(
           _1例外.漢音,
           _2旧字体.漢音,
           _3隋語廣韻全字表.漢音,
           _4反切.漢音,
           _5異体字_字体規格.漢音,
           _6異体字_戸籍JIS.漢音
         ) AS 漢音,
         COALESCE(
           _1例外.小韻,
           _2旧字体.小韻,
           _3隋語廣韻全字表.小韻,
           _4反切.小韻,
           _5異体字_字体規格.小韻,
           _6異体字_戸籍JIS.小韻
         ) AS 小韻
    FROM 全字
         LEFT JOIN _1例外 ON 全字.字 = _1例外.字
         LEFT JOIN _2旧字体 ON 全字.字 = _2旧字体.字
         LEFT JOIN _3隋語廣韻全字表 ON 全字.字 = _3隋語廣韻全字表.字
         LEFT JOIN _4反切 ON 全字.字 = _4反切.字
         LEFT JOIN _5異体字_字体規格 ON 全字.字 = _5異体字_字体規格.字
         LEFT JOIN _6異体字_戸籍JIS ON 全字.字 = _6異体字_戸籍JIS.字
)
-- 同じ字に複数の漢音があるときは、例外.csv の字はファイルでの並び順、
-- それ以外は小韻の番号順に並べる。
SELECT 字, 漢音
  FROM 結合
 WHERE 漢音 <> ''
 GROUP BY 字, 漢音
 ORDER BY 字, MAX(小韻);
