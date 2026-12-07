# Winter Keepsake · 把冬天装进水晶球

一个可部署到 GitHub Pages 的静态圣诞水晶球页面。主入口会进入 3D 雪景：旋转的圣诞树、雪夜小屋、结冰池塘、飘雪和暖色灯光；可以拖动旋转、缩放、暂停雪花或分享页面。Three.js 与 OrbitControls 已随源码放在 `vendor/`，场景脚本不需要从 CDN 加载。

页面需要支持 WebGL 的现代浏览器。若设备无法启动 3D，会显示提示。`?aurora=1` 可打开原有的极光粒子树贺卡体验。

## 部署到 GitHub Pages

将本文件夹中的**所有内容**上传到一个 GitHub 仓库的根目录，推送到 `main` 或 `master`。在仓库的 **Settings → Pages → Build and deployment → Source** 选择 **GitHub Actions**。工作流 `.github/workflows/deploy.yml` 会自动发布。

部署完成后，访问 `https://你的用户名.github.io/仓库名/`。网页和 Three.js 场景文件都由 GitHub Pages 提供。Three.js 的许可证见 `vendor/LICENSE`。

## 本地预览

在本文件夹运行：

```bash
python -m http.server 8000
```

然后打开 `http://localhost:8000/`。使用静态服务器预览，避免浏览器直接打开本地文件时限制 ES 模块。
