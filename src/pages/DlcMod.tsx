import { useState } from "react";

const PACKWIZ_URL = "https://komiha0802.github.io/manosaba-modpack/pack.toml";
const PRELAUNCH_CMD = `"$INST_JAVA" -jar packwiz-installer-bootstrap.jar ${PACKWIZ_URL}`;
const FULL_ZIP_URL = "https://github.com/komiha0802/manosaba-modpack/releases/latest/download/Manosaba25MOD-Full.zip";

const DLC_ITEMS = [
  {
    name: "拍立得相机",
    tag: "调查道具 · 证物生成 · 补给箱可刷出",
    color: "#38bdf8",
    acquire: "补给箱随机刷出（每局最多 2 台，20% 概率），或 /manosabaplus givecamera [玩家]",
    summary: "右键拍摄视野内（距离 ≤ 24m、有视线判定不穿墙）的其他玩家，自动记录时间点、房间、坐标与目击名单。",
    details: [
      "最多可拍摄 2 张后损坏；损坏的拍立得丢在地上可变为可调查证物收集。",
      "拍摄后同时推送至客户端 O → 证物(N) 并播放快门音效与闪光灯特效。",
      "同步生成带 custom_data:{clue:1b} 的实体纸张证物，可直接放入背包线索槽并在庭审出示（支持原版悬浮预览，冷却 0.2 秒）。",
      "快门冷却时间 3 秒，防止连拍刷屏。",
    ],
  },
  {
    name: "炙烧药瓶",
    tag: "神秘料理 · 梗道具 / 证物",
    color: "#f59e0b",
    acquire: "手持「瓶子」对点燃的营火 / 灵魂营火 / 熔炉 / 高炉 / 烟熏炉右键烤制，或 /manosabaplus givebottle [玩家]",
    summary: "还原原作 1-4 名场面错误选项「炙りビン（炙烧药瓶）」。",
    details: [
      "带 custom_data:{clue:1b}，可直接放入线索槽在庭审时作为证物出示，鼠标悬浮可查看完整叙述与吐槽（冷却 0.2 秒）。",
      "支持长按饮用整活：最多扣 2 点血（不致死，至少留半颗心）+ 着火 2 秒 + 反胃 3 秒，并全服吐槽。",
      "烤制时播放火焰烟雾粒子与嘶嘶音效，带 1 秒防连点冷却。",
    ],
  },
];

const DLC_MAGICS = [
  {
    id: "#17",
    name: "洗脑者",
    char: "扩展职业 · 等权重随机池 (1/17)",
    color: "#c084fc",
    command: "/manosabaplus setmagic <玩家> 17",
    specialty: "控制 / 暗中暗示 · 脑内语音连线",
    skills: [
      {
        kind: "通常术",
        title: "笔谈 · 凝视",
        cost: "15s CD · 15 MP · 12m",
        desc: "右键定身视野内一名玩家并附加轻微暗视与反胃（不强制转头），同时暗中叠加 +1 层「暗示」（刷新至 60 秒）。目标可通过中央 Subtitle QTE 命中 2 次提前挣脱（满 3 层暗示不可挣脱）。",
      },
      {
        kind: "联携术",
        title: "暗示 / 牵引（双模式）",
        cost: "35s CD · 30 MP · 12m",
        desc: "右键：暗中叠加「暗示」（+1 层，上限 3 层，60 秒，每次叠层刷新）；目标无任何提示，音效与头顶粒子仅施法者本人可见/可听。满 3 层时通常术不可挣脱；对其放解放术时延长至 12 秒并禁用挣脱。蹲下右键：强制目标朝你行走 3 秒。",
      },
      {
        kind: "解放术",
        title: "绝对服从",
        cost: "120s CD · 70 MP · 魔女化 ≥ 70",
        desc: "接管操控目标真人玩家 8 秒（有暗示标记 12 秒且禁用挣脱 QTE），目标以旁观者视角随身目击被操控画面。原地生成真实皮肤人体模型分身（仅显示纯玩家名，可承受 3 次攻击打断操控并回传伤害），解除后 2.5 秒无缝保留目标皮肤伪装避免闪回默认皮肤，并建立双人 Simple Voice Chat 脑内语音群组。中央 Subtitle QTE 稳定防闪烁；蹲下 + Q 可提前解除。",
      },
    ],
  },
  {
    id: "#18",
    name: "拟形者",
    char: "原创 · 等权重随机池 (1/17)",
    color: "#38bdf8",
    command: "/manosabaplus setmagic <玩家> 18",
    specialty: "伪装 / 模仿 · 解放技免耗魔复制",
    skills: [
      {
        kind: "通常术",
        title: "空镜",
        cost: "需先标记目标",
        desc: "未标记前无法直接使用，经由联携术或解放术后自动替换为目标的通常技；他人视角手持技能物品显示为原版「?」问号图标。",
      },
      {
        kind: "联携术",
        title: "拟态标记",
        cost: "60s CD · 30 MP · 8m",
        desc: "标记视野内一名玩家并记入历史名单（含 Skin 与昵称，对方死亡仍保留）。接下来 35 秒真实复制对方的通常 + 联携技；不改变外观，伤害按 80% 折算。",
      },
      {
        kind: "解放术",
        title: "千面变身",
        cost: "150s CD · 70 MP · 魔女化 ≥ 70",
        desc: "右键打开头颅菜单选择曾标记过的玩家（标注存活/已死亡）。点击变身 60 秒：通过客户端 3D 渲染层同步对方皮肤外观（进服与开局预下载贴图，首帧即切换，TAB 与 chat_heads 头像保持原样），同时 100% 完整复制其通常 + 联携 + 解放技（免耗魔）。蹲下 + Q、时间到或死亡自动还原（结束拟形不会误断洗脑操控）。",
      },
    ],
  },
];

const DLC_COMMANDS = [
  { cmd: "/manosabaplus status", desc: "查看已连接客户端数量、阶段、案件编号与补给拍立得刷出数（X/2）" },
  { cmd: "/manosabaplus givecamera [玩家]", desc: "发放「拍立得相机」" },
  { cmd: "/manosabaplus givebottle [玩家]", desc: "发放「炙烧药瓶」" },
  { cmd: "/manosabaplus setmagic <玩家> <1~18|10000|10001|clear>", desc: "赋予或清除任意职业（1~16 原版 / 17=洗脑者 / 18=拟形者）" },
  { cmd: "/manosabaplus skinlock [on|off]", desc: "开关对局中（gaming=1）禁用手动 /skin 与 /nick（默认 on）" },
  { cmd: "/manosabaplus cue <event>", desc: "测试推送演出事件与音效" },
  { cmd: "/scoreboard players set @s witchProg <0~100>", desc: "调整魔女化进度（≥ 70 解锁解放术）" },
  { cmd: "/scoreboard players add @s MP 100", desc: "增加魔力值（测试用）" },
];

export default function DlcModPage() {
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  const handleCopy = (key: string, text: string) => {
    const done = () => {
      setCopiedKey(key);
      window.setTimeout(() => setCopiedKey((prev) => (prev === key ? null : prev)), 1400);
    };
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(done).catch(done);
    } else {
      const ta = document.createElement("textarea");
      ta.value = text;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand("copy");
      document.body.removeChild(ta);
      done();
    }
  };

  return (
    <div className="wiki-page dlc-page">
      <header className="page-head">
        <div className="eyebrow mono">DLC · MANOSABAMOD · ADDON ARCHIVE</div>
        <h1 className="page-title serif">monosabaMod 扩展内容</h1>
        <p className="page-lead">
          非侵入式桥接《魔法少女的悖演重构》原地图包（不修改原数据包）。收录客户端自动更新安装教学、新增调查/整活道具、扩展魔法职业与对局联动规则。
        </p>
        <div className="mono" style={{ fontSize: 12, opacity: 0.78, marginTop: 8 }}>
          当前版本：manosabaplus-paper 0.5.42 · manosabaplus-bot 0.3.2 · manosabaplus-client 0.13.22
        </div>
      </header>

      <section style={{ marginBottom: 32 }}>
        <h2 className="serif" style={{ fontSize: 20, marginBottom: 14 }}>⇩ 客户端一键安装（自动更新）</h2>
        <div
          style={{
            border: "1px solid rgba(255,255,255,0.12)",
            borderTop: "3px solid #b84457",
            background: "rgba(255,255,255,0.03)",
            padding: 20,
            borderRadius: 6,
          }}
        >
          <p style={{ margin: "0 0 14px", fontSize: 13.5, lineHeight: 1.7, opacity: 0.9 }}>
            已打包完整懒人包（含基础模组、原作音画图鉴资源与自动更新器）。<strong>只需导入一次，以后每次启动游戏都会自动同步最新版{" "}
            <code>manosabaplus-client</code></strong>。
          </p>

          <div style={{ display: "flex", flexWrap: "wrap", gap: 10, marginBottom: 18 }}>
            <a
              href={FULL_ZIP_URL}
              style={{
                display: "inline-block",
                padding: "9px 16px",
                borderRadius: 5,
                background: "#b84457",
                color: "#fff",
                fontSize: 13.5,
                fontWeight: 600,
                textDecoration: "none",
              }}
            >
              下载完整懒人包 Manosaba25MOD-Full.zip
            </a>
            <a
              href="https://prismlauncher.org/"
              target="_blank"
              rel="noopener noreferrer"
              style={{
                display: "inline-block",
                padding: "9px 14px",
                borderRadius: 5,
                border: "1px solid rgba(255,255,255,0.2)",
                background: "rgba(255,255,255,0.05)",
                color: "inherit",
                fontSize: 13,
                textDecoration: "none",
              }}
            >
              下载 Prism Launcher
            </a>
          </div>

          <ol style={{ margin: "0 0 16px", paddingLeft: 20, fontSize: 14, lineHeight: 1.85, opacity: 0.94 }}>
            <li>打开 <strong>Prism Launcher</strong> → 点选 <strong>Add Instance（新增实例）→ Import from zip</strong>，选择下载好的 <code>Manosaba25MOD-Full.zip</code>。</li>
            <li>直接点击 <strong>Launch（启动）</strong>！首次启动会自动下载最新版 <code>manosabaplus-client</code> 并进入游戏，之后每次更新也都会自动同步。</li>
            <li>
              <strong>首次进游戏请手动启用材质包</strong>：进入 <strong>选项 → 资源包</strong>，按以下顺序（从上到下）全部移到右侧「已选」并点完成：
              <code>MFP-JH-1424J.zip</code> → <code>Manosaba25.zip</code> → <code>FA+Player-vJE.zip</code> → <code>FA+Player-v1.0.zip</code>。
              <div style={{ marginTop: 10 }}>
                <img
                  src={`${import.meta.env.BASE_URL}images/resourcepacks-order.jpg`}
                  alt="资源包启用顺序参考"
                  style={{
                    maxWidth: "100%",
                    width: 620,
                    borderRadius: 6,
                    border: "1px solid rgba(255,255,255,0.16)",
                    display: "block",
                  }}
                />
              </div>
            </li>
          </ol>

          <div className="mono" style={{ fontSize: 11.5, opacity: 0.72, marginBottom: 10 }}>
            进服后按 <code>O</code> 打开魔女图鉴终端 · 按 <code>G</code> 显示/隐藏右侧技能简介卡
          </div>

          <details style={{ marginTop: 10, fontSize: 12.5, opacity: 0.82 }}>
            <summary style={{ cursor: "pointer" }}>已有旧实例，只想加上自动更新指令？</summary>
            <div style={{ marginTop: 10, display: "grid", gap: 8 }}>
              <div>
                <div className="mono" style={{ fontSize: 11, opacity: 0.72, marginBottom: 4 }}>Packwiz 清单网址（pack.toml）</div>
                <div style={{ display: "flex", gap: 8, flexWrap: "wrap", alignItems: "center" }}>
                  <code style={{ flex: 1, minWidth: 220, padding: "6px 10px", background: "rgba(0,0,0,0.3)", borderRadius: 4, fontSize: 11.5, overflowX: "auto" }}>
                    {PACKWIZ_URL}
                  </code>
                  <button
                    type="button"
                    onClick={() => handleCopy("url", PACKWIZ_URL)}
                    style={{
                      padding: "5px 12px",
                      borderRadius: 4,
                      border: "1px solid rgba(255,255,255,0.18)",
                      background: "rgba(255,255,255,0.06)",
                      color: "inherit",
                      cursor: "pointer",
                      fontSize: 12,
                    }}
                  >
                    {copiedKey === "url" ? "已复制" : "复制"}
                  </button>
                </div>
              </div>
              <div>
                <div className="mono" style={{ fontSize: 11, opacity: 0.72, marginBottom: 4 }}>Prism 启动前指令（Pre-launch command）</div>
                <div style={{ display: "flex", gap: 8, flexWrap: "wrap", alignItems: "center" }}>
                  <code style={{ flex: 1, minWidth: 220, padding: "6px 10px", background: "rgba(0,0,0,0.3)", borderRadius: 4, fontSize: 11.5, overflowX: "auto" }}>
                    {PRELAUNCH_CMD}
                  </code>
                  <button
                    type="button"
                    onClick={() => handleCopy("cmd", PRELAUNCH_CMD)}
                    style={{
                      padding: "5px 12px",
                      borderRadius: 4,
                      border: "1px solid rgba(255,255,255,0.18)",
                      background: "rgba(255,255,255,0.06)",
                      color: "inherit",
                      cursor: "pointer",
                      fontSize: 12,
                    }}
                  >
                    {copiedKey === "cmd" ? "已复制" : "复制"}
                  </button>
                </div>
              </div>
            </div>
          </details>
        </div>
      </section>

      <section style={{ marginBottom: 32 }}>
        <h2 className="serif" style={{ fontSize: 20, marginBottom: 14 }}>◈ 新增道具</h2>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(300px, 1fr))", gap: 16 }}>
          {DLC_ITEMS.map((item) => (
            <article
              key={item.name}
              style={{
                border: "1px solid rgba(255,255,255,0.12)",
                borderTop: `3px solid ${item.color}`,
                background: "rgba(255,255,255,0.03)",
                padding: 18,
                borderRadius: 6,
              }}
            >
              <div className="mono" style={{ fontSize: 11, color: item.color, marginBottom: 6 }}>{item.tag}</div>
              <h3 className="serif" style={{ fontSize: 19, margin: "0 0 8px" }}>{item.name}</h3>
              <p style={{ fontSize: 13.5, lineHeight: 1.65, opacity: 0.92, margin: "0 0 10px" }}>{item.summary}</p>
              <div className="mono" style={{ fontSize: 11.5, opacity: 0.8, marginBottom: 10 }}>
                获取：{item.acquire}
              </div>
              <ul style={{ margin: 0, paddingLeft: 18, fontSize: 13, lineHeight: 1.65, opacity: 0.86 }}>
                {item.details.map((d, i) => <li key={i}>{d}</li>)}
              </ul>
            </article>
          ))}
        </div>
      </section>

      <section style={{ marginBottom: 32 }}>
        <h2 className="serif" style={{ fontSize: 20, marginBottom: 14 }}>✦ 扩展魔法职业</h2>
        <div style={{ display: "grid", gap: 18 }}>
          {DLC_MAGICS.map((m) => (
            <article
              key={m.id}
              style={{
                border: "1px solid rgba(255,255,255,0.12)",
                borderLeft: `4px solid ${m.color}`,
                background: "rgba(255,255,255,0.03)",
                padding: 20,
                borderRadius: 6,
              }}
            >
              <div style={{ display: "flex", flexWrap: "wrap", alignItems: "baseline", gap: 12, marginBottom: 8 }}>
                <span className="mono" style={{ color: m.color, fontWeight: 700 }}>{m.id}</span>
                <h3 className="serif" style={{ fontSize: 21, margin: 0 }}>{m.name}</h3>
                <span className="mono" style={{ fontSize: 12, opacity: 0.78 }}>{m.char}</span>
                <span className="mono" style={{ fontSize: 11, opacity: 0.7, marginLeft: "auto" }}>{m.specialty}</span>
              </div>
              <div className="mono" style={{ fontSize: 11.5, opacity: 0.78, marginBottom: 14 }}>
                赋予指令：{m.command}
              </div>
              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))", gap: 12 }}>
                {m.skills.map((sk) => (
                  <div
                    key={sk.title}
                    style={{
                      border: "1px solid rgba(255,255,255,0.09)",
                      background: "rgba(0,0,0,0.22)",
                      padding: 12,
                      borderRadius: 4,
                    }}
                  >
                    <div className="mono" style={{ fontSize: 11, color: m.color }}>{sk.kind} · {sk.cost}</div>
                    <div className="serif" style={{ fontSize: 15.5, margin: "4px 0 6px" }}>{sk.title}</div>
                    <div style={{ fontSize: 12.5, lineHeight: 1.6, opacity: 0.88 }}>{sk.desc}</div>
                  </div>
                ))}
              </div>
            </article>
          ))}
        </div>
      </section>

      <section>
        <h2 className="serif" style={{ fontSize: 20, marginBottom: 14 }}>⚖ 对局规则与管理指令</h2>
        <div
          style={{
            border: "1px solid rgba(255,255,255,0.12)",
            background: "rgba(255,255,255,0.03)",
            padding: 18,
            borderRadius: 6,
            marginBottom: 16,
          }}
        >
          <p style={{ margin: "0 0 8px", fontSize: 13.5, lineHeight: 1.7, opacity: 0.9 }}>
            对局进行中（<code>gaming = 1</code>）默认禁止所有玩家手动使用 <code>/skin</code> 与 <code>/nick</code> 指令，
            且已关闭 <code>Shift + F</code> 快捷换肤轮盘，仅保留控制台与扩展职业（<code>#18 拟形者</code>）内部调用，防止破坏推理伪装机制。
          </p>
          <ul style={{ margin: 0, paddingLeft: 18, fontSize: 13, lineHeight: 1.7, opacity: 0.86 }}>
            <li><strong>随机职业混池</strong>：<code>#17 洗脑者</code> 与 <code>#18 拟形者</code> 已加入开局等权重随机池（各 1/17 概率，每局各最多 1 名）。</li>
            <li><strong>魔女图鉴终端（O）</strong>：自适应所有界面缩放比例；<code>设置</code> 分为音效 / 界面与显示 / 个性化与工具；管理员 <code>假人 → 调试工具</code> 支持快捷传送、选择玩家调试 <code>MP</code> 与 <code>witchProg</code>。</li>
            <li><strong>BGM 与反驳语音</strong>：BGM 仅限「演出横幅 · 音效 · BGM 快速测试」界面内试听，离开即自动停止（不与原版阶段音乐冲突）；反驳语音改为独占播放发起反驳者自己的设定，不再叠播。</li>
          </ul>
        </div>
        <div style={{ overflowX: "auto" }}>
          <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 13 }}>
            <thead>
              <tr style={{ borderBottom: "1px solid rgba(255,255,255,0.16)", textAlign: "left" }}>
                <th className="mono" style={{ padding: "8px 10px" }}>指令</th>
                <th style={{ padding: "8px 10px" }}>说明</th>
              </tr>
            </thead>
            <tbody>
              {DLC_COMMANDS.map((row) => (
                <tr key={row.cmd} style={{ borderBottom: "1px solid rgba(255,255,255,0.08)" }}>
                  <td className="mono" style={{ padding: "8px 10px", whiteSpace: "nowrap" }}>{row.cmd}</td>
                  <td style={{ padding: "8px 10px", opacity: 0.88 }}>{row.desc}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
