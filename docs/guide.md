# 圆明园 · 游园手册

[返回项目首页](../README.md)　·　[在线试玩](https://chenqiwei123.github.io/yuanmingyuan/)　·　[下载离线版](https://chenqiwei123.github.io/yuanmingyuan/yuanmingyuan-offline.zip)

## 人物与建筑近景

在谐奇趣按 **O** 查看面部，拖动转到侧面可以看到耳坠、花簪和盘髻。按 **O** 恢复跟随视角。按 **M** 传送到海晏堂，沿池边向侧面走，再按 **V** 从石栏旁看窗框的凹进深度。设备运行吃力时，可在地址后加 `?lite` 关闭接触阴影与全屏调色，已有景点参数时追加 `&lite`。

[游园人近景](gallery/portrait.jpg) · [海晏堂侧阳台](gallery/balcony.jpg) · [正大光明门窗](gallery/hall.jpg) · [静态工程试渲染](gallery/cycles.jpg)

人物采用虚构的成年游园人形象。面部、眼睑、发束与簪饰分开建模。主角约有 10.8 万个三角面。路人在远景切换到较小的头部网格，并共用一套人物造型。眨眼、持灯、手指抓握和裙摆随步伐的摆动由游戏驱动。衣料使用程序形变，极端姿势下仍可能相交。

海晏堂增加石窗套、侧阳台、卷叶浮雕、泉龛和柱头，中式殿宇增加筒瓦、瓦当、木柱和格扇。窗内的暗部和倒影由材质表现。地面、立面及树干使用扫描材质，植被采用网格和带透明边缘的叶片组合。建筑比例与材料颜色属于视觉推演。

## 花石与阶庭

进入游戏，选择「启程寻迹」。从谐奇趣出发时，人物右前方有一盏橙色提灯。按 F 提起，按空格跳跃，走到空地后再按 F 放下。灯具是虚构的互动道具，抓握只对这些提灯生效。登舟时可以带着灯，不能跳跃或取放。传送、切换时代会让提灯归位。

按 M 前往海晏堂。面向主楼，绕到喷泉两侧看兽首、芍药和山石。沿两边的石栏走上弧梯可以到上层门前。按 V 看第一人称近景。建筑内部未开放。远瀛观从大水法石龛外侧绕到后方，两边有直梯通往高台。

[海晏堂花石](gallery/garden.jpg) · [兽首](gallery/zodiac.jpg) · [弧梯](gallery/stairs.jpg) · [提灯](gallery/lantern.jpg) · [跳跃](gallery/jump.jpg) · [湖石](gallery/rockery.jpg)

[全部 38 处景点逐景记录](gallery/README.md) · [图集上](gallery/survey1.jpg) · [图集下](gallery/survey2.jpg) · [上下楼测试数据](gallery/steps.json)

此次用程序生成近景植物、镂空山石、提灯、石栏和院落陈设。模型按区域重复使用，部分建筑仍采用相同的平面和屋顶设计。不同花色、器物和装饰是游戏美术设定。近景物体在远处按区块隐藏，以减少实时渲染开销。楼梯和台基的高度与建模尺寸共用一份数据。测试覆盖 70 段楼梯的中心路线、431 级踏步、上下平台、宫门通行、提灯取放及原主线。没有逐一验证所有边角、器物和衣料的碰撞。

## 三园漫游

M 打开三园全图，按分园筛选，点击图内地名或右侧列表即可到达。也可以直接走出西洋楼沿园路进西园，或向南乘舟、登岸进入绮春园。地图包含圆明园 20 处、长春园 11 处、绮春园 7 处。六章主线仍集中在长春园。切换自由游园后可以专心看园景。走近新增景点按 E 可查看札记。

[三园地图](gallery/map.jpg) · [喷泉近景](gallery/water.jpg) · [人物和建筑](gallery/player.jpg) · [Blender 试渲染](gallery/lake-blender.png)

## 可编辑模型

仓库保留建模脚本与游戏运行所需的模型数据。大型 Blender 工程可在本地生成。使用 Blender 5.3.1 和已安装 Chrome 的电脑，先在项目根目录执行 `npm ci`。将 Blender 加入 PATH 后运行以下命令。

```sh
blender --background --factory-startup --python-exit-code 1 --python modeling/library.py
blender --background --factory-startup --python-exit-code 1 --python modeling/portrait.py
node modeling/snapshot.cjs
blender --background --factory-startup --python-exit-code 1 --python modeling/scene.py
```

- 生成的 `modeling/圆明三园·清晖.blend` 包含场地、园林、盛景、遗址、人物与船、水面、灯光和九个相机。默认相机面向海岳开襟。可切换到人物特写、花石、海晏堂弧梯和海晏堂正面相机。[花石镜头试渲染](gallery/blender.png)。植株和山石使用关联的网格数据，可单独移动。编辑单株形状前可先令网格独立。按 F12 可渲染，树冠的透明贴图在渲染结果中显示。切换遗址时请隐藏“03 盛景”，同时显示“04 遗址”。可抓取的提灯、角色动作、喷泉动态、时代切换、天空与游戏逻辑由 WebGL 版实现。
- `modeling/清晖·游园人.blend` 包含当前主角的面部、发饰、衣服与鞋，另有隐藏的远景头发及面部网格。衣料纹样、指节收拢与步态由游戏实现。`modeling/御园构件.blend` 保留了早期人物原型、柱头、贝壳浮雕和三级喷水台。
- [MakeHuman 官方 CC0 核心资产](https://static.makehumancommunity.org/about/license.html)提供头颈、眼部网格与纹理基础。`modeling/face.json` 是从 [MPFB 基础网格及成年女性形态](https://github.com/makehumancommunity/mpfb2/tree/master/src/mpfb/data)和 [MakeHuman 系统资产包](https://files.makehumancommunity.org/asset_packs/makehuman_system_assets/makehuman_system_assets_cc0.zip) 提取的头颈与眼部数据。皮肤图集仅保留头颈使用的区域。
- [Poly Haven 的 CC0 材质](https://polyhaven.com/license)用于[石路](https://polyhaven.com/a/monastery_stone_floor)、[墙体](https://polyhaven.com/a/beige_wall_001)、[表面斑驳](https://polyhaven.com/a/rough_plaster_03)、[草地](https://polyhaven.com/a/aerial_grass_rock)、[树皮](https://polyhaven.com/a/bark_brown_02)和[木纹](https://polyhaven.com/a/wood_table_001)。这些通用材质用于表现质感，并非圆明园现场采样。
- 建模流程参考了 [Khazix0918 制作记录](https://x.com/Khazix0918/status/2133770464149623120)，采用独立构件、实例复用、分区显示、重复试渲染。参照[演示视频](https://x.com/Khazix0918/status/2132275712455540912/video/1)中约第 9 秒和第 18 秒的水法与海晏堂立面。原帖视频、模型和音频均未打包。
- 重建会替换先前的同名输出、`src/portrait.json` 和 `src/workshop.json`。请把手动修改过的工程另存。游戏与静态场景之间没有自动双向同步。


## 开始游园

离线版解压后双击 **圆明园·水法遗梦.html**，用支持 WebGL 2 的桌面版 Chrome 或 Edge 打开。单个文件约 35.2 MB，包含模型生成程序、交互、六张清代图版和一张遗址照片，离线可用。只有点击外部资料链接时需要联网。建议开启浏览器图形加速。

选择「启程寻迹」，接下画卷。按住 W 走到第一处金色标记，按 E 记录。随时点击左上角任务查看线索，或打开地图快速前往。没有声音。浏览器本地保存已完成章节和个人竞走纪录，重开时从当前章节起点继续。清理浏览器数据、更换浏览器或移动文件可能使存档不可用。

| 操作 | 功能 |
|---|---|
| W A S D、Shift | 行走、奔跑。走入湖面自动乘舟，靠岸后自动下船 |
| 拖动、方向键、滚轮 | 转动视角、调整跟随距离 |
| 空格 | 在陆地跳跃，可配合方向键 W A S D 移动。触屏点「跳」 |
| F | 伸手，靠近提灯时可抓起或放下。触屏点「抓」 |
| E | 阅读、答题或切换当前任务要求的时代 |
| Q、T | 切换盛景与遗址示意，切换晴昼与晚霞 |
| V | 第三人称、第一人称、俯瞰 |
| O | 人物特写，再按一次返回跟随 |
| M、J | 查看地图、图录与史料 |
| P | 保存无界面 JPEG 园景 |
| Esc | 关闭窗口，或打开暂停菜单。可启动「莲灯竞走」或重开主线 |

## 六章线索

1. 在谐奇趣池边回望两座八角亭，观察弧廊和主楼的关系。
2. 绕过主楼到黄花阵南门。中央八方亭里有一盏莲灯。俯瞰可以帮助辨别交替开口的四圈阵墙。
3. 到海晏堂西侧寻找对应午时的生肖。留意池边两排的次序。
4. 走到大水法的鹿犬池前，辨认高台上的远瀛观。
5. 沿中轴向南，到观水法石屏前按 Q 向北看，再按 E 记录。可打开图录对照同一景区的清代铜版画和 2019 年照片。
6. 从地图选择海岳开襟会落在北岸码头，面向南方。向前走，乘舟穿过荷塘，从圆岛北面登岸。

## 建模依据与边界

[北京市人民政府的公园介绍](https://www.beijing.gov.cn/renwen/rwzyd/qxdw/myhdlzqzh/ymyyzhgy/202309/t20230921_3263781.html)记载，圆明园由圆明、长春和绮春三园构成，占地约 350 公顷，1860 年 10 月遭英法联军劫掠、焚毁。[故宫所藏《御制圆明园四十景诗》](https://www.dpm.org.cn/ancient/hall/158709.html)可了解中式园景。西洋楼建模另参考[园方对铜版画的介绍](https://www.yuanmingyuanpark.cn/ymyyj/yj034/201504/t20150420_693234.html)以及[《圆明园研究》86 期](https://www.yuanmingyuanpark.cn/xs/ktsb/202505/t20250506_4768240.html)。

| 区域 | 参考事实 | 处理方式 |
|---|---|---|
| 谐奇趣与[黄花阵](https://www.yuanmingyuanpark.cn/cgll/zyjd/ccy/201101/t20110105_231510.html) | 弧廊、八角亭、低墙、四门、中央亭 | 迷阵缩短并重新设计。园方记载阵墙和圆亭曾经修复，因此两种模式保留迷阵 |
| [海晏堂](https://www.dpm.org.cn/lemmas/244051.html) | 西立面十一开间，弧形石阶，十二生肖分列南北 | 铜像和水流为示意，群喷用于展示，没有还原水钟机械及完整时序 |
| [大水法与远瀛观](https://www.beijing.gov.cn/renwen/sy/whkb/202007/t20200723_1956970.html) | 石龛、鹿犬、成对喷水塔、高台与石屏的方位 | 卷纹、残损比例及地表简化。另见[园方现场影像](https://www.yuanmingyuanpark.cn/ts/tjj/202005/t20200514_4404369.html) |
| [海岳开襟](https://www.yuanmingyuanpark.cn/xs/ktsb/202406/t20240627_4658366.html) | 圆岛、方阁、方亭、四向牌楼与水路 | 概括外观和空间构成，屋顶、门窗、北岸码头及航线为艺术设计 |

三园总图参照[故宫博物院的地盘河道全图研究](https://www.dpm.org.cn/explode/others/203786.html)和[园区平面图](https://commons.wikimedia.org/wiki/File:Yuanmingyuan_plan.jpg)，以独立绘制的概略水系组织 38 个地点。所有区域均可漫游，未逐座复原全部建筑。西洋楼一带细节较多，其他区域为代表性建筑组合，建筑数量、立面、门额和空间均有艺术处理。没有使用测绘底图、激光点云或建筑原件扫描。坐标、比例、道路、地形、材质、植栽与色彩不能作为学术复原或现场导航依据。盛景是跨资料的想象复原，遗址聚合多个时期的现象。建筑以外观为主，部分装饰可穿过。玩家、行人、任务线索均属虚构。

新增区域参考了园方对[方壶胜境](https://www.yuanmingyuanpark.cn/cgll/zyjd/ymy/fhjq/201101/t20110105_231470.html)、[万方安和](https://www.yuanmingyuanpark.cn/xw/202005/t20200518_4405204.html)、[鉴碧亭](https://www.yuanmingyuanpark.cn/cgll/zyjd/qcy/201101/t20110105_231484.html)与[凤麟洲](https://www.yuanmingyuanpark.cn/cgll/zyjd/qcy/201101/t20110105_231483.html)的介绍。完整链接可在 J → 史料说明 查阅。

## 水景和性能

水池采用独立的中空石沿、内壁和下沉的反射水面。水柱根据出水口、抛射高度与落点计算，叠加散开的水珠、落水飞沫、泡沫和波环。这些效果采用实时近似计算。远景按距离隐藏水花及部分物体，近池视角最适合观察。

## 图像和程序

六幅 18 世纪图像取自 Wikimedia Commons 的[西洋楼铜版画目录](https://commons.wikimedia.org/wiki/Category:Album_of_engravings_depicting_Yuanmingyuan)，游戏每张图下有对应的文件页。大水法图亦可参看[大英博物馆藏本](https://www.britishmuseum.org/collection/object/A_1916-0214-0-4)。

[《圆明园大水法遗址图》](https://commons.wikimedia.org/wiki/File:圆明园大水法遗址图.jpg)由一懒众山小摄于 2019 年 8 月 4 日，按 [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/) 许可使用，采用 Commons 提供的 1280 像素版本，未改图。照片许可仅适用于该照片。

Three.js 的 MIT 许可附在 HTML 末尾。源文件在 src，独立图片在 assets。安装 Node.js 后可用 npm ci 安装锁定版本，再用 npm run build 重新生成单文件版和依赖本地 assets 文件夹的轻量版「圆明园.html」。在本机有 Chrome 的环境执行 npm test 可跑主线及操作测试。设置环境变量 OFFLINE=1 可测试单文件版，运行 node qa/check.cjs screens 可导出实机截图。

## 验证命令

在项目目录用 PowerShell 运行以下命令，动作及细节检查写入 qa/v3，逐景与角色近景写入 qa/v4。动作测试通过键盘事件驱动实际的移动和碰撞逻辑，按固定时间步长采样。每段楼梯从下端开始，经踏步走到上平台再原路返回。逐景测试调用快速前往并切到固定取景角度，确认场景里已加载建筑、植物和附属构件，同时检查落点。图集用于对照外观。

```powershell
node build.cjs --offline
$env:OFFLINE = "1"
node qa/check.cjs motion
node qa/check.cjs survey
node qa/showcase.cjs
node qa/check.cjs detail
node qa/check.cjs story
node qa/check.cjs controls
node qa/check.cjs immersion
node qa/check.cjs traverse
```

`immersion` 套件校验启程穿越题签、三位画中人对话与见闻存档、作揖/坐下/招手动作，以及放荷灯流程。

## 实机镜头

先执行 `node qa/showcase.cjs film`，再运行 `blender --background --factory-startup --python-exit-code 1 --python modeling/showcase.py`。第一步按每秒 24 帧推进游戏，第二步将这 288 帧合成为 `qa/v4/游园实机.mp4`。成片共 12 秒，包含人物特写、提灯跳跃、海晏堂侧立面与正面四个镜头。固定步长取帧可重复检查动作，视频帧率不代表设备实际游玩帧率。
