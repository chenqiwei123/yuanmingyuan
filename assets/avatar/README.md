# 主角外部高模投放目录

## 已接入：用户提供的清代袄裙高模（2026-12-26 午间）

用户更新的 `qing-visitor.glb` 是清代袄裙女性静态模型：约 49MB、50 万三角面、279,253 顶点，
无骨骼和动画。已用本机 ara3d 自动绑骨并烘焙动作，最终运行时文件为：

- `hero-rigged.glb`：约 56MB、500,204 三角面、67 个骨骼，含 15 个动作片段。
- 原始静态备份：`../../modeling/external/user-qing/qing-static-500k.glb`。
- 绑骨后未清理版本：`../../modeling/tools/ara3d/ara3d-out/qing_static_500k.glb`。
- 动画源文件：`../../modeling/external/user-qing/animated/qing_static_500k.glb`。

自动绑骨器会合并 4 个 `Parcel*` 快递包裹材质分片，已用
`modeling/tools/clean-glb.cjs` 按材质名移除；运行时代码也会隐藏同名材质作为兜底。

### 游戏接入

- `src/external-avatar.js`：GLTFLoader、Mixamo 风格动画状态机、身高归一化、
  `RightHand` 提灯挂点、环境反射和走/跑/跳/招手/作揖/坐下/提灯动作切换。
- `src/actor.js`：仅主角启用外部模型；加载成功后隐藏旧程序化身体，保留原 `root / boat /
  hand / cast / step` 接口，因此移动碰撞、提灯、乘船、NPC 和任务系统不需要重写。
- `src/index.html` 暴露 `window.HERO_GLB=null`。当前自动绑骨高模与风格化场景仍有明显
  恐怖谷和动作问题，因此**默认离线包不内联大 GLB，继续使用旧程序化主角**。
- 如需实验高模离线包，显式执行：
  `node build.cjs --offline --with-hero`；此时才会把 `hero-rigged.glb` 转成 data URI 内联。
- 开关：
  - 离线 HTML：自动使用内联高模。
  - 普通网页/本地服务器：URL 加 `?avatar=glb` 启用 `assets/avatar/hero-rigged.glb`。
  - 强制回退旧模型：URL 加 `?avatar=old`。
  - Pages 发布目录默认不复制 56MB GLB，也不自动请求，避免 404。

### 已验证

`npm test`、`npm run build:pages`、`npm run test:pages` 均通过。
使用 Playwright + 本机 Chrome 实测离线 `file://` 包可加载 GLB，
`Idle / Walk / Carry / Bow / Wave / SitIdle` 状态切换正常，提灯抓取后灯位跟随右手。
截图在 `qa/glb-01-idle.jpg`、`glb-02-walk.jpg`、`glb-03-bow.jpg`、
`glb-04-wave.jpg`、`glb-05-sit.jpg`、`glb-06-carry.jpg`。

已知限制：源模型没有面部 blendshape，因此暂无眨眼/口型；坐下使用的是椅子动作，
地面坐姿仍可能有轻微悬空感；50 万面对移动端偏重，后续可做 15–20 万面 LOD 与 2K 贴图压缩。
NPC 仍使用旧程序化模型，避免同屏加载多份大 GLB。

## 备选实验资产：ara3d 本机生成（2026-12-26 上午）

Tripo / Meshy / 混元的免费导出、自动绑骨或后处理积分均有限制；未绕过任何付费墙。
当前改用无需账号的 `ara3d@0.34.0`：代码 MIT，角色数据来自 CC0 MakeHuman，动作来自 CMU 动捕，可商用。

### 文件

- `qing-visitor.glb`：当前为交领长袍实验变体，约 12.7MB，143,270 三角面，70 根骨骼。
- `qing-visitor.params.json`：生成参数（亚洲女性、发髻、长裙/长袍配色）。
- `ARA3D-DATA-LICENSE.txt`：ara3d-data / MakeHuman 数据许可。
- 原始生成文件与另一套围裹长裙变体在：
  `modeling/external/ara3d/`。
- 清理脚本会移除生成器默认合并进同一 mesh 的包裹道具材质分片：
  `modeling/tools/clean-glb.cjs`。

### 已含动画

`Idle`、`Walk`、`Run`、`Walk backwards`、`Jump start`、`Jump (in air)`、`Jump land`、
`Running jump`、`Wave`、`Bow`、`Sit down (chair)`、`Sit idle (chair)`、`Stand up (chair)`、
`Carry idle`、`Carry walk`。

骨骼为 Mixamo 风格命名：`Hips/Spine/Spine1/Spine2/Neck/Head`、
`LeftHand/RightHand`、手指骨、`LeftUpLeg/RightUpLeg` 等，适合挂提灯手部锚点和动画状态机。

### 复现命令

```powershell
$env:ARA3D_TELEMETRY='0'
$env:ARA3D_DATA='D:\code\AI\yuanmingyuan\modeling\tools\ara3d\node_modules\ara3d-data\assets'
Set-Location 'D:\code\AI\yuanmingyuan\modeling\tools\ara3d'

npx ara3d export `
  --params 'D:\code\AI\yuanmingyuan\modeling\characters\qing-visitor-robe.json' `
  --formats glb `
  --animations 'idle,walk,run,walk_back,jump_start,jump_air,jump_land,jump_running,wave,bow,sit_down,sit_idle,stand_up,carry_idle,carry_walk' `
  --out 'D:\code\AI\yuanmingyuan\modeling\external\ara3d'

node 'D:\code\AI\yuanmingyuan\modeling\tools\clean-glb.cjs' `
  'D:\code\AI\yuanmingyuan\modeling\external\ara3d\qing_robe_base.glb' `
  'D:\code\AI\yuanmingyuan\assets\avatar\qing-visitor.glb' parcel
```

预览渲染：

```powershell
& 'C:\Program Files\Blender Foundation\Blender 4.5\blender.exe' --background `
  --python 'D:\code\AI\yuanmingyuan\modeling\tools\render-glb.py' -- `
  'D:\code\AI\yuanmingyuan\assets\avatar\qing-visitor.glb' `
  'D:\code\AI\yuanmingyuan\qa\ara-robe-clean.png'
```

### 尚未完成

当前服装仍是 ara3d 自带的现代交领长袍/腰带，不是清代袄裙或旗装；发髻也缺少清代发饰。
因此**尚未替换游戏默认主角**。下一步需要：

1. 在 Blender/Three.js 材质层改造高领、盘扣、镶边、裙门、腰封和发簪，或迁移现有清代服饰网格。
2. 新增 `external-avatar.js`，用 `AnimationMixer` 对接走、跑、跳、提灯、作揖、招手、坐下。
3. 保留提灯 `hand` 世界坐标、乘船、脚面 IK、NPC 复用、奇遇对话和 QA 钩子。
4. 用 URL 开关（如 `?avatar=ara`）灰度接入，测试通过后再考虑默认启用和离线 HTML 内联。

## 备选路线：UE + MetaHuman（暂停）

用户没有可用 Epic 账号且注册地区/运营商受限，因此该路线暂停。

本机已准备：

- Epic 安装包：`C:\Users\35365\Downloads\EpicInstaller.msi`（约 252MB，签名有效）。
- UE 目录：`D:\Epic\UE`；DDC：`D:\UE\DDC`。
- 用户环境变量：`UE-LocalDataCachePath=D:\UE\DDC`。

若以后账号问题解决，可安装 UE 5.6+，在 UE 内生成 MetaHuman，导出 GLB/FBX 到本目录。

## 接入时必须保留的现有能力

移动碰撞、跳跃、乘船、提灯手部锚点、作揖/招手/坐下、NPC 共用接口、
主线与奇遇对话均不能破坏；接入后跑完整 QA 并出前后对比截图。

## 已排除的本机模型

`Downloads\04e3eebe-*.glb`（约 242MB / 146 万面）与 `3LNACt*.glb`（约 8MB）
经 Blender 渲染确认是**重檐宫殿建筑白模**，不是人物；多个 `demo*.glb` 是无骨骼浮雕/单体扫描，
均不能直接作为可操控主角。
