# Hierarchical Triple

用于 Jekyll 研究页 Moving Sources 分类的非交互动画。保留原生 ES modules、本地 Three.js r180、WebGL2、正交相机、ShaderMaterial 和两条独立 Kepler 轨道；没有 Vite、CDN、新运行时依赖、交互控件或重后处理。

## 运行与静态导出

网站入口为 `/research#moving-sources`，独立入口为 `/js/agn-triple/index.html`。照常启动现有 Jekyll 本地预览即可。

在本目录运行：

```powershell
npm test
npm run dev
npm run build
npm run preview
```

dev/preview 默认使用 127.0.0.1:4174，先结束 dev 再运行 preview。环境变量 `PORT` 可更换端口。
四个项目共用现有 Node 静态服务和导出脚本，build 同时导出四个动画及本地 Three.js，默认输出位于 `D:\GitHub\no use\agn-triple-build`；`AGN_TRIPLE_BUILD_DIR` 可覆盖输出目录。
静态导出是可直接部署的网页资源，不是视频编码。导出的入口和网站嵌入使用同一 4:3 运行时与清晰度预算。
运行源码不需要新依赖。发布构建仅使用 esbuild 0.25.12；工具安装在 `D:\GitHub\no use\animation-build-tools`，不安装全局工具，也不把 node_modules 放进网站。npm 不在 PATH 时使用 no use 中已有的官方 npm CLI。

## 轻量网页发布构建

`npm run build:web` 更新网站所需的 `js/dist`；原来的 `npm run build` 会先完成同一发布构建，再导出四个独立动画。GLSL 原文随 JavaScript 嵌入，不压缩或改写 Shader。Three.js 通过共享 chunk 复用，不为三个 WebGL 动画重复打包。

Jekyll 开发模式继续读取原生源码，保存源码后照常刷新查看。GitHub Pages 的 production 模式选择压缩入口。提交动画源码修改前运行一次 `npm run build:web`；源码和生成的 `js/dist` 一起上传，网页不依赖在线构建工具。

构建成功后自动清理 `js/dist` 中本次未使用的旧哈希分块和对应的版权文件。提交时同时包含分块的新增和删除；如果发布前已经打开了研究页，请刷新后再查看尚未加载的动画。

首次配置构建工具：

```powershell
npm install --prefix 'D:\GitHub\no use\animation-build-tools' esbuild@0.25.12 --no-audit --no-fund
```

`ANIMATION_BUILD_TOOLS_DIR` 可改构建工具目录，`ANIMATION_BUILD_REPORT_DIR` 可改临时构建报告目录。生成文件和压缩体积报告默认放在 no use；只有网页真正使用的发布文件写入 `js/dist`。保留版权说明，不覆盖可编辑源码。

各动画在距离视口 900px 时仅准备模块，在原来的 300px 范围才创建渲染器；离屏暂停与原动画时钟不变。源码模式的 Shader 使用共享 Promise 缓存，吸积盘和 GW Shader 并行读取。

## 展示尺寸与生命周期

- 网站容器与独立入口均为横向 4:3；没有裁切或画布拉伸。
- 目标逻辑尺寸 960×720；最高设备像素比 1.75，最大渲染预算 1280×960。
- 664×498 网页组件实际渲染为 960×720；375×281.25 小组件采用约 656×492，避免移动端无节制超采样。
- `src/scene/renderSize.js` 只做渲染预算计算，重要数值仍在 `src/config/params.js`。
- 离屏/隐藏页暂停，恢复不追赶隐藏时间；支持 reduced motion。没有新增控制按钮。
- 标题位置、字号、颜色和边距保留原样。

## 物理与演示时间：必须明确分离

单位为 AU、太阳质量、年；`G=4π²`。每帧用 Kepler 方程求真实位置/速度，再用原三维旋转矩阵和质量加权质心分配。不是手写匀速圆周动画。

| 参数 | 当前值 |
|---|---:|
| 中央/两颗小黑洞质量 | 1,000,000 / 30 / 20 |
| 外轨道 a / e | 260 AU / 0.10 |
| 外轨道 i / Ω / ω / M0 | 2° / 12° / 32° / 120° |
| 外演示时钟 | 0.32 年/播放秒，完全不变 |
| 内轨道 a / e | 0.6894191008 AU / 0.02 |
| 内轨道 i / Ω / ω / M0 | 48° / 15° / 20° / 35° |
| 内物理周期 | 0.0809543081 年，原 0.1011928851 年 |
| 内演示时钟 | 约 0.0741518558 年/播放秒 |
| 内空间显示放大 | 约 60.34065，原 52 |
| 外/内显示周期 | 13.1008413 / 1.0917368 秒 |

内半长轴由 `0.8 × 0.8^(2/3)` 得到：固定质量下物理周期准确缩短 20%。显示放大补偿物理轨道缩小，保持原显示半长轴。
独立的内演示时间映射使一个外周期对应十二个内周期，内显示周期相对上轮再缩短 16.7%。本轮保留内半长轴和物理周期，仅调整演示时钟、偏心率与内轨道方向。这不是同一物理时刻的同步三体快进；将两个演示倍率设为相同值可恢复同步快进。

`src/physics/kepler.js` 和 `src/animation/systemState.js` 未修改。
外轨道所有元素、物理周期、初相位与播放速度完全不变。总展示周期直接取现有外周期，未靠调外轨道实现循环。

模型仍是两条 Kepler 轨道的层级近似，不是相互作用完整三体积分；不含辐射反作用、气体阻力、相对论进动或真实 GR 光线追踪。
中央剪影、小黑洞半径、吸积盘内外缘、空间放大与传播速度都是示意参数，不能用来反推真实事件视界、ISCO、光速或应变。

## Hierarchical Triple additional refinements

- 完全删除 BBH 条带尾流、历史残影、辅助轨道和 `animation/innerGuides.js`，并清理对应配置/更新代码。
- 黑洞由纯黑本体和单层贴边蓝白 halo 构成。峰值锁定投影半径，外侧 Gaussian 快速衰减；不再叠加两个 Fresnel 球壳和宽大的独立亮环。
- SMBH halo 使用盘面前景遮罩，避免光晕穿过盘前缘形成下方独立弧线。小黑洞的最小像素宽度由 shader 导数保障。
- 保留现有盘半径 0.97～4.8、橙金配色、倾角和三层薄盘；中心亮核宽度本轮 0.78→0.68。
- 方位角亮度变化本轮 24%→32%，暖色变化 6.5%→9%，层透明度变化 12%→20%，避免 HDR 色调映射吞掉流动细节。转速本轮 0.34→0.46，差分转速近似 r^(-3/2) 并限幅；末段交叉淡化保持循环连续。
- 星点保持 42 个，尺寸 1.90→2.35 CSS 像素，opacity 0.46→0.60；固定种子生成自然大小/亮度差异，不闪烁。
- 镜头漂移改为 0，删除动态 GW/BBH 星点渐隐；播放时不更新星点位置或亮度，只在 resize 重排。
- 中央贴边 halo 强度 0.80→0.84，宽度 0.042→0.038，仍无独立宽环。
- 盘遮罩 padding 0.22→0.40 世界单位，使用相机视线与真实薄盘投影相交，覆盖中心 halo，并通过测试确认星点避开整个 BBH 扫过的投影范围；不是过小固定椭圆。

## GW 历史传播与软体积显示

`GWEmissionManager` 从当前 Kepler 结果提取不包裹真近点角，采用 `phiGW=2*phiInner`。
按相位阈值二分求解子帧发射时刻，保存冻结的发射时间、质心原点、方向和强度；已发射原点不再跟随当前质心。

- 视觉抽样间隔 2π，每内轨道两次，相位仍为 2φ；减速后不堆积前沿。它与物理 GW 相位、视觉传播速度是不同概念。
- 世界坐标半径为 `gwVisualSpeed × (tNow−tEmit)`，传播速度 2.2（较前轮降低 45%），最大半径 2.5，池上限三个。
- 新波前平滑淡入，外侧加速淡出并回收；当前 alpha 0.48，不无限增加对象。
- shader 删除 Fresnel 硬边和两条大圆经线。支持几何改为与 XY 吸积盘平行的软面，八点视线密度积分保留宽缓透明体积，另加软 Gaussian 亮波前（相对半径 0.84、当前宽度 0.082），支撑几何边缘仍不可见。
- 不画线框球、辅助圆环或贴在盘面的二维水波；不使用昂贵的全场景光线追踪。

这只是辐射来源、相位与历史传播的示意，不是等应变面、完整极化张量场或真实辐射转移。中央剪影遮罩只是构图辅助，不代表计算了 GW 吸收或 GR 光线追踪；背景星点不再按 GW 变化。
管理器支持一个可选的源采样回调，供 CBC 复用同一对象池；AGN 默认路径仍读取原 Kepler 求解器。

## 项目相关文件（含前轮改动）

网站：`_includes/research_card.html`、`assets/css/research.css`（4:3；只替换 CBC 动画标题文本，不改研究分类）。
三体项目：

- `style.css`、`src/main.js`、`src/config/params.js`
- `src/scene/createScene.js`、`starMask.js`、新增 `renderSize.js`
- `src/objects/createBlackHole.js`、`createBBH.js`、`createAccretionDisk.js`
- `src/animation/updateSystem.js`、删除 `innerGuides.js`
- `src/effects/GWEmissionManager.js`、`createGWWavefronts.js`
- `src/shaders/accretionDisk.frag`、`gwWavefront.frag`
- `tests/physics.test.js`、本 README

CBC 专属改动清单见 `../waveform-modeling/README.md`。研究文字、分类、文章信息及页面路径未改动。

## 本轮精修文件与补充物理约束

本轮修改现有 `src/config/params.js`、`src/main.js`、`src/scene/createScene.js`、`starMask.js`、`src/objects/createAccretionDisk.js`、两份盘面/GW 片元 shader、`src/effects/GWEmissionManager.js`、`createGWWavefronts.js`、两份 tests 和本 README。未改网站 CSS、模板、标题、研究正文、论文数据或物理求解器，没有新增源模块或依赖。

波前采用与吸积盘相同方向的椭圆投影，长短轴由当前相机自动确定，不硬编码第二个倾角。亮边速度为 `0.84×2.2=1.848`，略高于源在椭圆逆投影度量下约 `1.47` 的保守速度上界。按这个度量检查半径差大于历史中心位移，投影椭圆保持嵌套，不会相交成汇聚尖角。管理器拒绝不安全的传播速度配置。

在同一椭圆度量中，沿相邻中心位移方向的前方间距为 ΔR−|Δx|、后方为 ΔR+|Δx|，均为正。Doppler 示意只来自历史中心偏移，没有添加锥形拉伸、汇聚弧线或尾流。这是按最新要求制作的慢速、近盘面辐射示意；不是实际光速或精确频移，也不意味着真实 GW 只在盘内传播。

内轨道投影更接近圆形，并加快独立显示时钟；6000 个时刻采样中最低投影速度从约 0.012 提高到约 0.129，明显减轻近乎停住的错觉。没有逐帧篡改物理位置或强行匀速。

## 验收与可选改进

四个项目合计 73 项自动测试，除原轨道/波前/并合/极化测试外，还覆盖真实视线速度的 Doppler 符号、频率积分、显示增强不反作用于轨道、单波形、第四组件的随机源和精确循环。

已检查 Jekyll 页面、npm dev 与静态 preview，以及 960×720、375 像素宽和多个固定时刻画面。三体 3.0 秒与 16.1008413 秒的截图字节一致；没有新 shader/运行错误。
截图和临时固定帧验收页只存放在 no use，不进入网站源目录。页面原有 localhost 统计脚本提示与动画无关。

后续可再微调波前在亮盘上的可见度；小屏显示优先保持克制。若需要科研级动力学或辐射图，应另行加入完整三体/PN/GR 模型，不把本轮的软体积显示当作真实张量场。

## 第三个研究组件

新增的 Modified Gravity 组件在 `../modified-gravity`，当前标题为 Six Polarization Modes。它单独采用 Canvas 2D，并按最新补充绘制 GR 单频与一个半频成分的叠加。共用静态导出脚本现在导出三个组件；其数学驱动、布局和修改独立于前两个动画。

## 前轮记录：网页嵌入可见度与盘面流动

本节参数覆盖上面的历史精修记录。标题、轨道、相机、吸积盘半径/配色及星点均不变，不加入尾流。

- GW alpha 0.34→0.48，glow 0.85→1.12，亮边宽度 0.065→0.082，亮边强度 0.95→1.15；软体积强度 0.55→0.44，突出波前而不增加背景雾。仍最多三个椭圆波前。
- 波前速度/半径峰值/方向不变，保留历史中心、前后疏密和原有防汇聚速度检查。
- 盘面低频方位对比 0.32→0.54，差分流动速度 0.46→0.78，最低局部倍率 0.22→0.32，径向剪切幂 1.5→1.25。
- 两个低阶方位分量权重 0.58/0.42，叠加强度 0.38 的连续双臂软弧带；其径向窗口 0.06～0.68 平滑渐入/渐出。层速度和相位保留小差异，循环末段仍交叉淡化。不添加随机亮点、颗粒或高频花纹。
- 改动：`src/config/params.js`、`objects/createAccretionDisk.js`、`shaders/accretionDisk.frag`、共用 `effects/GWEmissionManager.js`（仅放宽 CBC 池容量）、`tests/gw.test.js` 和本 README。
- 固定源/相机、单独改变盘时间的 0/4 秒画面已核对；实际研究页与 664/375 像素宽组件也已检查。此流动仍为视觉示意，非 GRMHD 流体模拟。

## 前轮记录：更明显、更快的切向流动

- 原线性亮度调制在强亮核的色调映射下较难观察；现使用 `exp(contrast)` 的平滑正值亮度对比，避免增强后出现负亮度/硬黑斑。低频方位强度 0.54→0.62，弧带强度 0.38→0.52、径向弧相位系数 1.30→1.80，颜色/alpha 对比 0.12/0.28→0.18/0.35。
- 流动速度 0.78→1.12（提高约 44%）；内缘角向周期约 5.6 秒，外圈最低倍率 0.32→0.38、角向周期约 14.8 秒。剪切幂 1.25→1.15，三层速度与相位小差异保留，不转动整个盘面几何。
- 原有细噪声强度 0.06→0.03，增强的是两条连续低频软弧，不增加斑点、粒子、复杂纹理或后处理。循环交叉淡化、盘面软边、半径、全局曝光和配色基值保留。
- 外轨道、内轨道、GW 速度/投影/历史中心、防汇聚约束、静态星点与标题全部不变。
- 本轮文件：`src/config/params.js`、`src/shaders/accretionDisk.frag`、`tests/gw.test.js`；共用 `effects/GWEmissionManager.js` 和 `createGWWavefronts.js` 仅新增 CBC 可选龄期衰减，AGN 不启用，默认衰减因子为 1。
- 固定源与相机、分别将盘时间设为 0/2.5 秒，已核对软弧的位置变化和颜色层次。所有截图与临时验收页面保存在 no use。

## 前轮记录：干净盘面、上移构图与 Doppler 波形

### 盘面与构图

取消随机噪声和指数高对比暗斑，改用 `B0(r) × [1 + 0.30 broad + 0.36 positiveArc]`。正弦软弧为非负，最小亮度因子 0.70；原差分速度 1.12、同向旋转、三薄层与软边保留。颜色/alpha 方位变化从 0.18/0.35 降到 0.045/0.10，径向调色板改为暖白金 [3.20,2.65,1.65]、橙金 [2.10,1.05,0.28]、暗橙 [0.68,0.26,0.055]。HDR 值仍只通过 Three.js tone mapping 与 colorspace 转换一次，没有额外手动 gamma。

正交视锥中心改变，使世界原点位于画面高度 34%，而不是 50%。原半高度/天体尺寸/轨道均不缩小、不平移，完整盘面位于上方，波形中心在 84%、高度 18%。静态生成星点时排除 70% 以下区域；不随播放改变星点位置或亮度。标题样式及坐标未改。

### Doppler 符号、单位和积分

```text
N = normalize(cameraPosition)（可用 observerDirection 显式覆盖）
v_los = dot(existing Kepler outer.velocity, N)
beta = v_los / c_AU_per_year
f_physical ≈ f_source × (1 + beta)
f_visual = f_source × (1 + dopplerVisualBoost × beta)
Phi_visual(t) = Phi0 + 2π integral(f_visual dt)
h_visual(t) = A(t) cos(Phi_visual(t))
```

N 指向远场观察者，当前约 [0.358399,−0.806397,0.470398]。正 v_los 表示朝向观察者，因此蓝移；负值红移。速度直接使用原 Kepler 输出的 AU/year，不乘空间放大或播放倍率；光速由 SI 常数转换到 AU/Julian-year。

当前原始 max|beta|≈0.005867。显示增强由目标 0.34 与采样极值自动推导并留 1% 安全余量，`dopplerVisualBoost≈57.38`；并非手写独立正弦，实际显示频率约 1.17～2.43 展示周期/秒，始终为正。

本征频率来自原内轨道的角动量/r²，即现有真近点角的两倍导数；默认 intrinsicChirpRate=0，采用早期近单频、无辐射反作用的极限，不把单独加速波形误当成内轨道已经收缩。振幅只随近单频的微小变化作轻微平滑调整，不含 merger/ringdown。

相位用 4096 个区间的 Simpson 积分和带导数的 Hermite 插值，不使用 `cos(2π f(t) t)`。返回值同时保留未经增强的 `physicalObserved` 与显示的 `observed`，防止把增强后的结果当成真实预测。

只有一条金色曲线，无 GR 参考、坐标轴、基线或公式标签。与天体、外轨道速度及已有波前共用 elapsed 播放时间；已有内外独立年/播放秒映射保持原样。波形首次 0.35 秒淡入，周期末 0.55 秒淡出后重置，避免相位接缝。

新增 `src/waveform/dopplerModel.js`、`createDopplerWaveform.js` 和 `tests/doppler.test.js`；修改 `src/main.js`、config、盘 shader/绑定、静态星点遮罩、独立入口/style 和研究 include 的透明波形层。`physics/kepler.js` 与 `animation/systemState.js` 的校验值均未改变。

## 前轮记录：清晰软弧流动与连续 Doppler 历史（2026-10-13）

本节替代上节的静态逐步揭示与淡出重置。标题、位置、4:3、约 13.101 秒轨道循环、质量/轨道元素、相机、配色及波前方向不变。

- 盘面强亮核经 tone mapping 后压缩了纹理对比；三层相位差还会互相抹平亮带。本轮流动速度 1.12→1.38，低频对比 0.30→0.34，非负软弧强度 0.36→0.62。三层倍率改成 0.94/1/1.06、相位 0/0.15/0.30，使弧带更相干。
- `diskFlowArcSharpness=2` 缩窄连续软弧而不添加高频噪声；`diskFlowAlphaStrength=0.32` 同步轻调透明度，解决只调 HDR 亮度却看不见旋转的问题。最小亮度因子 0.66、弧带 alpha 因子不低于 0.84；末段仍交叉淡化，几何体不旋转，没有粒子、脏斑或贴图平移。
- 单金色曲线改为 18 秒历史窗：横坐标 u 的信号时间为 `elapsed − 18u`，当前时刻在左，历史在右，因此特征随播放向右移动。不再淡入/重置，跨周期累积积分相位，即使累计相位不是 2π 的整数倍也无跳变。轨道循环不变；连续信号不强求每轮重复同一相位片段。
- Doppler 深度 0.34→0.44，仍由真实外轨道 LOS 速度自动推导显示倍率。真实 beta/频移与增强值分别保存；正 LOS 蓝移，负 LOS 红移。本征信号仍为现有早期准单频轨道，不引入独立调制或动力学反作用。
- 4096 个轨道采样的频率/速度缓存 + Simpson 积分 + Hermite 相位插值，每帧 2304 点曲线不逐像素重解 Kepler。线宽 1.6 CSS px；只画一条曲线，无坐标轴或水平线。

本轮文件：config、`objects/createAccretionDisk.js`、`shaders/accretionDisk.frag`、两份 waveform 模块、`tests/doppler.test.js`、`tests/gw.test.js` 和本 README。共用 `effects/GWEmissionManager.js` 仅把有限池允许上限放宽到 24（CBC 使用 22），共用 `shaders/gwWavefront.frag` 增加 alpha≤0.98 的局部保护，`effects/createGWWavefronts.js` 新增 CBC 可选的亮边世界厚度上限；AGN 不启用，仍最多三个波前。

四组件共 75 项测试通过，覆盖历史向右滚动、负时间/跨周期相位导数、真实 Doppler 符号及 Kepler 文件校验未变。已对比固定源位置下盘面 7/9 秒、664/375 CSS px、小屏实际网页及多个 CBC/前景时刻。测试页/截图/静态输出均放在 no use。Six Polarization Modes 本轮未改。

## 当前版本：缩小主体与波形间距（四动画精修）

只将 `systemScreenY` 从0.34调到0.40，664×498容器内主体下移约29.88 CSS px。正交视锥尺寸、世界坐标、黑洞/盘半径、轨道动力学、标题CSS均不变，未缩小天体伪装移动。波形中心0.84、高度0.18和现有显示机制均保留，不改波形绘制模块或相位。

新增保守盘投影与波形净空测试；原星点遮罩与Doppler测试继续通过。改动仅 config、`tests/doppler.test.js` 和本README。四动画合计79项测试通过，检查664/375 CSS px与真实Jekyll研究页面；临时输出全部放在no use。

