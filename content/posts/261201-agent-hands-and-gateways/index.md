---
title: "先跑通，再修路：让 Agent 替你操控电脑、浏览器和老系统"
date: 2026-12-01
draft: true
tags: ["AI", "Agent", "Browser Use", "Computer Use", "RPA", "工程实践"]
description: "屏幕上看得见的数据，在自己有权限的范围里，通常都有路可走。先给 Agent 配齐操控浏览器、电脑和手机的手，把业务跑通；再看日志，把踩得最狠的野路修成大道。"
---

> 这篇的底稿是一段 62 分钟的语音分享。依然延续这个系列的传统——**作为人类，你只需要读懂思路、逻辑与边界；具体的执行细节，把文章丢给你的 Agent 就行。**

## 引子：先跑通，再修路

上一篇[《众人拾柴火焰高》](../261023-agent-into-enterprise/)聊企业上 Agent，留了个尾巴：公司里那些老系统，不管有没有接口，先让人把野路踩出来，公司再把路修平。

这篇接着聊：**这条路具体怎么踩，又怎么修？**

先说一个我一直信的道理：**屏幕上看得见的数据，就有办法拿到；人能点的操作，Agent 就能做。** 把 Agent 当成一个新来的实习生来看就行——人能看、人能点的活，它大多都能接（前提当然是自己有权限的账号、内部系统或个人数据，能走官方接口或导出功能的先走官方）。真正要算的账，从来不是“能不能”，而是工程成本、实现速度和准确率。

还有一句话我反复跟人讲：**好的上下文配弱模型，往往比差的上下文配强模型效果更好。** 所以这篇不聊怎么追新模型，聊的是怎么把 Agent 能看到、能动手的数据范围做大。我除了给公司搭这套东西，自己也在一点点搭建“整个人生的上下文”——个人和公司，路数是一样的。

把数据拿进来、让 Agent 动起来的手段，大致分三类：看界面（截图加图片理解，如今已经很成熟，一笔带过）、走界面（操控浏览器、桌面程序，以及让 Agent 自己写脚本）、绕过界面走稳定接口（浏览器请求重放、老客户端逆向）。它们就像一张菜单，按准确度、成本、速度挑当下最顺手的；用得最勤的那段，再一级级往下修。

AI 让很多事的动手成本变低了，但人的精力还是有限的。所以我做事的顺序一直是：**先跑通，再修路。** 就像一块草地，先让人踩出一条野路，再沿着野路的走向铺石板路，而不是一开始就谋求一步到位把所有系统重做一遍——那是对人精力的极大浪费。

落到 Agent 上也一样：先给它配齐最通用的能力，把业务闭环跑通；跑一段时间，翻翻行为日志，哪段路被踩得最狠、最拖进度，就先修哪段。**在我的用量下，人的注意力比 Token 贵得多，这套做法省的是前者。**

<!-- 配图占位 1：全文演进图（野路：浏览器 / 桌面 / 手机操控 → 一级修平：Agent 写的脚本 → 二级修平：Cookie 同步与逆向 → 大道：中转桥梁与接口翻译） -->

## 一、先踩野路：给 Agent 配齐手和眼

绝大部分日常工作都在浏览器里，少部分在定制的桌面软件里。要让 Agent 自己探路，先把这两双手补齐：操控浏览器的能力（Browser Use）和操控桌面程序的能力（Computer Use），有手机需求再加手机（Phone Use）。说白了，就是消灭 [《吃一堑，长一智》](../261004-context-and-loop/)里提到的 Loop 人肉断点——以前是 Agent 干到一半喊人来点一下鼠标，现在这些“点鼠标”的活也要交给它自己。

### 操控电脑，拆开看是两层

第一层是软件：Agent 怎么“看见”屏幕。最好用的是读界面的结构化描述，相当于直接看页面的“目录”，又快又准；但有些软件压根没提供（比如游戏、自己画界面的软件），有些出于风控故意屏蔽了，这时候就得靠截图加图片理解兜底，所以截图能力也必须有。还有一个很现实的问题：人和 Agent 共用一台电脑时，它干活会不会把你的鼠标抢走？在 Mac 上普遍能做到后台静默操作；在 Windows 上，经常还是会把你的鼠标抢过去。

第二层是模型：有没有专门练过操作电脑。简单任务无所谓；复杂任务，比如操作 3D 软件建模，专门练过的明显更稳。9 月 OpenAI 发的 [GPT-6 Astra](https://openai.com/index/gpt-6-astra/) 出来时那么惊艳，11 月又迭代到 [GPT-6.2 Astra](https://openai.com/index/introducing-gpt-6-2-astra-sol/)，靠的就是 Mac 这边系统基建的底子，加上模型本身的专项训练。

### 单机用户的选型清单

大多数人是人和 Agent 共用一台电脑，装现成的原生工具就够了。下面是我用过、看过的清单——正文只讲怎么选，协议和平台前置条件这类技术细节丢在文末附录，让你的 Agent 去读。

**浏览器侧：**

- 不想离开 Chrome，就用 [Kimi Browser Extension](https://www.kimi.com/en/products/kimi-browser-extension)（原名 WebBridge）。它直接长在 Chrome 里，还能开放给本机的其他 Agent 调用。
- 愿意给 Agent 单独开一块空间，就试试 [ego lite](https://github.com/citrolabs/ego-lite)。它是第一天就为人机共用设计的浏览器：Agent 在自己的空间里干活，你继续用你的窗口，互不打扰；第一次打开就能把 Chrome 的登录态和插件迁过去，浏览器本体免费下载。
- 平时用 Claude Code 或 Codex，直接用它们自带的浏览器方案就行：Claude Code 配官方扩展，Codex 桌面版内置了浏览器，跟着常用客户端走最省心。

**电脑侧：**

- [agent-desktop](https://github.com/vercel-labs/agent-desktop)：主打读界面结构，不抢鼠标，适合界面规矩的软件。
- [cua](https://github.com/trycua/cua)：界面结构加截图双保险，对那些自己画界面的软件（比如游戏、一些设计工具）兜底更强。
- [LCU](https://github.com/amontlabs/lcu)：社区把 Codex 自家的桌面操控能力拆出来给其他 Agent 用，Mac 和 Linux 都能跑。
- [Kimi Code](https://github.com/MoonshotAI/kimi-code) 的桌面操控插件：Mac 上后台静默不抢鼠标；Windows 版虽然也有，但干活时会短暂接管鼠标键盘，体验明显打折。

选型逻辑就一条：**先看目标软件好不好说话（开不开放界面结构），再看你在不在乎抢鼠标，最后才看模型。**

### 权限收紧时的硬件兜底

iOS 和 Mac 出于安全考虑，对 Agent 会越来越不友好，很多权限必须人到屏幕前点“允许”。真卡死的时候也有硬兜底：KVM 切换器（键盘、显示器、鼠标的硬件级切换器），或者用 ESP32 这类小芯片拼一套硬件方案，等于给电脑外接一双“眼睛和手”，直接读屏幕、物理控制键鼠。这条路能绕开软件层的权限弹窗，代价是搭起来费事，而且 Token 烧得更多——但至少说明，整条链路在技术上已经通了。

浏览器和电脑这两双手配齐之后，团队协作或个人开发里六七成的量，浏览器就包了，剩下的交给桌面操控。

<!-- 配图占位 2：单机选型决策图（浏览器侧 / 电脑侧 / 硬件兜底层） -->

## 二、进阶场景：云端 Agent 操控多台真机

单机用顺手之后，会自然长出下一个需求。我一直觉得，Agent 应该有它自己的电脑，甚至很多台。在[《吃一堑，长一智》](../261004-context-and-loop/)里我说过，Agent 最适合住在云端的 Linux 机器上，但浏览器验证和桌面操控得另外补——这一节讲的就是怎么补，因为要验证的网页和软件，都在 Mac 和 Windows 的真机里。

浏览器这边好办：一个浏览器可以开多个用户配置（Profile），类似一台电脑上登多个互不干扰的账号。一台内存充足的机器开多个配置，登录状态各自隔离，就够一个 Agent 同时验证好几个环境了。前提是目标网站没做风控——做了的话，浏览器指纹（网站用来判断“是不是同一台设备”的特征）很容易认出这些会话其实在同一台机器上。

桌面操控就没这么便宜了：**一个有界面的电脑桌面，同一时间只能借给一个 Agent 用**，不然两个 Agent 抢一套鼠标键盘，肯定打架。想扩规模，就得加机器：

- **Mac**：按 Apple 的[软件许可协议](https://www.apple.com/legal/sla/docs/macOS27.pdf)，一台 Mac 主机之外，最多再开两个 macOS 虚拟环境（限开发测试和个人非商用）。它的优势主要是能跑那些只有 Mac 版的软件。
- **Windows**：虚拟化方便，用 [Proxmox VE](https://www.proxmox.com/en/products/proxmox-virtual-environment/overview)（开源的服务器虚拟化平台）直接开多台 Windows 虚拟机，成本低；反正是专机专用，人不用它，抢不抢鼠标无所谓。

### 先排个雷

有朋友问：能不能让本地 Agent 通过远程桌面去指挥远程机器上的 Agent？能做到，但不推荐。如果只是想管多台机器上的 Agent 互相协作，优先用 [Orca](https://github.com/stablyai/orca)、[Herdr](https://herdr.dev/) 这类多机指挥台：它们把散在各台机器上的 Agent 收进同一个界面，像在本地一样发指令，不用串流整个远程桌面画面，又轻快又稳。别拿给人用的远程桌面（比如[网易 UU 远程](https://uuyc.163.com)）去硬控 Agent 的工作现场。

Orca 们解决的是“人怎么指挥多台机器上的 Agent”；反过来，“云端的 Agent 怎么用我手头的真机”，市面上没有趁手的工具——这就是我写 agent-remote-use 的原因。

### 我为什么写了 agent-remote-use

说白了，它就是**给 Agent 用的“[网易 UU 远程](https://uuyc.163.com)”**。我写的这个工具叫 [agent-remote-use](https://github.com/zlxlabs/agent-remote-use)，取 Agent Remote Use 的首字母，后面简称 aru。

我手头除了随身用的 MacBook Air，还专门给 Agent 配了一台 Mac Studio、一台 Mac mini，外加两台 Windows 虚拟机和一台实体机做业务验证和挂机。给人用的远程软件，解决的是“一个人连一台电脑”；aru 要解决的是“**一群 Agent 抢几台电脑**”。

所以它更像一个管设备的前台：**发工牌**（哪个 Agent 能用哪台电脑），**排班**（一台桌面同一时间只借给一个 Agent，用完还回来；浏览器的不同账号可以并行），顺手**帮传文件**，再**记一本操作账**。至于具体怎么点屏幕，它全交给上面那些现成工具，自己不造轮子。

目前它还在内测，源码可见（不是传统开源，许可证见附录），过段时间我会单独发帖、配演示视频正式公开。先劝退一句：**如果你只有一台电脑，人和 Agent 在同一台机器上，完全不需要装它。**

手机这边 aru 也顺手接了：PC 层面浏览器加桌面操控已经能覆盖九成九的日常场景；真需要操作手机时，aru 下面接了 [agent-device](https://github.com/callstack/agent-device)（连在 Mac 上的模拟器和安卓真机）。电脑、手机、浏览器这几双手都在授权范围内放开之后，人在数字世界里的常规操作，Agent 大多就能接手了。

我判断这套东西值不值得维护，标准很简单：**我打开“网易 UU 远程”的次数，应该越来越少。** Agent 能自己点的，就不该再把人叫回去。

<!-- 配图占位 3：多机拓扑图（云端 Linux Agent ↔ aru 前台 ↔ Mac Studio / Mac mini / Windows 虚拟机与实体机 / 手机模拟器与真机） -->
<!-- 视频嵌入占位：agent-remote-use（aru）演示视频。此处适合嵌入即将发布的演示视频，并附单独发布帖的链接。 -->

## 三、把野路修平：写脚本，再跳过界面

野路跑一段时间之后，行为日志会告诉你什么时候该修平。判据就一条：**用日志算账——哪段路跑得最勤、最拖进度，就先修哪段；偶尔跑一次的，继续走野路。** 当 Token 成本太高、速度太慢、准确率太低，开始拖慢整个 Loop，就是修平的信号。这也是我为什么一直强调要留住 Agent 的行为日志——不复盘用量，你根本不知道哪段路值得铺。

### 第一级修平：让 Agent 写脚本

RPA（流程自动化，就是用代码模拟人的鼠标键盘操作）以前靠人写；到了 Agent 时代，是让 Agent 把 Loop 里跑熟的固定步骤封装成脚本——执行时不再“做一步想一步”，而是跑一段固定的动作序列，快得多，也不用每一步都消耗模型的注意力。

举个大家都熟悉的例子：给微信联系人发消息。模拟键鼠就是一串连招——Ctrl+Alt+W 唤起微信，Ctrl+F 搜联系人，回车选中，粘贴文本，回车发出。交给桌面操控一步步做，每一步都要过一遍模型的脑子；顶级 Agent 现在已经会顺手写脚本，这里要补的只是“让它固化成独立复用模块”的意识：把这段操作沉淀成一个通用脚本，只留“联系人名”和“消息文本”两个参数，跑完顺手核对一下发没发对就行。把确定性路径交给脚本，把模型的注意力留给真正需要判断的事。

当然也要算账：软件一更新，脚本可能就失效，维护也是成本。所以**用得少的不固化，现场操作就够了；一些特别固定的周期性数据拉取，倒是完全可以交给脚本定时跑**，跑完把结果放回 Loop 里。

那上一代的 RPA 平台还有没有价值？有。专业的事让专业的人干——像[影刀 RPA](https://www.yingdao.com)（现在定位已经是“企业 AI Agent 与 RPA 自动化平台”），方向就是人提需求、AI 写流程。它的价值在于庞大的用户基数帮你扛住了各种系统版本的坑，社区里现成的流程拿来改改就能用；你自己写，就得自己追每个软件的版本变化。借它们的社区，这层维护成本就转移出去了。

### 第二级修平：跳过界面，直达请求

打个比方：你在网页上的每次点击，就像在大厅里递一张单子，后台窗口才是真正干活的地方；Cookie 则是你的门禁卡，证明“你是已经登录过的那个人”。所谓跳过界面，就是不再去大厅排队递单子，而是摸清后台收单的格式，自己填单、自己递。

浏览器里真正干活的单位是请求。对高频场景，浏览器这个大厅是可以省掉的——把浏览器发过的请求原样再发一遍（俗称“请求重放”），就够了。

- **第一步：Cookie 同步。** 大部分自动化先基于 Cookie 做请求重放。我高频用的是 [CookieCloud](https://github.com/easychen/CookieCloud)：浏览器装个插件，局域网里自建一个小服务，定时把浏览器门禁卡同步上去，Agent 或脚本直接去取。它同步过去的是加密后的内容，但这不代表可以随便放，整条链路都要按敏感凭据对待。我自己的安全红线是：**绝不把这个服务暴露到公网。** 开源项目的安全强度参差不齐，官方也建议自己搭，别为省事把配门禁卡的机器挂到大街上。
- **第二步：逆向签名。** Cookie 会过期，有的短到 24 小时，有的长约一周。如果插件同步不及时、自动化老断线，就得再进一步：用代码复刻请求怎么构造、登录凭证和校验码（俗称“签名”，网站附在请求里用来证明这是自己网页发出来的）怎么算出来。这一层和传统爬虫是近亲，难点全看服务端设了多少门槛。值得做这件事的，多半是内部老系统或业务不敏感的小厂服务；抖音、BOSS 直聘这类把数据当生命线的大厂业务，强度完全不是一个量级，不在本文讨论范围内。具体做法很简单，让 Agent 带上浏览器操控能力去分析，这类活在前 AI 时代门槛极高，现在门槛降了一大截。
- **第三步：客户端与个人设备。** 不止浏览器。之前火过一阵的 [rea](https://github.com/morluto/rea)（[rea.tools](https://rea.tools/)，让 Agent 去拆解一个程序到底是怎么工作的，GitHub 上极火的现象级项目）——当时我没凑热闹，但客观说，在企业老旧系统改造里它很好用：对内部自己写的老软件，交给 Agent 去逆向，多数情况能出结果。我自己小米手环里的数据，就是逆向出来每天汇总、做二次分析的。手机这条线门槛更高，往往要 root（拿到手机最高权限），偏个人折腾，这里不展开。

顺带提一个实操观察：在合法授权的内部老系统分析里，安全策略比较紧的模型有时会过于保守、动不动拒答；这时候换 [GLM-5.3](https://docs.z.ai/guides/llm/glm-5.3)、[DeepSeek V4.1 Flash](https://api-docs.deepseek.com/quick_start/pricing/) 这类模型配合分析，推进会顺得多。

另外还有一句省事的原则：**别重复造轮子。** 常见需求先让 Agent 去 GitHub 搜一圈，大部分情况找个开源项目改改就能达成目标，别把精力耗在与核心业务无关的地方。

### 风控才是真门槛

技术上能复刻请求，不代表服务端拦不住你。风控分两层：

- **客户端看你的“手”**：模拟出来的鼠标轨迹往往过于规整——正常人的手有加速度、有抖动，一下“瞬移”过去的点击，平台一眼就能认出是程序。
- **服务端看你的“节奏”**：请求间隔是不是机械地“每秒拉一次”，短时间是不是拉了太多，或者漏掉了真实浏览器会顺手发的辅助校验请求。

讲这些不是为了教“怎么绕”，而是把边界划清楚：**大厂核心数据线风控极严，别去碰；在自己有授权的非核心业务、内部老 OA、小厂 SaaS、个人设备上做自动化才是主场，但同样要把频率、重试和错误处理设计进 Loop**，不然一样会被限流、被临时封号。

<!-- 配图占位 4：修平阶梯图（野路 → Agent 写的脚本 → Cookie 重放 → 逆向签名，附风控边界标注） -->

## 四、铺成大道：老旧系统改造的“中转桥梁”

逆向出来的接口，说到底就是“**一个地址 + 一把钥匙**（Cookie 或签名）”，和公司花钱买的第三方 API 没有本质区别。既然都是钥匙，就该放进同一个地方管——这就是我在[《老树开新花》](../260908-smb-agent-framework/)里介绍过的 Key Proxy。它把各种服务的密钥分发成团队内部的多把 Key（调用接口用的一串钥匙码），带权限管理、日志审计和额度控制。它至今仍是我内网自建的一套服务，没有开源；这篇不重复基础部署，只讲它在“Agent 操控老系统”这个场景下，为什么特别值得用。单人低频直连没问题；一旦多个团队共享、或者上游扛不住高频调用，这座桥就该搭起来。

### ① 当中转桥梁：起新业务，不搞崩旧业务

先说我觉得最值钱的一点：**它是老系统改造的中转桥梁——起新业务，不搞崩旧业务。**

老系统改起来有多麻烦，做过的人都知道：动一下，怕把正在跑的业务搞崩。我的做法是不动它，在前面搭一座桥。新的 AI 业务全部从桥上过，**老系统看到的永远只是一个守规矩的访客**。限流、挑哪几个接口开放给 Agent、权限和账单，这些脏活累活全收在桥上。下一个项目要接同一个老系统？领一把新 Key 就行，不用从头再搭一遍，跨项目直接复用。

我们真实遇到过 Agent 高频请求把内部老系统打爆、资源耗尽，也遇到过触发外部限流、账号被临时禁用的情况。内部老系统是按人类手速设计的，从没考虑过 Agent 这种高频物种。所以桥上要设两层限额：每个 Agent 有自己的限额，整个老系统还有一个总限额，哪个超了都直接回一句“太快了，等会儿再来”。

### ② 配套做一层翻译：把老接口改成 Agent 爱吃的样子

第二件事严格说不归 Key Proxy 管，但必须配套做：把“为人设计的接口”翻译成“为 Agent 设计的接口”。先把分工分清：**中转代理本身只管钥匙、限流和记账，不做业务翻译**；真正的翻译放在后面配的一层轻量封装里——独立的小服务，或者给 Agent 用的命令行工具（CLI），按业务语义重新组织接口。这和 aru 自己不碰屏幕、操控全交给现成工具，是一个思路：每一层只干自己那一件事。

年初 CLI 兴起的时候，很多服务放出来的工具只是对旧 API 做了一层简单包装，根本没考虑 Agent 好不好用。举个例子：查“过去一个月所有广告的行为数据”，原接口一股脑返回一大段动辄十几万字的明细。面向 Agent 改完，核心就是两个动作：把每个关键字段的业务含义说清楚——这个指标到底度量什么；再做渐进式披露——第一次只给必要的核心指标，长尾明细留给 Agent 需要细查时再调工具去取，第一次没必要全塞给它。顺带也优先给脚本而不是堆提示词（prompt），把上下文长度控住。

### ③ 用调用记录反哺老系统重构

第三件事是复盘迭代。老系统改造遵循的还是“先跑通，再修路”：不要一上来就想把现有系统整体改造成适合 Agent 的样子，没意义。桥上积累的调用记录能直接告诉你**高频调用和报错热点**——哪些接口用得最多、哪些错误反复冒出来；至于“大家到底想解决什么业务问题”，拿着这些信号回到业务一线、找真正用的人验证，而不是光看日志计数猜。信号定优先级，业务定方向，改造跟着真实场景走，才能事半功倍。

<!-- 配图占位 5：aru + key-proxy 双桥梁全景图（aru 管设备侧排班，key-proxy 管接口侧中转；背后各自配合现成操控工具与轻量业务封装） -->

## 写在最后

[《吃一堑，长一智》](../261004-context-and-loop/)里我说，Agent 时代最重要的两个词是 Context 和 Loop。这篇做的事情，是把过去“人专属”的软件和设备——那些没有开放接口、只有界面的封闭系统——也拉进这两个词的势力范围：

- **Context**：屏幕上看得到的数据，通过野路、脚本、Cookie 同步与逆向，都变成 Agent 拿得到的上下文；
- **Loop**：浏览器与桌面操控消灭环内的人肉断点，中转桥梁让高频调用不再打垮老系统，调用记录又成为下一轮修路的依据。

能走官方的，先走官方。

先让 Agent 把路踩出来，再看日志决定修哪段。路修平了，人就可以从路上撤下来。

以上，一家之言，不一定对。希望对各位有所帮助。

---

## 附录：给 Agent 的参考资料

> 人类读者可以跳过，把链接丢给你的 Agent 就行。除即将正式公开的 agent-remote-use（aru）外，其余第三方工具的公开地址与状态均于 2026-12-01 经过实时核查。

### 第三方工具清单

| 工具 | 用途 | 地址 |
|---|---|---|
| Kimi Browser Extension（原 Kimi WebBridge） | Chrome / Edge 浏览器操控扩展，支持本地 Agent 模式对接 | [kimi.com/en/products/kimi-browser-extension](https://www.kimi.com/en/products/kimi-browser-extension) |
| Kimi Code | CLI Coding Agent（命令行里跑的写代码 Agent），可安装官方 Computer Use 插件 | [github.com/MoonshotAI/kimi-code](https://github.com/MoonshotAI/kimi-code) |
| ego lite | 为人与 Agent 协作设计的浏览器（macOS / Windows；浏览器本体免费但不开源；GitHub 仓库里的公开资料与技能为 MIT） | [github.com/citrolabs/ego-lite](https://github.com/citrolabs/ego-lite) |
| agent-desktop | 基于无障碍树的桌面操控（Vercel Labs，Apache-2.0；默认不抢鼠标，需图形会话；另有 screenshot 命令作截图兜底） | [github.com/vercel-labs/agent-desktop](https://github.com/vercel-labs/agent-desktop) |
| cua / cua-driver | 无障碍树 + 截图融合的桌面操控驱动与沙箱（driver 为 MIT，另有 perception 扩展兜底） | [github.com/trycua/cua](https://github.com/trycua/cua) |
| LCU | 将 Codex Computer Use 解耦给兼容 MCP（模型上下文协议）客户端（Apple Silicon macOS / Linux，需本地官方 ChatGPT 桌面运行时，安装前置以 LCU 文档为准） | [github.com/amontlabs/lcu](https://github.com/amontlabs/lcu) |
| Orca | 用自有订阅跑多机 Agent 舰队，终端 / 文本编排见长 | [github.com/stablyai/orca](https://github.com/stablyai/orca) |
| Herdr | Coding Agent 多机多端宿主，SSH / Tailscale（组网工具）连接 | [herdr.dev](https://herdr.dev/) |
| agent-remote-use（aru） | 多 Agent 共享真机的排班网关（本文作者作品；内测中，即将正式公开；源码可见 FSL-1.1-MIT，版本发布两年后转 MIT；仅私网部署，节点需已登录未锁屏桌面会话） | [github.com/zlxlabs/agent-remote-use](https://github.com/zlxlabs/agent-remote-use) |
| agent-device | 手机、模拟器与真机的设备层适配 | [github.com/callstack/agent-device](https://github.com/callstack/agent-device) |
| CookieCloud | 浏览器 Cookie 端对端加密同步（建议局域网自建服务端，绝不暴露公网） | [github.com/easychen/CookieCloud](https://github.com/easychen/CookieCloud) |
| rea | 用 Agent 逆向应用行为与本地二进制（官方只认 morluto/rea 与 [rea.tools](https://rea.tools/)，谨防仿冒仓） | [github.com/morluto/rea](https://github.com/morluto/rea) |
| 影刀 RPA | 企业 AI Agent、组织 AI 与 RPA 自动化平台 | [www.yingdao.com](https://www.yingdao.com) |
| 网易 UU 远程 | 给人用的远程控制软件（本文用作“人肉兜底次数”指标） | [uuyc.163.com](https://uuyc.163.com) |
| Proxmox VE | 开源服务器虚拟化平台（Windows 虚拟机授权另算） | [proxmox.com · Proxmox VE](https://www.proxmox.com/en/products/proxmox-virtual-environment/overview) |
| Tailscale | 组网工具，aru 私网通信的推荐底座 | [tailscale.com](https://tailscale.com) |

### 模型、条款与配套深链

| 条目 | 说明 | 地址 |
|---|---|---|
| GPT-6 Astra / GPT-6.2 Astra | OpenAI 官方发布页（2026-09 / 2026-11） | [openai.com/index/gpt-6-astra](https://openai.com/index/gpt-6-astra/)、[introducing-gpt-6-2-astra-sol](https://openai.com/index/introducing-gpt-6-2-astra-sol/) |
| Claude Code / Claude in Chrome | Claude Code 文档；浏览器操控需搭配的官方扩展 | [code.claude.com/docs/en/overview](https://code.claude.com/docs/en/overview)、[code.claude.com/docs/en/chrome](https://code.claude.com/docs/en/chrome) |
| Codex | OpenAI Codex（桌面应用内置浏览器） | [openai.com/codex](https://openai.com/codex/) |
| GLM-5.3 | z.ai 官方模型文档 | [docs.z.ai/guides/llm/glm-5.3](https://docs.z.ai/guides/llm/glm-5.3) |
| DeepSeek V4.1 Flash | DeepSeek API 定价页 | [api-docs.deepseek.com/quick_start/pricing](https://api-docs.deepseek.com/quick_start/pricing/) |
| Apple macOS 27 SLA | macOS 虚拟化授权与限制 | [apple.com/legal/sla/docs/macOS27.pdf](https://www.apple.com/legal/sla/docs/macOS27.pdf) |
| FSL-1.1-MIT | aru 采用的源码可见许可（版本发布两年后转 MIT） | [fsl.software](https://fsl.software/) |
| PiKVM | 硬件 KVM 路线的成熟开源参考 | [pikvm.org](https://pikvm.org/) |

### 相关文章

- [Context is All You Need](../context-is-all-you-need/) —— 上下文工程基础
- [老树开新花：中小团队的 Agent 落地框架](../260908-smb-agent-framework/) —— Key Proxy 的基础定位与团队网关全家桶
- [吃一堑，长一智：Agent 时代的两个关键词 Context 与 Loop](../261004-context-and-loop/) —— 本文的方法论主线
- [众人拾柴火焰高：实体企业上 Agent，用一流模型，选二流方案](../261023-agent-into-enterprise/) —— 组织视角的落地路径

---

> 本文由 62 分钟语音转写底稿起草，经多轮对话协作完成成稿，事实核查由 Codex 完成，读者视角与文风审校由 Claude Code + Opus 5.5 完成。
