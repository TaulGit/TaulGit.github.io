# Taul · 云上工作室

[个人主页](https://taul-git-github-io.vercel.app/) · [岛上的电脑](https://taul-git-github-io.vercel.app/#island-pc) · [精选作品](https://taul-git-github-io.vercel.app/portfolio.html)

首页是一座用 Three.js 建模的浮岛。可以横向拖动旋转、点击物件，或直接向下滚动阅读作品与履历。进入探索视图后，底部导航可切换六个地点。方向键控制视角，滚轮、双指或加减键缩放，Home 或 0 重置，Esc 返回。环境音由 Web Audio 合成，默认关闭。

| 入口 | 内容 |
| --- | --- |
| `#island-pc` | 在复古显示器上逐步查看 RouteAI 离线执行记录，切换到 Doopoo 界面 |
| `#island-game` | 游戏创作与试玩入口 |
| `#island-fan` | 学术成果 |
| `#island-mail` | 联系方式 |
| `#island-camp` | 个人经历与技能 |
| `#island-pet` | 橘猫互动 |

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

## 作品放映室与数据来源

- `#routeai` 用 `src/wuhan.js` 搭建三个微缩景点，`src/postcard.js` 控制视角、步行角色与游船。`npm run build` 同时生成武汉模型的环境光遮蔽文件 `assets/studio/wuhan.bin`。步行与费用沿用项目的武汉离线样例，模型没有地图比例尺。
- `#assistant` 的三个无声交互片段取自 [出差助手演示视频与制作脚本](https://github.com/TaulGit/business-trip-assistant-videos)，分别是语音计划、出差中随时记、本周出差总结。展示数据是演示内容。部门周报 Skill 是另一个项目。
- `#doopoo` 使用原站产品截图，另有一段可重放的路由机制示意，不调用线上服务。
- `#games` 使用我在浏览器里的实机录制。[界线](https://github.com/TaulGit/boundary-game) 的三个关卡使用原游戏的输入回放，另有 [花灯里](https://github.com/TaulGit/huadeng-lane)、[拼豆魔法屋](https://github.com/TaulGit/BeadBound) 和 [编号 007](https://github.com/TaulGit/archive-007-last-handover)。
- `#publications` 展示本科项目里三处景区各四条三元组。节点使用简称，分类名省略了编码。背景散点只作装饰。
- `#experience` 使用 [海康威视杭州总部照片](https://www.meaconsensor.com/news-room/supmea-vortex-flowmeter-be-used-in-hikvision)（Supmea）、Doopoo 产品截图、[名匠网络官网](https://www.zzmjart.com/cn/secondLevel/AboutView)的[上海名匠前台照片](https://zzmjart-official-site.obs.cn-east-3.myhuaweicloud.com/uploads/20240913/dfac1d919443fe40780e41c2b469b447.jpg)，以及团队 2023 年「两街九巷」调研报告中的侯官村江岸图。
- `#skills` 的 4 个键帽、奖杯、学士帽和爱心由 `src/reel/collection.js` 建模。离线渲染为透明 WebP，页面仅需播放 CSS 动画。
- `assets/studio/studio.js` 管理可见性、交互演示和播放状态。页面尊重系统的减少动态效果设置。视频在访客滚动到附近或主动播放时才载入。首页短片只在主动播放时请求。

## 重制短片与静态预览

在仓库根目录启动上文的本地服务。渲染脚本使用 Node.js、Chrome、Playwright、FFmpeg、Python 和 NumPy。用下面的命令生成短片，或在最后加 `--preview` 查看代表帧。也可以通过环境变量 `FFMPEG` 指定执行文件，`REEL_TMP` 指定已存在的工作目录。

```sh
cd src
npm ci
npm install --no-save playwright
python -m pip install numpy
node reel/posters.cjs
node reel/collection.cjs
node reel/render.cjs
```

`src/reel/cut.js` 定义 36 秒时间线，复用主页两个 3D 场景和原始项目视频。`score.py` 合成双声道配乐，不依赖外部音乐样本。渲染结果位于 `assets/studio/taul.mp4`。静态图脚本复用 `src/mail.js` 和武汉模型生成信箱及武汉预览。Windows 下重制中文短片时使用微软雅黑。
