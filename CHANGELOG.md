# Changelog / 更新日志

## 2.3.29 (2026-12-03)

### 中文
- **官方发布签名密钥已更换:** 上一把发布私钥丢失, 所以从这一版起, 官方安装包的版本清单改由一把新的 ECDSA P-256 公钥验签。`get.sh`、Windows 安装器 `get.ps1` 和 `data/release-pub.pem` 里内置的都是这把新公钥。云端内容签名用的是另一把密钥, 没有更换。
- **2.3.27 及更早版本不能用 `enana self-update` 升到这一版:** 那条路径用的是已经装在电脑里的安装器, 里面还是旧公钥, 验不过新的版本清单。请重新执行官方安装命令, 才会下载到内置新公钥的安装器。macOS: `curl -fsSL https://install.enana.cc | bash`。Windows (64 位 PowerShell): `irm https://install.enana.cc/get.ps1 | iex`。
- **包含准备作为 2.3.28 的 Windows 辅助服务超时修复:** 轻量模式 (系统代理) 下添加或部署服务器, 或把应用从「直连」改成「自动线路」, 不再提示「辅助服务响应超时」。这些操作改为后台任务; 仍然超时时, 在终端运行 `enana restart`。详见 2.3.28 的说明。这一版是第一份带新发布公钥的官方安装包, macOS 与 Windows 一起发布。

### English
- **The official release signing key was rotated:** the previous release private key was lost, so from this version the official package manifest is verified with a new ECDSA P-256 public key. `get.sh`, the Windows installer `get.ps1`, and `data/release-pub.pem` all embed that new public key. The separate key that signs cloud content is unchanged.
- **2.3.27 and earlier cannot reach this version with `enana self-update`:** that path uses the installer already on the computer, which still has the old public key and cannot verify the new manifest. Run the official install command again so you fetch the installer that embeds the new public key. macOS: `curl -fsSL https://install.enana.cc | bash`. Windows (64-bit PowerShell): `irm https://install.enana.cc/get.ps1 | iex`.
- **Includes the Windows helper timeout fix prepared as 2.3.28:** in Lightweight mode (system proxy), adding or deploying a server, or switching an app from Direct to Automatic, no longer shows "the helper service timed out". Those actions return a background job; if it still times out, run `enana restart` in a terminal. See the 2.3.28 notes. This is the first official installer published with the new release public key, and macOS and Windows ship together.

## 2.3.28 (2026-12-03)

### 中文
- **Windows: 添加或部署服务器, 或把应用从「直连」改成「自动线路」, 不再提示「辅助服务响应超时」:** 轻量模式 (系统代理) 下这些操作要重写规则。以前写在同一次请求里, 辅助服务一卡住, 控制台十几秒就放弃, 改动没有保存。现在马上返回一个后台任务, 控制台等它完成; 规则仍由核心自己加载, 不因此重启代理。生成规则时也不再为每个已安装的应用单独启动一次处理, 少了很多会卡住的 Git Bash。macOS 上这些操作仍当场完成。
- **仍然超时时, 在终端运行 `enana restart`:** 这会关掉辅助服务再启动, 并清掉卡住的 Git Bash。仪表盘里的「重启服务」只重启代理核心, 清不掉这个状态; 超时提示里也写了这一点。
- **日志里能对上是哪一次请求:** 每条请求开始时, `api.log` 记下时间和路径, 方便看出是哪一步卡住。
- **Mac 与 Windows 同步发布。** 这一版的改动在 Windows 预览; macOS 没有单独的功能变化, 两边的官方版本都是 2.3.28。

### English
- **Windows: adding or deploying a server, or switching an app from Direct to Automatic, no longer shows "the helper service timed out":** in Lightweight mode (system proxy) those actions rewrite the rules. They used to do that inside the same request, so when the helper stalled the dashboard gave up after about fifteen seconds and the change was not saved. They now return a background job that the dashboard waits for; the core still loads the rules itself, and the proxy is not restarted for this. Building the rules no longer starts a separate step for every installed app, so there are far fewer Git Bash processes that can stall. On macOS these actions still finish in the request, as before.
- **If it still times out, run `enana restart` in a terminal:** that shuts the helper service down and starts it again, and clears a stuck Git Bash. Restart service in the dashboard only restarts the proxy core and does not clear this; the timeout message says so.
- **The log shows which request it was:** at the start of each request, `api.log` records the time and the path, so a stuck step can be identified.
- **macOS and Windows ship together.** The changes in this version are in the Windows preview; macOS has no separate feature change, and the official version is 2.3.28 on both.

## 2.3.27 (2026-10-19)

### 中文
- **控制台不需要登录了:** 打开控制台就能用, 登录了账号的电脑也一样。添加服务器、导入订阅、一键部署自己的服务器、应用和网站分流、DNS、日志、测速、更新都不需要账号; enana 账号只用于云端同步、购买会员、官方线路、我的设备和上传诊断, 用到时再登录。
- **敏感操作:** 登录了账号时, 删除服务器、查看订阅链接、导出配置、余额付款、开启自动续费等仍要再输一次账号密码 (5 分钟内有效); 没登录时弹一次确认。去掉了「无操作自动锁定」(打开即用之后锁定没有意义)。
- **退出账号或被其它设备下线后, 代理不再关闭:** 继续使用你自己的服务器, 只停掉官方线路、同步和会员功能。
- **云端精选规则不需要账号:** 签名的规则包 (服务目录、规则库、应用推荐、一键部署脚本) 不登录也能下载, 照样验签、防回滚。
- **增强模式 (TUN, macOS) 修复 LINE 等应用打不开:** 这些应用不走系统代理, 以前向路由器查 DNS, 拿到的是被污染的地址 (例如 LINE 的登录二维码一直加载不出来)。现在开启增强模式时把系统 DNS 设为 223.5.5.5, 查询交给 enana 解析; 切回轻量模式或卸载时恢复原来的设置, enana 意外退出时 223.5.5.5 也能直接用。只有路由器才认识的局域网名字 (例如 nas.lan) 和需要网页登录的公共 Wi-Fi, 请先切到轻量模式。Windows 本来就不受影响。
- **日志页快很多:** 以前每次查询都把一整天的日志 (可能上百 MB) 全部读一遍, 开着「实时刷新」时每 5 秒一次; 现在只读最新的部分。网站访问记录在一天很长时显示「最近的 N 条」, 可以继续「加载更早的记录」。
- **自动线路更可靠:** Hysteria2 / TUIC 节点改由核心直接测速 (以前被当成「连接被拒绝」), 坏了也会立刻换; 本机网络断开时不再误换节点, 只记一条「本机断网」; 换节点后断开还挂在坏节点上的连接, 应用会自动重连到新节点。
- **其它修复:** 后台刷新订阅遇到需要管理员授权时如实提示「打开仪表盘时可以应用」(以前误报「配置无效」); tick.log 超过 1 MB 时只保留最近的部分。

### English
- **The dashboard no longer needs an account:** it opens directly, also on a computer that is signed in. Adding servers, importing subscriptions, one-click server deployment, app and site routing, DNS, logs, speed tests and updates need no account; the enana account is only for cloud sync, membership purchases, official lines, My devices and diagnostic uploads, and you sign in when you need one of them.
- **Sensitive actions:** when signed in, deleting servers, showing a subscription link, exporting the configuration, paying from the balance and turning on auto-renew still ask for the account password again (valid for 5 minutes); when not signed in they ask for one confirmation. Idle auto-lock is gone (locking is pointless once the dashboard opens directly).
- **Signing out or being signed out by another device no longer turns the proxy off:** your own servers keep working; only official lines, sync and membership features stop.
- **Curated cloud rules without an account:** the signed rule package (service catalog, rule sets, app recommendations, one-click deploy scripts) downloads without signing in, with the same signature and anti-rollback checks.
- **Enhanced mode (TUN, macOS) fixes LINE and similar apps:** these apps ignore the system proxy and used to ask the router's DNS, which returned poisoned addresses (for example LINE's login QR code never loaded). Enhanced mode now sets the system DNS to 223.5.5.5 so lookups are answered by enana, and restores your setting when you switch back to Lightweight mode or uninstall; 223.5.5.5 also works directly if enana stops unexpectedly. For LAN names only your router knows (such as nas.lan) and public Wi-Fi with a login page, switch to Lightweight mode first. Windows was never affected.
- **Much faster Logs page:** every query used to read the whole day (possibly hundreds of MB), every 5 seconds with live refresh on; now only the newest part is read. On long days site visits show "the most recent N" with "Load older entries".
- **More reliable automatic route:** Hysteria2 / TUIC nodes are now tested by the core (they used to be logged as "connection refused") and are replaced at once when they fail; a local network outage no longer causes a switch and is logged once; after a switch, connections still stuck on the dead node are closed so apps reconnect through the new one.
- **Other fixes:** a background subscription refresh that needs administrator authorization now says it can be applied from the dashboard (it used to report an invalid configuration); tick.log keeps only its recent part once it passes 1 MB.

## 2.3.26 (2026-10-15)

### 中文
- **改网站域名不再要 Mac 管理员密码 (macOS 增强模式):** 修改网站的域名、恢复默认域名、添加 / 删除自定义网站、改线路, 现在只更新规则数据, 由免密助手同步给 TUN 核心并立即生效, 配置不变, 不再弹管理员密码框。升级后第一次应用配置 (通常就是升级本身) 会要求输入一次管理员密码, 之后不再需要; 云端目录新增或删除网站条目时仍需要授权一次。Windows 不变。
- **订阅刷新说实话:** 结果显示「新增 · 有变化 · 移除 · 未变」, 什么都没变时显示「订阅已是最新」(以前把保留下来的节点都算成「更新 33」)。导入服务器的结果也这样显示。
- **打开仪表盘时的自动刷新更安静:** 到期的订阅先在后台比对; 没有变化只记下刷新时间, 不开任务、不重启核心, 等满一个刷新间隔再查; 有变化时, 系统代理模式静默应用, 增强模式 (TUN) 不替你应用, 而是在订阅那一行显示「订阅有更新 (新增 X、有变化 Y、移除 Z), 应用需要管理员授权」和「应用更新」按钮。
- **我的设备:** 只列出仍登录着这个账号的设备, 下线后立刻从列表消失 (以前一直显示为离线); 当前设备不再有「下线」按钮; 「离线（仍保持登录）」说明设备只是暂时没有联网报到; 设备的 enana 版本和系统版本随心跳更新 (以前只在登录时记录, 所以显示的是旧版本)。
- **敏感操作的密码验证:** 验证通过后 5 分钟内刷新页面也不用重新输入。验证只记在当前浏览器标签页里, 关闭标签页、退出账号、自动锁定后清除。
- **网站页改成表格:** 上方是分类筛选、来源 (全部 / 我添加的 / 自动识别) 和搜索, 每行显示网站、域名数、线路和出口; 手机上每行变成一张卡片。
- **应用和网站列表:** 鼠标移到某一行时整行高亮, 点击这一行的空白处就打开详情 (行里的选择框和按钮照常使用); 也可以用 Tab 选中一行, 按回车打开。
- **自动线路换节点更快:** 每分钟的连接检查发现自动线路当前用的节点连不上时, 立即让核心重新测速, 换到能用的节点 (以前最多要等 3 分钟的定时测速)。仍然只按延迟和连通性选择, 不测下载速度; 已经建立的连接不会被打断; Hysteria2 / TUIC 节点不在这项检查内。
- **流量统计修复:** 名称带中文的固定出口 (例如「claude专用」) 的流量以前被算到自动线路里, 现在算对了; tick.log 不再每分钟写一条 "Wide character" 警告。

### English
- **Editing website domains no longer asks for the Mac administrator password (macOS, Enhanced mode):** editing a site's domains, restoring its default domains, adding or removing a custom site and changing its route now only update rule data, which the passwordless helper syncs to the TUN core and which takes effect at once; the configuration stays the same and no password dialog appears. The first configuration apply after the upgrade (normally the upgrade itself) asks for the administrator password once; after that it is not needed. A cloud catalog update that adds or removes site entries still needs one authorisation. Windows is unchanged.
- **Honest subscription refresh results:** "X added · Y changed · Z removed · W unchanged", and "The subscription is up to date" when nothing changed (before, every kept node counted as "33 updated"). Server imports report the same way.
- **Quieter automatic refresh when you open the dashboard:** an overdue subscription is compared in the background first. If nothing changed, only the refresh time is recorded (no task, no core restart) and the next check waits a full interval. If something changed, System Proxy mode applies it silently; Enhanced (TUN) mode does not apply it for you but shows "Subscription has updates (X added, Y changed, Z removed); applying needs administrator authorisation" with an "Apply update" button on the subscription row.
- **My devices:** only devices still signed in to the account are listed, and a device disappears as soon as you sign it out (before, it stayed listed as offline); the current device has no Sign out button; "Offline (still signed in)" explains that the device just has not checked in; each device's enana and OS versions are updated by its heartbeat (before, only at sign-in, so old versions were shown).
- **Password check for sensitive actions:** after you confirm your password, reloading the page does not ask again for 5 minutes. The confirmation is kept only in the current browser tab and is cleared when the tab closes, you sign out or the dashboard locks.
- **Sites page is a table:** category filter, source tabs (All / Added by me / Detected) and search on top; each row shows the site, domain count, route and exit; on phones each row becomes a card.
- **Apps and Sites lists:** the whole row is highlighted under the mouse, and clicking an empty part of a row opens its details (selects and buttons in the row work as before); Tab selects a row and Enter opens it.
- **Automatic route switches faster:** when the per-minute connection check finds that the node the automatic route is using does not answer, the core re-tests the group at once and moves to a working node (before, up to 3 minutes until the periodic test). Selection is still by latency and reachability, not download speed; existing connections are not interrupted; Hysteria2 / TUIC nodes are not part of this check.
- **Traffic statistics fixes:** traffic through a fixed exit with a non-ASCII name (such as "claude专用") was counted as automatic route and is now counted correctly; tick.log no longer gets a "Wide character" warning every minute.

## 2.3.25 (2026-10-13)

### 中文
- **购买会员更简单:** 7 张价格卡片收进一个「购买会员」按钮: 先选期限 (显示每月均价和优惠, 默认推荐 12 个月), 再选 USDT 付款或余额支付; 余额不够时余额支付不可选, 并给出「充值余额」。
- **充值余额:** 只收 4–1000 的整数 USDT, 提供 10 / 20 / 50 / 100 快捷金额, 输错时在输入框下方直接说明。
- **付款订单更清楚:** 写明买的是什么和订单号; 二维码居中; 收款地址的前 6 位和后 6 位标红, 复制后的提示里也会重复, 方便核对; 金额的小数尾数标红, 复制的就是显示的金额; 只保留一个付款倒计时, 过了付款时间会提示不要再转账。
- **付款金额规则:** 同一价格的收款地址都被占用时, 金额先加 1 位小数 (例如 35.1), 用完才用 2 位, 最多 3 位; 以前一开始就是 2 位小数。
- **防止滥用:** 每个账号 24 小时内最多创建 5 个订单 (取消的也算), 超出时会告诉你几点之后可以再下单。
- **按月自动续费:** 余额不够一个月时先说明不会扣款, 可以先充值或仍然开启; 开启后会提示这次是否已经续费。开关直接显示当前状态。
- **订单列表:** 「最近订单」改成表格, 每页 10 条; 余额明细显示带正负号的金额。待付款订单只在 1 小时付款期内拦住新订单 (以前要等 24 小时)。
- **其它页面更简洁:** 应用列表每个应用只保留一个模式选择 (直连 / 跟随规则 / 固定出口 / 自动线路); 网站、服务器、日志页把不常用的操作收进「⋯」菜单; DNS 页把当前设置和测试解析放到最上面; 只在需要时才显示提示条; 修正按钮挤在一起、间距不齐。
- **用词统一:** 接管方式统一叫「轻量模式（系统代理）」和「增强模式（TUN）」; 界面里的「PIN」改为「固定出口」; 头像菜单新增「会员」入口; 去掉每页底部的页脚 (版权和链接移到「设置 → 关于」)。
- **官网改版:** enana.cc 重新设计为完整的产品页 (功能、适用人群、价格、安装、常见问题), 适配手机和深色模式。
- **其它修复:** 按钮在操作失败后不再残留转圈图标; 订单很多时, 服务器不再可能把正在使用的付款金额再分给别人, 也不会漏掉正在付款的订单。

### English
- **Simpler membership purchase:** the 7 price cards are now one "Buy membership" button: pick a term (with the monthly average and saving; 12 months is recommended), then pay with USDT or from your balance; balance payment is unavailable with a "Top up" shortcut when the balance is too low.
- **Top-ups:** whole USDT from 4 to 1000 only, with 10 / 20 / 50 / 100 shortcuts and inline validation under the field.
- **Clearer invoices:** they say what is being bought and show the order number; the QR code is centred; the first and last 6 characters of the receiving address are shown in red and repeated in the copy toast so you can check them; the decimal tail of the amount is red and the copy button copies exactly what is shown; one countdown, and a clear warning not to pay once the payment time is over.
- **Amount rule:** when every receiving address already holds the same price, the amount first gets 1 decimal (e.g. 35.1), then 2, and at most 3; before, it started with 2 decimals.
- **Abuse limit:** each account can create at most 5 orders in 24 hours (cancelled ones count); after that you are told when you can order again.
- **Monthly auto-renew:** with less than a month of balance you are told nothing will be charged, and can top up first or enable it anyway; afterwards a message says whether a month was renewed. The switch shows its state.
- **Orders:** recent orders are a table with 10 per page, and balance history shows signed amounts. A pending order blocks new orders only during its 1-hour payment window (before: 24 hours).
- **Calmer pages:** each app keeps one mode choice (direct / follow rules / fixed exit / automatic); Sites, Servers and Logs move rarely used actions into a "⋯" menu; DNS puts the current settings and the lookup test at the top; notices appear only when they matter; crowded and uneven buttons are fixed.
- **Consistent wording:** capture modes are "Lightweight (system proxy)" and "Enhanced (TUN)"; "PIN" is now "fixed exit"; the account menu has a "Membership" item; the footer under every page is gone (copyright and links are in Settings → About).
- **New website:** enana.cc is a full product page (features, who it is for, pricing, install, FAQ) that works on phones and in dark mode.
- **Other fixes:** buttons no longer keep a spinning icon after a failed action; with many orders, the server can no longer hand an amount that is in use to someone else or miss the order being paid.

## 2.3.24 (2026-10-13)

### 中文
- **升级 (macOS 的 TUN 用户):** 2.3.23 及更早版本没有记录核心的来源, 而 TUN 现在只把官方钉死版本的核心交给 root 运行: 升级 (仪表盘里的更新、`enana self-update`, 或再执行一遍安装命令) 时会自动重新下载并校验官方核心 (只接受钉死的下载, 不改用 Homebrew; 下载不到就停下, 保留当前版本)。升级过程中会要求输入一次管理员密码; 取消则这次升级撤销, 保留当前版本。升级时 TUN 被拒绝也会保留当前版本, 原因显示在终端里 (从 2.3.23 的仪表盘发起的更新只提示失败, 原因写在 api.log 里)。
- **以后开启 TUN (macOS 的系统代理用户):** 核心是 2.3.23 及更早版本装的、来自 Homebrew 或本地安装包时, 开启 TUN 会被拒绝并提示运行 `enana upgrade`; 遇到这样的核心, `enana upgrade` 即使版本已是最新也会重新下载并校验官方核心, 不再说「已经是最新」。
- **安全 (macOS): TUN 只运行 root 校验过的快照:** 管理员授权之后, root 按摘要逐个核对暂存的核心、配置、规则集和脚本, 拒绝符号链接和清单之外的文件, 失败时整体回滚; 停止 / 删除优先运行 root 自己保存的副本 (2.3.23 及更早版本装的 TUN 还没有副本, 下次安装 TUN 之前仍用 enana 目录里的脚本); 核心来源不明、配置里有不允许的路径等问题在弹出密码框之前就拒绝。
- **安全: root 检查 TUN 的配置 (macOS 上是新增的):** 拒绝快照之外的文件路径, 按 sing-box 的方式比较键名 (换大小写、用和 k / s 形似的 Unicode 字符都绕不过去), 写成列表的文件路径逐项检查, 只允许 tun 和 127.0.0.1 上的 mixed 入站。Windows 原本就有提权检查, 现在也同样比较键名、逐项检查列表、只允许这两种入站。
- **安全: 免密助手搬到 /Library/PrivilegedHelperTools:** 新装的系统代理助手和 TUN 规则助手不再放在 /usr/local (老的 Homebrew 会把它改成用户可写); 目录带 ACL 也算不安全。旧位置的助手只要目录仍然安全就照常使用: TUN 规则助手在下次安装 TUN 时搬过去, 系统代理助手在下次需要授权修改系统代理时搬过去。旧位置已不安全时, 指向它的免密规则会撤销: TUN 规则助手的那条在下次安装 TUN 时, 系统代理助手的那条在下次安装 TUN 或修改系统代理时 (这一次会要求输入管理员密码)。
- **安全: 卸载时恢复系统代理优先运行 root 副本:** 这一版安装系统代理助手时会一并装一份 root 所有的恢复脚本, 卸载时只运行它; 没有这份副本 (助手是 2.3.23 及更早版本装的, 或从没装过) 时仍用 enana 目录里的脚本。以 root 运行的删除 / 创建命令都写绝对路径。恢复记录无效时不再中断卸载: 记录挪到 proxy-state.json.invalid, 只清除 enana 自己的设置, 原来的设置无法还原。
- **Windows: 默认 DNS 下也能开启 TUN:** 以前 DNS-over-HTTPS 和 WebSocket 的路径被当成文件路径, TUN 一律装不上。
- **TUN 被拒绝时说明原因 (macOS):** 核心来源不明或被改动过、配置里有不允许的路径、root 的完整性检查不通过时, 撤销本次更改并给出具体原因 (例如「TUN 没有启动 (preflight-core-unpinned): 请运行 enana upgrade, 或改用系统代理模式」), 不再笼统地说「新配置无法启动」; 流量接管方式保持不变。
- **少弹密码框:** 取消管理员密码框之后, 同一次操作不再追问 (以前一次点击最多会弹四次), 并如实记成「已取消」(macOS); 后台任务 (自动识别网站、云端自动同步、心跳、定时维护、官方线路) 从不弹框 —— TUN 下需要授权的变化不在后台应用: 官方线路等你打开仪表盘时再应用, 应用的变化在「应用」页显示为待确认的卡片, 订阅 / 云端内容 / 自动同步的更新会撤销 (自动同步和自动识别网站 24 小时后再试, 也可以手动刷新 / 拉取); 取消之后留下的规则文件不再让以后每次应用都要密码 (macOS)。
- **TUN 下打开总开关:** 需要授权时改在后台任务里进行, 仪表盘跟着任务走, 不再等 25 秒后误报失败。
- **更可靠的回滚:** 系统代理模式下残留的 TUN 守护进程会在你下次更改时停掉 (要输入管理员密码); 回滚中某一步失败也会恢复其余部分; 切换到 TUN 失败、回滚到系统代理时, 不再把用户核心的开机自启 / 崩溃重启写成关闭; 「已停止」只在守护进程真的停了之后才记下。
- **其它修复:** 从仪表盘更新失败时记下失败的步骤和原因 (macOS); 粘贴导入服务器失败时也删掉临时数据; 安装时 lib 和 data 先完整复制到临时目录、核对后整个换上, 正在运行的服务不会读到写了一半的文件。
- **行为变化: `--yes` (以及没有终端的安装) 不再覆盖别人设置的系统代理:** 发现网络服务已有其它代理设置时, 这一步会被跳过 (原设置已备份到 proxy-backup.txt), 需要时运行 `enana on` 替换。升级 (`--upgrade`) 和以前一样不改系统代理。
- **行为变化: 交互安装时回车 = 取消:** 外部 sing-box 的提醒 (新) 和「覆盖其它系统代理设置」的询问默认都是「否」, 直接回车会取消安装 (原来覆盖的询问默认是「是」)。
- **新 (macOS): 安装 / 升级前检查外部 sing-box:** 找到的外部 sing-box (程序、launchd 任务、进程、配置目录, 以及 enana 四个端口上的其它监听者) 写进 ~/.enana/foreign-inventory.txt (只含名称、路径、进程号, 仅本人可读, 不读取配置内容), 不结束、不修改它们。只有正在运行的外部 sing-box 进程、已加载的 launchd 任务, 以及增强模式下经过别的 TUN 网卡的默认路由才会询问是否继续 (`--yes` / 升级时只提示); 其余只显示一行说明。Homebrew 装的 sing-box 程序不算外部 (正在运行的仍会提醒)。
- **安装和升级时的端口检查更诚实:** 有人在用、但看不到是谁 (增强模式的 root 核心) 时, 只列出这些端口并说明没能确认; 启动之后端口仍被别的程序占着, 会明确提示代理没有生效。
- **仪表盘:** 增强模式 (TUN) 下的确认框会提示 macOS 可能要求输入管理员密码 (Windows 上是 UAC 确认); 更新失败的对话框显示原因、失败的步骤和保留的版本, 并有「重试」和「查看日志」; 日志页新增「已取消」结果, 清空日志前提醒更新记录也会删掉; 导入时跳过的行显示「第 N 行」, 不再回显链接原文; 顶栏的「正在应用配置…」不再一直挂着。
- **导出日志:** 导出的日志包含 api.log 的最后 200 行和最近一次失败的更新, 遮盖得更多 (自定义规则集 / DNS 的网址、hosts 里的 IP、用户名、host= 后面的地址); api.log 超过 5 MB 时切分, 保留三份旧的。

### English
- **Upgrade (TUN users on macOS):** 2.3.23 and earlier never recorded where the core came from, and TUN now hands only an official pinned core to root: upgrading (Update in the dashboard, `enana self-update`, or running the install command again) re-downloads and verifies the official core (pinned downloads only, never Homebrew; if that download fails, the upgrade stops and keeps the current version). The upgrade asks for the administrator password once; cancelling it undoes the upgrade and keeps the current version. If TUN refuses during an upgrade, the current version is kept too and the reason is printed in the terminal (an update started from the 2.3.23 dashboard only says it failed; the reason is written to api.log).
- **Turning on TUN later (System Proxy users on macOS):** with a core installed by 2.3.23 or earlier, by Homebrew or from a local package, turning on TUN is refused with a prompt to run `enana upgrade`; for such a core, `enana upgrade` now re-downloads and verifies the official core even when the version is already the latest, instead of saying it is up to date.
- **Security (macOS): TUN runs only a root-verified snapshot:** after authorisation, root checks every staged file (core, configuration, rule sets, script) by digest, refuses symlinks and files not on the list, and rolls everything back on failure; stop and remove run root's own copy when there is one (a TUN install made by 2.3.23 or earlier has none, so until the next TUN install the script in the enana folder is still used); an unknown core source or a configuration path that is not allowed is refused before the password dialog.
- **Security: root checks the TUN configuration (new on macOS):** it refuses file paths outside the snapshot, compares key names the way sing-box reads them (other letter cases and Unicode look-alikes of k and s do not get past it), checks every entry of file paths given as lists, and allows only the tun inbound and mixed inbounds on 127.0.0.1. Windows already had an elevated check; it now compares key names, checks list entries and allows only these inbounds in the same way.
- **Security: passwordless helpers moved to /Library/PrivilegedHelperTools:** newly installed system proxy and TUN rule helpers no longer live under /usr/local (old Homebrew installs make it user-writable); a directory with ACL entries also counts as unsafe. A helper in the old place keeps working while its folders stay safe: the TUN rule helper moves at the next TUN install, the system proxy helper the next time a system proxy change needs authorisation. If the old place is no longer safe, the passwordless rules pointing at it are revoked: the TUN rule helper's at the next TUN install, the system proxy helper's at the next TUN install or system proxy change (which then asks for the administrator password once).
- **Security: uninstall restores the system proxy from a root-owned copy when there is one:** when this version installs the system proxy helper it also installs a root-owned copy of the restore script, and uninstall runs only that copy; without it (helper installed by 2.3.23 or earlier, or never installed) the script in the enana folder is still used. Root-run delete and create commands use absolute paths. An invalid restore record no longer stops uninstall: it is moved to proxy-state.json.invalid and only enana's own settings are cleared (the earlier settings cannot be restored).
- **Windows: TUN works with the default DNS:** DNS-over-HTTPS and WebSocket paths were treated as file paths, so TUN could never be installed.
- **A refused TUN install says why (macOS):** when the core's source is unknown or it was changed, a configuration path is not allowed, or root's integrity check fails, the change is undone and the actual reason is shown (for example "TUN did not start (preflight-core-unpinned): run enana upgrade, or switch to system proxy mode") instead of a generic "the new configuration could not start"; the capture mode stays as it was.
- **Fewer password dialogs:** after you cancel the administrator dialog, the same operation does not ask again (one click could ask up to four times) and the cancel is recorded as cancelled (macOS); background work (automatic site detection, cloud auto-sync, heartbeat, daily maintenance, official nodes) never shows a dialog — in TUN mode, changes that need authorisation are not applied in the background: official nodes wait until you open the dashboard, app changes appear in Apps as a card to confirm, and subscription, cloud content and auto-sync updates are rolled back (auto-sync and site detection retry after 24 hours; you can refresh or pull by hand); rule files left behind by a cancelled change no longer make every later apply ask again (macOS).
- **Turning the proxy on in TUN mode:** when that needs authorisation it runs as a background job the dashboard follows, instead of falsely reporting a failure after 25 seconds.
- **More reliable rollback:** a TUN daemon left running in System Proxy mode is stopped at your next change (which asks for the administrator password); a failed rollback step no longer skips the rest; when a switch to TUN fails and rolls back to System Proxy, the user core's start at login and restart after a crash are no longer turned off; "stopped" is recorded only once the daemon is really gone.
- **Other fixes:** failed updates from the dashboard record the step that failed and why (macOS); pasted server data is removed after a failed import as well; the installer copies lib and data to a temporary folder, checks them and swaps them in whole, so a running service never reads half-written files.
- **Behaviour change: `--yes` (and installs without a terminal) no longer overwrite a system proxy set by another program:** when a network service already has other proxy settings, that step is skipped (the originals are backed up to proxy-backup.txt); run `enana on` to replace them when needed. Upgrades (`--upgrade`) still leave the system proxy alone.
- **Behaviour change: in interactive installs, Enter cancels:** the new external sing-box warning and the question about overwriting other system proxy settings default to no, so pressing Enter cancels the install (the overwrite question used to default to yes).
- **New (macOS): external sing-box check before installing or upgrading:** external sing-box programs, launchd jobs, processes, config folders and other listeners on enana's four ports are listed in ~/.enana/foreign-inventory.txt (names, paths and process IDs only, readable only by you; configuration files are never read) and are never stopped or changed. Only a running external sing-box process, a loaded launchd job, or (in Enhanced mode) a default route through another TUN interface asks whether to continue (`--yes` and upgrades only warn); anything else is one informational line. A sing-box installed by Homebrew is not counted as external unless it is running.
- **More honest port check when installing or upgrading:** when a port is in use but its holder cannot be seen (the Enhanced-mode root core), only those ports are listed and the check says it could not confirm them; if another program still holds the proxy port after start, enana says the proxy is not working.
- **Dashboard:** in TUN mode, confirmation dialogs mention that macOS may ask for the administrator password (on Windows, a UAC prompt); a failed update shows the reason, the failed step and the version that was kept, with Retry and View logs; the logs page has a new "Cancelled" result and warns that clearing logs also deletes update records; skipped import lines show "Line N" instead of the link text; "Applying configuration…" in the top bar no longer stays stuck.
- **Exported logs:** now include the last 200 lines of api.log and the most recent failed update, with more masking (custom rule-set and DNS URLs, IPs in hosts, user names, addresses after host=); api.log is split once it passes 5 MB, keeping three older parts.

## 2.3.23 (2026-10-11)

### 中文
- **规则集分目录存放:** 每个规则集单独放在自己的子目录里, 不再几十上百个文件挤在同一个目录, 避免 Mac 上 sing-box 监视规则文件时报「too many open files」、核心起不来。升级时自动整理, 旧文件先保留, 确认新核心启动成功后才清理。
- **升级核心前先试运行 (仅 Mac):** 新核心先在临时端口上试运行, 用的是临时的缓存和日志文件, 不影响正在运行的服务、系统代理和 TUN; 试运行通过后才重启服务。试运行失败时保留原来的核心, 不重启服务。
- **升级核心更安全:** Windows 上新核心先复制到旁边并校验, 确认无误后才停掉当前核心并替换; 替换失败时把原来的核心重新拉起来。Mac 和 Windows 上备份旧核心失败都会直接中止升级, 不下载也不替换。
- **升级失败时先关闭系统代理:** 升级 enana 或 sing-box 核心后, 核心没能起来、而系统代理还指向 enana 时, 会先静默关闭系统代理 (不弹出管理员密码框), 应用不再连接已停止的代理, 并提示运行 enana doctor 查看原因。系统代理模式和 TUN 模式都适用; TUN 模式下若仍无法上网, 也请运行 enana doctor。规则集目录整理失败时保留现有配置, 不写入新配置。
- **升级失败时清理残留的 TUN 路由:** 只删除经 enana 的 TUN 地址转发、所在接口已没有 IPv4 地址的路由; 守护进程或核心还在运行时什么都不删。这项随下一次完整 TUN 安装生效, 需要一次管理员授权。
- **指纹不计入旧文件:** 增强模式的指纹不再包含升级时清理掉的平铺规则文件, 清理它们不会让指纹变化。
- **规则写入更安全:** Mac 与 Windows 都改为先检查全部规则文件、全部通过后才写入, 有一个不合格时其余文件一个都不改; Windows 遇到文件被占用会重试。
- **自定义规则集删除:** 名称里含 `/` 的记录会被拒绝, 删除时不会删到规则目录之外。

### English
- **Rule sets in their own folders:** each rule set now has its own sub-folder instead of dozens or hundreds of files in one directory, which made sing-box report "too many open files" on macOS and the core would not start. Upgrading reorganises them automatically; the old files are kept until the new core has started, then removed.
- **Trial run before upgrading the core (macOS only):** the new sing-box core first runs on temporary ports with temporary cache and log files, without touching the running service, the system proxy or TUN; the service restarts only after the trial passes. If the trial fails, the previous core is kept and the service is not restarted.
- **Safer core upgrade:** on Windows the new core is copied beside the current one and verified first; only then is the running core stopped and replaced, and if the replacement fails the previous core is started again. On both systems, if the old core cannot be backed up, the upgrade stops before anything is downloaded or replaced.
- **A failed upgrade turns the system proxy off first:** after upgrading enana or the sing-box core, if the core does not start while the system proxy still points at enana, the proxy is turned off quietly (no administrator prompt) so apps stop connecting to the stopped proxy, and enana doctor is suggested. This applies to both System Proxy and TUN mode; in TUN mode, if the network is still down, run enana doctor too. If reorganising the rule-set folder fails, the current configuration is kept.
- **Leftover TUN routes cleaned up after a failed upgrade:** only routes that go through enana's TUN address on an interface with no IPv4 address are removed, and nothing is removed while the daemon or core is still running. This takes effect with the next full TUN install, which needs one administrator approval.
- **Fingerprint ignores old files:** the enhanced-mode fingerprint no longer counts the flat rule files an upgrade removes, so removing them does not change it.
- **Safer rule writes:** on macOS and Windows, every rule file is checked before any is written, so one bad file leaves all the others unchanged; on Windows a busy file is retried.
- **Custom rule-set delete:** names containing `/` are rejected, so deletion cannot reach outside the rules folder.

## 2.3.22 (2026-10-11)

### 中文
- **换电脑登录更顺:** 在新电脑第一次登录某个账号时, 会先问一次「是否同步到这台电脑」; 确认后才取回服务器和规则, 取消则什么都不动。
- **界面偏好独立同步:** 表格每页条数、侧栏、主题等界面习惯, 登录账号后自动同步到你的其它电脑, 不再依赖「云端同步」开关。
- **退出账号不关代理:** 退出账号后代理开关、模式、你自己的服务器和规则都保留; 官方节点和登录令牌照常清除。切换账号, 或登录到另一个账号时, 会关闭代理。
- **诊断摘要:** 默认关闭; 只上传错误的次数和分类, 不再包含原始错误文字; Windows 也会附带辅助服务的日志。
- **Windows:** 「辅助服务未运行」只在真正连不上时出现; 导出日志按钮保持可用, 失败时给出原因, 不再一直「正在读取」; 增强模式切换的后台任务意外退出时会标记为失败。
- **应用列表:** 最近 7 天识别到的应用排在最前面, 最新的在最上。
- **云端配置快照:** 删除云端快照时只清空内容、保留版本号, 旧版本的推送会收到冲突, 不会静默覆盖新内容。
- **日志导出:** 配置段里的 Windows 用户名已打码。
- **登录页:** 诊断摘要的说明与默认设置一致 (默认关闭)。

### English
- **Easier on a new computer:** the first time you sign in to an account on a new computer, it asks once whether to sync to this computer. Confirming brings in your servers and rules; cancelling changes nothing.
- **Preferences sync on their own:** interface preferences such as table page size, sidebar and theme sync to your other computers after sign-in, without the cloud sync switch.
- **Signing out keeps the proxy on:** your proxy switch, mode, your own servers and rules stay as they are; official nodes and the sign-in token are still cleared. Switching accounts, or signing in as a different account, turns the proxy off.
- **Diagnostics summary:** off by default; it sends only error counts and categories, no raw error text. Windows also includes the helper service logs.
- **Windows:** "helper not running" appears only when the connection really fails; the export button stays enabled and explains a failure instead of reading forever; an enhanced-mode switch whose background task died is marked as failed.
- **App list:** apps recognized in the last 7 days come first, newest first.
- **Cloud configuration snapshot:** deleting the cloud copy clears its content but keeps the version, so an older push gets a conflict instead of silently overwriting.
- **Log export:** the Windows username is masked in the configuration section.
- **Sign-in page:** the diagnostics note matches the default (off).

## 2.3.21 (2026-10-10)

### 中文
- **Windows 安装更稳:** 安装所需的运行时 (Git、Node、sing-box) 现在优先从 install.enana.cc 下载, 失败再回退到 GitHub / nodejs.org; 每个文件都仍然按固定的 SHA-256 校验。
- **空闲锁定可以设置:** 设置 → 账号与设备 里选择「无操作多久后需要重新输入密码」, 默认 3 天, 可选 1 分钟到 30 天, 设置会同步到你的其它电脑。
- **网站页:** 英文界面显示英文的网站名和说明; 查询本机 IP 的网站默认直连; 新增一批常用网站; 新增「恢复网站默认」按钮 (清掉网站的改动前先备份)。
- **概述页:** 不再重复显示代理模式 (顶栏和设置里已有)。
- **添加服务器:** 不再显示「保存到云端」选项; 添加的服务器默认同步到云端 (是否加入官方服务器池由云端决定)。
- **Mac 与 Windows 同步发布**。

### English
- **More reliable Windows install:** the runtimes (Git, Node, sing-box) are now downloaded from install.enana.cc first, then from GitHub / nodejs.org if that fails. Every file is still checked against its pinned SHA-256.
- **Configurable idle lock:** Settings → Account & devices sets how long you can be inactive before the password is asked again. The default is 3 days; you can choose 1 minute to 30 days. The setting syncs to your other computers.
- **Sites page:** the English interface shows English site names and descriptions; IP lookup sites default to direct; more common sites are included; a "Restore site defaults" button clears your site changes after taking a backup.
- **Overview:** the proxy mode is no longer shown twice (it is in the top bar and in Settings).
- **Adding servers:** the "save to cloud" option is gone; added servers are synced to the cloud by default (whether they join the shared official pool is decided by the cloud service).
- **macOS and Windows ship together.**

## 2.3.20 (2026-10-09)

### 中文
- **防回滚**: 没有发布序号记录的电脑 (旧版本安装, 或 `.release-seq` 丢失), 比已安装版本旧的清单也会被拒绝。
- **安装失败不再消耗发布序号**: 序号只在安装成功后才记住, 安装失败后重新运行官方命令即可恢复。
- **发布包只从已提交的代码构建**: 工作区有未提交改动时拒绝打包; 清单带 `commit` 字段并纳入签名。Windows 的 `get.ps1` 与已审阅的代码一致。
- **升级时程序文件原子替换**: 正在运行的 `get.sh` 不再被原地覆盖, 升级日志不再出现 `syntax error`。
- **配置阶段失败时还原**: 升级过程中生成配置失败, 会还原升级前的程序文件, 不留下半装的新版本。
- **支付页显示收款地址二维码**: 只编码地址本身; 金额仍以文字显示。
- **终端安装显示进度**: 规则集下载、sing-box 下载、配置生成、服务启动时都有文字提示。
- **2.3.16 之前的版本请重新安装**: 旧版本的应用内升级不校验签名, 重新执行官方安装命令即可恢复签名校验。
- **Mac 与 Windows 同步发布**。

### English
- **Anti-rollback:** computers with no recorded release sequence (an old install, or a lost `.release-seq`) also refuse a manifest older than the installed version.
- **A failed install no longer uses up the release sequence:** the sequence is recorded only after a successful install, so rerunning the official command recovers.
- **Packages come only from committed code:** the build refuses uncommitted changes to tracked files; the manifest carries a `commit` field covered by the signature. The Windows `get.ps1` matches the reviewed source.
- **Atomic program file replacement during upgrades:** the running `get.sh` is no longer overwritten in place; upgrade logs no longer show `syntax error`.
- **Restore on configuration failure:** if generating the configuration fails during an upgrade, the previous program files are restored instead of leaving a half-installed version.
- **Payment page shows a QR code of the receive address:** it encodes the address only; the amount stays in text.
- **Terminal install shows progress text** during the rule-set download, the sing-box download, the configuration step and the service start.
- **Versions before 2.3.16: reinstall:** older versions upgrade in place without checking signatures; rerunning the official install command restores verified upgrades.
- **macOS and Windows ship together.**

## 2.3.19 (2026-10-09)

### 中文
- **防回滚修复**: 没有发布序号记录的电脑 (旧版本安装, 或 `.release-seq` 丢失), 比已安装版本旧的清单也会被拒绝。
- **安装失败不再「消耗」发布序号**: 序号只在安装成功后才记住, 安装失败后重新运行官方命令即可恢复。
- **应用内升级不再把正在运行的 get.sh 覆盖坏**: 程序文件改为先写临时文件再原子替换, 升级日志里不再出现 `syntax error`。
- **发布包只从已提交的代码构建**: 工作区有未提交的改动时拒绝打包; 清单带 `commit` 字段, 并纳入签名。
- **Mac 与 Windows 同步发布**。

### English
- **Anti-rollback fixes:** computers with no recorded release sequence (an old install, or a lost `.release-seq`) also refuse a manifest older than the installed version.
- **A failed install no longer uses up the release sequence:** the sequence is recorded only after a successful install, so rerunning the official command recovers.
- **In-app upgrades no longer corrupt the running get.sh:** program files are replaced atomically (temporary file, then rename), so upgrade logs no longer show `syntax error`.
- **Packages come only from committed code:** the build refuses uncommitted changes to tracked files; the manifest carries a `commit` field and it is covered by the signature.
- **macOS and Windows ship together.**

## 2.3.18 (2026-10-09)

### 中文
- **防回滚**: 发布清单带签名的发布序号 (seq) 和过期时间 (expires)。安装器拒绝比已见过的版本更旧的清单和已过期的清单。确需安装旧版本时,使用 `--allow-downgrade` (Windows 为 `-AllowDowngrade`)。
- **签名提示更清楚**: 区分「取不到清单」「签名无效」「没有 openssl」,并显示签名校验通过。
- **Mac 与 Windows 同步发布**。

### English
- **Anti-rollback:** signed manifests carry a release sequence number (seq) and an expiry. The installer refuses manifests older than a version already seen, and expired manifests. To install an older release on purpose, use `--allow-downgrade` (Windows: `-AllowDowngrade`).
- **Clearer signature messages:** unreachable manifests, invalid signatures and a missing openssl are reported separately, and successful verification is shown.
- **macOS and Windows ship together.**

## 2.3.17 (2026-10-09)

### 中文
- **Windows 安装器校验发布签名**: `get.ps1` 在下载安装包前先校验清单签名 (与 macOS 的 `get.sh` 使用同一把发布公钥), 签名不通过就中止安装。Windows 安装器的签名校验已在 Windows PowerShell 5.1 和 PowerShell 7 上通过 CI 测试。
- **Mac 与 Windows 同步发布**。

### English
- **The Windows installer verifies the release signature:** `get.ps1` checks the manifest signature before downloading the package, using the same release public key as macOS `get.sh`, and aborts if it does not verify. Tested in CI on Windows PowerShell 5.1 and PowerShell 7.
- **macOS and Windows ship together.**

## 2.3.16 (2026-10-09)

### 中文
- **付款（USDT）**: 默认收整数价，只有该价格被占用时才加 +0.01 起的区分尾数；收款槽位保留 24 小时，1 小时付款倒计时只是界面提示；24 小时内按金额精确到账即按时开通。
- **少付、多付、超时到账、重复付款、取消后到账、无法匹配的转账**：一律进入人工处理，不自动开通、不自动退款；订单会显示「已转人工处理」。
- **再次核实**：订单详情里可以立即核查链上到账，同一订单 30 秒内只能点一次。
- **历史订单**：显示时间、交易链接；金额去掉末尾 0。
- **安装包签名**：发布的清单带签名（与云端内容包同一把签名密钥），安装脚本和发布脚本会校验签名，签名不通过就拒绝安装或发布。
- **Windows**: 应用路径识别修正（盘符根目录和共享目录里的程序不再误配），Windows 上不再提示「Mac 登录密码」等文案。

### English
- **USDT payments:** the integer price is used by default; a +0.01 to +0.99 tail is added only while the price is taken on every address. Payment slots are held for 24 hours; the 1-hour countdown is display-only. A transfer of the exact amount within 24 hours activates the plan on time.
- **Underpaid, overpaid, late, duplicate, paid-after-cancel and unmatched transfers** go to manual review: nothing is activated or refunded automatically, and the order shows "Under manual review".
- **Check again:** the order dialog can check the chain now; at most once per order every 30 seconds.
- **Order history** shows time and a transaction link; amounts drop trailing zeros.
- **Signed release manifests:** the manifests carry a signature made with the same key as the cloud content bundles. The installer and the publish scripts verify it and refuse unsigned or altered manifests.
- **Windows:** app-path matching fixed (programs in drive roots and shared folders no longer claim their neighbours); Windows-specific wording replaces "Mac login password" and similar text.

## 2.3.15 (2026-10-09)

### 中文
- **Mac 与 Windows 同步发布**: 本版的所有改动同时进入 macOS 与 Windows 安装包。
- **套餐页「USDT 付款」不再让所有按钮一起转圈**: 只有被点的那个按钮进入加载状态, 卡片不再整块重建; 下单弹窗在服务器返回后立即打开, 不等待刷新。同一时间只允许一笔下单。
- **服务器页、应用页、网站页不再露出 `pin-none`**: 没有固定出口时, 下拉和服务器列表只显示真实的服务器; 出口选项显示「没有固定出口: 已暂停访问」。
- **规则未热更新提示更准确 (N15)**: 只看本次核心启动之后的日志 (每次启动前写入一行标记): 重启并修好监视后提示消失; 监视仍然失败时, 之后的流量日志不会让提示消失。
- **Windows**: 核心启动路径同样写入启动标记, 与 macOS 一致。

### English
- **macOS and Windows ship together:** every change in this release is in both packages.
- **The plan page's "Pay with USDT" no longer spins every button:** only the clicked button shows a spinner, cards are no longer rebuilt, and the invoice opens as soon as the server replies. Only one order can be created at a time.
- **Servers, apps and sites no longer show `pin-none`:** with no fixed exit, dropdowns and the server list show only real servers; the exit option reads "No fixed exit: access paused".
- **More accurate "rules not reloaded" banner (N15):** only the log since the current core start is checked (a start marker is written before each start). The banner clears after a successful restart; while the watch still fails, later traffic logs do not hide it.
- **Windows:** the core start path writes the same start marker as macOS.

## 2.3.14 (2026-10-09)

### 中文
- **概览不再显示 `pin-none` / SOCKS**: 没有固定出口时, 固定出口卡片显示「未设置」并给出添加服务器的提示, 不测延迟、不查出口 IP。
- **文案统一为「暂停访问, 不会直连」**: 无固定出口的提示、孤儿项目提示、删除唯一固定出口的确认、应用页与帮助文案 (中英文)。
- **规则没有热更新时给出提示**: 核心日志出现规则文件监视失败时, 顶部横幅提示「重启核心」, 不再只写日志 (N13)。
- **自动线路的固定出口组**: 同样改为 3 分钟重新检测。
- **添加服务器**: 已部署的服务器提示改为准确描述 (密钥和端口不变, 本机会按新名字再添加一组节点)。

### English
- **The overview no longer shows `pin-none` / SOCKS:** with no Fixed exit the card reads "Not set" with an add-server hint, and latency and exit-IP checks are skipped.
- **Wording now says "paused, never direct"** for the no-fixed-exit hints, orphan notice, sole-exit removal confirmation and the apps help (zh and en).
- **Banner when rule changes were not reloaded:** if the core logs a rule-file watch failure, the top banner offers "Restart core" instead of only writing to the log (N13).
- **Fixed-exit auto group** re-tests every 3 minutes as well.
- **Add server:** the already-deployed hint now says keys and ports stay the same and this computer gets another set of nodes under the new name.

## 2.3.13 (2026-10-09)

### 中文
- **应用「自动线路」不再压过网站规则**: 应用自动单独成规则集, 排在网站直连和目录固定出口之后 (与应用直连一致)。
- **覆盖规则拒绝换行和竖线**: 整串检查, 不再因为按行匹配而把多行内容写进 `overrides.tsv`。
- **文案与行为一致**: 没有固定出口时写明「暂停访问, 不会直连」 (界面、订阅删除提示、出口分配、帮助与 API 文档)。
- **自建服务器**: 「enana 节点」状态以是否已部署为准, 不再因为服务器装了 Node.js 就显示「尚未部署」。
- **Clash API 输出解析**: sing-box 1.14 的 `"now": "x"` (冒号后有空格) 现在能正确读取, 修复出口状态、控制台和健康记录的出口链。
- **自动线路检测间隔** 由 10 分钟改为 3 分钟, 缩短节点失效后的中断时间 (当前节点挂掉后最长约 3 分钟切换)。
- **测速节点**: 换行或逗号分隔都可以 (节点名含逗号时请用换行)。
- **安装脚本**: 没有终端且没有 `--yes` 时直接失败并提示, 不再当作「已取消」正常退出。
- **发布包**: 不再包含 macOS 扩展属性。
- **提示条**: 悬停时计时器不会叠加。

### English
- **App "auto" no longer overrides website rules:** app auto now has its own rule set placed after website direct and catalog fixed exits, matching app direct.
- **Override names reject newlines and `|`:** validation runs on the whole string instead of line by line, so multi-line input can no longer corrupt `overrides.tsv`.
- **Wording matches behaviour:** with no fixed exit, the UI and API docs now say access is paused and never connects directly.
- **Self-hosted servers:** the "enana node" state follows whether enana is deployed, not whether Node.js is installed.
- **Clash API parsing:** `"now": "x"` (space after the colon, as printed by sing-box 1.14) is read correctly, fixing exit status, the console and health chains.
- **Auto-line re-test interval** changed from 10 to 3 minutes, so a dead current node is replaced within about 3 minutes.
- **Speed test nodes** may be separated by newlines or commas (use newlines when a name contains a comma).
- **Installer:** without a terminal and without `--yes`, it fails with a message instead of reporting "Cancelled" with exit 0.
- **Release bundle** no longer carries macOS extended attributes.
- **Toasts:** hover/focus no longer stacks timers.

## 2.3.12 (2026-10-09)

### 中文
- **路由优先级: 应用「直连」排在网站规则之后**。新应用默认直连不再盖过网站的固定出口, AI 等站点不会因此走真实 IP。
- **固定出口为空时 fail-closed**: 没有可用的固定出口时, 相关站点不再静默直连, 而是连接失败 (本地不可达的 `pin-none` 出站)。
- **诊断摘要上传默认关闭** (新安装)。已有的设置保持不变。
- **测速**: 从面板触发的测速日志显示「控制台」; 节点名可以包含逗号; 失败节点的平均延迟返回 `null`, 而不是 `0`。
- **输入校验**: 规则集编号、应用名做白名单 / 长度 / 路径字符检查, 错误返回 `E_INVALID`。
- **系统代理授权**: 修正「不是管理员」的错误分类顺序。
- **自建服务器**: 检测重试日志带 `host:port`; 连接失败提示写明地址和端口; 去掉重复的错误分支。
- **跨平台脚本**: `sed -i` 和 `stat` 改为 BSD / GNU 通用写法 (`sed_inplace`、`file_size`、`file_mtime`、`file_inode`)。
- **界面**:
  - 拼音输入法选字时按回车不再提交 (日志搜索、DNS 弹窗、规则库添加)。
  - 提示条可以关闭; 悬停或聚焦时暂停计时; 错误提示保留 12 秒并以 alert 播报。
  - 没有新应用时隐藏两个相同的「没有新应用」按钮。
  - 支持浏览器前进 / 后退; 页面标题随页面变化。
  - 小按钮的点击区不小于 30px。

### English
- **Routing precedence: app-level "direct" now comes after site rules.** A newly seen app that defaults to direct no longer overrides a website's fixed exit, so AI sites no longer leak the real IP that way.
- **Fail-closed when no fixed exit exists:** sites bound to a fixed exit fail to connect instead of silently going direct (a local unreachable `pin-none` outbound).
- **Diagnostics upload is off by default** for new installs; existing settings are unchanged.
- **Speed test:** panel-triggered runs are logged as "console"; node names may contain commas; failed nodes report `null` average latency instead of `0`.
- **Input validation** for rule-set ids and app names (allow-list, length, no path separators or newlines); errors return `E_INVALID`.
- **System proxy authorization:** "not admin" errors are classified before the generic "not allowed" match.
- **Self-hosted servers:** retry logs include `host:port`; unreachable errors name the address and port; a redundant error branch was removed.
- **Portability:** `sed -i` and `stat` calls go through BSD/GNU-neutral helpers.
- **UI:** IME composition no longer submits on Enter (log search, DNS dialog, rule-library add); toasts can be dismissed, pause on hover/focus, and errors stay 12 s with `role=alert`; the duplicate "no new apps" buttons are hidden; browser back/forward works; page titles follow the route; small buttons have a 30 px hit area.

## 2.3.11 (2026-10-08)

### 中文
- **添加自己的服务器: 部署完成但验证失败时, 状态准确、可以接着验证, 不再逼你重装**。现在端口从不被假定: 界面、错误详情和放行指引用的都是节点实际使用的端口 (例如 443 被网站占用、自动改用 2053 时, 不会再一处写「放行 443」另一处写「放行 2053」)。「远程已部署, 但本机验证没通过」是单独的一种状态: 节点记为**待验证部署** (`vps-pending`, 权限 600), 「我的服务器」里直接出现「待验证」卡片, 点「重新验证」只在本机重新检查 (不再 SSH、不重新部署、不需要密码或私钥); 已有节点不会重复添加、不会被改动 (你改过角色的保持原样), 重新检测也不会再显示「尚未部署」。
- **失败原因按证据分级, 不再一律说成防火墙**: 先做一次不受 TUN 影响的 TCP 预检 (连不上就立刻失败, 不再每个节点白等 36 秒), 再读取服务器上的只读探测结果, 区分「握手没完成 / 服务没在监听 / 被拒绝 / 不可达 / 服务器自身防火墙拦截 / 云平台安全组拦截 / 拦截但无法分辨位置」; 没有证据时明说「无法判断」。服务器自身防火墙和云平台安全组分开说明, 指引里写的是实际端口。
- **自动安装要适应已有服务**: 云端部署剧本的约定已写进 `docs/API.md` (不动已有服务、选空闲端口、部署前先报告 `plan_port`); 本机界面会在部署前显示实际会用的端口和原因 (例如「443 已被占用, 改用 2053」)。
- **TUN (增强) 模式: 重启 enana、自动更新订阅等不再无谓地弹 macOS 管理员密码框**。原因有四: ① 配置指纹把 `rules/.updated`、临时文件和每次切换总开关都会改写的 `default_mode` 也算进去, 所以什么都没变也会判定要重装; ② 「停止」只要 TUN 的 plist 在就弹框, 即使守护进程根本没加载; ③ 「重启」永远走完整的 root 安装; ④ 订阅刷新会把 `servers.jsonl` 重新排序, 配置变了核心就被重启。现在指纹只看真正影响核心的内容, 模式不一致时由运行中的核心补同步; 助手 (v2) 增加只允许 `launchctl kickstart -k system/<写死的标签>` 的 `restart` 动作, 不接受任何参数; 订阅刷新原地合并 (内容相同时一个字节都不动), 命令行 / 定时刷新保留你给节点设置的角色, 多个订阅合并成一次应用。**升级后第一次**仍会要一次授权 (安装新版助手, 指纹也换了), 之后这些操作不再弹框。
- **「固定出口」按应用 / 网站 / 服务分别指定, 并且可见、可管理**。以前界面像是只有一个全局的固定出口, 默认出口只是「第一个固定出口」的隐含约定, 改默认、删服务器或改角色会悄悄改变所有跟随它或绑定它的应用的出口 IP, 绑定到已删除节点的项目会悄悄退回默认。现在: 默认固定出口显式保存 (`pin-default`), 新增「出口分配」页, 列出每个固定出口正在被哪些应用 / 网站 / 服务使用、哪些在跟随默认、哪些成了「孤儿」(出口被删或改了角色); 各处的选择器显示实际落到哪个出口 (「默认 (东京-1)」); 切换默认出口、删除服务器、修改角色、删除订阅之前会先告诉你影响了谁, 让你选择改派到哪个出口 (或让「跟随默认」的钉在原来的出口上), 或明确接受后果, 否则什么都不改 (`E_EXIT_IN_USE`); 可以把一个出口上的全部项目一次移到另一个出口 (一个事务、不重启核心); 孤儿会写进健康事件 `exit_orphans`、终端控制台警告并在总览里列出。可单独指定的固定出口上限 16 → 32, TUN 助手可同步的规则文件上限 60 → 160。
- **会员: 点击不再「没有反应」; 官方线路节点**。收款目前在服务器上是**关闭**的 (配置 `payments_enabled=false`), 以前界面只是静默无效; 现在会明确说明「服务器未开放收款」「邮箱未验证」「登录已失效」等具体状态。验证邮箱后会立刻重新读取套餐。会员的「官方线路」节点由服务端私有地配置 (不进代码仓库): 管理员在服务器上放一个只有 root/enana 可读的配置文件, 服务端每小时导入、筛选 (只保留真正的代理出站, 每种协议白名单, 不接受 detour / 绑定网卡 / 本地路径), 只发给已验证邮箱的有效会员; 本机把它们放在独立的 `official.jsonl` (权限 600, 不进 `servers.jsonl`、快照和导出), 只进「自动」池, 地址不显示、不能删除或修改角色, 退出登录即清除, 离线有 3 天宽限。
- **服务器端上线脚本 `server/update-official.sh`**: 已经跑过 `deploy-billing.sh` 的主机不能再跑它, 现在有专门的脚本: `--set-source` 用隐藏输入把订阅链接写进 `/etc/enana/official.json` (不回显、不进命令历史); `--check` 只检查不改动; 直接运行 = 备份 → 只替换 4 个钩子 → 只重启 `enana-pocketbase` → 检查健康、运营路由、其它服务和 nginx/systemd 文件、`enana-payments` 状态是否不变, 任何一步失败自动回滚; `--sync` 以超级用户登录并立即抓取、只显示数量和错误码。它不读写 `/etc/enana/billing.json`, 不会开关收款。(真实 PocketBase 上验证过：钩子加载前运营路由 404、加载后 401，会让 PocketBase 崩溃的钩子被检测到并回滚)
- **应用页的「安装时间 / 识别时间」不再是空白**: `apps_times_update` 的 awk 在旧文件为空时会把整个文件清空, 所以识别时间永远是空的; 已修复, 旧版本留下的空文件会在下一次扫描自动补回。Windows 上文件创建时间未知 (`%W`=0) 时也不再显示 1970。
- 其它: `.gitignore` 忽略 `__pycache__/`; 补全此前缺失的 23 条英文翻译 (`tools/i18n-check.py` 现在 0 错误 0 警告); `tests/enhanced.sh` 在没有 `/bin/true` 的 macOS 上也能跑; 新增 `tests/vps-pending.sh`、`tests/vps-verify-ui.test.js`、`tests/exits.sh`、`tests/exits-ui.test.js` 以及官方节点的服务端 / 客户端测试, 并加入 macOS CI。
- 仍未修复: TUN 模式下系统 DNS 是局域网路由器地址时的 DNS 劫持盲区 (`tun-dns-bypass`); 临时办法是把系统 DNS 改成 `1.1.1.1` / `8.8.8.8`。ChatGPT App 反复连不上这类问题需要 `enana diag 24` 导出的诊断文件才能下结论。

### English
- **Add your own server: a deployment that finished but failed verification is now described accurately and can be verified again — no reinstall.** The port is never assumed: the UI, the error detail and the firewall guidance all use the port the node really uses (when 443 is taken by a website and enana moves to 2053, one place no longer says "open 443" while another says "open 2053"). "Deployed remotely, not verified locally" is its own state: the nodes are kept as a **pending deployment** (`vps-pending`, mode 600), "My servers" shows an "Unverified setups" card right away, and "Verify again" re-checks on this computer only (no SSH, no redeploy, no password or key). Existing nodes are never duplicated or changed (a role you changed is kept), and re-detecting no longer says "not deployed".
- **Failure reasons are graded from evidence instead of always blaming the firewall.** A TUN-safe TCP pre-check runs first (fails fast; no more 36-second wait per node), then the read-only probe on the server, which separates "handshake did not complete / not listening / refused / unreachable / blocked by the server's own firewall / blocked by the cloud security group / blocked, location unknown". With no evidence it says it cannot tell. The server firewall and the cloud security group are explained separately and the guidance carries the exact port.
- **Automatic installation must fit the services already there.** The contract for the cloud playbooks is now in `docs/API.md` (never touch existing services, pick a free port, report `plan_port` before deploying); the local UI shows the port that will really be used and why (e.g. "443 is in use, using 2053") before deploying.
- **TUN (Enhanced) mode: restarting enana, refreshing subscriptions and similar actions no longer show the macOS administrator password dialog for no reason.** Four causes: (1) the config fingerprint included `rules/.updated`, temp files and `default_mode` (rewritten by every master-switch toggle), so "nothing changed" still looked like a change and triggered a full reinstall; (2) "stop" prompted whenever the TUN plist existed, even when the daemon was not loaded; (3) "restart" always ran the full root install; (4) a subscription refresh reordered `servers.jsonl`, which changed the generated config and restarted the core. Now the fingerprint covers only what really affects the core and a running core is re-synced to the right mode; the helper (v2) gets a `restart` action that can only run `launchctl kickstart -k system/<baked-in label>` and takes no arguments; subscription refresh merges in place (an identical refresh leaves the file byte-identical), command-line / scheduled refresh keeps the roles you gave existing nodes, and several subscriptions are applied once. **The first restart after upgrading** still asks once (installs the new helper, and the fingerprint changed); after that these actions never prompt.
- **"Fixed exit" can be assigned per app / site / service, and it is visible and manageable.** Before, the UI looked as if there were one global Fixed exit; the default was only implied by the first Fixed exit, changing the default, deleting a server or changing a role silently changed the exit IP of everything following or bound to it, and items bound to a deleted node silently fell back. Now the default Fixed exit is stored explicitly (`pin-default`) and a new "Exit assignment" tab lists, per Fixed exit, which apps / sites / services use it, which follow the default, and which are "orphans" (exit deleted or re-roled). Pickers show where the item really goes ("Default (Tokyo-1)"). Before you change the default, delete a server, change a role or delete a subscription it tells you who is affected and lets you reassign them to another exit (or pin the ones that follow the default to the old exit) or explicitly accept the consequences — otherwise nothing changes (`E_EXIT_IN_USE`). All items on one exit can be moved to another in a single transaction without restarting the core. Orphans appear as the `exit_orphans` health event, in the terminal console and in the overview. The cap of individually assignable Fixed exits is 16 → 32 and the TUN helper's rule-file allow-list 60 → 160.
- **Membership: clicking is no longer silently "nothing happens"; official route nodes.** Payment receiving is currently **off** on the server (`payments_enabled=false`); the UI used to do nothing and now says so explicitly ("receiving is switched off on the server", "email not verified", "sign-in expired"). The plan is re-read right after the email is verified. Official route nodes for members are configured privately on the server (never in the repository): the operator puts a root/enana-readable config file on the server, the server imports hourly and filters (real proxy outbounds only, per-protocol allow-lists, no detour / bound interfaces / local paths) and serves them only to an active plan with a verified email; the client keeps them in a separate `official.jsonl` (mode 600, not in `servers.jsonl`, the snapshot or exports), AUTO pool only, address hidden, not deletable or re-roleable, cleared on sign-out, with a 3-day offline grace.
- **Server-side rollout script `server/update-official.sh`:** a host that already ran `deploy-billing.sh` must not run it again, so there is a dedicated script. `--set-source` writes the subscription URL into `/etc/enana/official.json` from a hidden prompt (no echo, not in shell history); `--check` validates and changes nothing; a plain run = back up → replace only the 4 hooks → restart only `enana-pocketbase` → verify health, the operator routes, that other services, nginx/systemd files and `enana-payments` are unchanged, and roll back by itself on any failed step; `--sync` signs in as the superuser and fetches now, showing only counts and error codes. It never reads or writes `/etc/enana/billing.json`, so it cannot switch payment receiving on or off. (Verified against a real PocketBase: operator route 404 before / 401 after, and a hook that crashes PocketBase on load is detected and rolled back.)
- **Apps page: "Installed" / "Detected" times are no longer blank.** The awk in `apps_times_update` emptied the whole file whenever the old file was empty, so detection times were never recorded; fixed, and an empty file left by older versions is refilled on the next scan. On Windows an unknown creation time (`%W`=0) no longer shows 1970.
- Also: `.gitignore` ignores `__pycache__/`; 23 previously missing English translations were added (`tools/i18n-check.py` now reports 0 errors, 0 warnings); `tests/enhanced.sh` runs on macOS without `/bin/true`; new `tests/vps-pending.sh`, `tests/vps-verify-ui.test.js`, `tests/exits.sh`, `tests/exits-ui.test.js` and server/client tests for official nodes, all in macOS CI.
- Still not fixed: the DNS-hijack blind spot in TUN mode when the system DNS is the LAN router (`tun-dns-bypass`); workaround: set the system DNS to `1.1.1.1` / `8.8.8.8`. Recurring ChatGPT-app disconnects need the `enana diag 24` export before any conclusion can be drawn.

## 2.3.10 (2026-10-06)

### 中文
- **TUN (增强) 模式: 改应用 / 网站的代理策略不再弹管理员密码框**。以前 TUN 下每改一次「应用 / 网站走不走代理、走哪条线」就要重启 root 服务, 每次都是一次新的系统授权 (打开应用、开启某些功能时反复弹出)。现在策略规则 (`ovr-*.json`) 只作为**数据**写进 root 快照里, 核心自己热加载, 不重启、不弹框。升级后**第一次**需要重启 TUN 服务时 (改策略或重新进入 TUN) 仍要授权一次 (安装规则同步助手), 之后改策略都免密。助手只接受固定名字的规则集文件和 4 种匹配键 (域名 / 域名后缀 / 进程路径正则 / 进程名), 值必须是不含控制字符的字符串, 先全部校验再写入; 不接受路径、命令、可执行文件或核心配置, 所以最坏结果是你自己的流量路由被改, 拿不到 root。核心配置本身的改动 (节点、端口、DNS 等) 仍需要授权, 因为那是可执行配置。卸载时一并删除助手。
- **健康探测: TUN 模式下节点「100% 可达、几毫秒」是假象**。TUN 在本机直接应答 TCP 握手, 旧的服务器端口探测永远成功, 所以「日本节点 100% 可达」同时访问记录里却有连接超时。现在 TUN 下的探测绑定到物理网卡 (`IP_BOUND_IF`), 真正去连服务器; 新记录带 `probe=bound`。
- **新增判定 `node-connect-timeouts`**: 经某台服务器的连接真的有较多连不上 (固定出口 ≥ 3%、其它 ≥ 8%, 且样本足够) 时, 直接指出是这台服务器 / 线路的问题 (`blame=node`), 并给出连接数 / 超时数 / 百分比; 最近 30 分钟仍在发生时置信度为 high。固定出口不会漂移到别的国家, 它不稳定时 ChatGPT / Claude 会直接受影响。
- 导出里 TUN 下的 `listen.*` 现在写成 `root-service(not visible to lsof)`, 不再显示成 `none` 引起误会 (root 服务的监听端口普通用户的 `lsof` 看不到)。
- 已知问题 (已能诊断, 尚未修复): TUN 模式下系统 DNS 是局域网路由器地址时, DNS 劫持看不到这些查询 (`tun-dns-bypass`); 临时办法是把系统 DNS 改成 `1.1.1.1` / `8.8.8.8` 之类的公共地址。

### English
- **TUN (Enhanced) mode: changing an app / site proxy policy no longer shows the administrator password dialog.** Before, every change of "does this app / site use the proxy, and which route" restarted the root service, and each restart was a fresh system authorisation (so it kept appearing when opening apps or enabling some features). Policy rules (`ovr-*.json`) are now written into the root snapshot as **data only** and the core hot-reloads them: no restart, no dialog. The **first** TUN restart after upgrading (a policy change or re-entering TUN) still asks once (to install the rule-sync helper); policy changes after that need no password. The helper accepts only the fixed rule-set file names and 4 match keys (domain / domain suffix / process-path regex / process name), values must be strings without control characters, and everything is validated before anything is written. It accepts no paths, commands, executables or core configuration, so the worst case is your own traffic routing being changed, never root. Changes to the core configuration itself (servers, ports, DNS …) still need authorisation because that is executable configuration. Uninstall removes the helper.
- **Health probes: "100% reachable in a few ms" for a node was an illusion in TUN mode.** TUN answers the TCP handshake locally, so the old server-port probe always succeeded — a node could show 100% reachable while the access log had connect timeouts. Probes in TUN mode are now bound to the physical interface (`IP_BOUND_IF`) and really reach the server; new records carry `probe=bound`.
- **New verdict `node-connect-timeouts`:** when connections through one server really do fail to connect (pinned exit ≥ 3%, others ≥ 8%, with enough samples) it says so directly (`blame=node`) with connections / timeouts / percentage; confidence is high if it is still happening in the last 30 minutes. A Fixed exit never drifts to another country, so when it is unstable ChatGPT / Claude are hit directly.
- In TUN the exported `listen.*` now reads `root-service(not visible to lsof)` instead of `none` (an ordinary user's `lsof` cannot see a root service's listeners).
- Known issue (diagnosable, not yet fixed): in TUN mode, when the system DNS is the LAN router, DNS hijack never sees those queries (`tun-dns-bypass`); a workaround is to set the system DNS to a public address such as `1.1.1.1` / `8.8.8.8`.

## 2.3.9 (2026-10-05)

### 中文
- **修复: 「固定出口」是空的时, 选了固定出口的应用 / 网站 (如 ChatGPT、Claude) 其实一直在直连**, 用的是你的真实 IP, 所以即使总开关开着、节点都正常, OpenAI 也会报 `unsupported_country_region_territory` —— 以前整个系统都看不出来。现在: 状态里新增 `pin=ok|empty`, 变空时写进操作记录; 终端控制台的「固定出口」下面直接警告; 后台概览页的提示改成准确的说法 (会直连、用真实 IP); 自动判定新增 `pin-empty`。要解决: 在「服务器」页把一台服务器设为固定出口。
- **系统代理: 授权一次, 之后不再弹密码框**。macOS 的管理员密码框每次调用都是新的授权, 以前每次要改系统代理 (比如新出现 `iPhone USB` 这类网络服务) 都会再弹一次。现在第一次授权时, 同一次授权里安装一个只做「改系统代理」的小程序 (root 所有、用户改不了、端口写死、只开放给你的账户免密调用, 写入前用 `visudo -cf` 校验), 之后打开 / 关闭系统代理都不再弹窗; 卸载时一并删除。已有免密 sudo 的用户不受影响。
- **sing-box 核心: GitHub 慢或连不上时有官方备用下载渠道, 升级只提示和当前版本兼容的**。安装器先试 GitHub, 速度低于 200 KB/s 就立刻换 `install.enana.cc/dl/core/` (逐个校验 SHA-256, 所以这个目录不需要被信任) —— 以前 GitHub 只有十几 KB/s 时会白白等 15 分钟。后台的「核心可更新」不再直接跟 GitHub 的最新版走, 而是读一份项目签名的兼容清单 (`tools/build-core-manifest.sh` 生成, 防回滚), 只提示测试过、和当前 enana 兼容的版本。
- **日志系统补强 (更容易判断「为什么」)**: 总开关每一次变化记录调用链 (`总开关变更`); 核心每一次重启记录是谁触发的 (`重启核心`); 会话心跳记录最近一次结果和最近一次成功的时间, 被退出登录时带上 `since_ok_s` / 云端原始原因 / 响应码, 能区分「真被踢」和「令牌被拒」; 自动判定的 `node-down` 改成按角色判断 (38 台里坏 1 台自动节点不再被当成主因), 新增 `pin-empty` 和 `tun-dns-bypass` (TUN 模式下系统 DNS 指向局域网地址、拿到被污染答案)。详见 `docs/DIAGNOSTICS.md`。
- **诊断摘要上传 (可关闭)**: 登录后和出现异常时 (代理被自动关闭、系统代理被关、核心反复重启、固定出口变空) 自动向官方云端上传一份**不含网站、应用名、IP、服务器地址、密码和令牌**的摘要 (白名单生成, `enana diag-preview` 可以看到下一份传什么), 云端保留 7 天; 完整诊断 (含域名和应用名) 只在你点「发送完整诊断」时才上传并给一个报告编号; 设置 → 日志里可以关闭自动上传、随时删除已上传的内容。仅 macOS。
- **卸载时释放云端设备名额**: 以前卸载不通知云端, 反复卸载重装会占满同账号每个平台 2 台的名额。
- 已知问题 (已能诊断, 尚未修复): TUN 模式下, 系统 DNS 是局域网路由器地址时, DNS 劫持看不到这些查询, 可能拿到被污染的地址 —— 判定 `tun-dns-bypass` 会指出来。

### English
- **Fix: with an empty Fixed exit, apps and sites set to use it (e.g. ChatGPT, Claude) were actually connecting directly** with your real IP, so OpenAI answered `unsupported_country_region_territory` even though the master switch was on and every node was healthy — nothing in the system could tell. Now: the state carries `pin=ok|empty` and a change is written to the operation log; the terminal console warns under "Fixed exit"; the dashboard overview note now says what really happens (direct, real IP); the automatic verdict has `pin-empty`. To fix it, set one server as the Fixed exit on the Servers page.
- **System proxy: authorise once, never see the password dialog again.** macOS's admin dialog is a new authorisation every time, so every system-proxy change (e.g. a newly appearing `iPhone USB` service) prompted again. Now the first authorisation also installs a tiny helper that does only "change the system proxy" (root-owned, not editable by you, port baked in, passwordless sudo for your account only, validated with `visudo -cf` before it is written); afterwards switching the system proxy never prompts. It is removed on uninstall. Users who already have passwordless sudo are unaffected.
- **sing-box core: an official fallback download when GitHub is slow or unreachable; upgrades offer only compatible versions.** The installer tries GitHub first and switches to `install.enana.cc/dl/core/` as soon as the speed drops below 200 KB/s (every file is SHA-256-checked, so that directory need not be trusted) — previously a 15 KB/s GitHub made it wait 15 minutes. The dashboard's "core update" no longer follows GitHub's latest; it reads a project-signed compatibility manifest (`tools/build-core-manifest.sh`, rollback-protected) and offers only tested versions compatible with the running enana.
- **A stronger log trail (easier to tell why):** every master-switch change records its call chain (`总开关变更`); every core restart records who triggered it (`重启核心`); the session heartbeat records its last result and last success, and a forced sign-out now carries `since_ok_s`, the cloud's raw reason and response code, which separates "really kicked" from "token rejected"; the automatic `node-down` verdict is now role-aware (one broken Auto node out of 38 is no longer the headline) and `pin-empty` and `tun-dns-bypass` (TUN mode where the system DNS is a LAN address and returns poisoned answers) are new. See `docs/DIAGNOSTICS.md`.
- **Diagnostics summary upload (can be turned off):** after sign-in and when something goes wrong (proxy switched off automatically, system proxy turned off, core restarting, Fixed exit becoming empty) a summary with **no websites, app names, IPs, server addresses, passwords or tokens** is uploaded to the official cloud (built from an allow-list; `enana diag-preview` shows the next one) and kept for 7 days. Full diagnostics (with domains and app names) are uploaded only when you click "Send full diagnostics", and you get a report code. Settings → Logs lets you switch the automatic upload off and delete what was uploaded at any time. macOS only.
- **Uninstall now frees the cloud device slot.** Before, reinstalling repeatedly could fill the account's 2 slots per platform.
- Known issue (diagnosable, not yet fixed): in TUN mode, when the system DNS is the LAN router, DNS hijack never sees those queries and may get poisoned answers — the `tun-dns-bypass` verdict points it out.

## 2.3.8 (2026-10-04)

### 中文
- **仪表盘可以直接开启系统代理, 不再需要终端**: 以前总开关只切换核心的分流模式, 系统代理只能靠终端 `enana on` (要在终端里输入管理员密码); 退出账号、`enana off` 之后用仪表盘重新开启代理, 浏览器和 ChatGPT 等 App 仍然是直连。现在打开总开关会一并让系统代理指向 enana (后台任务; macOS 可能弹出「输入 Mac 登录密码」的原生窗口, 和 Enhanced/TUN 授权用的是同一种), 失败或被取消时顶部提示条和概览里都有「一键开启系统代理」按钮。系统里正在使用别的代理设置 (其它代理软件) 时不会擅自覆盖, 由你确认后接管; Enhanced/TUN 模式不使用也不改动系统代理。每次修改都会回读确认并写进操作记录 (授权方式 / 失败原因)。
- **日志系统补全, 一份导出就能判断「是服务器不稳还是 enana / 本机设置的问题」**: 新增 `verdict` 自动判定 (原因 + 归因 client / node / exit-ip / network + 证据)、`health` 连接健康记录 (每分钟本机直连服务器端口的 TCP 探测; 约每 5 分钟经本机代理访问 Google / chatgpt.com / api.openai.com, 403 = 出口 IP 被 OpenAI 限制, 以及不经代理的苹果对照站点)、`health_summary` 分桶统计和 `outages` 故障时段。系统代理 / 核心进程 / 总开关 / 登录 / 网络接口的变化 (含「什么时候开始不对的」)、核心崩溃重启、休眠间隔、会话心跳失败与恢复、被云端退出登录 (原因、HTTP 状态、当时总开关) 都会写进操作记录; 终端 / 控制台里改总开关也不再没有记录。导出里增加 launchd 退出码 / 重启次数和会话状态。`tools/diag-summary.py` 先输出自动判定。
- **设置 → 代理 → 恢复默认规则**: 规则被改乱了, 一键回到官方默认。清掉应用 / 网站的代理设置、网站 / 服务的出口开关、规则集开关、自定义规则集 / 软件 / 域名 / 解析、DNS 和自动识别, **强制重新下载云端官方内容 (签名校验)**, 并像第一次安装那样重新识别应用; 不使用「云端同步」里保存的那一份 (它可能已经带着错误的设置)。离线 / 没登录时用本机已验证的官方内容并说明原因。服务器、订阅、账号和设置不动。重置前自动备份, 可以一键撤销; 失败时整体回滚。
- **流量页修复: 10 月 3 日等历史日期的流量显示为 0 / 缺失**: 根因是流量统计脚本里一处 Perl `local $/` 泄漏到后面的读取, 从第二天起每天的数据被读成「一整行」并重复累加, 总量变成「最后一分钟」。已修复, 并在读取时合并重复行 (已损坏的历史自动恢复); 每天记录采样分钟数, 界面区分「没有流量」和「那天没有采集到数据」。
- **应用页**: 新增「今日流量」(每个应用的流量) 和「安装时间 / 识别时间」两列; 「操作」列的按钮 (详情 / 保持关闭 / 删除) 现在每行都能看到。
- **所有表格都可以点击表头排序** (升序 → 降序 → 取消, 记住上次的选择, 读屏可用): 应用 / 服务器 / 我的服务器 / 连接 / 流量 / 规则库 / DNS / 测速 / 导入预览 / 日志。
- **网站页**: 顶部标签改成下划线样式, 二级导航靠左、带小标题和强调条, 层级一目了然。
- 健康记录只存在本机, 不含服务器地址、凭据或访问过的网站; 随「操作记录」开关和保留时长一起管理; 仅 macOS (Windows 之后跟进)。详见 `docs/DIAGNOSTICS.md`。

### English
- **Turn the system proxy on from the dashboard, no terminal needed.** The master switch used to flip only the core's routing mode; the system proxy could be set only by `enana on` in a terminal with an administrator password, so after logging out or `enana off` the dashboard switch left browsers and apps such as ChatGPT connecting directly. The master switch now points the system proxy at enana too (a background job; macOS may show its native password window, the same mechanism as Enhanced/TUN). A banner and the Overview offer a one-click button when it fails or is cancelled. Another tool's proxy settings are never overwritten silently, and Enhanced/TUN neither uses nor changes the system proxy. Every change is read back and logged with the authorization method and failure reason.
- **A complete diagnostics trail: one export tells whether the server, the exit IP or the local setup is at fault.** New `verdict` (cause, blame client/node/exit-ip/network, evidence), `health` (per-minute direct TCP probes of your server ports; about every 5 minutes probes through the local proxy to Google, chatgpt.com and api.openai.com — 403 means the exit IP is restricted by OpenAI — plus an Apple control site that bypasses the proxy), `health_summary` and `outages`. State changes (system proxy, core process, master switch, login, network interface), core restarts, sleep gaps, heartbeat failures and recoveries, and cloud-ended sessions (reason, HTTP status, master-switch state) go into the operation log; terminal changes of the master switch are logged too. `tools/diag-summary.py` prints the verdict first.
- **Settings → Proxy → Reset rules**: put every rule back to the official defaults in one click. It clears app / site proxy settings, site / service exit switches, rule-set switches, custom rule sets / apps / domains / DNS records, DNS settings and auto-detection, **force-downloads the official cloud content again (signature checked)** and re-detects apps as on a first install. The copy saved in Cloud sync is never used (it may already contain mistakes). Offline or signed out, the official content already on the computer is used and the reason is shown. Servers, subscriptions, your account and settings are untouched. A backup is taken first so the reset can be undone in one click; a failed reset rolls back completely.
- **Traffic page fix: Oct 3 and other past days showed 0 / were missing.** Root cause: a Perl `local $/` in the statistics script leaked into later reads, so from the second day on each file was read as one giant row and per-minute rows were added up repeatedly, leaving the last minute as the total. Fixed, and duplicate rows are merged on read (damaged history is restored); every day now records how many minutes were sampled so the page can tell "no traffic" from "no data was collected".
- **Apps page**: new "Today's traffic" (per app) and "Installed / detected" columns; the Actions column (Details / Keep off / Remove) now shows its buttons on every row.
- **Every table sorts by clicking its header** (ascending → descending → off, remembered, screen-reader friendly): apps, servers, my servers, connections, traffic, rule sets, DNS, speed test, import preview and logs.
- **Sites page**: underline-style top tabs and a left-aligned secondary navigation with a caption and accent bar, so the two levels are clearly distinct.
- Health records stay on the computer, contain no server addresses, credentials or visited sites, follow the operation-log switch and retention, and run on macOS only for now. See `docs/DIAGNOSTICS.md`.

## 2.3.7 (2026-10-04)

### 中文
- Mac 与 Windows 共用 Pro 套餐、余额和邮箱验证界面。套餐按整段期限显示总价; 余额购买与每月 4 USDT 自动续费均需用户确认, 续费默认关闭。
- TRC20 订单弹窗显示服务器生成的六位小数完整金额、地址、付款期限与链上状态, 支持复制、关闭、刷新及取消; 关闭不取消订单, 取消或过期后不再提供付款复制按钮。到账和权益只由服务器确认。
- 本地账号接口严格验证请求, 固定转发云端路径; 超时重试沿用操作编号以防重复建单或扣款。切换账号清除付款界面状态, 邮件重发有限流, 网络故障保留离线登录。
- 增加真实 PocketBase / SMTP 设置回滚、客户端付款状态和本地 CGI 身份鉴权测试。管理员邮件配置助手仅供服务器本地命令使用, 不进入客户端包、不输出密码。
- 专用 Claude 线路显示“暂无”。正式收款仍关闭, 官方节点交付与用户服务器主动共享仍待实现和验收; 此版本不代表 Pro 已上线。

### English
- Share Pro catalog, wallet and email verification UI on macOS and Windows. Display full-term totals; confirm balance purchases and opt-in 4 USDT monthly renewal.
- Show exact six-decimal server invoices with bounded status polling, copy controls, closure and cancellation. Disable payment copying for closed or expired invoices; only the cloud can confirm settlement and entitlement.
- Authenticate and normalize local billing requests, retain idempotency keys across unknown outcomes, discard stale account state and preserve offline login on network failure. Add real database, administrator SMTP rollback, CGI and UI coverage without real transfers.
- Show an empty dedicated Claude pool. Receiving remains disabled pending official-node delivery and server-sharing acceptance; this is not a complete Pro launch.

## 2.3.6 (2026-10-04)

### 中文
- Mac 与 Windows 终端菜单统一为每行一个操作, 输入完整选项后按 Enter 执行; 卸载项标红, 移除菜单底部冗长的命令列表。返回操作也改为按 Enter。
- 完整卸载删除全部本机安装数据, 包括账号缓存、节点、订阅、设置、日志、证书、备份与私有运行时; 取消保留数据选项。Mac 同步检查删除结果, Windows 在 Bash 退出、文件释放后删除; 清理失败明确报错。
- Mac 保存系统代理配置快照, 卸载时还原 enana 修改的代理字段与绕过列表, 保留后来改成的其它代理、PAC 和 DNS; 老版本没有完整快照时清除属于 enana 的 localhost 代理字段。两端清理没有任务记录的 TUN 残留目录, Windows 同时清理自己的 `.next` / `.previous` 快照。
- Mac 停止当前安装拥有的后台任务及子进程, 防止卸载后任务重建数据; 保留其它程序与 shell 设置。增加真实终端输入、独立 SystemConfiguration 试验文件、进程归属和完整删除验收。

### English
- Share a vertical terminal menu across macOS and Windows, require Enter after the complete option, color uninstall red and remove the long command footer.
- Fully remove local installation/user data, caches, backups, certificates and private runtimes. Report cleanup failures instead of delayed, unchecked success; remove the keep-data option.
- Restore owned macOS proxy fields and bypass lists from a receipt while retaining foreign endpoints, PAC and DNS. Clean orphaned TUN snapshots on both platforms and stop detached installation jobs without touching unrelated programs.

## 2.3.5 (2026-10-04)

### 中文
- 修复 Windows 安装/启动时额外出现空白终端、关闭该终端后仪表盘失联的问题: 计划任务改用无控制台的 Windows GUI 启动器, Node 子进程使用 `CreateNoWindow`, 服务不再依附可关闭的控制台。用户主动运行 `enana` 的终端菜单保持不变。
- 启动器从随包审核的 C# 源码使用 Windows 自带的 .NET Framework 编译, 等待后台退出并保留退出码, 继续使用原有计划任务重启策略。增加仅含固定事件/数字的 `launcher.log` 与诊断中的启动方式检查。
- 自动测试检查真实子进程没有附加控制台、输出管道不会阻塞、失败退出码和缺失运行时日志; 原生安装验收检查任务/进程归属、关闭调用终端后后台可访问及干净关闭任务。Windows ARM64 用户的关窗验收仍需升级后确认。

### English
- Fix the extra blank Windows terminal whose closure stopped the dashboard. Schedule a GUI-subsystem launcher and create Node without a console; retain the interactive `enana` menu.
- Compile reviewed launcher source with the built-in .NET Framework, wait for worker exit and preserve scheduler exit/restart behavior. Add bounded metadata-only launcher diagnostics.
- Exercise native console attachment, pipe draining, exit propagation, missing-runtime failures, actual scheduled-task ownership and dashboard survival after a caller terminal exits.

## 2.3.4 (2026-10-04)

### 中文
- 修复普通 Windows PowerShell 安装/升级时 `Set-Acl` 请求 `SeSecurityPrivilege` 并失败的问题。目录权限通过 .NET 只保存已修改的访问控制和所有者部分, 不触碰审计权限; 保留当前用户、SYSTEM、管理员的私有目录权限与 TUN 的管理员所有权。
- 增加真实 Windows 令牌测试: 删除审计特权后创建并再次加固目录, 检查当前用户可读写、无公共访问权限。管理员 CI 不再掩盖普通用户安装的这类失败。

### English
- Fix regular-user Windows installation failing because PowerShell Set-Acl reapplies audit security sections requiring SeSecurityPrivilege. Persist only modified directory access/owner sections through .NET, preserving private access rules and administrator ownership for TUN snapshots.
- Test real Windows directory hardening under a token with the audit privilege removed, including repeated calls, file access and absence of public access rules.

## 2.3.3 (2026-10-04)

### 中文
- 修复 Windows 无参数 `enana` 直接打开浏览器、无法通过终端查看或恢复服务的问题。现在复用终端控制台, 按 `1` 打开仪表盘; 重定向输入时输出状态。
- 修复 Windows 代理核心启动失败会带着后台一起退出的问题。后台保留用于诊断和恢复, 核心失败记录明确错误并有限频率重试; 恢复成功清除错误状态。
- 计划任务启动错误写入有大小上限、脱敏的 `worker.log`; `enana doctor` 增加原生 Windows 启动任务、退出码、运行时和日志检查, 不依赖后台正常运行。增加真实 Windows 核心故障恢复和 CLI 回归测试。
- 以上修复不表示所有 Windows 11 ARM64 故障已定位: Parallels 来宾现场日志和交互验收仍需检查。

### English
- Restore the shared terminal console for bare `enana` on Windows, so a stopped dashboard can be diagnosed and restarted without first opening an unavailable browser page.
- Keep the Windows dashboard alive when the proxy core fails to start. Record the failure, retry at a bounded rate, and clear the error after recovery.
- Persist redacted, bounded scheduled-task startup logs and add native Windows diagnostics. Cover real failed-core recovery and CLI dispatch in regression tests. Windows 11 ARM64 on-device diagnosis remains separate from x64 CI.

## 2.3.2 (2026-10-03)

### 中文
- 修复 Windows 重复安装后卸载时, 后台分离的 Bash 任务仍占用私有运行时的问题。关闭命令等待核心管理进程真正退出, 升级与卸载按安装目录和用户 SID 清理残留运行时进程; 不按进程名关闭其它项目。
- 补充真实进程关闭等待、分离进程清理和其它进程保留验收。完整官网命令验收开启了浏览器自动访问, 暴露出之前 `-NoOpen` 安装测试没有覆盖的后台任务生命周期。

### English
- Fix detached Bash jobs retaining private runtime executables after Windows reinstall. Shutdown waits for the acknowledged supervisor to exit; upgrade/uninstall clean up remaining processes by installation path and owner SID, retaining unrelated programs.
- Verify real process-exit waiting and native detached-process cleanup with an unrelated-process preservation check. Published-command acceptance opens the dashboard, exercising a job lifecycle omitted by earlier `-NoOpen` installs.

## 2.3.1 (2026-10-03)

### 中文
- 修复 Windows 官网 `irm https://install.enana.cc/get.ps1 | iex` 安装入口的 `Lang` 默认值校验错误。语言默认值改为合法的 `auto`, 自动使用系统语言; 保留显式中文 / 英文选项。
- 补测无参数 `Invoke-Expression`、中文 / 英文 / 其它系统语言与重复执行; 官网下载验收改为在 Windows PowerShell 5.1 的 Restricted 和 Bypass 进程中执行原样安装命令, 防止传入 `-Lang en` 掩盖默认入口故障。

### English
- Fix the Windows website's `irm https://install.enana.cc/get.ps1 | iex` failing before download because an empty default `Lang` was outside its validation set. Use a valid `auto` default and resolve the system culture, retaining explicit Chinese and English options.
- Cover no-argument Invoke-Expression, multiple cultures and retries. Published-download acceptance now executes the documented command unchanged in Windows PowerShell 5.1 Restricted and Bypass processes; an explicit `-Lang en` must not hide a broken default entry point.

## 2.3.0 (2026-10-03)

### 中文
- 增加 Windows 10 2004+ / Windows 11 x64、ARM64 预览版: PowerShell 安装、SHA-256 下载校验、私有 PortableGit/Node 运行时、计划任务、快捷命令、升级失败恢复和本机后台。
- 复用现有仪表盘、API、事务和分流规则, 避免两套平台实现行为分叉。默认保留 System Proxy, 可选择 UAC Enhanced/TUN; localhost/局域网排除与出口网卡绑定保持一致。
- Windows 应用通过原生 EXE 路径匹配, 覆盖应用目录中的辅助进程与版本更新; 普通共享目录仅匹配该 EXE。PIN、网站优先于浏览器兜底的规则体系复用现有实现。
- 增加 WinINet 原配置备份/恢复与外部修改保留, 管理员保护的 TUN 快照和固定官方核心验证, 防止普通用户可写程序作为 SYSTEM 常驻。
- 增加 Windows 原生 CI 和规则、HTTP 请求边界、DNS、ZIP 安全测试。Windows 交互 UAC/TUN、原生应用 OAuth 与 VPN 共存仍需实机验收; 预览标记不声明已完成这些测试。
- 官网 Windows 命令改为可执行 PowerShell 安装入口, 独立 Windows 发布清单与 ZIP; 官网源代码纳入仓库, 便于审计安装说明与产品声明。

### English
- Add the Windows 10 2004+ / Windows 11 x64 and ARM64 preview with PowerShell installation, SHA-256 pinned private PortableGit/Node runtimes, scheduled tasks, native commands, upgrade recovery and the local dashboard.
- Share the existing dashboard, Bash API, transactions and routing generator to prevent platform drift. Keep System Proxy as the default and offer UAC-authorized Enhanced/TUN with local/LAN exclusions and physical-interface egress.
- Match Windows applications by executable paths, including app-directory helpers and version updates; shared directories match only the selected executable. Reuse PIN and website-before-browser routing precedence.
- Restore owned WinINet settings while retaining foreign edits, and run TUN from an administrator-protected snapshot with a reverified official core rather than mutable user code.
- Add native Windows CI and routing, request framing, DNS and safe ZIP regressions. Interactive UAC/TUN, native-app OAuth and VPN coexistence still require Windows device acceptance; this release remains a preview.
- Replace the website's placeholder with the PowerShell bootstrap and independent Windows ZIP/manifest; track website source with the client for reviewable installation claims.

## 2.2.2 (2026-10-03)

### 中文
- 修复刷新页面 / 切回浏览器时自动扫描应用弹出「流量接管方式」进度与完成通知: 自动扫描改为安静跟踪任务, 手动扫描与修改应用 / 网站策略使用各自正确的标题。扫描并未切换接管模式。
- 自动扫描的 60 秒间隔跨页面刷新保留, 回到前台优先读取列表; 并发扫描复用当前任务, 手动重新扫描可立即执行。失败不再显示扫描成功提示。
- 增加实际数据加载、轮询、可见性事件与任务跟踪回归, 覆盖刷新、切回前台、手动操作和失败恢复。

### English
- Fix automatic app discovery showing Capture mode progress and completion notices on reload / return to the browser. Follow automatic scans silently and give manual scans and app/site overrides their own titles; discovery does not switch capture modes.
- Preserve the 60-second automatic scan cadence across page reloads, refresh cached data on foreground kicks, and share concurrent scans. Manual rescans bypass the cadence; failed scans no longer report success.
- Add regressions using the actual data loaders, poller, visibility handler and job tracker for reloads, foreground changes, manual actions and failure recovery.

## 2.2.1 (2026-10-03)

### 中文
- 修复 Enhanced/TUN 配置快照的路径转换: 显式读取配置文件, 防止 Perl 的列表上下文耗尽路径参数, 使 root 核心使用独立的缓存、日志与规则快照。
- 切换到 TUN 时完整卸载旧用户态 KeepAlive 服务, 防止被 launchd 反复拉起; 启动失败时重新注册原用户服务。实现文件变更也会触发快照更新。
- 增强模式升级正确识别 root 核心占用的端口, 保留现有端口和系统代理配置; doctor 显示实际工作的核心服务。
- 旧版核心使用 gVisor TCP/UDP 修复 macOS 内核 TCP 接管的 IPv4 握手失败; 1.15+ 使用上游自有栈。辅助安装脚本放在临时目录, 避免后台进程无法读取 Desktop / Downloads 的 macOS 权限限制。
- 诊断将增强模式下的非显式代理探测标为 tun, 防止误当作物理直连。
- 补充真实配置转换、KeepAlive 卸载 / 失败恢复和 TUN 升级端口保留回归。隔离测试不再读取本机的真实 TUN plist。
- 本机 Gemini 已完成增强接管后的 OAuth token 交换并进入已登录界面; 观察到主程序与辅助程序使用 PIN Tokyo。其它原生应用登录与网络场景仍需各自验收。

### English
- Fix privileged Enhanced/TUN snapshot path rewriting by explicitly reading the config file; Perl list context previously consumed the path arguments, leaving the root core on user cache/log/rule paths.
- Unload the old user KeepAlive job when switching to TUN and re-register it on failed startup, preventing launchd respawns. Changes to snapshot implementation now trigger redeployment.
- Preserve ports owned by the root TUN core during upgrades and retain System Proxy settings; doctor reports the active backend.
- Use gVisor TCP/UDP on legacy cores to resolve macOS IPv4 handshake failures; use the upstream native stack on 1.15+. Stage the installation helper in a temporary directory to avoid protected Desktop / Downloads access failures.
- Label no-explicit-proxy probes as tun during enhanced capture, avoiding false physical-direct interpretations.
- Add actual snapshot conversion, KeepAlive unload/recovery and TUN upgrade port regressions. Isolated tests no longer inspect the host's real TUN plist.
- Verify Gemini OAuth token exchange and signed-in UI on this Mac after enhanced capture; observed main/helper connections use PIN Tokyo. Other native-app logins and network scenarios require separate acceptance checks.

## 2.2.0 (2026-10-03)

### 中文
- 仪表盘无操作自动锁定从 30 分钟延长到 5 小时; 页面锁定保留本机账号与代理运行, 主动退出账号行为不变。
- 新增 macOS 可选增强接管 (Enhanced/TUN): 接管绕过系统代理的公网 TCP/UDP, 复用应用与网站分流; localhost、局域网与核心出口正确排除。升级保留 System Proxy, 开启增强接管需要管理员授权。
- 修复浏览器 Direct/Auto 抢先覆盖网站策略; 原生应用 PIN 优先于网站指定出口, 不回落到自动池。应用页提供增强接管引导, 明确轻量模式的覆盖范围。
- 修复添加服务器、日志导出与其它异步控件重复提交; 显示忙碌状态, 禁用进行中的按钮。
- 添加服务器的只读检测支持取消, 分阶段显示主机指纹 / SSH 登录 / 系统读取、尝试次数及超时; 临时连接失败最多尝试 3 次, 密码、密钥或指纹错误不自动重试。任务无法启动时立即报错, 不再一直显示准备中。
- 节点表格的操作列合并为一个「操作」按钮, 在弹窗集中展示固定出口、自动出口、测速、凭据与删除操作。
- 调整服务器、网站与测速的二级导航; 我的服务器使用表格, 测速操作栏置顶、合并全选/取消全选, 进度在弹窗展示。
- 诊断加入接管模式、路由归属、入站来源及系统 socket/核心连接对照。缺少核心日志不再被当作没有请求的证据。
- 核心配置校验、授权取消/服务启动失败回滚、进程路由和异步组件均增加自动化回归。真实原生 App 登录需要增强接管后的端到端验收。

### English
- Extend the dashboard idle lock from 30 minutes to 5 hours; locking the page keeps the device account and proxy active. Explicit sign-out behavior is unchanged.
- Add optional macOS Enhanced/TUN capture for public TCP/UDP bypassing System Proxy, reusing app/site routing with localhost, LAN and core egress exclusions. Upgrades keep System Proxy; enhanced capture requires administrator authorization.
- Fix browser Direct/Auto overriding site policies; native app PIN takes precedence over site-specific exits and does not fall back to Auto. Guide users to enhanced capture from the Apps page and explain lightweight coverage.
- Prevent duplicate submissions during server setup, log export and other asynchronous actions, with disabled buttons and visible progress.
- Make read-only server detection cancellable, with host-key / SSH login / inspection stages, attempt counts and time limits. Retry transient connection failures at most three times, never rejected credentials or host keys; report launch failures immediately instead of remaining stuck in preparation.
- Replace the node table's action icons with one Actions button opening a dialog for PIN, Auto, tests, credentials and deletion.
- Restructure server, site and speed-test navigation; use a table for owned servers, a top action bar and combined selection toggle for tests, and a progress dialog.
- Include capture mode, route ownership, inbound source and OS socket/core connection comparison in diagnostics. Missing core logs alone do not prove absence of traffic.
- Add schema, cancellation/startup rollback, real process routing and async UI regressions. Native app login still needs end-to-end validation with enhanced capture enabled.

## 2.1.2 (2026-10-03)

### 中文
- **修复: 「服务器 → 添加 / 导入服务器 → 密码 / 密钥」(SSH 一键部署) 面板打不开** —— 浏览器控制台报 `b[k].setErr is not a function`, 面板里只剩一个输入框; 2.1.0 / 2.1.1 都有这个问题, 现在整条部署流程 (检测 → 确认指纹 → 安装依赖 → 部署 → 完成) 在浏览器里走通了。
- 修复: 每次打开后台控制台里都有的两条红色报错 —— `favicon.ico` 403 (现在有标签页图标, 后台也不再对 `/favicon.ico` 返回 403) 和 `api.ipify.org` 连接被重置 (概述页的出口 IP 改由本机辅助服务查询, 浏览器不再自己去访问第三方网站; 手动刷新会让辅助服务重新查一次)。
- 包含 2.1.1 的全部更新: 浏览器默认「开」(并修好升级前被误设成「关」的浏览器)、日志系统重做 (三类日志独立开关 / 一个导出入口 / `enana diag`)、应用识别更完整、固定出口可指定、可选的「自动识别打不开的网站」、界面改进 —— 详见下面 2.1.1 一节。

### English
- **Fix: the “Servers → Add / import servers → Password / Key” (one-click SSH deployment) panel would not open** — the browser console showed `b[k].setErr is not a function` and only one input was left in the panel; 2.1.0 and 2.1.1 were affected. The whole deployment flow (probe → confirm fingerprint → install dependencies → deploy → done) now works in the browser.
- Fix: two red errors in the browser console every time the dashboard opened — `favicon.ico` 403 (the dashboard now has a tab icon and no longer answers `/favicon.ico` with 403) and `api.ipify.org` connection reset (the Overview exit IPs are now looked up by the local helper; the browser no longer contacts third-party sites on its own, and a manual refresh makes the helper query again).
- Includes everything from 2.1.1: browsers default to “on” (and browsers wrongly set to “off” before the upgrade are restored), rebuilt logging (three independent log switches / one export entry / `enana diag`), more complete app detection, selectable fixed exits, optional auto-detect of unreachable sites, UI improvements — see the 2.1.1 section below.

## 2.1.1 (2026-10-03)

### 中文
- **修复: 新装的浏览器会被默认设成「关」(直连)**, 导致浏览器里的网站全都不走代理、打不开 —— 现在浏览器 (能打开网页链接的应用) 默认「开」(跟随规则), 升级时会自动把之前被误设成「关」、而你还没处理过的浏览器改回来。
- 应用识别更完整: 扫描系统自带应用 (含「终端」等 Utilities 子目录)、应用目录里的子文件夹、Spotlight 能找到的应用; 升级后第一次扫描不会把已有的应用当成「新应用」; 「应用」导航上的新应用提示, 打开该页面后即消失。
- 日志系统重做: 操作记录 / 网站访问 / 代理日志三类, 各有独立开关 (设置 → 日志); 保留时长 12 小时 – 30 天 (默认 3 天), 按小时清理。
- 网站访问记录: 一条连接一行, 看得到应用、出口、**为什么直连** (总开关关闭 / 局域网 / 你设为直连的网站 / 你设为「关」的应用 / 国内规则 / 策略)、失败类型和 DNS 解析结果; 支持筛选 / 概览 / 搜索 / 实时; 代理总开关关闭时同样记录。
- 所有会改变路由的操作都有操作记录 (谁、什么时候、从什么改成什么), 包括网站页直接切换出口和断开连接。
- 导出只有一个入口: 日志页「导出」→ 勾选操作记录 / 网站访问 / 代理日志 / 环境快照 + 时间范围, 得到一份自描述的诊断文件 (环境、脱敏后的配置与策略、实时自检、日志); 终端里用 `enana diag`; 格式见 docs/DIAGNOSTICS.md。
- 固定出口有 2 个以上时, 每个应用 / 网站可以指定走哪一个固定出口, 或「在固定出口里自动选」。
- 新功能 (设置 → 自动识别, 默认关闭): 打不开的网站自动加入代理 (先经代理验证), 在「网站」页标记为「自动识别」, 可一键撤销。
- 界面: 「网站」页改为顶部标签 + 左侧分组导航; 测速节点改成表格; 概述里的下载测速保留最近 3 次; 「连接」页显示实时数据 (核心停止后不再保留旧数据); 日志页的按钮不再被截断。

### English
- **Fix: newly installed browsers were set to “off” (direct) by default**, so every site in the browser bypassed the proxy and failed to load — browsers (apps that can open web links) now default to “on” (follow the rules), and the upgrade restores browsers that were wrongly set to “off” and that you have not touched yet.
- More complete app detection: system apps (including the “Terminal” in Utilities), sub-folders of the Applications folders and apps Spotlight knows about; the first scan after an upgrade no longer treats existing apps as “new”; the new-app badge on the Apps entry disappears once you open the page.
- Logging rebuilt: operations / site access / proxy log, each with its own switch (Settings → Logs); retention 12 hours – 30 days (3 days by default), cleaned up by the hour.
- Site-access records: one line per connection with the app, the exit, **why it went direct** (master switch off / LAN / a site you set to direct / an app you set to “off” / China rules / policy), the failure type and the DNS answer; filters, summary, search and live view; recorded while the master switch is off, too.
- Every action that changes routing is recorded (who, when, from what to what), including switching a site’s exit on the Sites page and disconnecting connections.
- A single export entry: Logs → Export → tick operations / site access / proxy log / environment snapshot and a time range to get one self-describing diagnostics file (environment, redacted config and policy, live probes, logs); `enana diag` in the terminal; format in docs/DIAGNOSTICS.md.
- With two or more fixed exits, each app / site can use a specific fixed exit, or “pick one of the fixed exits automatically”.
- New (Settings → Auto-detect, off by default): sites that fail to load are added to the proxy automatically (verified through the proxy first), marked “auto-detected” on the Sites page and undoable in one click.
- UI: the Sites page now has top tabs plus a left group navigation; speed-test nodes are a table; the Overview keeps the last 3 download speed tests; the Connections page shows live data (no stale data after the core stops); buttons on the Logs page are no longer clipped.

## 2.1.0 (2026-10-02)

### 中文
- 新品牌 **enana**: 一条命令安装, 终端只装环境, 其余全部在浏览器仪表盘里完成。
- 仪表盘登录: 使用 enana 账号 (邮箱 + 密码), 可在仪表盘里直接注册; 同一账号同一平台最多同时在线 2 台设备, 可在登录时或「设置 → 账号」里下线其它设备。
- 退出账号会自动关闭代理; 代理总开关 + 两种模式 (自动模式 / 全局代理), 默认关闭, 登录后手动开启。
- 应用与网站按需分流: 新装应用默认关闭, 自动识别并显示图标; 支持添加自定义软件 (先校验再确认); 网站域名可在弹窗里查看 / 添加 / 修改, 并一键重置。
- 规则库、DNS (预设 / 自定义解析 / 测速)、测速 (本地直连与多节点, 可自定义目标)、流量统计 (今日 / 3 天 / 7 天 / 1 个月 / 3 个月, 本地保留 3 个月)。
- 添加自己的服务器: 密码或密钥 SSH 登录, 自动检测并安装依赖 (Debian / Ubuntu), 识别出口 IP; 订阅 / 分享链接 / Clash / sing-box 配置自动识别。
- 云端同步 (端到端加密)、敏感操作需再次输入密码、日志保留可设 1–365 天、中英文界面、自适应布局、检查更新与新版本提示。
- 精选内容 (服务目录、规则库清单、应用推荐) 登录后由云端下发并验签缓存。
- 后台地址固定为 `http://127.0.0.1:<端口>/enana/admin/` (页面路由 `/enana/admin/apps` 等), 由本地辅助服务直接提供; 默认端口被占用时安装器自动换一个随机的空闲端口并在安装结束时打印后台地址。
- 登录 / 注册是两个独立的整页 (`…/login`、`…/register`), 语言切换在右上角; 页面底部有 enana 官网链接和版权, 仪表盘底部固定一条同样的链接栏; 刷新时不再闪一下仪表盘。
- 添加服务器 (手动 / 导入 / SSH 部署) 有「保存到云端」勾选 (默认勾选), 勾选的才进入端到端加密同步, 登录同一账号后自动取回。
- 快捷命令 `enana` 装完马上可用 (优先放进 PATH 里的可写目录); 安装命令支持没有 curl 的系统 (wget), 并给出更清楚的系统 / 工具缺失提示。
- 应用页有表头 (软件名 / 路径 / 状态 / 模式 / 操作), 标签选中色更深, 测速的节点可以全选 / 全不选, 点「有新版本」直接弹出更新窗口。

### English
- New brand **enana**: one-command install; the terminal only sets up the environment, everything else lives in the browser dashboard.
- Dashboard sign-in with an enana account (email + password), with in-dashboard sign-up; at most 2 devices online per platform per account, with device kick-off at sign-in and in Settings → Account.
- Signing out turns the proxy off; master proxy switch plus two modes (Auto / Global proxy), off by default and turned on manually after sign-in.
- Per-app and per-site routing: new apps default to off, detected automatically with icons; custom software (validated before adding); site domains viewable / editable in a dialog with one-click reset.
- Rule library, DNS (presets / custom hosts / benchmark), speed tests (direct and multi-node, custom targets), traffic statistics (today / 3 d / 7 d / 1 mo / 3 mo, kept locally for 3 months).
- Add your own server: SSH by password or key, dependencies detected and installed (Debian / Ubuntu), egress IPs detected; subscriptions / share links / Clash / sing-box configs recognised automatically.
- End-to-end encrypted cloud sync, password re-entry for sensitive actions, log retention 1–365 days, Chinese / English UI, responsive layout, update checks with in-app notice.
- Curated content (service catalog, rule-library list, app recommendations) is delivered from the cloud after sign-in, signature-verified and cached.
- The dashboard lives at `http://127.0.0.1:<port>/enana/admin/` (page routes such as `/enana/admin/apps`), served directly by the local helper; if the default port is taken the installer picks a free random one and prints the dashboard address when it finishes.
- Sign-in and registration are two separate full pages (`…/login`, `…/register`) with the language switch at the top right; the pages carry a link to the enana website and a copyright line, the dashboard has the same link in a bar fixed at the bottom, and a refresh no longer flashes the dashboard.
- Adding a server (manual / import / SSH deployment) has a “Save to the cloud” checkbox (on by default); only checked servers join the end-to-end encrypted sync, and they are restored automatically after signing in to the same account.
- The `enana` shortcut works right after install (placed in a writable directory that is already on PATH); the install command works on systems without curl (wget) with clearer messages for a missing system or tool.
- The Apps list has column headers, selected tabs are clearer, speed-test nodes can be selected / cleared all at once, and “new version” opens the update dialog directly.
