/**
 * 一席之地 · 香山湿地公园 (A Park for One)
 * 唯一真相数据层 — 严格依据《一席之地_香山湿地公园_设计方案总整理.md》、
 * 《01_项目数据指标.json》与《01_背景与现状文案定稿.md》整理，杜绝杜撰指标。
 */
(function () {
  "use strict";

  const XIANGSHAN_DATA = {
    meta: {
      title: "一席之地 · 香山湿地公园",
      shortTitle: "一席之地",
      enTitle: "A PARK FOR ONE · XIANGSHAN WETLAND PARK",
      tagline: "在公共开放性中，嵌入可自主选择的独处包容性",
      deployUrl: "https://liuzkk1219-ctrl.github.io/xiangshan-park-for-one/",
      hubUrl: "https://liuzkk1219-ctrl.github.io/",
      author: "柳志锟",
      studentId: "LSA23007",
      affiliation: "厦门大学嘉庚学院 · 风景园林",
      location: "福建省漳州市漳州开发区 · 香山湿地公园北岸",
      locationDetail: "北侧与西侧为成片住宅，南侧是白沙排洪沟，东侧临开阔水域",
      area: "6.42 ha",
      contour: "0.50 m 等高距",
      maxRamp: "4.92% 无障碍缓坡",
      heroImage: "./assets/images/hero-aerial.webp",
      masterplanBase: "./assets/images/masterplan-base.webp",
      masterplanLegend: "./assets/images/masterplan-legend.webp",
      masterplanSize: [5040, 4900],
      registrationRmsPx: 0.607,
      statement: {
        leadTitle: "住区与水岸之间",
        leadBody:
          "福建省漳州市漳州开发区，香山湿地公园北岸。北侧与西侧为成片住宅，南侧是白沙排洪沟，东侧临开阔水域。沿社区道路走到水边，短短一段路，要从约 +4.80 m 的高地降向低岸。设计把这段落差分给林下小径、观景廊和穿苇缓坡，让人可以停在树荫里，也可以一直走到水边。",
        solitudeTitle: "一个人，也有地方坐",
        solitudeBody:
          "在住宅密集的街区，走出家门的人有时只想安静坐一会儿。一项覆盖 178 人、连续 21 天的日记研究发现，独处较多的日子里，人们报告的压力较低、自主感较强，也可能感到更孤独。能否自主选择，影响着独处的体验。公园从共享树阵到林下单席，再到临水坐阶，让人自己决定离人群多远、离水多近、停留多久。",
        populationNote:
          "参考背景：七普公报显示全国家庭户均人口由 2010 年 3.10 人降至 2020 年 2.62 人（仅作人口趋势背景，本课题无本地居民问卷，不标本地需求比例）。",
        editorialDisclaimer:
          "口径声明：本课题按建设前原始测绘条件（306 组高程点）重新设计；+0.60 m 为暂定外河常水位，与 +4.80 m 平台相差 4.20 m；DXF 未声明单位，按方案米制解释，各类投影存在架空重叠，不能直接相加或以余量认定绿地率。"
      }
    },

    metrics: [
      {
        id: "course-area",
        label: "课程用地",
        value: "6.42 ha",
        sub: "约 64,200 m² · 课程绿地率目标 ≥ 65%（未核实达标）"
      },
      {
        id: "dxf-boundary",
        label: "DXF 红线",
        value: "65,502.1 m²",
        sub: "按方案米制解释，较课程口径多约 1,302 m²"
      },
      {
        id: "water-ratio",
        label: "水面含读雨池",
        value: "21.86%",
        sub: "约 14,319 m² · 两岸曲线闭合，扣岛，加读雨池"
      },
      {
        id: "elevation-drop",
        label: "高地至常水位落差",
        value: "4.20 m",
        sub: "+4.80 m 高地基面降至 +0.60 m 暂定外河常水位"
      },
      {
        id: "reed-ramp",
        label: "七段无障碍苇径",
        value: "105.3 m",
        sub: "最大纵坡 4.92% · 无台阶由 +4.80 m 降至 +1.20 m"
      },
      {
        id: "parking",
        label: "生态林荫车位",
        value: "20 位",
        sub: "含 2 个无障碍位 · 树冠投影覆盖率 33%–39%"
      }
    ],

    techTable: [
      { item: "课程用地", value: "6.42 ha", note: "约 64,200 m²" },
      { item: "绿地率目标", value: "≥ 65%", note: "课程目标，对应至少 41,730 m²，未核实达标" },
      { item: "生态停车配置", value: "20 位", note: "方案配置，含 2 个无障碍位，7.5 m 单向通车道" },
      { item: "DXF 红线面积", value: "65,502.1 m²", note: "按米制解释，比课题口径多约 1,302 m²" },
      { item: "水面（含读雨池）", value: "14,319 m² · 21.86%", note: "两岸曲线沿红线闭合，扣岛，加读雨池" },
      { item: "园路投影", value: "8,278 m² · 12.64%", note: "D01 的 AR-B816 填充，扣广场重叠" },
      { item: "广场及节点铺地", value: "6,800 m² · 10.38%", note: "D01 的 ANSI37 填充" },
      { item: "栈道平台投影", value: "3,373 m² · 5.15%", note: "D08 填充，与水面重叠约 1,172 m²（不可直接加总）" }
    ],

    siteIssues: [
      {
        index: "01",
        problem: "高地望得见水，低岸不易抵达",
        detail: "306 组测绘点呈北高南低、西高东低，约 4.20 m 高差集中在岸边。若直接硬质放坡易成陡坎。",
        response: "山窗分层观景，苇曦以七段 4.92% 无障碍缓坡柔缓衔接低岸。"
      },
      {
        index: "02",
        problem: "排洪路径难以看懂",
        detail: "西南沟闸、局部硬岸和东侧浅滩缺少连续观察界面，雨洪净化与生态科普潜能未被激活。",
        response: "通过中央读雨池与东侧穿苇栈道，分别展示雨水滞留和浅滩生境。"
      },
      {
        index: "03",
        problem: "走到入口，慢行体验中断",
        detail: "原始底图东、南侧接路不完整，原有入口广场偏空、缺少遮荫和可停留边缘。",
        response: "沿规划底图接通东、南环路，在聚场 14 株小叶榄仁树阵下自然分流。"
      },
      {
        index: "04",
        problem: "一个人坐下时，难以避开迎面视线",
        detail: "（设计假设）传统公园多服务群体集会与线性快走，开敞前场难以提供免受打扰的居中一席。",
        response: "疏影以可转动折屏调节视线，独湾以错层坐阶与进退水湾拉开距离。"
      }
    ],

    narrativeStages: [
      {
        step: "01",
        action: "经过",
        chapter: "入口缓冲",
        enLabel: "PASSING · THRESHOLD",
        nodeIds: ["01", "02", "03"],
        nodesText: "① 映楹 · ② 聚场 · ③ 幕坡",
        summary: "由西侧花影门户、北侧小叶榄仁树阵与西北观影草坡完成城市喧嚣向公园静谧的过渡，兼顾门户识别、服务配套与日常公共活力。",
        image: "./assets/images/node-02-juchang.webp"
      },
      {
        step: "02",
        action: "停下",
        chapter: "林 · 疏影",
        enLabel: "PAUSING · CANOPY",
        nodeIds: ["04", "05"],
        nodesText: "★ ④ 疏影 · ⑤ 读雨",
        summary: "脱离主通行线，步入 2,150 m² 灰砾林下活动折屏与林缘条石带，自主切换独读、并坐与小展，并借中央雨水花园完成生态过渡。",
        image: "./assets/images/node-04-shuying.webp"
      },
      {
        step: "03",
        action: "选择",
        chapter: "窗与苇 · 山窗 · 苇曦",
        enLabel: "CHOOSING · FRAME & REEDS",
        nodeIds: ["06", "07", "08"],
        nodesText: "★ ⑥ 山窗 · ⑦ 独湾 · ★ ⑧ 苇曦",
        summary: "化解 4.20 m 滨水高差，在山窗上层框景沉思、独湾阶梯独坐与苇曦 105.3 m 七段无障碍缓坡穿苇之间，提供多重亲水姿态。",
        image: "./assets/images/node-06-shanchuang.webp"
      },
      {
        step: "04",
        action: "回返",
        chapter: "园 · 四时",
        enLabel: "RETURNING · COURTYARDS",
        nodeIds: ["09", "10"],
        nodesText: "★ ⑨ 四时 · ⑩ 听潮",
        summary: "在南岸六轴景墙围合的四时静庭（+7.75 m 双梯观景台）与低岸听潮台中完成情绪收束，始终保持转角视线安全与回岸方向辨识。",
        image: "./assets/images/node-09-sishi.webp"
      }
    ],

    nodes: [
      {
        id: "01",
        folio: "01",
        name: "映楹",
        enName: "JACARANDA MIRROR COURT",
        tier: "support",
        chapter: "",
        zone: "西侧入口 · 公共缓冲带",
        subtitle: "西入口蓝花楹花影庭",
        image: "./assets/images/node-01-yingying.webp",
        extraImages: [],
        planPct: { x: 20.58, y: 37.39 },
        elevation: "+4.80 m 高地入口",
        highlights: [
          "两块圆角种植线框夹出 2.97 m 宽取景通道，镜面装置退入种植带内不侵占通行线",
          "4.50 m² 高抛光镜面不锈钢折板（隐形微缝排水），将蓝花楹花冠完整折射入地",
          "末端折起 1.80 m × 0.56 m × 0.45 m 拉丝不锈钢雕塑座椅，坐面防眩"
        ],
        microScale: "独行拍照者与路过行人自然错位；拉丝圆折收口座椅面向花影与林缘。",
        plants: ["孤植蓝花楹（冠幅 7.3 m）", "细叶芒", "柳叶马鞭草", "蓝花鼠尾草", "海桐", "春鹃"],
        sensory: "春末夏初紫蓝花冠倒映地面的视觉记忆点，由西向东三重景深递进。"
      },
      {
        id: "02",
        folio: "02",
        name: "聚场",
        enName: "TERMINALIA ENTRY PLAZA",
        tier: "support",
        chapter: "",
        zone: "北侧高地 · 入口与公共活力区",
        subtitle: "北侧小叶榄仁树阵主入口｜统筹西北「浪席」与东北「杉镜」",
        image: "./assets/images/node-02-juchang.webp",
        extraImages: [],
        planPct: { x: 53.08, y: 26.24 },
        elevation: "+4.80 m（东北草丘 +4.95 / +5.10 m）",
        highlights: [
          "两排 14 株小叶榄仁与 14 处 1.6 m 方形树池，撤除零散亭廊保持开敞秩序",
          "统筹西北「浪席」：4 条海浪状连续木坐带（380 / 450 / 850 mm 起伏过渡）",
          "统筹东北「杉镜」：19 株落羽杉与 9 条浅镜面水池交错排布，端头点缀单人石墩"
        ],
        microScale: "420 mm 高微倒角浅灰花岗岩树池压顶，局部加宽为顺手落坐石缘。",
        plants: ["小叶榄仁（14 株）", "落羽杉（19 株）", "微隆起阳光草丘"],
        sensory: "分层树冠投下清晰斑驳光影，入园先在树阵下辨认方向，再自主分流向林下或水岸。"
      },
      {
        id: "03",
        folio: "03",
        name: "幕坡",
        enName: "SCREEN LAWN & PAVILION",
        tier: "support",
        chapter: "",
        zone: "北中活力带 · 服务与观影区",
        subtitle: "西北角三角公厕与观影展墙｜统筹网格「草阶」与树下「童游」",
        image: "./assets/images/node-03-mupo.webp",
        extraImages: [
          {
            src: "./assets/images/node-03b-caojie.webp",
            caption: "统筹子空间 · 网格「草阶」（5.05 m 斜交网格嵌入 19 处独坐、共坐与躺席）"
          }
        ],
        planPct: { x: 29.19, y: 11.73 },
        elevation: "+4.80 m 观影草坡",
        highlights: [
          "三角形单坡折檐建筑：西侧木格栅安静入厕，东侧 8.0 m × 4.5 m（16:9）无窗投影幕墙",
          "统筹网格「草阶」：7 处独坐、4 处共坐、6 处单人躺席与 2 处双人宽躺席",
          "统筹树下「童游」：保留 2 樟 1 乌桕、39 m² 沙坑、原木低滑梯与 6 枚平衡踏桩"
        ],
        microScale: "尖角灰空间设单人候凳与洗手台；草阶钢板嵌草折边，侧留随身小搁板。",
        plants: ["保留樟树（2 株）", "乌桕（1 株）", "连续阳光草坡"],
        sensory: "白天静观两端湿地物候展窗，夜间低声压定向放映、控光防干扰鸟类，随时可退。"
      },
      {
        id: "04",
        folio: "04",
        name: "疏影",
        enName: "CANOPY FOLDS · THE GROVE",
        tier: "core",
        chapter: "林",
        zone: "中部林地 · 林下独处与海绵过渡区",
        subtitle: "灰砾林下独读与活动折屏｜统筹「缘石」林缘过渡带",
        image: "./assets/images/node-04-shuying.webp",
        extraImages: [
          {
            src: "./assets/images/plan-04-shuying.webp",
            caption: "疏影 · 局部放大平面图（2,150 m² 灰砾林地、27 席活动折屏与 10 片芳香花境）"
          }
        ],
        planPct: { x: 22.80, y: 28.29 },
        elevation: "+4.80 m 连续灰砾林地",
        highlights: [
          "约 2,150 m² 连续哑光灰色砾石面，彻底取消固化支路，留出 33 处树穴与 10 片芳香花带",
          "27 席模块化防水塑木折屏坐具（17 独席 + 5 组可分合双席），外翼可 0–35° 转动调节",
          "统筹林缘「缘石」：斜向错缝荔枝面条石咬合 11 处草地、5 株乌桕与 6 处林缘屏风席"
        ],
        microScale: "坐高 440 mm、坐深 500 mm、侧边书托高 680 mm，上沿 100 mm 透光缝；支持「独读 / 并坐 / 小展」三态切换。",
        plants: ["朴树（23 株，冠幅 7–10 m）", "乌桕（10+5 株，冠幅 7–8 m）", "紫苏", "沿阶草", "藿香", "百里香"],
        sensory: "脚踩灰砾的细微沙沙声、穿过百毫米光缝的斑驳树影、夏荫秋叶冬阳的微气候与若有若无的草本清香。"
      },
      {
        id: "05",
        folio: "05",
        name: "读雨",
        enName: "RAIN READING GARDEN",
        tier: "support",
        chapter: "",
        zone: "中央洼地 · 海绵过渡区",
        subtitle: "中央雨水花园与读水台",
        image: "./assets/images/node-05-duyu.webp",
        extraImages: [],
        planPct: { x: 46.09, y: 46.84 },
        elevation: "滞留带 +4.50 m · 试设水面 +4.10 m · 池底 +3.80 m",
        highlights: [
          "木质「读水台」由北岸广场轻挑至浅池上方，端头设金属水位标尺与蚀刻科普铭牌",
          "常水深约 0.30 m 浅水观察池，四周以 1:10–1:13.3 缓坡浅滩舒展",
          "完整呈现「截水 → 碎石前池 → 浅池蓄滞 → 读水观测 → 南端叠石溢流」净化路径"
        ],
        microScale: "北侧沿读水台设面池长木凳，可俯视晴雨水位变化与浅滩生境。",
        plants: ["19 组湿生植物与岸边苇丛", "再力花", "水葱", "黄菖蒲", "千屈菜", "观赏草"],
        sensory: "晴时蜻蜓点水、雨时听阶梯叠石跌水潺潺，是全园最具生命力的自然教育课堂。"
      },
      {
        id: "06",
        folio: "06",
        name: "山窗",
        enName: "WATERFRONT FRAME · THE WINDOW",
        tier: "core",
        chapter: "窗",
        zone: "中东滨水 · 立体观水区",
        subtitle: "双层滨水观景廊",
        image: "./assets/images/node-06-shanchuang.webp",
        extraImages: [],
        planPct: { x: 62.74, y: 56.29 },
        elevation: "上层 +4.50~+5.70 m · 屋面 +9.24 m · 下层廊 +1.20 m",
        highlights: [
          "利用 3.30 m 竖向层差，将「高处独坐框景」与「低处滨水慢行」彻底上下分离",
          "上层深出挑屋檐精准框住东南向水面净景，屋面侧缝引入天光，内设 4 排错位木坐席",
          "下层 +1.20 m 架空亲水廊（板下净高 3.00 m）保留 3.00 m 宽连续栈道，两侧折跑梯贯通"
        ],
        microScale: "550 mm 深厚实原木座面，每排错位端头留出放置书本或相机的留白木台，临空配通透夹胶玻璃栏杆。",
        plants: ["极简建筑克制留白", "对景湿地芦苇与开阔水面"],
        sensory: "正午天光在清水墙面切出缓缓移动的光刃，黄昏波光反射上浅暖木内顶，将湿地裁成宽银幕画卷。"
      },
      {
        id: "07",
        folio: "07",
        name: "独湾",
        enName: "SOLO COVE TERRACES",
        tier: "support",
        chapter: "",
        zone: "东北水岸 · 立体观水区",
        subtitle: "东北岸听水坐阶（合并原「叠望」坡岸观水）",
        image: "./assets/images/node-07-duwan.webp",
        extraImages: [],
        planPct: { x: 79.40, y: 40.00 },
        elevation: "三级跌落 +4.80 → +3.60 → +2.40 → +1.20 m",
        highlights: [
          "通行梯道（三跑各 8 级）与中部 0.40 m 高错位木坐阶彻底分离，破解大台阶无独处感痛点",
          "底层伸出 4 处交替进退（0.8–1.2 m）的独立亲水坐台，配低矮侧向木格挡板成半隔断包厢",
          "炭化木坐面搭配深灰粗糙条石侧壁与纤细通透栏杆，仅西端衔接低栈道"
        ],
        microScale: "每级坐阶配靠背与随身物品窄搁板；底层视线几乎与水面齐平。",
        plants: ["缓坡草地", "水岸苇丛", "耐湿蕨类", "菖蒲", "低矮细叶芒"],
        sensory: "耳畔水声轻拍、身后台阶遮隔高地喧嚣，形成私密而安全的临水沉浸感。"
      },
      {
        id: "08",
        folio: "08",
        name: "苇曦",
        enName: "REED DAWN · THE WETLAND",
        tier: "core",
        chapter: "苇",
        zone: "东侧湿地 · 芦苇岛链区",
        subtitle: "七段无障碍湿地苇径与首岛观芦台",
        image: "./assets/images/node-08-weixi.webp",
        extraImages: [],
        planPct: { x: 80.22, y: 47.69 },
        elevation: "七段缓坡 +4.80 m → +1.20 m · 首岛 +1.64 m · 浮床 +0.69 m",
        highlights: [
          "全长 105.3 m 七段无障碍木坡道（最大纵坡 4.92%，坡中设 1.60 m 休息段），无台阶入苇",
          "串联 6 处分级湿地固定岛（+0.82 至 +1.64 m）与 4 组生态浮床（常水位顶 +0.69 m）",
          "差异化亲水边界：浅滩段用低木收边，苇丛深处用疏密渐变木格栅栏杆呼应苇秆肌理"
        ],
        microScale: "首岛观芦台与转角微加宽处嵌入 2 处单/双人木靠凳（不占净宽），配低矮观鸟静默提示牌。",
        plants: ["大片芦苇", "香蒲", "水葱", "生态浮床湿生群落"],
        sensory: "严格遵循「弯道外密内疏」保障视线安全与回岸辨识；晨曦与夕阳逆光下芦穗泛金，风吹苇浪沙沙作响。"
      },
      {
        id: "09",
        folio: "09",
        name: "四时",
        enName: "FOUR SEASONS · THE COURTYARDS",
        tier: "core",
        chapter: "园",
        zone: "南岸坡地 · 四季园林区",
        subtitle: "南岸四季风景园与双梯观景台",
        image: "./assets/images/node-09-sishi.webp",
        extraImages: [
          {
            src: "./assets/images/plan-09-sishi.webp",
            caption: "四时 · 局部放大平面图（一池双环、六轴景墙与 +7.75 m 跨路空中连廊）"
          },
          {
            src: "./assets/images/node-09-chunggu.webp",
            caption: "四时 · 春谷（白色矿物涂料景墙、轴距 1.0 m 斜开木格扇与浅镜面水池）"
          },
          {
            src: "./assets/images/node-09-dongting.webp",
            caption: "四时 · 冬庭（灰青砖错缝漏墙、底部留空 0.58 m 与墙后转角静坐席）"
          }
        ],
        planPct: { x: 35.02, y: 78.57 },
        elevation: "地面穿墙环线（门楣 +6.96 m）· 上层双梯观景台 +7.75 m",
        highlights: [
          "借鉴《四盒园》重构为「一池双环、六轴景墙、沿墙登临」立体园林，保留三处主园路穿墙口",
          "南梯（10+10 级）与北梯（14+13 级）双向上行，串联 +7.75 m 临池台、2.42 m 空中连廊与望汀台",
          "四段主题景墙：春谷白墙转扇、夏庭栗木织影、秋汀锈砂岩深窗（进深 0.55 m）、冬庭青砖漏光"
        ],
        microScale: "四处庭院各嵌一体化退让独坐席（背靠短墙、林下一人席、石墙侧停、墙后转角木座），互不打扰。",
        plants: [
          "春：凤尾竹、白花鸢尾",
          "夏：络石、麦冬、玉簪",
          "秋：乌桕、红枫、金光菊、萱草",
          "冬：茶梅、山茶、南天竹、沿阶草"
        ],
        sensory: "白墙粉影、木屏穿风、叠石温厚、青砖漏晴，从地面曲径幽探到登高豁然望水，完成情绪收束。"
      },
      {
        id: "10",
        folio: "10",
        name: "听潮",
        enName: "TIDE LISTENING DECK",
        tier: "support",
        chapter: "",
        zone: "南岸水际 · 回返收尾区",
        subtitle: "南岸听潮台（合并原「栖栈」南岸低栈道坐席）",
        image: "./assets/images/node-10-tingchao.webp",
        extraImages: [],
        planPct: { x: 69.38, y: 89.96 },
        elevation: "+1.20 m 南岸低栈道与临水平台",
        highlights: [
          "挑出岸线的极简木质临水平台，不设顶棚保留开阔天空，180° 回望对岸山窗与苇曦岛链",
          "靠林侧设分段暖木坐台（留 1.2 m 空隙暗示一人/双人间隔），前缘 120 mm 微翘低木收边",
          "合并南岸低栈道 3 处停留点、5 段观水坐凳（深 0.56 m、高 0.45 m），靠背朝向通道、面朝水面"
        ],
        microScale: "单人段两端加 180 mm 高低侧板兼作隔视与搁物窄台，避免身后行人干扰。",
        plants: ["南岸落羽杉林带", "四时园树荫", "对岸湿地芦苇视野"],
        sensory: "把喧嚣留在身后，黄昏独坐听风声水韵、看对岸山窗暖光亮起，余韵悠长。"
      }
    ],

    infrastructure: [
      {
        id: "infra-parking",
        tag: "基础设施 01 · 原 CAD「林泊」",
        name: "北侧生态林荫停车场",
        summary:
          "沿规划底图接通东、南侧外围环路；北侧临路林带设西进东出单向生态停车场（7.5 m 宽通车道，20 个小客车位含 2 个无障碍位），南侧设独立步行带实现人车分流。",
        details: [
          "保留外围树带与场内树池乔木，树冠投影覆盖率 33%–39%",
          "车位采用嵌草透水砖区分于行车道，入口衔接简洁雨篷靠栏与防眩低位草坪灯",
          "不占全园 10 大景观节点编号，作为北岸绿色交通基底"
        ],
        image: null
      },
      {
        id: "infra-bridge",
        tag: "基础设施 02 · 原 CAD「空桥」与四级护栏",
        name: "东侧透空路桥与全园四级滨水护栏",
        summary:
          "将原封闭跨渠路基挡墙改造为 5 组桥墩架空的透空路桥（梁底 +5.05 m，桥下水面贯通、净空约 4.45 m），彻底打开从苇曦回望外河的「苇岛望桥」视觉通廊。",
        details: [
          "一级护栏（高桥/主廊/陡坎）：高 1.2 m 深灰金属细竖杆 + 倒角暖木扶手 + 铜色节点",
          "二级护栏（山窗 / 四时空中连廊）：通透夹胶玻璃栏杆，木扶手下藏暖光",
          "三级护栏（苇曦湿地深处）：疏密渐变木格栅；四级（浅滩亲水段）：取消栏杆改低木收边"
        ],
        image: "./assets/images/infra-kongqiao.webp"
      }
    ],

    ecology: {
      elevationProfile: [
        { label: "周边接坡（南侧暂接）", value: "+5.80 m", pct: 100, note: "北西实测 +5.02~+5.65 m" },
        { label: "高地基面与主园路", value: "+4.80 m", pct: 83, note: "疏影 / 聚场 / 幕坡 / 东北草丘 +5.10 m" },
        { label: "山窗上层入口 / 读雨滞留带", value: "+4.50 m", pct: 77, note: "山窗后排 +5.70 m · 屋面 +9.24 m" },
        { label: "读雨浅池试设水面", value: "+4.10 m", pct: 69, note: "池底 +3.80 m · 常水深 0.30 m" },
        { label: "独湾中层过渡平台", value: "+2.40 m", pct: 41, note: "三级跌落 +4.80 → +3.60 → +2.40 → +1.20 m" },
        { label: "湿地首岛顶标高", value: "+1.64 m", pct: 28, note: "六处固定岛分级 +0.82~+1.64 m" },
        { label: "低岸栈道与山窗下层廊", value: "+1.20 m", pct: 21, note: "苇曦 105.3 m 七段缓坡终点" },
        { label: "生态浮床常水位顶", value: "+0.69 m", pct: 12, note: "四组随水位起伏生态浮床" },
        { label: "外河暂定常水位", value: "+0.60 m", pct: 10, note: "与 +4.80 m 平台总落差 4.20 m" }
      ],
      spongeFlow: [
        { step: "01", title: "广场径流截水", detail: "收集北侧高地广场与园路雨水，引入中央洼地。" },
        { step: "02", title: "碎石前池过滤", detail: "+4.50 m 湿生植物滞留带沉淀初雨泥沙与悬浮物。" },
        { step: "03", title: "中央浅池蓄滞", detail: "+4.10 m 常水深 0.30 m 浅池，1:10–1:13.3 缓坡浅滩。" },
        { step: "04", title: "读水台观测", detail: "挑台水位标尺与蚀刻铭牌，呈现晴雨动态科普。" },
        { step: "05", title: "分级溢流排河", detail: "南端阶梯叠石溢流跌水，洁净排入外河湿地。" }
      ],
      plantCommunities: [
        {
          code: "C-01",
          name: "樟树 · 高地林荫",
          zone: "外围高地与停车林带",
          species: "樟树常绿基底、小叶榄仁树阵（14 株）",
          role: "建立城市声学屏障与夏季连续绿荫，停车场树冠覆盖率 33%–39%。"
        },
        {
          code: "C-02",
          name: "朴树与乌桕 · 疏林庭院",
          zone: "疏影灰砾林地与林缘带",
          species: "朴树（23 株）、乌桕（10+5 株）、紫苏、沿阶草、藿香、百里香",
          role: "落叶大冠幅营造夏借浓荫、秋赏红叶、冬落叶晒太阳的独读微气候。"
        },
        {
          code: "C-03",
          name: "落羽杉 · 滨水林带",
          zone: "东北杉镜前场与南岸低岸",
          species: "落羽杉（东北 19 株及南岸水林）、凤尾竹、茶梅、山茶、南天竹",
          role: "耐湿挺拔林相勾勒滨水天际线，衔接四时园四季季相变化。"
        },
        {
          code: "C-04",
          name: "芦苇 · 浅滩湿地",
          zone: "东侧苇曦岛链与中央读雨池",
          species: "芦苇、香蒲、水葱、再力花、黄菖蒲、千屈菜（读雨 19 组苇丛）",
          role: "弯道外密内疏兼顾包裹感与视线安全，构建湿地鸟类栖息与净化生境。"
        }
      ],
      diagrams: [
        {
          id: "ana-location",
          category: "区位与背景",
          title: "区位与周边用地分析",
          caption: "漳州开发区香山湿地公园北岸，北西住区、南侧白沙排洪沟与东侧开阔水域关系（示意，底图裁自 1024×769 规划图）。",
          src: "./assets/images/ana-location.webp"
        },
        {
          id: "ana-grading",
          category: "竖向与高差",
          title: "地形高差与竖向分析",
          caption: "基于 306 组原始测绘高程点，0.50 m 等高距连续实高地形（+1.00 m 至 +6.00 m），化解 4.20 m 滨水落差。",
          src: "./assets/images/ana-grading.webp"
        },
        {
          id: "ana-soundscape",
          category: "声景与距离",
          title: "声景梯度与独处边界分析",
          caption: "由北侧城市道路向林下灰砾、湿地浅滩递减的声景与视线退让策略。",
          src: "./assets/images/ana-soundscape.webp"
        },
        {
          id: "ana-solitude",
          category: "行为与概念",
          title: "「一席之地」独处梯度图解",
          caption: "基于自主选择权构建「经过—停下—选择—回返」四重距离梯度与一人尺度微构造。",
          src: "./assets/images/ana-solitude.webp"
        },
        {
          id: "ana-ecology",
          category: "水文与生境",
          title: "海绵雨洪与湿地生态分析",
          caption: "读雨池五步海绵净化、六处分级湿地岛与四组生态浮床生境串联。",
          src: "./assets/images/ana-ecology.webp"
        },
        {
          id: "ana-section",
          category: "场地剖面",
          title: "典型滨水场地长剖面",
          caption: "直观展示从 +4.80 m 北岸高地经山窗/苇曦柔缓落至 +1.20 m 亲水栈道与 +0.60 m 水面的竖向关系。",
          src: "./assets/images/ana-section.webp"
        },
        {
          id: "ana-timeline",
          category: "时序与感官",
          title: "全天候光影与四季物候时序",
          caption: "结合朴树乌桕落叶季相、四时园四景与夜间低位防眩微照明的克制时序设计。",
          src: "./assets/images/ana-timeline.webp"
        }
      ],
      strategies: [
        {
          id: "strat-01",
          step: "策略 01",
          title: "接通慢行与入口缓冲",
          src: "./assets/images/strat-01.webp"
        },
        {
          id: "strat-02",
          step: "策略 02",
          title: "林下折屏与距离退让",
          src: "./assets/images/strat-02.webp"
        },
        {
          id: "strat-03",
          step: "策略 03",
          title: "立体化解 4.20 m 滨水高差",
          src: "./assets/images/strat-03.webp"
        },
        {
          id: "strat-04",
          step: "策略 04",
          title: "显化雨洪与湿地岛链",
          src: "./assets/images/strat-04.webp"
        }
      ],
      surveys: [
        {
          id: "survey-01",
          code: "SAT-01",
          title: "北缘与现状住区关系",
          caption: "卫星影像裁切（来源 merged_1794751721973.tif，日期未核，仅作区位背景参考，非现场地面实拍）。",
          src: "./assets/images/survey-01.webp"
        },
        {
          id: "survey-02",
          code: "SAT-02",
          title: "西北路口及园内现状水塘",
          caption: "卫星影像裁切（来源 merged_1794751272711.tif，日期未核，仅作区位背景参考）。",
          src: "./assets/images/survey-02.webp"
        },
        {
          id: "survey-03",
          code: "SAT-03",
          title: "南侧白沙排洪沟跨沟道路",
          caption: "卫星影像裁切（来源 merged_1794751272711.tif，日期未核，仅作区位背景参考）。",
          src: "./assets/images/survey-03.webp"
        },
        {
          id: "survey-04",
          code: "SAT-04",
          title: "东侧水域与出水口岸线",
          caption: "卫星影像裁切（来源 merged_1794751272711.tif，日期未核，仅作区位背景参考）。",
          src: "./assets/images/survey-04.webp"
        }
      ]
    },

    boards: {
      printNote:
        "彩平原始尺寸 5040 × 4900 px（14 px/m），按 1∶500 输出为 720 × 700 mm；单张 A1 竖版（594 × 841 mm）短边无法原比例容纳，缩放排版须重标比例尺。",
      a1Slots: [
        {
          id: "board-01",
          folio: "A1 · SHEET 01",
          title: "一号展板｜场地叙事、总平面与系统策略",
          enTitle: "SITE NARRATIVE · MASTERPLAN · ECOLOGICAL SYSTEMS",
          dimensions: "594 × 841 mm（A1 竖版 · 300 DPI）",
          status: "pending",
          src: "./assets/drawings/board-01-hd.webp",
          previewSrc: "./assets/images/masterplan-legend.webp",
          contents: [
            "区位背景与 4 大场地问题回应",
            "全园总平面图（配准 RMS 0.607 px，10 节点顺时针编号）",
            "「经过—停下—选择—回返」概念图解与竖向海绵剖面",
            "技术经济指标表与口径说明"
          ]
        },
        {
          id: "board-02",
          folio: "A1 · SHEET 02",
          title: "二号展板｜「林—窗—苇—园」四大核心节点深化",
          enTitle: "CORE ANCHORS · DETAIL PLANS · MICRO-SCALE",
          dimensions: "594 × 841 mm（A1 竖版 · 300 DPI）",
          status: "pending",
          src: "./assets/drawings/board-02-hd.webp",
          previewSrc: "./assets/images/hero-aerial.webp",
          contents: [
            "★ ④ 疏影（局部放大平面 + 活动折屏三态构造）",
            "★ ⑥ 山窗（双层观景廊光影剖面与亲水栈道）",
            "★ ⑧ 苇曦（105.3 m 七段 4.92% 无障碍苇径与湿地岛链）",
            "★ ⑨ 四时（一池双环放大平面 + 春谷/夏庭/秋汀/冬庭）"
          ]
        }
      ],
      processPlates: [
        {
          id: "plate-aerial",
          code: "PL-01",
          title: "全园鸟瞰透视",
          meta: "整体空间格局 · 四重独处主轴",
          src: "./assets/images/hero-aerial.webp"
        },
        {
          id: "plate-master-legend",
          code: "PL-02",
          title: "彩色总平面图（含节点标注）",
          meta: "5040 × 4900 px · 14 px/m · 顺时针 10 景",
          src: "./assets/images/masterplan-legend.webp"
        },
        {
          id: "plate-master-base",
          code: "PL-03",
          title: "彩色总平面图（纯净底图）",
          meta: "红线配准 RMS 0.607 px · 65,502.1 m²",
          src: "./assets/images/masterplan-base.webp"
        },
        {
          id: "plate-shuying",
          code: "PL-04",
          title: "★ ④ 疏影 · 局部放大平面",
          meta: "2,150 m² 灰砾林地 · 27 席活动折屏",
          src: "./assets/images/plan-04-shuying.webp"
        },
        {
          id: "plate-sishi",
          code: "PL-05",
          title: "★ ⑨ 四时 · 局部放大平面",
          meta: "一池双环 · 六轴景墙 · +7.75 m 双梯连廊",
          src: "./assets/images/plan-09-sishi.webp"
        },
        {
          id: "plate-section",
          code: "PL-06",
          title: "典型滨水竖向长剖面",
          meta: "+4.80 m 高地 → +1.20 m 栈道 → +0.60 m 水面",
          src: "./assets/images/ana-section.webp"
        },
        {
          id: "plate-strat-01",
          code: "PL-07",
          title: "系统策略 01 · 慢行与入口缓冲",
          meta: "接通外环路 · 聚场树阵分流",
          src: "./assets/images/strat-01.webp"
        },
        {
          id: "plate-strat-02",
          code: "PL-08",
          title: "系统策略 02 · 林下距离退让",
          meta: "主通行线与停留席位错位布局",
          src: "./assets/images/strat-02.webp"
        },
        {
          id: "plate-strat-03",
          code: "PL-09",
          title: "系统策略 03 · 立体化解高差",
          meta: "山窗分层 + 苇曦七段无障碍缓坡",
          src: "./assets/images/strat-03.webp"
        },
        {
          id: "plate-strat-04",
          code: "PL-10",
          title: "系统策略 04 · 雨洪与湿地岛链",
          meta: "读雨池五步净化 + 6 岛 4 浮床",
          src: "./assets/images/strat-04.webp"
        }
      ]
    }
  };

  window.XIANGSHAN_DATA = XIANGSHAN_DATA;
})();
