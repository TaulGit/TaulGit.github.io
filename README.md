# Taul · 云上工作室

[个人主页](https://taul-git-github-io.vercel.app/) · [岛上的电脑](https://taul-git-github-io.vercel.app/#island-pc) · [精选作品](https://taul-git-github-io.vercel.app/portfolio.html)

首页是一座用 Three.js 建模的浮岛。可以横向拖动旋转、点击物件，或直接向下滚动阅读作品与履历。进入探索视图后，底部导航可切换六个地点。方向键控制视角，Home 重置，Esc 返回。环境音由 Web Audio 合成，默认关闭。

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

- `model.js`、`shapes.js`、`computer.js`、`terrain.js` 和 `props.js` 定义几何体。修改静态模型后需要重新烘焙光照，同步提交 `assets/sky/light.bin` 和 `assets/sky/scene.js`。
- `scene.js` 负责相机、光照与渲染，`animation.js` 和 `display.js` 负责动态屏幕与水流。只修改渲染逻辑时可运行 `npm run bundle`。
- `load.js` 优先在 Worker 中组装模型。无 WebGL 2 时显示同一场景的昼夜静态图，作品与履历可直接访问。

字体 Outfit、Lucide 图标、Three.js 的许可文件位于 `assets/sky/`。天空与作品插画使用图像生成工具制作，浮岛与分享图来自实时场景。
