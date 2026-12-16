# ATHEON Celestial

[![Validate](https://github.com/Atheon42/atheon-celestial/actions/workflows/ci.yml/badge.svg)](https://github.com/Atheon42/atheon-celestial/actions/workflows/ci.yml)
[![npm](https://img.shields.io/npm/v/atheon-celestial)](https://www.npmjs.com/package/atheon-celestial)

[English](../README.md) · [API 文档](API.md) · [精度与适用边界](ACCURACY.md) · [路线图](../ROADMAP.md)

零运行时依赖的 JavaScript ESM 天文计算与星轨可视化工具集（内置完整 TypeScript `.d.ts` 类型声明），支持在 Node.js（`>=22`）与现代浏览器中完全离线运行，提供 J2000 ⇄ 地平坐标双向转换、4 种圆形视场投影、可选标准大气折射、地平线与镜头边界精确分段星轨、安全过滤 SVG 导出以及流式 PPM 帧生成。

> **正式版 `v0.2.1`**：采用 [Apache-2.0](../LICENSE) 许可证 · [GitHub](https://github.com/Atheon42/atheon-celestial) · [npm](https://www.npmjs.com/package/atheon-celestial) · [实时星空](https://stars.atheonyx.com/) · [星空指南](https://atheonyx.com/zh/sky)。

---

## 核心解决什么问题

现有前端天文工具通常不得不在「体积庞大的星象馆引擎」「限制商用的许可证」以及「跨地平线出现长弦伪影的简易脚本」之间妥协。ATHEON Celestial 专注于提供一个轻量、可组合的纯数学与基础出图内核：

1. **J2000 ⇄ 地平坐标高精度双向转换**
   - 实现 IAU 1982 GMST（`gmst`）与 IAU 1976 赤道岁差（`frame`），分离整数日与小数日旋转以保留 `1900–2100` 年间的低位数值精度。
   - `toHorizontal` 与 `toEquatorial` 双向可逆，在南北两极（`±90°`）及国际日期变更线（`±180°`）均通过往返测试。
2. **四种双向圆形镜头投影**
   - 内置 `stereo`（球极平面，最大 `180°` 视场）、`gnomonic`（球心切平面，最大 `170°` 视场）、`equidistant`（等距鱼眼，最大 `180°` 视场）与 `orthographic`（正射半球，最大 `180°` 视场），投影到归一化单位圆（`[-1, 1]`，屏幕 `y` 轴向下）。
   - `project` 与 `unproject` 严格互逆，无需后端即可在浏览器实现指针/键盘交互读数。
3. **可选标准大气折射（`refract`）**
   - `refract(alt, { pressure, temperature })` 实现 Meeus / Saemundsson 标准光学大气折射修正，默认不改变 `exposure` 的直线几何地平线行为。
4. **跨地平线与镜头边缘无伪影的星轨分段**
   - 长曝光下仅按固定步长采样会导致天体进出地平线或镜头边缘时连出错误长弦。
   - `exposure` 对整份星表只预计算一次时间采样帧，在每次可见性切换处从可见侧做 **1 ms 二分逼近**，确保返回顶点全部落在 `alt >= minAlt` 且位于视场圆内。
5. **默认离线、强类型与防注入安全**
   - 零第三方运行时依赖，内置 `src/index.d.ts` 类型声明，零网络请求、不捆绑商业星表或私有品牌资产。
   - 严格校验数值定义域（越界或非有限数抛出 `RangeError` / `TypeError`）；`renderSvg` 仅输出受控几何数值与固定色板，星表中的任意文本字段绝不进入 SVG。

---

## 与现有开源方案的差异

| 项目 | 许可证 | 定位 | 与 ATHEON Celestial 的区别 |
|---|---|---|---|
| **ATHEON Celestial** | `Apache-2.0` | J2000 ⇄ 地平坐标、圆形镜头、1 ms 边界二分星轨、安全 SVG | 零依赖 ESM、双向 `project`/`unproject`、跨边无缝星轨、流式 PPM 与离线交互演示 |
| `cosinekitty/astronomy` | MIT | 高精度太阳系星历（VSOP87/JPL） | 侧重行星星历与天象时刻计算；不提供镜头双向投影、星轨二分分段或 SVG 输出 |
| `ofrohn/d3-celestial` | BSD-3-Clause | 基于 D3 的全天星图与捆绑 GeoJSON 数据 | 强依赖 D3 v3 与内置数据包，非独立纯 ESM 投影与曝光内核 |
| `slowe/VirtualSky` | 仅限教育与非商业用途 | 可嵌入网页的星象馆组件 | 单体 Canvas 组件且带非商业许可限制 |
| `stellarium-web-engine` | AGPL-3.0（含 CLA） | 完整 C++/WASM WebGL 星象馆引擎 | 重型 WebGL/WASM 管线且采用传染性 AGPL-3.0 协议 |

---

## 快速开始

```js
import { gmst, frame, camera, refract, exposure, renderSvg } from 'atheon-celestial';

const end = Date.UTC(2025, 0, 1, 0, 0, 0);
const start = end - 3 * 3600_000;

const view = camera({ az: 0, alt: 48, fov: 110, lens: 'stereo' });
const options = { view, start, end, lat: 48, lon: 0, step: 240_000, minAlt: 0 };

const stars = [
  { ra: 37.95, dec: 89.26, mag: 2.0 },
  { ra: 279.23, dec: 38.78, mag: 0.03 }
];

const sky = frame({ ms: end, lat: 48, lon: 0 });
const horizontal = sky.toHorizontal(stars[1]);
const point = view.project(horizontal);

const trace = exposure(options);
const paths = trace(stars[1]);
const svg = renderSvg(stars, options);
```

### 本地命令（在 `celestial/` 目录运行）

```bash
npm test                  # 运行 14 项自动化单元测试与边界测试
npm run demo              # 生成可双击离线运行的单文件浏览器演示 trail-lab.html
node examples/chart.js > chart.svg   # 生成确定性合成星场星轨 SVG
node examples/frames.js | ffmpeg -y -f image2pipe -vcodec ppm -framerate 24 -i - out.mp4
npm run bench             # 运行吞吐与峰值内存基准测试
npm run smoke             # 验证打包白名单与离线独立目录安装运行
```

---

## 精度与局限摘要

已使用 **PyERFA 2.0.1.5** 对 `2,430` 组历元/经纬度/天球方向及 `703` 组视场内投影完成独立数值交叉验证：

- **同模型实现误差**（对照 ERFA `gmst82` + `pmat76`）：`gmst` 与地平方向最大角差 `2.55 × 10⁻⁶"`；`gnomonic` 与 `stereo` 投影最大径向单位差分别约为 `2.47 × 10⁻¹¹` 与 `1.39 × 10⁻¹¹`。
- **与现代平坐标模型差异**（对照 ERFA `pmat06` + `gmst06`，相同简化时标）：最大约 `0.143"`，RMS `0.073"`。
- **未建模物理项**：不处理 `UT1−UTC` / `TT−UTC` 时标差、章动（`~18"`）、周年光行差（`~20.5"`）、大气折射（地平线附近最高约 `34'`）以及恒星自行/视差。详情请见 [精度与适用边界](ACCURACY.md)。
