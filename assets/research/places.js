// Small, verified subset of the author's tourism knowledge graph. Only names, relations and display captions.
export const types={"B":"水域景观","BBA":"游憩湖区","EAE":"文化活动场所","EA":"人文景观综合体","E":"建筑与设施","EBB":"特色屋舍","EBA":"特色街区","H":"人文活动","ACB":"峰柱状地景","A":"地文景观"};
export const places=[
  ["xihu","西湖","杭州西湖风景名胜区","浙江","5A",["B","BBA","EAE","EA","E"],"湖心石塔、拱桥与雷峰塔"],
  ["lanes","三坊七巷","福州市三坊七巷历史文化街区景区","福建","5A",["EBB","EBA","EAE","EA","E"],"马鞍墙围合的里坊街巷"],
  ["isle","鼓浪屿","厦门市鼓浪屿旅游区","福建","5A",["H","EA","E"],"红色穹顶的八卦楼与海湾"],
  ["wuyi","武夷山","武夷山市风景名胜区","福建","5A",["ACB","H","A"],"丹霞峰岩与九曲溪竹筏"],
  ["qiandao","千岛湖","杭州市千岛湖风景名胜区","浙江","5A",["BBA","B"],"群岛与湖面上的游船"],
  ["tulou","永定土楼","福建土楼（永定）旅游景区","福建","5A",["EBB","EAE","E","EA"],"环形夯土外墙与木构内院"],
  ["wuzhen","乌镇","浙江省嘉兴市桐乡市乌镇景区","浙江","5A",["EBA","E"],"沿河木楼、拱桥与乌篷船"],
  ["tiantai","天台山","浙江省台州市天台山景区","浙江","5A",["A","ACB"],"山中石梁与飞瀑"]
].map(([key,name,full,province,rating,tags,caption])=>({key,name,full,province,rating,tags,caption}));
