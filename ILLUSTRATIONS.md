# 原创图表与测量说明

## 接口与渲染

```js
const { comparison } = require('./assets/cup-visualizer');
const svg = comparison({
  cupLeft: 'B', cupRight: 'C',
  volumeCcLeft: 300, volumeCcRight: 400,
  bandSize: 34, bandRight: 34
});
```

`cupLeft`、`cupRight` 为美码罩杯标识。`bandSize` 是左侧底围标签，`bandRight` 默认取同一值。底围范围 28 至 44，两个单侧体积字段接受 50 至 3000 的整数，单位 cc。示例值用于演示几何关系，不能从罩杯推算个人组织体积。

`assets/cup-visualizer.js` 在构建时返回 SVG 字符串，浏览器复用同一函数更新图表。半椭球体积为 2π × 高度半轴 × 宽度半轴 × 深度 ÷ 3。同底围下各轴随体积的立方根变化。示意版型在底围变大时增宽并降低深度，保持体积。两侧共用比例尺，屏幕上的一英寸线会随画面缩放。

## 接入 B/C 页及后续页面

1. 在 `scripts/build-illustrations.js` 的 `pairs` 中配置 `'b-cup-vs-c-cup': ['34B','34C',300,400]`。键与目标目录名相同。所有差值均用右侧减左侧。
2. 在 `bra-size-guide/compare/b-cup-vs-c-cup/index.html` 的快速答案后放置下方标记。新对比页沿用此页的脚本引用和标记。构建会覆盖两个注释之间的内容，请修改生成器。

   ```html
   <!-- drawing:comparison --><!-- /drawing -->
   <script src="/assets/cup-visualizer.js" defer></script>
   ```

3. 对比目录用 `drawing:visualizer` 自动读取配对列表。单尺码页用 `drawing:size`，量尺说明用 `drawing:measure`，静态体积图用 `drawing:cube`。体积和重量工具在取得结果后调用 `insertVolumeCube(container, cc)`。各主题图形见 `scripts/fit-drawings.js` 和 `assets/volume-cube.js`。
4. 运行 `npm run build` 和 `npm run verify`。浏览器打开构建后的 `dist` 站点。初始图是本地 SVG 文件，带有尺寸、替代文本、标题、描述和对应的 ImageObject。脚本只更新交互状态，不会将输入值加入站点地图。生成图片指向固定的示例值。
5. Cloudflare Workers 仍沿用 `npm run deploy`。先检查当前工作区包含新脚本、图表和构建配置。不要只上传单个 HTML。

## 证据与回归检查

- 上线方法见 `/about/#accuracy`。对比图的 100 cc 差值按假设密度 0.94 g/cc 换算约 0.21 lb。重量工具的半椭球算例为 R = 7 cm、H = 5 cm，约 513 cc、482 g，双侧相等时总计约 965 g。先合计再取整。旧版隐含的人群调整系数已移除。
- 体积工具采用不同的几何假设。80 cm 下围和 100 cm 上围得到约 95 cc 的单侧示例。增加 1 cm 上围后约为 111 cc。测量误差可放大。六点图中当前尺码工具仅用第 2、4 项。
- 形状工具的匹配度依据四个特征到预设值的绝对差，可能并列。间距工具显示比例，下垂工具显示相对于下皱襞的有符号距离。这些结果均无诊断用途。
- `scripts/verify-claims.js` 检查已知误导性措辞、结构化数据语法、单位和尺码回归。`scripts/verify-illustrations.js` 检查图形尺寸、几何关系、示例和地图。自动测试不能替代医学逐条审阅。作出误差承诺前需锁定算法和测量流程，用独立人群和参考测量报告样本量、偏差、平均绝对误差及个体误差范围。
- 发布后单独观察 32DD、B/C、C/D，按搜索类型、设备和国家拆分。先看 7–14 天抓取与图片曝光，积累 28 天后对比同长度时间段的点击、展示、CTR、排名与工具完成率。流量变化受查询组合和排名变化影响，不能仅凭前后差异判断插图的因果效果。
