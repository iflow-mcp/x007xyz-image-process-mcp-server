# 图片处理 MCP 服务器

这是一个基于 Model Context Protocol (MCP) 的图片处理服务器，使用 sharp 库提供图片处理功能。

## 功能

服务器提供以下图片处理工具：

1. **调整图片尺寸** (`resizeImage`)：调整图片的宽度和高度
2. **转换图片格式** (`convertFormat`)：将图片转换为不同的格式（jpeg、png、webp、avif、tiff、gif）
3. **裁剪图片** (`cropImage`)：裁剪图片的指定区域
4. **旋转图片** (`rotateImage`)：旋转图片
5. **获取图片信息** (`getImageInfo`)：获取图片的基本信息（尺寸、格式等）

## 安装

```bash
# 克隆仓库
git clone <仓库URL>
cd image-process-mcp-server

# 安装依赖
npm install

# 构建项目
npm run build
```

## 使用方法

### 作为独立服务器运行

```bash
npm start
```

### 与 Claude for Desktop 集成

1. 在 Claude for Desktop 配置中添加服务器：

编辑配置文件 `~/Library/Application Support/Claude/claude_desktop_config.json`（MacOS）或 `%AppData%\Claude\claude_desktop_config.json`（Windows），添加以下内容：

```json
{
  "mcpServers": {
    "image-process": {
      "command": "node",
      "args": [
        "/绝对路径/到/image-process-mcp-server/dist/index.js"
      ]
    }
  }
}
```

2. 重启 Claude for Desktop

### 工具参数

#### 调整图片尺寸 (resizeImage)

```json
{
  "input_path": "输入图片的路径",
  "output_path": "输出图片的路径",
  "width": 宽度（像素），可选,
  "height": 高度（像素），可选,
  "fit": "调整尺寸的方式，可选值：cover, contain, fill, inside, outside，默认为cover"
}
```

#### 转换图片格式 (convertFormat)

```json
{
  "input_path": "输入图片的路径",
  "output_path": "输出图片的路径",
  "format": "目标格式，可选值：jpeg, png, webp, avif, tiff, gif",
  "quality": 图片质量（1-100），仅用于支持压缩的格式，默认为80
}
```

#### 裁剪图片 (cropImage)

```json
{
  "input_path": "输入图片的路径",
  "output_path": "输出图片的路径",
  "left": 左边缘的偏移量（像素）,
  "top": 顶部边缘的偏移量（像素）,
  "width": 裁剪宽度（像素）,
  "height": 裁剪高度（像素）
}
```

#### 旋转图片 (rotateImage)

```json
{
  "input_path": "输入图片的路径",
  "output_path": "输出图片的路径",
  "angle": 旋转角度（度）
}
```

#### 获取图片信息 (getImageInfo)

```json
{
  "input_path": "图片的路径"
}
```

## 示例

在 Claude 中，可以使用以下方式调用工具：

```
请帮我将图片调整为宽度500像素的大小
输入路径：/path/to/input.jpg
输出路径：/path/to/output.jpg
```

## 依赖

- Node.js
- sharp
- @modelcontextprotocol/sdk

## 许可证

MIT 