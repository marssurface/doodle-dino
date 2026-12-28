# 画里有个世界 · 纸上小恐龙

儿童互动绘画游戏，支持画线移动、孵化恐龙、拖动气球和探索小河草地、珊瑚湾、萤火森林及星海。使用原生 JavaScript 和 Canvas，无需安装依赖或构建。

## 运行

在项目根目录执行 `python3 -m http.server 8080 --directory dist`，然后打开 http://localhost:8080/ 。部署时将 dist 作为静态网站根目录。相机和麦克风功能需要安全上下文及用户授权。存档保存在当前浏览器的 localStorage，切换域名不会同步。

## 测试

使用 Node.js 在项目根目录运行以下命令。

```sh
for test in tests/*.cjs; do node "$test" || exit 1; done
```
