SELECT
  z.`小韻`,
  z.`字`,
  z.`聲母`,
  z.`韻母`,
  z.`等呼`,
  z.`開合`,
  z.`聲調`,
  z.`聲符`,
  k.`漢音`
FROM
  `../kan-on-all/廣韻小韻日本漢音表.csv` AS k
  INNER JOIN `../kan-on-all/隋語廣韻全字表.csv` AS z
    ON k.`字` = z.`字` AND k.`小韻` = z.`小韻`
ORDER BY
  z.`小韻`
