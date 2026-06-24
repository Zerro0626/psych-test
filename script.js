/* =============================================
   我是不是在假装努力？ — 职场内耗测试
   核心逻辑 · 32道场景题 · 4选项 · 弹性动效
   ============================================= */

(function () {
  'use strict';

  const TOTAL_QUESTIONS = 32;
  const DIMENSIONS = ['energy', 'strategy', 'growth', 'honesty'];
  const DIM_LABELS = ['🚀 执行效能值', '🎯 方向清晰值', '📈 成长复利值', '🔍 自我坦诚值'];
  const PER_DIM = 8;

  let currentQuestion = 0;
  let answers = {};
  let scores = {};
  let transitionTimer = null;
  let isTransitioning = false;

  const dom = {};
  function $(id) { return document.getElementById(id); }

  /* =============================================
     题目数据 — 场景化 + 4选项陈述句
     ============================================= */

  const questions = [
    // —— 维度一：执行效能值 (dim=0, idx 0-7) ——
    {
      dim: 0,
      text: '周五下午六点，你合上电脑准备下班。回想这一周，你最真实的感受是：',
      options: [
        { value: 1, text: 'A. 好像做了很多事，但说不清具体完成了什么' },
        { value: 2, text: 'B. 有几个任务推进了，但大半时间被杂事吃掉了' },
        { value: 3, text: 'C. 大部分时间用在重要的事上，偶有分心但总体可控' },
        { value: 4, text: 'D. 关键目标都有推进，周报写出来自己都满意' }
      ]
    },
    {
      dim: 0,
      text: '领导突然问你"你最近主要精力投在哪了"，你第一反应是：',
      options: [
        { value: 1, text: 'A. 愣一下，脑子里闪过一堆事但拣不出重点' },
        { value: 2, text: 'B. 能说出两三项，但也知道那些可能不是领导最关心的' },
        { value: 3, text: 'C. 可以清楚说出重点，但有些项目进度自己也不太满意' },
        { value: 4, text: 'D. 立刻能列出关键事项和进展，对自己的精力分配很笃定' }
      ]
    },
    {
      dim: 0,
      text: '你打开任务管理工具，列表里躺着 20 多条未完成。你会：',
      options: [
        { value: 1, text: 'A. 先做最简单的几条，获得一点"清空"的满足感' },
        { value: 2, text: 'B. 挑两三条看起来很急的，剩下的告诉自己"明天再说"' },
        { value: 3, text: 'C. 花几分钟重新排优先级，然后从最重要的开始' },
        { value: 4, text: 'D. 审视哪些根本不该出现在列表里，先砍掉再开工' }
      ]
    },
    {
      dim: 0,
      text: '同事问你"还在忙 XX 吗"，那个项目你一个月前就说在做，但到现在还没结项。你会：',
      options: [
        { value: 1, text: 'A. 含糊地说"还在推进"，心里知道其实一直搁着' },
        { value: 2, text: 'B. 解释中间插进了很多其他事，确实推进慢了' },
        { value: 3, text: 'C. 承认进度不如预期，但已经有明确的完结计划' },
        { value: 4, text: 'D. 直接分享当前进展和预计完成时间，没什么需要掩饰的' }
      ]
    },
    {
      dim: 0,
      text: '周末一个人呆着的时候，想到工作，你通常想的是：',
      options: [
        { value: 1, text: 'A. "下周要继续扛，想想就累"' },
        { value: 2, text: 'B. "下周有几件事必须处理，不然就拖太久了"' },
        { value: 3, text: 'C. "上周有些地方做得不错，下周有几个想突破的点"' },
        { value: 4, text: 'D. "状态不错，按现在节奏继续往前推就好"' }
      ]
    },
    {
      dim: 0,
      text: '开会的时候，你发现自己大部分时间在：',
      options: [
        { value: 1, text: 'A. 刷手机或走神，觉得这会议跟你关系不大' },
        { value: 2, text: 'B. 被动听别人讲，偶尔被 cue 到才发言' },
        { value: 3, text: 'C. 认真听，有些议题你会主动参与讨论' },
        { value: 4, text: 'D. 对每个议题都有明确立场，知道自己的part该输出什么' }
      ]
    },
    {
      dim: 0,
      text: '你手机里最多的时间消耗 App 是哪个？坦白说：',
      options: [
        { value: 1, text: 'A. 短视频/社交媒体，一刷就停不下来' },
        { value: 2, text: 'B. 碎片化阅读，看了很多但说不上来学到了什么' },
        { value: 3, text: 'C. 有些工作相关的工具和资讯，但也有不少娱乐' },
        { value: 4, text: 'D. 大部分是和成长、行业相关的深度内容' }
      ]
    },
    {
      dim: 0,
      text: '如果把你一天的精力画成一条曲线，最接近的是：',
      options: [
        { value: 1, text: 'A. 一条平缓的直线，从早到晚都在"均匀地累"' },
        { value: 2, text: 'B. 波动很大，被各种打断牵着走，深度的时段很少' },
        { value: 3, text: 'C. 有几个高效时段，但也有不少被浪费的碎片时间' },
        { value: 4, text: 'D. 高峰清晰，核心任务都在精力最好的时候完成的' }
      ]
    },

    // —— 维度二：方向清晰值 (dim=1, idx 8-15) ——
    {
      dim: 1,
      text: '如果有人突然问你"你做这份工作是图什么"，你会：',
      options: [
        { value: 1, text: 'A. 想半天，发现自己好像从来没认真想过这个问题' },
        { value: 2, text: 'B. 能说出一些理由，但不够确信，像是回答面试官的标准答案' },
        { value: 3, text: 'C. 大致有方向，虽然偶尔迷茫但主线还算清楚' },
        { value: 4, text: 'D. 立刻说出自己的目标和理由，而且这目标不是别人塞给你的' }
      ]
    },
    {
      dim: 1,
      text: '你做了一个季度的规划，两个月后发现当初定的方向偏离了。你会：',
      options: [
        { value: 1, text: 'A. "管它呢，先把手头的事做完再说"' },
        { value: 2, text: 'B. 有点焦虑但不知道怎么修正，继续按惯性走' },
        { value: 3, text: 'C. 重新评估，看是方向本身有问题还是执行出了问题' },
        { value: 4, text: 'D. 定期就在校准方向，所以偏离通常不会超过两周' }
      ]
    },
    {
      dim: 1,
      text: '当两个机会摆在面前，A 是稳定熟悉的，B 是陌生但有更高天花板，你选哪个？',
      options: [
        { value: 1, text: 'A. 选 A，B 的不确定性让我不安' },
        { value: 2, text: 'B. 纠结很久，最后可能还是选了 A，但心里会惦记 B' },
        { value: 3, text: 'C. 我会认真分析两者的优劣再做决定，不排除选 B' },
        { value: 4, text: 'D. 如果 B 确实符合我的长期方向，我会毫不犹豫选 B' }
      ]
    },
    {
      dim: 1,
      text: '老板给了你一个很模糊的需求，没说清楚要什么。你会：',
      options: [
        { value: 1, text: 'A. 照着大概理解先做，等反馈再说' },
        { value: 2, text: 'B. 试着问两个问题，但问不出结果就开始闷头做' },
        { value: 3, text: 'C. 主动和老板对齐目标、范围、预期，不会没搞清楚就开工' },
        { value: 4, text: 'D. 不仅对齐需求，还会提出自己的判断——有些事情根本就不值得做' }
      ]
    },
    {
      dim: 1,
      text: '你对自己的职业规划，更像下面哪种：',
      options: [
        { value: 1, text: 'A. "走一步看一步，计划赶不上变化"' },
        { value: 2, text: 'B. "心里大概有个方向，但说不清楚具体该怎么走"' },
        { value: 3, text: 'C. "有 1-3 年的路线图，知道每一步需要积累什么"' },
        { value: 4, text: 'D. "有清晰的长期愿景和阶段性目标，且已经在按节奏推进"' }
      ]
    },
    {
      dim: 1,
      text: '行业里大家都在追一个新趋势（比如 AI），你对它的态度是：',
      options: [
        { value: 1, text: 'A. 大家都在学我也跟着学了点，但其实没太搞懂有什么用' },
        { value: 2, text: 'B. 有点焦虑，但不确定这跟自己的赛道有多大关系' },
        { value: 3, text: 'C. 我判断这跟我的方向有关，已经在有选择地学习应用' },
        { value: 4, text: 'D. 我很清楚它对我行业的影响，也已制定了学习和应用计划' }
      ]
    },
    {
      dim: 1,
      text: '换一个视角——如果让你用一句话告诉你朋友"我在为什么而努力"，你会说：',
      options: [
        { value: 1, text: 'A. "我也不知道，就是想把手头工作做好"' },
        { value: 2, text: 'B. "大概想升职加薪吧，但更多是觉得应该这样做"' },
        { value: 3, text: 'C. 能说出一段话，只是部分目标是你真正认同的' },
        { value: 4, text: 'D. 能脱口而出，而且对方听完会觉得"你真的想清楚了"' }
      ]
    },
    {
      dim: 1,
      text: '如果明天醒来你突然有了 1000 万，不需要再为钱工作，你会做什么？',
      options: [
        { value: 1, text: 'A. 完全迷茫，因为现在做的事全是生活所迫' },
        { value: 2, text: 'B. 会做一些完全不同的事，跟现在的工作没什么关系' },
        { value: 3, text: 'C. 还会做类似方向的事，只是节奏和自由度不一样' },
        { value: 4, text: 'D. 几乎不变，现在做的就是我想做的，只是会更大胆' }
      ]
    },

    // —— 维度三：成长复利值 (dim=2, idx 16-23) ——
    {
      dim: 2,
      text: '有人问你"相比一年前，你最大的变化是什么"，你会：',
      options: [
        { value: 1, text: 'A. 想半天，觉得自己好像没什么变化，除了更累了' },
        { value: 2, text: 'B. 能说出一些新技能，但说不上这些技能值钱了多少' },
        { value: 3, text: 'C. 可以清楚说出成长，只是有些成长的节奏还不够快' },
        { value: 4, text: 'D. 能列出具体的能力提升和市场价值变化，对自己的进步有数' }
      ]
    },
    {
      dim: 2,
      text: '关于你最近三个月学的东西，下面哪个最接近你的状态：',
      options: [
        { value: 1, text: 'A. 基本没学什么新的，都在重复之前的事' },
        { value: 2, text: 'B. 学了些零散的东西，但说不上来对工作有多大用' },
        { value: 3, text: 'C. 有一些系统性的学习，能感觉到自己在变强' },
        { value: 4, text: 'D. 学的东西直接提升了我的产出质量和效率，价值感很强' }
      ]
    },
    {
      dim: 2,
      text: '如果突然被裁员，你觉得找到同等或更好工作的信心有多高：',
      options: [
        { value: 1, text: 'A. 很低，感觉自己的技能没有特别稀缺的' },
        { value: 2, text: 'B. 说不好，可能要看运气和行情' },
        { value: 3, text: 'C. 有一定信心，我积累的东西在市场上是有价值的' },
        { value: 4, text: 'D. 非常有信心，甚至觉得被裁反而是个换更好平台的契机' }
      ]
    },
    {
      dim: 2,
      text: '你和一个比自己强的人聊完天后，通常是什么感觉？',
      options: [
        { value: 1, text: 'A. 很有压力，觉得差距太大，有点绝望' },
        { value: 2, text: 'B. 羡慕，但不知道从哪追起' },
        { value: 3, text: 'C. 被激励到了，大概知道自己的短板在哪' },
        { value: 4, text: 'D. 兴奋，找到新对标，已经在想怎么学习他的路径' }
      ]
    },
    {
      dim: 2,
      text: '你最近一次有"原来还可以这样做"的顿悟是什么时候：',
      options: [
        { value: 1, text: 'A. 想不起来了，好像很久没有这种感觉了' },
        { value: 2, text: 'B. 偶尔有，但大多是小的技巧，不是认知层面的突破' },
        { value: 3, text: 'C. 近期有过一两次，确实刷新了我对某个问题的理解' },
        { value: 4, text: 'D. 经常有，我在刻意把自己放在能产生这种时刻的环境里' }
      ]
    },
    {
      dim: 2,
      text: '你的薪资或收入增长，和你觉得自己变强了的关系是：',
      options: [
        { value: 1, text: 'A. 基本没怎么涨，能力好像也没怎么涨' },
        { value: 2, text: 'B. 涨了一点，但不太确定是因为能力还是因为呆得久了' },
        { value: 3, text: 'C. 涨了，而且能看到哪些能力提升支撑了涨薪' },
        { value: 4, text: 'D. 稳步增长，每次涨薪背后都有明确的、可量化的能力跃迁' }
      ]
    },
    {
      dim: 2,
      text: '你最近一次主动挑战一件"超出舒适区"的事是什么时候：',
      options: [
        { value: 1, text: 'A. 很久了，我现在做的都是已经会的东西' },
        { value: 2, text: 'B. 偶尔会冒出这个念头，但真正行动的时候很少' },
        { value: 3, text: 'C. 近期有过，虽然紧张但做完后觉得成长很大' },
        { value: 4, text: 'D. 我有意保持每月至少一次"让自己不舒服"的挑战' }
      ]
    },
    {
      dim: 2,
      text: '你觉得现在每天做的事情，放在两年后的简历上，会是什么分量：',
      options: [
        { value: 1, text: 'A. 不知道，也许还是写一样的描述吧' },
        { value: 2, text: 'B. 有些事有用，但感觉大部分是"维护"' },
        { value: 3, text: 'C. 有 2-3 件事很有故事性，是可以拿出来面试讲的' },
        { value: 4, text: 'D. 每一项都在积累我的核心壁垒，两年后我的offer会因此增值' }
      ]
    },

    // —— 维度四：自我坦诚值 (dim=3, idx 24-31) ——
    {
      dim: 3,
      text: '你跟自己说"等我准备好了就开始"，这件事你"准备"了多久？',
      options: [
        { value: 1, text: 'A. 已经拖了好几个月甚至更久，每次想起来都有点心虚' },
        { value: 2, text: 'B. 一直在准备，但真的有在推进，只是比预期慢' },
        { value: 3, text: 'C. 确实在准备，而且准备本身是有价值的，不是纯拖延' },
        { value: 4, text: 'D. 我知道准备是逃避的另一种说法，所以我倾向于先做了再说' }
      ]
    },
    {
      dim: 3,
      text: '当别人问起那件你一直没推进的事，你通常怎么回应：',
      options: [
        { value: 1, text: 'A. "最近太忙了"——但心里知道这个借口用了太多次' },
        { value: 2, text: 'B. 会说遇到了一些阻碍，有的真实有的夸大' },
        { value: 3, text: 'C. 承认暂停了，但会说出后续的推进计划' },
        { value: 4, text: 'D. 直接说实话，没推进就是没推进，不需要找理由' }
      ]
    },
    {
      dim: 3,
      text: '你感到焦虑的第一反应通常是：',
      options: [
        { value: 1, text: 'A. 刷手机——短视频、社交媒体，刷到忘了自己在焦虑什么' },
        { value: 2, text: 'B. 找一些不那么重要的事做，让自己忙起来就不想了' },
        { value: 3, text: 'C. 会想清楚焦虑的来源，但很多时候想了也还是放着' },
        { value: 4, text: 'D. 直面焦虑，分解它，然后开始解决最核心的那个问题' }
      ]
    },
    {
      dim: 3,
      text: '你跟朋友描述了你的近况后，朋友说"听起来好像不是这样"，你会：',
      options: [
        { value: 1, text: 'A. 有点不高兴，但回去后心里不太舒服，隐隐觉得他说得对' },
        { value: 2, text: 'B. 先辩解两句，然后会反思是不是自己确实美化了一些东西' },
        { value: 3, text: 'C. 会认真地想他说的有没有道理，承认自己可能不够客观' },
        { value: 4, text: 'D. 感谢他戳穿我，正好借这个机会直面那些我一直在绕开的事' }
      ]
    },
    {
      dim: 3,
      text: '关于"复盘"这件事，你最近一次认真复盘自己的工作和成长，是：',
      options: [
        { value: 1, text: 'A. 好像从来没有过，或者说有意无意在回避' },
        { value: 2, text: 'B. 偶尔想过，但每次坐下来复盘心里就很乱，做不下去' },
        { value: 3, text: 'C. 会阶段性复盘，但有些核心问题还是会绕开' },
        { value: 4, text: 'D. 定期复盘，而且强迫自己面对那些最不舒服的部分' }
      ]
    },
    {
      dim: 3,
      text: '你对别人说"我在积累"，但夜深人静扪心自问：',
      options: [
        { value: 1, text: 'A. 其实那些积累好像真的换不来什么实际价值' },
        { value: 2, text: 'B. 有些积累是真的，但有些只是在给自己找"有事做"的理由' },
        { value: 3, text: 'C. 大部分积累是有价值的，但效率确实没自己说的那么高' },
        { value: 4, text: 'D. 知道自己在积累什么、积累到什么程度、什么时候能兑现' }
      ]
    },
    {
      dim: 3,
      text: '你在社交媒体上分享工作状态（加班、学习、项目），分享的时候：',
      options: [
        { value: 1, text: 'A. 分享时的满足感比干活本身强得多，这是最诚实的答案' },
        { value: 2, text: 'B. 偶尔觉得自己在"表演努力"，但也确实有在做' },
        { value: 3, text: 'C. 分享是真的有阶段性成果才分享，不为了展示而展示' },
        { value: 4, text: 'D. 几乎不分享，努力是给自己的，不需要别人看见' }
      ]
    },
    {
      dim: 3,
      text: '最后一个问题。完全诚实地面对自己——这个测试里的题目，你有几道在回答的时候，刻意避开了最符合自己的那个选项？',
      options: [
        { value: 1, text: 'A. 好几道，有些问题太戳了，不太想承认' },
        { value: 2, text: 'B. 有大概两三道，选的时候犹豫了一下，最终选了更体面的那个' },
        { value: 3, text: 'C. 我尽量诚实了，但确实有那么一两个瞬间有美化自己的冲动' },
        { value: 4, text: 'D. 从头到尾都选了自己真实的状态，包括那些不怎么光彩的' }
      ]
    }
  ];

  /* =============================================
     结果数据
     ============================================= */

  const results = {
    cheetah: {
      animal: '猎豹',
      tagline: '目标清晰，每一步都算数。',
      overall: '你的执行效能、方向清晰、成长复利和自我坦诚四个维度的分数都很高。你不是在用忙碌欺骗自己——你真的在积累，而且你知道自己在往哪走。这种状态在职场人中并不常见。你不是没有困惑过，但你选择了直面问题、持续行动。请保护好这个状态，它是你最稀缺的资产。',
      details: [
        { dim: 0, text: '你的精力投向了正确的地方，行动和成果之间有清晰的因果链。你很少"看起来忙"，你是真的在推进重要的事。' },
        { dim: 1, text: '你清楚地知道自己为什么做、为谁做、做到什么程度算成功。方向感让你少走了很多弯路。' },
        { dim: 2, text: '你今天做的事，会在未来产生叠加回报。你的能力曲线正在向上走，而不是趋于平坦。' },
        { dim: 3, text: '你对自己足够坦诚。你敢于面对那些不舒服的真相，这是持续成长的底层能力。' }
      ],
      advice: [
        '保持现在的节奏，同时定期做一次"方向校准"——每季度问自己：我还在对的路上吗？',
        '把你的经验和思考分享出来，帮助身边的人。教是最好的学，也是最快建立个人品牌的方式。',
        '给自己一个更大的目标。你已经证明了你能把小事做好，现在该挑战更难的事了。'
      ]
    },
    hamster: {
      animal: '仓鼠',
      tagline: '跑得很快，但一直在轮子里。',
      overall: '你的执行效能值偏低——你的行动和产出之间出现了断档。你很忙，但忙的事情没有产生真正的价值。这不怪你——很多职场人的忙碌是被结构性的低效推着走的。你需要的不是更努力，而是停下来重新审视：你跑的方向对不对。好消息是，你已经意识到这个问题了，这是改变的第一步。',
      details: [
        { dim: 0, text: '这是你的核心问题。你的忙碌和产出之间出现了断裂。你正在消耗自己，却没有兑换成等价的成长。' },
        { dim: 1, text: '你可能对自己要去的方向不够清晰，或者方向是别人给你定的，不是你自己选的。这让你在做"对的事"和"做的事"之间产生了裂缝。' },
        { dim: 2, text: '你的成长曲线可能正在变平。做得多不等于积累得多，关键是你做的事能不能"长出利息"。' },
        { dim: 3, text: '你可能隐约感觉到不对了，但还没完全正视它。承认"我现在的努力方向可能有问题"，不丢人。' }
      ],
      advice: [
        '本周拿出 1 小时，把你手上所有事分成两列："产生复利的事"和"纯消耗的事"。先砍掉消耗列里的一件。',
        '给自己的下一个季度定一个具体可衡量的能力目标，而不是工作量目标。比如"学会用 AI 工具提升 30% 效率"，而不是"做完 10 个需求"。',
        '找一个你信任的人，告诉他你真正担心的职业问题。说出来本身就是一种校准。'
      ]
    },
    owl: {
      animal: '猫头鹰',
      tagline: '什么都能看清，但天亮了还停在枝头。',
      overall: '你的方向清晰度不差，你看得清方向、知道该做什么。但你的成长复利值偏低——"知道"和"做到"之间的鸿沟正在悄悄扩大。你能分析自己的问题，能在脑子里把路径推演得很清楚，但落到行动上，往往差了最后一步。你不是能力不够，你是被"想太多"困住了。',
      details: [
        { dim: 0, text: '你的工作效率可能不低，但效率用在了"想"上而不是"做"上。当思考和准备成为推迟行动的借口时，它们就是另一种假装努力。' },
        { dim: 1, text: '这是你的优势。你比很多人更清楚自己的处境和选择。但请注意：清楚不带来改变，行动才带来改变。' },
        { dim: 2, text: '这是你的警报。想得再多，如果没有转化为实际产出和可积累的成果，你的成长复利就是零。' },
        { dim: 3, text: '你可能已经在心里承认了"我就是行动力不够"，但还没真的逼自己跨出那一步。' }
      ],
      advice: [
        '拿出一件你想了很久但没做的事，把第一步切到小到不可失败的程度——小到你觉得"这有什么难的"。',
        '给自己设一个硬 deadline，并且告诉至少一个人。公开承诺的约束力，比你对自己的许诺强得多。',
        '"想"的时间设上限。每次决策前给自己 30 分钟的思考窗口，时间到了必须选一个方向开始做。'
      ]
    },
    ostrich: {
      animal: '鸵鸟',
      tagline: '有些事，你选择把头埋进沙子。',
      overall: '你的自我坦诚值是你四个维度中最低的。这不是一个让人舒服的答案，但它足够重要——因为这是所有改变的起点。你可能正在用忙碌、拖延、刷手机来回避某些你不想面对的问题。这种行为本身不可耻，它是人的本能保护机制。但如果持续下去，你回避的东西不会消失，只会积累成更大的代价。好消息是，这份测试本身就是你选择面对的第一步。',
      details: [
        { dim: 0, text: '你可能很忙，但那种忙更像是用来转移注意力的。"忙起来就不用想了"是最常见的回避策略。' },
        { dim: 1, text: '你可能不是不知道自己在回避什么。恰恰相反，你很可能心里很清楚。你只是还没准备好去处理它。' },
        { dim: 2, text: '回避让你失去了积累的机会。那些你不敢碰的问题，往往藏着最大的成长空间。' },
        { dim: 3, text: '这是你当前最需要关注的事。对自己说真话，比对外人说真话难得多。但只有对自己诚实，你才能真正开始解决问题。' }
      ],
      advice: [
        '找一个安静的时间，拿出纸和笔，写下"我一直在回避的那件事是：______"。不需要给别人看，写给你自己。',
        '评估一下：如果继续回避这件事，一年后的代价是什么？如果今天就面对它，最坏的结果是什么？你会发现，最坏的结果往往比你想象的轻。',
        '不要逼自己立刻解决它。先承认它，然后找一个人聊聊——可以是朋友、同事、或者一个你信任的人。说出来，就是疗愈的开始。'
      ]
    }
  };

  /* =============================================
     SVG 动物 — 写实线条风格
     ============================================= */

  const animalSvgs = {
    // 猎豹 — 奔跑侧影，线条写实
    cheetah: '<svg viewBox="0 0 280 160" width="280" height="160">'
      // 尾巴 — 长弧线，尾端微翘
      + '<path d="M235,98 C250,88 265,82 272,78" fill="none" stroke="#a78bfa" stroke-width="2.4" stroke-linecap="round"/>'
      + '<path d="M272,78 C274,74 273,70 270,68" fill="none" stroke="#a78bfa" stroke-width="2" stroke-linecap="round"/>'
      // 后腿（远侧）
      + '<path d="M198,102 C200,120 198,136 195,148" fill="none" stroke="#a78bfa" stroke-width="2" stroke-linecap="round" opacity="0.5"/>'
      + '<path d="M195,148 C193,154 190,155 186,155" fill="none" stroke="#a78bfa" stroke-width="1.8" stroke-linecap="round" opacity="0.5"/>'
      // 前腿（远侧）
      + '<path d="M92,108 C90,128 92,142 94,150" fill="none" stroke="#a78bfa" stroke-width="2" stroke-linecap="round" opacity="0.5"/>'
      + '<path d="M94,150 C96,155 100,156 102,156" fill="none" stroke="#a78bfa" stroke-width="1.8" stroke-linecap="round" opacity="0.5"/>'
      // 身体 — 流线型躯干
      + '<path d="M60,95 C70,75 95,60 130,56 C160,52 195,65 220,82 C230,88 238,96 240,105" fill="none" stroke="#a78bfa" stroke-width="2.8" stroke-linecap="round"/>'
      + '<path d="M60,95 C58,100 56,108 55,112 C58,108 65,100 78,94" fill="none" stroke="#a78bfa" stroke-width="1.5" stroke-linecap="round"/>'
      // 后腿（近侧）
      + '<path d="M195,96 C210,110 212,130 208,146" fill="none" stroke="#a78bfa" stroke-width="2.6" stroke-linecap="round"/>'
      + '<path d="M208,146 C206,153 204,157 198,156" fill="none" stroke="#a78bfa" stroke-width="2" stroke-linecap="round"/>'
      + '<path d="M198,156 L194,157" fill="none" stroke="#a78bfa" stroke-width="1.5" stroke-linecap="round"/>'
      // 前腿（近侧）— 向前伸展的奔跑姿态
      + '<path d="M86,106 C82,120 78,136 80,150" fill="none" stroke="#a78bfa" stroke-width="2.6" stroke-linecap="round"/>'
      + '<path d="M80,150 C82,155 86,157 90,156" fill="none" stroke="#a78bfa" stroke-width="2" stroke-linecap="round"/>'
      + '<path d="M90,156 L96,157" fill="none" stroke="#a78bfa" stroke-width="1.5" stroke-linecap="round"/>'
      // 颈部
      + '<path d="M58,92 C50,78 45,62 42,48" fill="none" stroke="#a78bfa" stroke-width="2.6" stroke-linecap="round"/>'
      // 头部
      + '<path d="M42,48 C32,42 22,38 18,42 C14,46 16,55 22,60 C28,64 38,62 44,56" fill="none" stroke="#a78bfa" stroke-width="2.4" stroke-linecap="round"/>'
      + '<path d="M22,60 C24,68 30,72 38,70" fill="none" stroke="#a78bfa" stroke-width="2" stroke-linecap="round"/>'
      // 耳朵
      + '<path d="M18,42 C12,34 8,30 6,32" fill="none" stroke="#a78bfa" stroke-width="1.8" stroke-linecap="round"/>'
      + '<path d="M8,34 C6,36 8,40 10,42" fill="none" stroke="#a78bfa" stroke-width="1.2" stroke-linecap="round"/>'
      + '<path d="M28,40 C24,30 22,24 24,26" fill="none" stroke="#a78bfa" stroke-width="1.5" stroke-linecap="round"/>'
      // 眼睛
      + '<ellipse cx="28" cy="48" rx="3.5" ry="2.5" fill="#a78bfa"/>'
      + '<circle cx="30" cy="47" r="1" fill="#fff"/>'
      // 鼻子
      + '<ellipse cx="14" cy="46" rx="2.5" ry="2" fill="#a78bfa"/>'
      // 嘴巴
      + '<path d="M16,50 C18,54 22,56 28,55" fill="none" stroke="#a78bfa" stroke-width="1.2" stroke-linecap="round"/>'
      // 斑点 (猎豹特征)
      + '<circle cx="70" cy="82" r="1.5" fill="#a78bfa" opacity="0.6"/>'
      + '<circle cx="85" cy="78" r="1.2" fill="#a78bfa" opacity="0.6"/>'
      + '<circle cx="100" cy="74" r="1.8" fill="#a78bfa" opacity="0.6"/>'
      + '<circle cx="115" cy="70" r="1.3" fill="#a78bfa" opacity="0.6"/>'
      + '<circle cx="130" cy="72" r="1.5" fill="#a78bfa" opacity="0.6"/>'
      + '<circle cx="148" cy="75" r="1.2" fill="#a78bfa" opacity="0.6"/>'
      + '<circle cx="165" cy="78" r="1.6" fill="#a78bfa" opacity="0.6"/>'
      + '<circle cx="180" cy="82" r="1.3" fill="#a78bfa" opacity="0.6"/>'
      + '<circle cx="200" cy="88" r="1.5" fill="#a78bfa" opacity="0.6"/>'
      + '<circle cx="76" cy="90" r="1" fill="#a78bfa" opacity="0.6"/>'
      + '<circle cx="95" cy="86" r="1.4" fill="#a78bfa" opacity="0.6"/>'
      + '<circle cx="110" cy="80" r="1.1" fill="#a78bfa" opacity="0.6"/>'
      + '<circle cx="125" cy="82" r="1.5" fill="#a78bfa" opacity="0.6"/>'
      + '<circle cx="140" cy="84" r="1.2" fill="#a78bfa" opacity="0.6"/>'
      + '<circle cx="158" cy="86" r="1.4" fill="#a78bfa" opacity="0.6"/>'
      + '<circle cx="175" cy="90" r="1.1" fill="#a78bfa" opacity="0.6"/>'
      + '<circle cx="190" cy="92" r="1.3" fill="#a78bfa" opacity="0.6"/>'
      // 胡须
      + '<line x1="16" y1="50" x2="6" y2="48" stroke="#a78bfa" stroke-width="0.8" stroke-linecap="round"/>'
      + '<line x1="16" y1="52" x2="6" y2="54" stroke="#a78bfa" stroke-width="0.8" stroke-linecap="round"/>'
      + '</svg>',

    // 仓鼠 — 坐姿正面，圆润可爱但细节丰富
    hamster: '<svg viewBox="0 0 200 200" width="200" height="200">'
      // 身体
      + '<ellipse cx="100" cy="120" rx="58" ry="48" fill="none" stroke="#fbbf24" stroke-width="2.4" stroke-linecap="round"/>'
      // 肚皮弧线
      + '<path d="M65,130 C75,150 90,160 100,162 C110,160 125,150 135,130" fill="none" stroke="#fbbf24" stroke-width="1.2" stroke-linecap="round" opacity="0.5"/>'
      // 头部
      + '<ellipse cx="100" cy="72" rx="42" ry="38" fill="none" stroke="#fbbf24" stroke-width="2.4" stroke-linecap="round"/>'
      // 耳朵 (左)
      + '<ellipse cx="68" cy="44" rx="14" ry="10" fill="none" stroke="#fbbf24" stroke-width="1.8" stroke-linecap="round"/>'
      + '<ellipse cx="70" cy="44" rx="7" ry="5" fill="#f59e0b" opacity="0.3"/>'
      // 耳朵 (右)
      + '<ellipse cx="132" cy="44" rx="14" ry="10" fill="none" stroke="#fbbf24" stroke-width="1.8" stroke-linecap="round"/>'
      + '<ellipse cx="130" cy="44" rx="7" ry="5" fill="#f59e0b" opacity="0.3"/>'
      // 眼睛
      + '<circle cx="84" cy="66" r="5" fill="#f59e0b"/>'
      + '<circle cx="85" cy="65" r="2" fill="#fff"/>'
      + '<circle cx="116" cy="66" r="5" fill="#f59e0b"/>'
      + '<circle cx="115" cy="65" r="2" fill="#fff"/>'
      // 鼻子
      + '<ellipse cx="100" cy="78" rx="5" ry="3.5" fill="#f59e0b"/>'
      // 嘴巴 — Y字
      + '<path d="M100,81 C100,85 96,88 92,86" fill="none" stroke="#fbbf24" stroke-width="1.2" stroke-linecap="round"/>'
      + '<path d="M100,81 C100,85 104,88 108,86" fill="none" stroke="#fbbf24" stroke-width="1.2" stroke-linecap="round"/>'
      // 腮帮（仓鼠特征！）
      + '<ellipse cx="70" cy="82" rx="12" ry="8" fill="none" stroke="#fbbf24" stroke-width="1.2" stroke-linecap="round" stroke-dasharray="3,3"/>'
      + '<ellipse cx="130" cy="82" rx="12" ry="8" fill="none" stroke="#fbbf24" stroke-width="1.2" stroke-linecap="round" stroke-dasharray="3,3"/>'
      // 前爪 — 放在身前
      + '<path d="M74,108 C70,114 68,120 72,125 C76,128 84,126 88,120" fill="none" stroke="#fbbf24" stroke-width="2" stroke-linecap="round"/>'
      + '<path d="M126,108 C130,114 132,120 128,125 C124,128 116,126 112,120" fill="none" stroke="#fbbf24" stroke-width="2" stroke-linecap="round"/>'
      // 小手指
      + '<line x1="72" y1="122" x2="68" y2="125" stroke="#fbbf24" stroke-width="1" stroke-linecap="round"/>'
      + '<line x1="76" y1="124" x2="74" y2="128" stroke="#fbbf24" stroke-width="1" stroke-linecap="round"/>'
      + '<line x1="128" y1="122" x2="132" y2="125" stroke="#fbbf24" stroke-width="1" stroke-linecap="round"/>'
      + '<line x1="124" y1="124" x2="126" y2="128" stroke="#fbbf24" stroke-width="1" stroke-linecap="round"/>'
      // 后腿 (蹲着)
      + '<ellipse cx="72" cy="150" rx="16" ry="8" fill="none" stroke="#fbbf24" stroke-width="1.8" stroke-linecap="round"/>'
      + '<ellipse cx="128" cy="150" rx="16" ry="8" fill="none" stroke="#fbbf24" stroke-width="1.8" stroke-linecap="round"/>'
      // 脚趾
      + '<line x1="60" y1="153" x2="56" y2="156" stroke="#fbbf24" stroke-width="1.2" stroke-linecap="round"/>'
      + '<line x1="64" y1="155" x2="62" y2="158" stroke="#fbbf24" stroke-width="1.2" stroke-linecap="round"/>'
      + '<line x1="140" y1="153" x2="144" y2="156" stroke="#fbbf24" stroke-width="1.2" stroke-linecap="round"/>'
      + '<line x1="136" y1="155" x2="138" y2="158" stroke="#fbbf24" stroke-width="1.2" stroke-linecap="round"/>'
      // 尾巴 — 小绒球
      + '<circle cx="100" cy="168" r="6" fill="none" stroke="#fbbf24" stroke-width="1.5" stroke-linecap="round" stroke-dasharray="2,2"/>'
      // 胡须
      + '<line x1="84" y1="80" x2="64" y2="78" stroke="#fbbf24" stroke-width="0.7" stroke-linecap="round" opacity="0.5"/>'
      + '<line x1="84" y1="82" x2="64" y2="84" stroke="#fbbf24" stroke-width="0.7" stroke-linecap="round" opacity="0.5"/>'
      + '<line x1="116" y1="80" x2="136" y2="78" stroke="#fbbf24" stroke-width="0.7" stroke-linecap="round" opacity="0.5"/>'
      + '<line x1="116" y1="82" x2="136" y2="84" stroke="#fbbf24" stroke-width="0.7" stroke-linecap="round" opacity="0.5"/>'
      + '</svg>',

    // 猫头鹰 — 正面站立，圆目尖喙，翅膀舒展
    owl: '<svg viewBox="0 0 200 220" width="200" height="220">'
      // 眉羽（耳簇）
      + '<path d="M72,40 C66,24 58,14 52,18" fill="none" stroke="#34d399" stroke-width="2.2" stroke-linecap="round"/>'
      + '<path d="M128,40 C134,24 142,14 148,18" fill="none" stroke="#34d399" stroke-width="2.2" stroke-linecap="round"/>'
      + '<path d="M92,38 C90,28 86,22 84,24" fill="none" stroke="#34d399" stroke-width="1.8" stroke-linecap="round"/>'
      + '<path d="M108,38 C110,28 114,22 116,24" fill="none" stroke="#34d399" stroke-width="1.8" stroke-linecap="round"/>'
      // 头部
      + '<ellipse cx="100" cy="72" rx="48" ry="44" fill="none" stroke="#34d399" stroke-width="2.4" stroke-linecap="round"/>'
      // 面盘（猫头鹰特有）
      + '<path d="M58,60 C60,42 74,32 88,30" fill="none" stroke="#34d399" stroke-width="1.5" stroke-linecap="round" opacity="0.6"/>'
      + '<path d="M142,60 C140,42 126,32 112,30" fill="none" stroke="#34d399" stroke-width="1.5" stroke-linecap="round" opacity="0.6"/>'
      + '<path d="M88,30 C82,36 78,48 80,62" fill="none" stroke="#34d399" stroke-width="1.2" stroke-linecap="round" opacity="0.4"/>'
      + '<path d="M112,30 C118,36 122,48 120,62" fill="none" stroke="#34d399" stroke-width="1.2" stroke-linecap="round" opacity="0.4"/>'
      // 眼睛 (大圆 + 瞳孔)
      + '<circle cx="78" cy="68" r="14" fill="none" stroke="#34d399" stroke-width="2"/>'
      + '<circle cx="78" cy="68" r="9" fill="none" stroke="#34d399" stroke-width="1.2"/>'
      + '<circle cx="78" cy="68" r="5" fill="#10b981"/>'
      + '<circle cx="80" cy="66" r="1.5" fill="#fff"/>'
      + '<circle cx="122" cy="68" r="14" fill="none" stroke="#34d399" stroke-width="2"/>'
      + '<circle cx="122" cy="68" r="9" fill="none" stroke="#34d399" stroke-width="1.2"/>'
      + '<circle cx="122" cy="68" r="5" fill="#10b981"/>'
      + '<circle cx="124" cy="66" r="1.5" fill="#fff"/>'
      // 喙
      + '<path d="M96,82 L100,92 L104,82" fill="none" stroke="#34d399" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>'
      + '<line x1="100" y1="82" x2="100" y2="76" stroke="#34d399" stroke-width="1" stroke-linecap="round"/>'
      // 身体
      + '<ellipse cx="100" cy="140" rx="60" ry="55" fill="none" stroke="#34d399" stroke-width="2.4" stroke-linecap="round"/>'
      // 胸羽纹路
      + '<path d="M70,120 C80,128 90,130 100,130 C110,130 120,128 130,120" fill="none" stroke="#34d399" stroke-width="1.2" stroke-linecap="round" opacity="0.5"/>'
      + '<path d="M65,135 C78,142 90,144 100,144 C110,144 122,142 135,135" fill="none" stroke="#34d399" stroke-width="1.2" stroke-linecap="round" opacity="0.5"/>'
      + '<path d="M68,150 C80,156 92,158 100,158 C108,158 120,156 132,150" fill="none" stroke="#34d399" stroke-width="1" stroke-linecap="round" opacity="0.4"/>'
      // 翅膀 (左)
      + '<path d="M42,110 C38,130 36,150 40,170 C44,185 50,190 55,192" fill="none" stroke="#34d399" stroke-width="2" stroke-linecap="round"/>'
      + '<path d="M42,110 C48,115 56,118 62,120" fill="none" stroke="#34d399" stroke-width="1.5" stroke-linecap="round"/>'
      + '<path d="M42,130 C48,134 54,136 60,136" fill="none" stroke="#34d399" stroke-width="1.2" stroke-linecap="round" opacity="0.6"/>'
      + '<path d="M40,148 C46,152 52,154 58,154" fill="none" stroke="#34d399" stroke-width="1.2" stroke-linecap="round" opacity="0.6"/>'
      // 翅膀 (右)
      + '<path d="M158,110 C162,130 164,150 160,170 C156,185 150,190 145,192" fill="none" stroke="#34d399" stroke-width="2" stroke-linecap="round"/>'
      + '<path d="M158,110 C152,115 144,118 138,120" fill="none" stroke="#34d399" stroke-width="1.5" stroke-linecap="round"/>'
      + '<path d="M158,130 C152,134 146,136 140,136" fill="none" stroke="#34d399" stroke-width="1.2" stroke-linecap="round" opacity="0.6"/>'
      + '<path d="M160,148 C154,152 148,154 142,154" fill="none" stroke="#34d399" stroke-width="1.2" stroke-linecap="round" opacity="0.6"/>'
      // 爪子
      + '<path d="M84,193 L78,204 M84,193 L84,204 M84,193 L90,204" fill="none" stroke="#34d399" stroke-width="1.5" stroke-linecap="round"/>'
      + '<path d="M116,193 L110,204 M116,193 L116,204 M116,193 L122,204" fill="none" stroke="#34d399" stroke-width="1.5" stroke-linecap="round"/>'
      // 尾羽
      + '<path d="M90,188 C88,196 84,202 80,205" fill="none" stroke="#34d399" stroke-width="1.5" stroke-linecap="round"/>'
      + '<path d="M100,190 C100,198 98,204 96,208" fill="none" stroke="#34d399" stroke-width="1.5" stroke-linecap="round"/>'
      + '<path d="M110,188 C112,196 116,202 120,205" fill="none" stroke="#34d399" stroke-width="1.5" stroke-linecap="round"/>'
      + '</svg>',

    // 鸵鸟 — 侧影，高个子，长颈长腿，写实轮廓
    ostrich: '<svg viewBox="0 0 180 260" width="180" height="260">'
      // 尾部羽毛
      + '<path d="M130,92 C140,80 148,72 152,74" fill="none" stroke="#f87171" stroke-width="1.5" stroke-linecap="round"/>'
      + '<path d="M130,96 C142,88 150,84 154,86" fill="none" stroke="#f87171" stroke-width="1.3" stroke-linecap="round"/>'
      + '<path d="M128,100 C138,96 146,94 150,96" fill="none" stroke="#f87171" stroke-width="1.2" stroke-linecap="round"/>'
      // 身体 — 椭圆卵形
      + '<ellipse cx="100" cy="105" rx="42" ry="32" fill="none" stroke="#f87171" stroke-width="2.4" stroke-linecap="round"/>'
      // 身体纹理
      + '<path d="M72,95 C80,90 90,88 100,88 C110,88 118,90 126,95" fill="none" stroke="#f87171" stroke-width="1" stroke-linecap="round" opacity="0.4" stroke-dasharray="4,4"/>'
      // 翅膀 (折叠侧边)
      + '<path d="M60,100 C52,108 50,120 54,130 C56,135 60,138 64,138" fill="none" stroke="#f87171" stroke-width="2" stroke-linecap="round"/>'
      + '<path d="M54,130 C60,130 66,128 70,124" fill="none" stroke="#f87171" stroke-width="1.2" stroke-linecap="round" opacity="0.5"/>'
      // 长颈
      + '<path d="M82,78 C78,60 74,42 72,28" fill="none" stroke="#f87171" stroke-width="2.6" stroke-linecap="round"/>'
      // 颈背曲线
      + '<path d="M82,78 C88,60 88,42 86,28" fill="none" stroke="#f87171" stroke-width="1.2" stroke-linecap="round" opacity="0.5"/>'
      // 头部
      + '<ellipse cx="72" cy="24" rx="14" ry="11" fill="none" stroke="#f87171" stroke-width="2" stroke-linecap="round"/>'
      // 头顶羽毛
      + '<path d="M78,16 C80,10 82,6 84,4" fill="none" stroke="#f87171" stroke-width="1.2" stroke-linecap="round"/>'
      + '<path d="M76,14 C77,8 78,4 80,2" fill="none" stroke="#f87171" stroke-width="1" stroke-linecap="round"/>'
      // 眼睛
      + '<circle cx="66" cy="22" r="3" fill="#ef4444"/>'
      + '<circle cx="67" cy="21" r="1" fill="#fff"/>'
      // 喙 — 扁平三角形
      + '<path d="M58,24 L48,26 L58,28" fill="none" stroke="#f87171" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>'
      + '<line x1="52" y1="26" x2="56" y2="26" stroke="#f87171" stroke-width="0.8" stroke-linecap="round"/>'
      // 腿 (左) — 长而粗，膝盖关节明显
      + '<path d="M88,134 C90,150 92,170 90,190" fill="none" stroke="#f87171" stroke-width="2.8" stroke-linecap="round"/>'
      + '<circle cx="91" cy="170" r="3" fill="#f87171"/>'
      // 小腿 (左)
      + '<path d="M90,190 C88,200 86,210 84,218" fill="none" stroke="#f87171" stroke-width="2.4" stroke-linecap="round"/>'
      // 脚 (左)
      + '<path d="M84,218 C80,222 72,222 66,220" fill="none" stroke="#f87171" stroke-width="2" stroke-linecap="round"/>'
      + '<line x1="66" y1="220" x2="60" y2="222" stroke="#f87171" stroke-width="1.4" stroke-linecap="round"/>'
      + '<line x1="70" y1="220" x2="68" y2="224" stroke="#f87171" stroke-width="1.4" stroke-linecap="round"/>'
      // 腿 (右)
      + '<path d="M106,132 C110,148 112,168 110,188" fill="none" stroke="#f87171" stroke-width="2.6" stroke-linecap="round" opacity="0.7"/>'
      + '<circle cx="111" cy="168" r="2.5" fill="#f87171" opacity="0.7"/>'
      + '<path d="M110,188 C108,198 106,206 104,214" fill="none" stroke="#f87171" stroke-width="2.2" stroke-linecap="round" opacity="0.7"/>'
      + '<path d="M104,214 C100,218 92,218 86,216" fill="none" stroke="#f87171" stroke-width="1.8" stroke-linecap="round" opacity="0.7"/>'
      + '<line x1="86" y1="216" x2="80" y2="218" stroke="#f87171" stroke-width="1.2" stroke-linecap="round" opacity="0.7"/>'
      + '</svg>'
  };

  /* =============================================
     页面导航（带弹性动画）
     ============================================= */

  function showPage(pageName) {
    ['home', 'test', 'result'].forEach(function (name) {
      var el = $('page-' + name);
      if (name === pageName) {
        el.style.display = 'block';
        requestAnimationFrame(function () {
          el.style.opacity = '1';
          el.style.transform = 'translateY(0)';
        });
      } else {
        el.style.display = 'none';
        el.style.opacity = '0';
        el.style.transform = 'translateY(10px)';
      }
    });

    if (pageName === 'home') {
      window.scrollTo(0, 0);
    }
    if (pageName === 'result') {
      window.scrollTo(0, 0);
    }
  }

  /* =============================================
     答题逻辑
     ============================================= */

  function startTest() {
    currentQuestion = 0;
    answers = {};
    scores = { energy: 0, strategy: 0, growth: 0, honesty: 0 };
    transitionTimer = null;
    isTransitioning = false;
    showPage('test');
    renderQuestion();
  }

  function renderQuestion() {
    if (currentQuestion >= TOTAL_QUESTIONS) {
      showResult();
      return;
    }

    var q = questions[currentQuestion];
    var card = $('question-card');
    var qNum = $('question-num');
    qNum.textContent = (currentQuestion + 1 < 10 ? '0' : '') + (currentQuestion + 1);
    $('question-text').textContent = q.text;

    var list = $('options-list');
    list.innerHTML = '';
    q.options.forEach(function (opt) {
      var cardEl = document.createElement('div');
      cardEl.className = 'option-card';
      if (answers[currentQuestion] === opt.value) {
        cardEl.classList.add('selected');
      }
      cardEl.textContent = opt.text;
      cardEl.addEventListener('click', function () {
        selectOption(opt.value, cardEl);
      });
      list.appendChild(cardEl);
    });

    updateProgress();
    updateBackButton();

    card.classList.remove('fade-out');
    requestAnimationFrame(function () {
      card.style.opacity = '1';
      card.style.transform = 'translateY(0) scale(1)';
    });
  }

  function selectOption(value, clickedEl) {
    // 防止动画过渡期间的重复点击导致 currentQuestion 连跳
    if (isTransitioning) return;

    // 如果本题已答过（回退重选），先减去旧分值
    if (answers[currentQuestion] !== undefined) {
      var oldQ = questions[currentQuestion];
      var oldDimKey = DIMENSIONS[oldQ.dim];
      scores[oldDimKey] -= answers[currentQuestion];
    }

    answers[currentQuestion] = value;
    var q = questions[currentQuestion];
    var dimKey = DIMENSIONS[q.dim];
    scores[dimKey] += value;

    var allCards = document.querySelectorAll('.option-card');
    allCards.forEach(function (c) { c.classList.remove('selected'); });
    if (clickedEl) {
      clickedEl.classList.add('selected');
    }

    // 清除上一次未触发的定时器，防止连跳
    if (transitionTimer) {
      clearTimeout(transitionTimer);
      transitionTimer = null;
    }

    isTransitioning = true;
    var card = $('question-card');

    setTimeout(function () {
      card.classList.add('fade-out');
    }, 150);

    transitionTimer = setTimeout(function () {
      currentQuestion++;
      isTransitioning = false;
      transitionTimer = null;
      renderQuestion();
    }, 450);
  }

  function goBack() {
    if (currentQuestion <= 0 || isTransitioning) return;

    // 清除进行中的过渡动画定时器
    if (transitionTimer) {
      clearTimeout(transitionTimer);
      transitionTimer = null;
    }

    var prevQIdx = currentQuestion - 1;
    var prevAns = answers[prevQIdx];

    // 防御：只有上一题确实答过才减分，避免 NaN
    if (prevAns !== undefined && prevAns !== null) {
      var prevDim = questions[prevQIdx].dim;
      var prevDimKey = DIMENSIONS[prevDim];
      scores[prevDimKey] -= prevAns;
    }

    delete answers[prevQIdx];

    currentQuestion--;
    renderQuestion();
  }

  /* =============================================
     进度条
     ============================================= */

  function updateProgress() {
    var pct = currentQuestion / TOTAL_QUESTIONS * 100;
    $('progress-fill').style.width = pct + '%';
    $('progress-num').textContent = (currentQuestion + 1) + '/' + TOTAL_QUESTIONS;
  }

  function updateBackButton() {
    var btn = $('btn-back');
    if (currentQuestion <= 0) {
      btn.style.opacity = '0.3';
      btn.style.pointerEvents = 'none';
    } else {
      btn.style.opacity = '1';
      btn.style.pointerEvents = 'auto';
    }
  }

  /* =============================================
     计分算法 — 阈值过滤型（适配 1-4 分制）
     ============================================= */

  function calculateResult() {
    // 用原始分（每维 1-4分×8题 = 8-32）来判断
    var rawScores = DIMENSIONS.map(function (d) {
      return scores[d] || 0;
    });

    // 归一化到 0-10 用于展示: (raw - 8) / (32 - 8) * 10
    var normalizedMap = {};
    DIMENSIONS.forEach(function (d, i) {
      var raw = rawScores[i];
      normalizedMap[d] = Math.max(0, Math.min(10, Math.round((raw - 8) / 24 * 10)));
    });

    // 四维原始分全部 >= 28（满分32约88%）→ 猎豹（稀有型，极严格）
    var allHigh = rawScores.every(function (s) { return s >= 28; });

    if (allHigh) {
      return { type: 'cheetah', scores: normalizedMap, rawScores: rawScores };
    }

    // 否则，找最低的维度
    // 如果多个维度并列最低 → 按优先级 return: 执行效能 > 方向清晰 > 成长复利 > 自我坦诚
    // 即仓鼠 > 猫头鹰 > 猫头鹰 > 鸵鸟
    var minDim = 0;
    var minScore = rawScores[0];
    for (var i = 1; i < rawScores.length; i++) {
      if (rawScores[i] < minScore) {
        minScore = rawScores[i];
        minDim = i;
      }
    }

    // 维度 → 动物映射: 执行效能最低→仓鼠 / 方向清晰最低→猫头鹰 / 成长复利最低→猫头鹰 / 自我坦诚最低→鸵鸟
    var typeMap = { 0: 'hamster', 1: 'owl', 2: 'owl', 3: 'ostrich' };

    return { type: typeMap[minDim], scores: normalizedMap, rawScores: rawScores };
  }

  /* =============================================
     结果展示
     ============================================= */

  function showResult() {
    showPage('result');

    var r = calculateResult();
    var resultData = results[r.type];

    $('animal-svg').innerHTML = animalSvgs[r.type];
    $('animal-title').textContent = '你是「' + resultData.animal + '型」';
    $('animal-tagline').textContent = resultData.tagline;

    renderScoreBars(r.scores, r.rawScores);
    $('insight-overall').textContent = resultData.overall;
    renderDetailAnalysis(resultData.details);
    renderAdvice(resultData.advice);
  }

  function renderScoreBars(normalizedScores, rawScores) {
    var list = $('score-list');
    list.innerHTML = '';

    DIMENSIONS.forEach(function (d, i) {
      // 百分比：原始分 / 满分(32) * 100，夹在 0-100
      var raw = rawScores[i];
      var pct = Math.max(0, Math.min(100, Math.round(raw / 32 * 100)));
      var displayScore = normalizedScores[d]; // 0-10
      var level = displayScore >= 7 ? 'high' : displayScore >= 4 ? 'mid' : 'low';

      var row = document.createElement('div');
      row.className = 'score-row';
      row.innerHTML =
        '<span class="score-label">' + DIM_LABELS[i] + '</span>' +
        '<div class="score-bar-bg"><div class="score-bar-fill ' + level + '" style="width:' + pct + '%"></div></div>' +
        '<span class="score-value">' + displayScore + '<small>/10</small></span>';
      list.appendChild(row);
    });
  }

  function renderDetailAnalysis(details) {
    var container = $('insight-detail');
    container.innerHTML = '';

    var colors = ['#a78bfa', '#60a5fa', '#34d399', '#f87171'];

    details.forEach(function (d, i) {
      var block = document.createElement('div');
      block.className = 'detail-block';
      block.style.borderColor = colors[i];
      block.innerHTML =
        '<div class="detail-label" style="color:' + colors[i] + '">' + DIM_LABELS[i] + '</div>' +
        '<div class="detail-text">' + d.text + '</div>';
      container.appendChild(block);
    });
  }

  function renderAdvice(adviceList) {
    var ol = $('advice-list');
    ol.innerHTML = '';
    adviceList.forEach(function (text) {
      var li = document.createElement('li');
      li.textContent = text;
      ol.appendChild(li);
    });
  }

  /* =============================================
     事件绑定
     ============================================= */

  document.addEventListener('DOMContentLoaded', function () {
    $('btn-start').addEventListener('click', startTest);
    $('btn-back').addEventListener('click', goBack);
    $('btn-retry').addEventListener('click', startTest);
  });

  /* =============================================
     初始化
     ============================================= */

  showPage('home');

})();
