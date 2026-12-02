# Portfolio-Geer · 八音盒

Geer Ai 的多页面个人作品集，互动八音盒作为独立首页体验。

## 当前效果

- 八音盒已从参考图中抠出并保存为透明 PNG。
- 首页头部包含装饰衬线姓名、研究身份与个人简介。
- 左上角提供全屏作品目录；二、三级项目默认收起，悬停、键盘聚焦或触屏点击主标题时展开。
- About、Research、Project、Website、Music 与所有子项目均使用独立 HTML 页面。
- Research 细分为 Controllable Piano Generation（Dataset、Training、Evaluation）和 Knowledge Atlas，各自拥有独立空白页面。
- Project（包括 Spam Signals）与 Website 的每个作品也拥有独立空白页面，等待后续填充内容。
- 主体始终水平居中。
- 八音盒上方保留三分之一视口高度，供后续内容使用。
- 布局兼容桌面和移动设备。
- 15 列、32 行纸带按照 55 BPM 播放《Fly Me to the Moon》片段。
- 音符孔支持悬停选中、点击试听，并在播放时依次轻微跳动。
- 音频由 Web Audio API 实时合成，不依赖外部音频文件。
- 点击右侧摇杆播放或停止，摇杆旁提供英文操作提示。
- 每个音符使用加倍的延音时间，让 55 BPM 播放产生更自然的叠奏。
- 可见提示只显示旋律歌词音节，低音孔不显示和弦或音高标签。
- 打孔严格按照 15 列、32 行的逻辑纸带坐标放置，不进行自动吸附或四舍五入。

## 本地预览

```bash
python3 -m http.server 4173
```

打开 `http://localhost:4173`。

项目为纯静态页面，可直接部署到 GitHub Pages、Vercel 或 Cloudflare Pages。
