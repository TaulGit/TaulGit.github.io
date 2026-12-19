# Taul · 云上工作室

[个人主页](https://taul-git-github-io.vercel.app/) · [岛上的电脑](https://taul-git-github-io.vercel.app/#island-pc) · [精选作品](https://taul-git-github-io.vercel.app/portfolio.html)

首页是一座用 Three.js 建模的浮岛。可以横向拖动旋转、点击物件，或直接向下滚动阅读作品与履历。进入探索视图后，底部导航可切换六个地点。方向键控制视角，滚轮、双指或加减键缩放，Home 或 0 重置，Esc 返回。环境音由 Web Audio 合成，默认关闭。

| 入口 | 内容 |
| --- | --- |
| `#island-pc` | 在复古显示器上切换 Doopoo、出差助手和 RouteAI 离线执行记录 |
| `#island-game` | 游戏创作与试玩入口 |
| `#island-fan` | 学术成果 |
| `#island-mail` | 联系方式 |
| `#island-camp` | 个人经历与技能 |
| `#island-pet` | 汤圆的 3D 近景，可切换正脸、摸头或打开相册 |

## 本地运行

仓库根目录可直接静态部署。用 HTTP 服务预览，以便加载 ES 模块、Worker 和离线数据。

```sh
python -m http.server 8000 --bind 127.0.0.1
```

打开 [localhost:8000](http://127.0.0.1:8000/)。正文、样式和交互逻辑分别位于 `index.html`、`assets/sky/home.css` 和 `assets/sky/home.js`。项目案例和电脑共用 `assets/routeai-demo.json` 的固定示例，回放不会请求模型、地图或实时票价。

## 修改三维场景

```sh
cd src
npm ci
npm run build
```

- `model.js`、`shapes.js`、`computer.js`、`terrain.js` 和 `props.js` 定义几何体。修改静态模型后需要重新烘焙光照，同步提交 `assets/sky/light.bin`、`assets/sky/assembler.js` 和 `assets/sky/scene.js`。
- `scene.js` 负责相机、光照与渲染，`animation.js` 和 `display.js` 负责动态屏幕与水流。只修改渲染逻辑时可运行 `npm run bundle`。
- `assets/sky/prepare.js` 并行加载 5 位环境光遮蔽数据、启动模型 Worker。`src/assembler.js` 组装模型并转交顶点数组，`src/load.js` 在页面端接收。无 WebGL 2 时显示同一场景的昼夜静态图，作品与履历可直接访问。

字体 Outfit、Lucide 图标、Three.js 的许可文件位于 `assets/sky/`。天空背景由图像生成工具制作，浮岛、武汉和信箱均来自本站的三维模型。

## 关于我与建模对比

[关于我](https://taul-git-github-io.vercel.app/#about)的主头像和小证件照可分别打开，背景图独立于头像。点正文中的「这座浮岛」或探索界面的「建模对比」，进入[浮岛白模与成品对比](https://taul-git-github-io.vercel.app/#island-build)。拖动分界线、操作底部滑块或点击两端可切换显示范围。点上方的面数可以打开建模源码。

白模与成品使用同一台相机和同一份几何体。`src/scene.js` 在着色器中按屏幕位置切换材质，白模侧隐藏屏幕特效、水流和灯泡。显示的三角面数直接读取静态主体的索引数量，不含独立运动物体。

## 作品放映室与数据来源

- `#routeai` 用 `src/wuhan.js` 搭建三个微缩景点，`src/postcard.js` 控制视角、步行角色与游船。`npm run build` 同时生成武汉模型的环境光遮蔽文件 `assets/studio/wuhan.bin`。步行与费用沿用项目的武汉离线样例，模型没有地图比例尺。
- `#assistant` 的三个无声交互片段取自 [出差助手演示视频与制作脚本](https://github.com/TaulGit/business-trip-assistant-videos)，分别是语音计划、出差中随时记、本周出差总结。三个片段及放大播放默认使用 2× 倍速，播放栏可切回原速。其他视频和原始文件保持原速。部门周报 Skill 是另一个项目。
- `#doopoo` 使用原站产品截图，另有一段可重放的路由机制示意，不调用线上服务。
- `#games` 使用我在浏览器里的实机录制。[界线](https://github.com/TaulGit/boundary-game) 的三个关卡使用原游戏的输入回放，另有 [花灯里](https://github.com/TaulGit/huadeng-lane)、[拼豆魔法屋](https://github.com/TaulGit/BeadBound) 和 [编号 007](https://github.com/TaulGit/archive-007-last-handover)。
- `#education` 的两枚校徽分别取自 [hduthesis 校徽矢量图](https://mirrors.ibiblio.org/pub/mirrors/CTAN/macros/latex/contrib/hduthesis/tex/hdu-badge.pdf) 与[福州大学标准图样](https://office.fzu.edu.cn/info/1018/1159.htm)，另可参考[杭电校标规范](https://www.hdu.edu.cn/_t30/666/list.htm)和[福大校标说明](https://zsb.fzu.edu.cn/info/1009/1150.htm)。
- `#experience` 使用 [海康威视杭州总部照片](https://www.meaconsensor.com/news-room/supmea-vortex-flowmeter-be-used-in-hikvision)（Supmea）、Doopoo 产品截图、[名匠网络官网](https://www.zzmjart.com/cn/secondLevel/AboutView)的[上海名匠前台照片](https://zzmjart-official-site.obs.cn-east-3.myhuaweicloud.com/uploads/20240913/dfac1d919443fe40780e41c2b469b447.jpg)，以及团队 2023 年「两街九巷」调研报告中的侯官村江岸图。
- `#skills` 的 4 个键帽、奖杯、学士帽和爱心由 `src/reel/collection.js` 建模。离线渲染为透明 WebP，页面仅需播放 CSS 动画。
- `assets/studio/studio.js` 管理可见性、交互演示和播放状态。页面尊重系统的减少动态效果设置。视频在访客滚动到附近或主动播放时才载入。首页短片只在主动播放时请求。

[浮岛掌机](https://taul-git-github-io.vercel.app/#island-game)将上述四段录像投到三维屏幕。点掌机或按切换按钮换片，可以放大播放，也可以前往源码和试玩页。切走后会释放视频。直接打开下方章节时，浮岛和屏幕录像不会抢先加载。

## 论文图解与研究项目

[学术成果](https://taul-git-github-io.vercel.app/#publications)和[研究项目](https://taul-git-github-io.vercel.app/#projects)共用 `assets/research/` 下的图解阅读器。点开图解才加载原图。可用左右方向键或在图片上左右滑动切换，点图放大，拖动查看局部，再点一次或按 Esc 还原。右上角可复制当前页面的图解链接，示例见[实验对比](https://taul-git-github-io.vercel.app/#study-milct-1-2)和[消费画像](https://taul-git-github-io.vercel.app/#study-food-3)。

- 景区图谱提供三个微缩场景入口。北京、山东、福建的查询图和关联路径来自本科知识图谱研究过程。背景散点仅作装饰。
- SynRA-NER 的动画只说明方法。在投论文的完整稿件和评测结果未公开。[MiLCT](https://doi.org/10.1145/3696500.3696562) 提供图 1、图 3、图 4 和表 4 的总体结果，差值以完整模型为基准，单位为百分点。
- 图书馆项目按[武汉大学发布的 2025 年报告](https://rccse.whu.edu.cn/info/1061/2471.htm)展示覆盖范围，支持查看五个评价维度。预制菜项目选用《预制菜数智云平台 V1.0》设计说明书中的四幅看板截图。
- `src/reel/research.js` 用 Three.js 创建图书馆和便当盒模型。预渲染的透明 WebP 配合 CSS 动画，不占用额外的实时 WebGL 场景。

## 景区图谱漫游

从[西湖](https://taul-git-github-io.vercel.app/#atlas-xihu-BBA)沿「游憩湖区」去千岛湖，或从[三坊七巷](https://taul-git-github-io.vercel.app/#atlas-lanes-EBA)沿「特色街区」去乌镇。点击关系即可筛选，分享链接会保留景区和当前关系。拖动旋转，双指或滚轮缩放，也可用键盘方向键和加减键。关闭时回到原来的阅读位置或浮岛。

`assets/research/places.js` 从本科项目中选取 8 处景区、42 条关系，包括 8 条省份、8 条等级和 26 条类别。归类、等级沿用当时的项目数据。短名用于界面显示。打开漫游后按需加载三维模型，设备不支持 WebGL 2 时仍可通过静态预览探索关系。

模型由 `src/sights.js` 中的几何体搭建，景物位置和比例经过艺术化处理。造型参考了[西湖](https://commons.wikimedia.org/wiki/File%3AWest_Lake%2C_Hangzhou_2025.jpg)、[三坊七巷](https://www.ccdi.gov.cn/yaowen/201709/t20170918_149579.html)、[鼓浪屿八卦楼](https://news.xmnn.cn/xmxw/202402/t20240207_126981.html)、[武夷山](https://www.forestry.gov.cn/c/www/lcdt/581151.jhtml)、[千岛湖](https://ywhz.hangzhou.com.cn/hssj/content/content_6219286.htm)、[永定土楼](https://tulou.com.cn/abouttulou.html)、[乌镇](https://www.ewuzhen.com/strategy/detail/201904037951888)和[天台山](https://www.ttsly.com.cn/ttgk.jhtml)的公开资料。

在 `src` 安装下文的 Node 依赖及 Chrome 后，运行 `npm run sights` 重建模型包、环境光遮蔽数据和两种分辨率的预览图。可用 `npm run sights -- xihu lanes` 只重制指定场景。交互代码在 `assets/research/atlas.js` 和 `viewer.js`。

## 汤圆与相片

- `src/tangyuan.js` 生成 Q 版汤圆的圆脸、耳廓、琥珀色眼睛、白胸、前爪和卷尾。`src/pet-motion.js` 负责银灰虎斑、表情、呼吸与摆尾。模型不依赖照片贴图。修改几何后先运行烘焙，再打包。
- `src/pet-behavior.js` 控制随机小动作、睡醒伸展和鼠标靠近后的追视。近景可按「打个盹」「伸懒腰」「舔爪子」主动触发，再按一次结束。点击汤圆、按「摸摸汤圆」，或在聚焦汤圆的画布上按回车或空格，他会歪头眯眼。暂停或减弱动态效果时，手动动作显示为静态姿势，自动动作和追视停止。
- 技能区在 `index.html` 中维护实体标注、模型调度和景区关系示例。创作页的分镜通过 `data-time` 定位到作品短片中的秒数。更换短片时同步核对这四个时间点。
- `node src/reel/honors.cjs 答辩照 新版公开证书照 峰会照` 依次导出三张荣誉照片，保留照片原有内容，移除元数据。证书使用主人提供的公开版本。可选的最后三个参数为汤圆的蹲坐照、抬头照和睡姿照，需一起提供。相册构图和输入尺寸按这批原片设定。
- 启动本地服务后运行 `node src/reel/island.cjs`，用 Chrome、Playwright 和 sharp 导出昼夜首帧、汤圆近照和分享封面。`SITE_URL` 设置本地服务地址，默认使用 8000 端口。

## 重制短片与静态预览

在仓库根目录启动上文的本地服务。渲染脚本使用 Node.js、Chrome、Playwright、FFmpeg、Python 和 NumPy。用下面的命令生成短片，或在最后加 `--preview` 查看代表帧。也可以通过环境变量 `FFMPEG` 指定执行文件，`REEL_TMP` 指定已存在的工作目录。

```sh
cd src
npm ci
npm install --no-save playwright
python -m pip install numpy
node reel/posters.cjs
node reel/collection.cjs
node reel/research.cjs
node reel/render.cjs
```

`src/reel/cut.js` 定义 36 秒时间线，复用主页两个 3D 场景和原始项目视频。`score.py` 合成双声道配乐，不依赖外部音乐样本。渲染结果位于 `assets/studio/taul.mp4`。静态图脚本复用 `src/mail.js` 和武汉模型生成信箱及武汉预览。Windows 下重制中文短片时使用微软雅黑。
