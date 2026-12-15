# Breast Calculator

英文静态工具与尺码参考站。计算、对照、分享和个人卡在浏览器内完成。原 Cloudflare Worker 保留站点点赞计数，Pages 静态模式不依赖它。公开分享只复制当前页面的规范地址；尺码指南或对照页网址本身包含尺码。个人卡 URL 片段含结果尺码，任何收到该地址的人都能看到它，不含原始围度，不进入站点地图和分析脚本。

## 工程目录与生成路径

```text
./
  index.html                       首页计算器、单位选择、FAQ、阅读入口
  bra-size-calculator/             独立计算器
  bra-size-card/                   noindex 个人卡
  bra-size-guide/                  单尺码指南、原有 compare/ 比较与可视化工具
  tools/                           姐妹码、转换、试穿记录等工具
  article/ articles/ guide/         方法、测量、拟合问题及文章索引
  specials/ wellness/               专题与健康参考
  about/ contact/ privacy/ terms/   署名、方法边界及政策
  assets/                          原生 JS、CSS、图解、二维码组件
    bra-calculator.js              输入校验、尺码与国际换算
    site-engagement.js             公开分享、结果导读、可选点赞
    size-card.js                   本地导出及扫码恢复
    comparisons.css                对照页、内链与分享布局
    placements.js reading.css      手动广告及阅读样式
    images/editorial/              可导出的公开图解
  images/                          公开社交预览图
  scripts/
    comparison-data.js             场景与独立试穿提示
    comparisons.js                 模板、旧组合去重、链接及 Schema
    generate-sitemap.js             合并源页面和内存生成路由
    build-dist.js                  静态页面、robots、资源复制及 Pages 适配
    r2-images.js                   图片镜像与域名改写
    verify-*.js                    构建、导航、图解、尺码、署名、可发现性校验
    inspect-index.js indexnow.js   线上地图比对、Google 检查和 IndexNow 通知
  worker/ wrangler.toml            现有 Worker 专用，不是 Pages 的必需运行时
  _redirects _headers              Cloudflare 跳转与缓存策略
  robots.txt ads.txt sitemap.xml   抓取策略、广告授权和生成的站点地图
  package.json                     构建与校验命令
  dist/                            部署目录，禁止手改
    bra-size-pairs/                生成目录及具体对照页
```

## 本地与 Cloudflare Pages

使用 Node.js 18 或更高版本和 npm（Pages 构建镜像为 Node 22），仓库根目录执行 `npm install`。完整构建会清理并重建 dist。PowerShell 静态预览：

```powershell
$env:CF_PAGES='1'
$env:AD_MODE='preview'
npm run build
npm run verify
python -m http.server 5500 --bind 127.0.0.1 --directory dist
```

打开 http://127.0.0.1:5500/ 和 http://127.0.0.1:5500/bra-size-pairs/34d-vs-34dd/ 。关闭预览后在新终端执行正常构建，避免把测试开关带入正式站。请勿点击或测试真实广告。

Pages 使用 Git 集成，根目录为仓库根，框架选 None，Node 22，构建命令 `npm run build && npm run verify`，输出 `dist`。Pages 自动设置 `CF_PAGES=1`；自行预构建上传需显式设置该值。不要把 Worker 的 `npm run deploy` 当成 Pages 发布命令。预览分支只用 `AD_MODE=preview` 或 `off`，禁止搜索引擎索引预览域名。正式环境移除 AD_MODE 或设置为 `production`，沿用现有发布商和广告位 ID。构建脚本将模式写入 HTML；仅正式域名及其 www 子域在访客授权后才允许手动广告请求。展示位预留 125px，流式文章位至少预留 305px，实际素材更高时允许展开，不裁切。部署前在 Pages 测试域验证真实 404、旧 301、静态资源、同意撤回和卡片无分析注入；关闭卡片路径的 Cloudflare Web Analytics 自动注入。原域名已绑定 Worker，正式切换前确认路由与回滚版本，不同时占用同一域名。

## R2 图片

不设任何变量即使用站内真实图片。先在本地将 `R2_EXPORT_DIR` 指向仓库外新的空目录，执行 `npm run build`，按目录结构将导出内容上传到 R2 桶根，保留 SVG、JPEG 等正确 MIME。绑定 HTTPS 自定义域，抽查 `/images/og-default.jpg` 和 `/assets/images/editorial/34d-bra-size-chart.svg` 返回 200 后，在 Pages 构建环境设置 `R2_PUBLIC_ORIGIN` 为真实图片域名（例如 `https://images.example.com`，不能带路径）。不要设置导出目录为网站输出目录。重新构建并校验，检查图片 URL、JSON-LD 和图片地图一致。未上传前不要切换。撤销域名变量并重建即可回到本地。姓名、测量数据和个人卡不导出，不将桶写入凭据放进前端。

## 尺码和内容维护

`validateMeasurement` 与 `validatePair` 检查范围与顺序，厘米换算为英寸。`roundBand` 先四舍五入，再把奇数提高至下一偶数，并限制在支持范围。`calculateBraSize` 以胸围减取整底围得到杯序，0 为 AA，1 为 A；这是一张试穿参考表，不是成衣尺寸。示例：34、38 英寸得 US 34D。对照页复用 `getSisterSizes` 和 `getSisterSizeConversion`，不另建国别公式。

场景数据每行依次为起始美码、试穿情境、同底围加杯、换长一档姐妹码、同字母换大底围三段说明。以 34D 为例，比较 34DD、36C、36D。旧对照组合双向去重。已有 `/compare/` 是历史跳转，不能覆盖。新增组合应有可操作的独立判断；不要仅替换数字。旧署名只属于原稿，新对照页不继承审核。构建时自动合并路由与 robots 地图声明，个人卡、404 和跳转源不纳入。

## 上线后的收录和增长核查

1. `npm run verify` 只验证本地产物。核对正式域名返回新 HTML、规范地址、广告授权文件及 `https://breastcalculator.com/sitemap.xml` 后，再运行 `npm run indexnow:delta` 通知参与引擎。不要在预览阶段提交。通知被接受不代表已索引。
2. 在已验证所有权的 [Google Search Console](https://search.google.com/search-console)、[Bing Webmaster Tools](https://www.bing.com/webmasters/) 和 [Yandex Webmaster](https://webmaster.yandex.com/) 提交正式地图，核查站点地图处理结果、抓取错误和引擎选定的规范地址。优先检查目录、各类代表页及从指南进入的新页面。
3. `npm run inspect:index` 比较线上与本地地图。无授权时明确退出 2，不推测收录数。通过本地环境安全注入具备 Search Console 只读权限的临时 OAuth `GOOGLE_ACCESS_TOKEN` 后查询 Google URL Inspection；`GSC_SITE_URL` 默认为 `sc-domain:breastcalculator.com`，网址前缀资产改为 `https://breastcalculator.com/`。例如 `npm run inspect:index -- / /bra-size-pairs/`；不传路径则逐条检查两份地图交集，注意 API 配额。只读检查不会发起编入索引请求。
4. 按相同的 28 天窗口，区分 GA4 浏览量与会话数；比较每会话浏览量、计算器到指南及对照页的路径，结合 GSC 展示、点击、索引原因与 AdSense Active View、每千次浏览收入判断是否扩展。检查移动端真实用户第 75 百分位 LCP、INP、CLS；模拟广告不等于真实填充。不要把原始围度或个人卡地址发送给分析服务。
