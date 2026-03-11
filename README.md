# 微信贪吃蛇游戏部署

包含两个版本的贪吃蛇游戏：
1. `snake-game/` - 桌面版贪吃蛇（炫光效果）
2. `wechat-snake/` - 微信优化版（触控操作）

## 快速部署到GitHub Pages

### 方法一：使用部署脚本（推荐）

1. **获取GitHub Token**
   - 访问 https://github.com/settings/tokens
   - 点击 "Generate new token" → "Generate new token (classic)"
   - 勾选 `repo` 权限
   - 复制生成的token

2. **运行部署脚本**
   ```bash
   # 进入项目目录
   cd sc-tri-integration
   
   # 给脚本执行权限
   chmod +x deploy-to-github.sh
   
   # 运行脚本
   ./deploy-to-github.sh
   ```

3. **按照提示输入信息**
   - GitHub用户名
   - 仓库名（默认：wechat-snake）
   - 仓库描述
   - GitHub Token

脚本会自动创建GitHub仓库、配置Pages并部署游戏。

### 方法二：手动部署

1. **在GitHub创建新仓库**
   - 仓库名：`wechat-snake`
   - 公开仓库
   - 不要初始化README

2. **推送代码到GitHub**
   ```bash
   cd sc-tri-integration
   
   # 初始化git（如果未初始化）
   git init
   
   # 添加远程仓库
   git remote add origin https://github.com/你的用户名/wechat-snake.git
   
   # 创建并切换到gh-pages分支
   git checkout -b gh-pages
   
   # 将wechat-snake内容移到根目录
   cp -r wechat-snake/* .
   rm -rf wechat-snake/
   touch .nojekyll
   
   # 提交并推送
   git add .
   git commit -m "Deploy to GitHub Pages"
   git push -u origin gh-pages --force
   ```

3. **启用GitHub Pages**
   - 进入仓库设置 → Pages
   - 分支选择 `gh-pages`，目录选择 `/ (root)`
   - 点击 Save

### 方法三：使用GitHub Actions（自动部署）

仓库已包含 `.github/workflows/deploy.yml` 文件。

1. 推送代码到 `main` 或 `master` 分支
2. GitHub Actions会自动部署到Pages
3. 访问 `https://你的用户名.github.io/wechat-snake`

## 游戏链接

部署成功后，游戏地址为：
```
https://你的用户名.github.io/wechat-snake
```

## 在微信中打开

1. 复制游戏链接
2. 在微信中发送给好友或文件传输助手
3. 点击链接即可开始游戏

### 微信分享优化

如需更好的分享效果，修改 `wechat-snake/index.html` 中的以下meta标签：
```html
<meta property="og:image" content="分享图片URL">
<meta property="og:url" content="游戏页面URL">
```

建议分享图片尺寸：300×300像素。

## 本地测试

```bash
cd sc-tri-integration/wechat-snake
# 用浏览器打开 index.html
```

## 项目结构

```
sc-tri-integration/
├── snake-game/          # 桌面版贪吃蛇
│   ├── index.html
│   ├── style.css
│   └── game.js
├── wechat-snake/        # 微信版贪吃蛇
│   ├── index.html
│   ├── game.js
│   └── README.md
├── .github/workflows/   # GitHub Actions配置
│   └── deploy.yml
├── deploy-to-github.sh  # 部署脚本
└── README.md            # 本文件
```

## 更新游戏

1. 修改代码
2. 提交更改
3. 重新运行部署脚本或直接推送：
   ```bash
   git add .
   git commit -m "更新游戏"
   git push origin gh-pages
   ```

## 故障排除

### 页面显示404
- 等待几分钟让GitHub Pages生效
- 检查仓库设置中Pages配置

### 微信中无法打开
- 确保使用HTTPS链接
- 检查是否有内容被微信屏蔽

### 部署脚本失败
- 检查GitHub Token权限
- 确保网络连接正常
- 手动执行脚本中的步骤

## 技术支持

如有问题，请参考：
- [GitHub Pages文档](https://docs.github.com/pages)
- [微信网页开发指南](https://developers.weixin.qq.com/doc/offiaccount/OA_Web_Apps/Web_Developer_Tools.html)

## 许可证

MIT License - 自由使用、修改和分发。