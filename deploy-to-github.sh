#!/bin/bash
# 部署微信贪吃蛇到GitHub Pages

set -e  # 遇到错误退出

echo "🚀 开始部署微信贪吃蛇到GitHub Pages..."

# 检查git
if ! command -v git &> /dev/null; then
    echo "❌ Git未安装，请先安装Git"
    exit 1
fi

# 检查是否在git仓库中
if [ ! -d ".git" ]; then
    echo "❌ 当前目录不是git仓库"
    exit 1
fi

# 询问GitHub仓库信息
echo ""
echo "📦 需要以下信息来创建GitHub仓库："
read -p "GitHub用户名: " GITHUB_USERNAME
read -p "仓库名 (默认: wechat-snake): " REPO_NAME
REPO_NAME=${REPO_NAME:-wechat-snake}
read -p "仓库描述 (默认: 微信贪吃蛇游戏): " REPO_DESC
REPO_DESC=${REPO_DESC:-微信贪吃蛇游戏}
read -s -p "GitHub Personal Access Token (有repo权限): " GITHUB_TOKEN
echo ""

if [ -z "$GITHUB_USERNAME" ] || [ -z "$GITHUB_TOKEN" ]; then
    echo "❌ 需要GitHub用户名和Token"
    exit 1
fi

# 检查是否有gh命令行工具
if command -v gh &> /dev/null; then
    echo "🔑 使用GitHub CLI登录..."
    echo "$GITHUB_TOKEN" | gh auth login --with-token
fi

# 创建GitHub仓库
echo "📁 创建GitHub仓库: $GITHUB_USERNAME/$REPO_NAME"
CREATE_RESPONSE=$(curl -s -X POST \
  -H "Authorization: token $GITHUB_TOKEN" \
  -H "Accept: application/vnd.github.v3+json" \
  https://api.github.com/user/repos \
  -d "{
    \"name\": \"$REPO_NAME\",
    \"description\": \"$REPO_DESC\",
    \"private\": false,
    \"has_issues\": true,
    \"has_projects\": false,
    \"has_wiki\": false
  }")

# 检查是否创建成功
if echo "$CREATE_RESPONSE" | grep -q "Bad credentials"; then
    echo "❌ Token无效，请检查Token权限"
    exit 1
fi

if echo "$CREATE_RESPONSE" | grep -q "name already exists"; then
    echo "⚠️  仓库已存在，继续部署..."
fi

# 设置远程仓库
echo "🔗 设置远程仓库..."
git remote remove origin 2>/dev/null || true
git remote add origin "https://$GITHUB_TOKEN@github.com/$GITHUB_USERNAME/$REPO_NAME.git"

# 创建gh-pages分支
echo "🌿 创建gh-pages分支..."
git checkout -b gh-pages 2>/dev/null || git checkout gh-pages

# 移动wechat-snake内容到根目录
echo "📂 准备部署文件..."
if [ -d "wechat-snake" ]; then
    # 移动所有文件到当前目录
    cp -r wechat-snake/* .
    rm -rf wechat-snake/
    
    # 创建CNAME文件（可选，用于自定义域名）
    # echo "example.com" > CNAME
    
    # 创建.nojekyll文件，禁用Jekyll处理
    touch .nojekyll
fi

# 提交更改
echo "💾 提交更改..."
git add .
git commit -m "Deploy to GitHub Pages" || echo "没有更改需要提交"

# 推送到GitHub
echo "⬆️  推送到GitHub..."
git push -u origin gh-pages --force

# 启用GitHub Pages（通过API）
echo "⚙️  配置GitHub Pages..."
curl -s -X POST \
  -H "Authorization: token $GITHUB_TOKEN" \
  -H "Accept: application/vnd.github.v3+json" \
  https://api.github.com/repos/$GITHUB_USERNAME/$REPO_NAME/pages \
  -d "{
    \"source\": {
      \"branch\": \"gh-pages\"
    }
  }" > /dev/null 2>&1 || echo "Pages配置可能已存在"

# 等待Pages生效
echo "⏳ 等待GitHub Pages部署（约1-2分钟）..."
sleep 30

# 获取Pages URL
PAGES_URL="https://$GITHUB_USERNAME.github.io/$REPO_NAME"
echo ""
echo "✅ 部署完成！"
echo "🌐 游戏地址: $PAGES_URL"
echo ""
echo "📱 在微信中打开:"
echo "   1. 复制链接: $PAGES_URL"
echo "   2. 在微信中发送给好友或文件传输助手"
echo "   3. 点击链接即可开始游戏"
echo ""
echo "🔧 后续更新:"
echo "   1. 修改代码后，运行此脚本再次部署"
echo "   2. 或使用: git push origin gh-pages"
echo ""
echo "⚠️  注意:"
echo "   - GitHub Pages可能需要几分钟才能生效"
echo "   - 如果遇到404，请稍等片刻再刷新"
echo "   - 确保仓库设置中Pages源设置为gh-pages分支"

# 生成二维码（如果安装了qrencode）
if command -v qrencode &> /dev/null; then
    echo ""
    echo "📱 生成二维码:"
    qrencode -t UTF8 "$PAGES_URL"
elif command -v curl &> /dev/null; then
    echo ""
    echo "📱 二维码链接:"
    echo "https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=$PAGES_URL"
fi