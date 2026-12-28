const DLC_ITEMS = [
  {
    name: "拍立得相机",
    tag: "调查道具 · 证物生成",
    color: "#38bdf8",
    acquire: "/manosabaplus givecamera [玩家]",
    summary: "右键拍摄视野内（距离 ≤ 24m、有视线判定不穿墙）的其他玩家，自动记录时间点、房间、坐标与目击名单。",
    details: [
      "拍摄后同时推送至客户端 O → 证物(N) 并播放快门音效与闪光灯特效。",
      "同步生成带 custom_data:{clue:1b} 的实体纸张证物，可直接放入背包线索槽并在庭审出示。",
      "冷却时间 3 秒，防止连拍刷屏。",
    ],
  },
  {
    name: "炙烧药瓶",
    tag: "神秘料理 · 梗道具 / 证物",
    color: "#f59e0b",
    acquire: "手持「瓶子」对点燃的营火 / 灵魂营火 / 熔炉 / 高炉 / 烟熏炉右键烤制，或 /manosabaplus givebottle [玩家]",
    summary: "还原原作 1-4 名场面错误选项「炙りビン（炙烧药瓶）」。",
    details: [
      "带 custom_data:{clue:1b}，可直接放入线索槽在庭审时作为证物出示。",
      "支持长按饮用整活：最多扣 2 点血（不致死，至少留半颗心）+ 着火 2 秒 + 反胃 3 秒，并全服吐槽。",
      "烤制时播放火焰烟雾粒子与嘶嘶音效，带 1 秒防连点冷却。",
    ],
  },
];

const DLC_MAGICS = [
  {
    id: "#17",
    name: "洗脑者",
    char: "夏目安安",
    color: "#c084fc",
    command: "/manosabaplus setmagic <玩家> 17",
    specialty: "控制 / 庭审 · 脑内语音连线",
    skills: [
      {
        kind: "通常术",
        title: "笔谈 · 凝视",
        cost: "15s CD · 15 MP · 12m",
        desc: "右键锁定视野内一名玩家，使其定身并强制注视你 2.5 秒。",
      },
      {
        kind: "联携术",
        title: "暗示 / 牵引（双模式）",
        cost: "35s CD · 30 MP · 12m",
        desc: "右键：挂上 45 秒「暗示」标记（对其放解放术时操控延长至 12 秒）。蹲下右键：强制目标朝你行走 3 秒。",
      },
      {
        kind: "解放术",
        title: "绝对服从",
        cost: "120s CD · 70 MP · 魔女化 ≥ 70",
        desc: "接管操控目标真人玩家 8 秒（有暗示标记 12 秒）。目标失明定身；操控期间完全放开操作（移动/跳楼/攻击/丢物/切槽，禁指令），并自动建立双人 Simple Voice Chat 临时隔离语音群组。原地代理躯体受击会中断操控并回传伤害；蹲下 + Q 可提前解除。",
      },
    ],
  },
  {
    id: "#18",
    name: "拟形者",
    char: "原创",
    color: "#38bdf8",
    command: "/manosabaplus setmagic <玩家> 18",
    specialty: "伪装 / 模仿 · Skin 与昵称联动",
    skills: [
      {
        kind: "通常术",
        title: "空镜",
        cost: "需先标记目标",
        desc: "未标记前无法直接使用，经由联携术或解放术后自动替换为目标的通常技。",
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
        desc: "右键打开头颅菜单选择曾标记过的玩家（标注存活/已死亡）。点击变身 60 秒：通过 PlayerProfile 同步对方 Skin 并联动 SimpleNicks 更改昵称，同时完整 100% 复制其通常 + 联携技。蹲下 + Q、时间到或死亡自动还原。",
      },
    ],
  },
];

const DLC_COMMANDS = [
  { cmd: "/manosabaplus status", desc: "查看已连接客户端数量、阶段与案件编号" },
  { cmd: "/manosabaplus givecamera [玩家]", desc: "发放「拍立得相机」" },
  { cmd: "/manosabaplus givebottle [玩家]", desc: "发放「炙烧药瓶」" },
  { cmd: "/manosabaplus setmagic <玩家> <17|18|clear>", desc: "赋予或清除扩展职业（17=洗脑者 / 18=拟形者）" },
  { cmd: "/manosabaplus skinlock [on|off]", desc: "开关对局中（gaming=1）禁用手动 /skin 与 /nick（默认 on）" },
  { cmd: "/manosabaplus cue <event>", desc: "测试推送演出事件与音效" },
];

export default function DlcModPage() {
  return (
    <div className="wiki-page dlc-page">
      <header className="page-head">
        <div className="eyebrow mono">DLC · MANOSABAMOD · ADDON ARCHIVE</div>
        <h1 className="page-title serif">monosabaMod 扩展内容</h1>
        <p className="page-lead">
          非侵入式桥接《魔法少女的悖演重构》原地图包（不修改原数据包）。收录新增调查/整活道具、扩展魔法职业与对局联动规则。
        </p>
        <div className="mono" style={{ fontSize: 12, opacity: 0.78, marginTop: 8 }}>
          当前版本：manosabaplus-paper 0.5.0 · manosabaplus-bot 0.3.1 · manosabaplus-client 0.13.1
        </div>
      </header>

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
          <p style={{ margin: 0, fontSize: 13.5, lineHeight: 1.7, opacity: 0.9 }}>
            对局进行中（<code>gaming = 1</code>）默认禁止所有玩家手动使用 <code>/skin</code> 与 <code>/nick</code> 指令，
            仅保留控制台与扩展职业（<code>#18 拟形者</code>）内部调用，防止破坏推理伪装机制。
          </p>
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
