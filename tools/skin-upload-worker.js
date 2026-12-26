// Cloudflare Worker: QuickSkin GitHub Upload Proxy
// 部署步驟：
// 1. 到 Cloudflare Dashboard -> Workers & Pages -> Create -> Create Worker
// 2. 把這整份程式碼貼上去取代預設內容，按 Deploy
// 3. 到該 Worker 的 Settings -> Variables and Secrets 新增：
//    - GITHUB_TOKEN (Secret): 你的 GitHub Fine-grained Token（需 Contents: Read and write）
//    - UPLOAD_PASSWORD (Secret，可選): 全服共用的上傳暗號，留空則開放所有人直接上傳
//    - GITHUB_REPO (可選): 預設 "komiha0802/monosaba-wiki"
//    - GITHUB_BRANCH (可選): 預設 "main"
//    - ALLOWED_ORIGIN (可選): 預設 "https://komiha0802.github.io"
// 4. 把 Worker 網址（例如 https://quickskin-upload.xxx.workers.dev）填進 public/skins/skins.json 的 workerUrl 欄位

const MAX_PNG_BYTES = 64 * 1024; // 64 KB
const NAME_REGEX = /^[\u4e00-\u9fa5a-zA-Z0-9_-]{1,32}$/;
const PNG_SIGNATURE = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a];

function corsHeaders(env, origin) {
  const allowed = env.ALLOWED_ORIGIN || "https://komiha0802.github.io";
  const allowOrigin = allowed === "*" || origin === allowed ? (origin || allowed) : allowed;
  return {
    "Access-Control-Allow-Origin": allowOrigin,
    "Access-Control-Allow-Methods": "POST, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type, X-Upload-Password",
    "Access-Control-Max-Age": "86400",
  };
}

function jsonResponse(data, status, env, origin) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      ...corsHeaders(env, origin),
    },
  });
}

function safeFileName(name) {
  const cleaned = name.trim().replace(/\s+/g, "_").replace(/[^\u4e00-\u9fa5a-zA-Z0-9_-]/g, "");
  return (cleaned || `skin_${Date.now()}`) + ".png";
}

function base64ToBytes(b64) {
  const bin = atob(b64);
  const bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) {
    bytes[i] = bin.charCodeAt(i);
  }
  return bytes;
}

function bytesToBase64(bytes) {
  let binary = "";
  const chunkSize = 0x8000;
  for (let i = 0; i < bytes.length; i += chunkSize) {
    binary += String.fromCharCode(...bytes.subarray(i, i + chunkSize));
  }
  return btoa(binary);
}

function utf8ToBase64(str) {
  return bytesToBase64(new TextEncoder().encode(str));
}

function isValidSkinPng(bytes) {
  if (bytes.length < 24 || bytes.length > MAX_PNG_BYTES) {
    return { ok: false, reason: `檔案大小需小於 ${MAX_PNG_BYTES / 1024} KB` };
  }
  for (let i = 0; i < PNG_SIGNATURE.length; i++) {
    if (bytes[i] !== PNG_SIGNATURE[i]) {
      return { ok: false, reason: "檔案不是有效的 PNG 圖片" };
    }
  }
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  const width = view.getUint32(16, false);
  const height = view.getUint32(20, false);
  if (!((width === 64 && height === 64) || (width === 64 && height === 32))) {
    return { ok: false, reason: `圖片尺寸需為 64×64 或 64×32（目前 ${width}×${height}）` };
  }
  return { ok: true, width, height };
}

async function ghFetch(repo, path, token, options = {}) {
  return fetch(`https://api.github.com/repos/${repo}/contents/${path}`, {
    ...options,
    headers: {
      Accept: "application/vnd.github+json",
      Authorization: `Bearer ${token}`,
      "User-Agent": "QuickSkin-Upload-Worker/1.0",
      "Content-Type": "application/json",
      ...(options.headers || {}),
    },
  });
}

export default {
  async fetch(request, env) {
    const origin = request.headers.get("Origin") || "";

    if (request.method === "OPTIONS") {
      return new Response(null, { status: 204, headers: corsHeaders(env, origin) });
    }

    if (request.method !== "POST") {
      return jsonResponse({ error: "Only POST is allowed" }, 405, env, origin);
    }

    if (!env.GITHUB_TOKEN) {
      return jsonResponse({ error: "Server missing GITHUB_TOKEN secret" }, 500, env, origin);
    }

    const requiredPassword = (env.UPLOAD_PASSWORD || "").trim();
    if (requiredPassword) {
      const provided = (request.headers.get("X-Upload-Password") || "").trim();
      if (provided !== requiredPassword) {
        return jsonResponse({ error: "上傳暗號錯誤" }, 403, env, origin);
      }
    }

    let body;
    try {
      body = await request.json();
    } catch {
      return jsonResponse({ error: "無效的 JSON 請求" }, 400, env, origin);
    }

    const name = String(body.name || "").trim();
    const variant = body.variant === "classic" ? "classic" : "slim";
    const imageBase64 = String(body.imageBase64 || "").replace(/^data:image\/png;base64,/, "").trim();

    if (!NAME_REGEX.test(name)) {
      return jsonResponse({ error: "名稱僅支援中英文、數字、底線與連字號（1~32 字）" }, 400, env, origin);
    }
    if (!imageBase64) {
      return jsonResponse({ error: "缺少 PNG 圖片資料" }, 400, env, origin);
    }

    let pngBytes;
    try {
      pngBytes = base64ToBytes(imageBase64);
    } catch {
      return jsonResponse({ error: "圖片 Base64 編碼無效" }, 400, env, origin);
    }

    const check = isValidSkinPng(pngBytes);
    if (!check.ok) {
      return jsonResponse({ error: check.reason }, 400, env, origin);
    }

    const repo = env.GITHUB_REPO || "komiha0802/monosaba-wiki";
    const branch = env.GITHUB_BRANCH || "main";
    const fileName = safeFileName(name);
    const repoFilePath = `public/skins/${fileName}`;
    const repoJsonPath = "public/skins/skins.json";

    // 1. Check existing PNG sha
    let fileSha = null;
    const existingRes = await ghFetch(repo, `${repoFilePath}?ref=${encodeURIComponent(branch)}`, env.GITHUB_TOKEN);
    if (existingRes.ok) {
      const existingData = await existingRes.json();
      fileSha = existingData.sha;
    }

    const putPngRes = await ghFetch(repo, repoFilePath, env.GITHUB_TOKEN, {
      method: "PUT",
      body: JSON.stringify({
        message: `skin: upload ${fileName}`,
        content: bytesToBase64(pngBytes),
        branch,
        ...(fileSha ? { sha: fileSha } : {}),
      }),
    });

    if (!putPngRes.ok) {
      const err = await putPngRes.json().catch(() => ({}));
      return jsonResponse({ error: err.message || `PNG 上傳失敗 (${putPngRes.status})` }, 502, env, origin);
    }

    // 2. Update skins.json
    const jsonRes = await ghFetch(repo, `${repoJsonPath}?ref=${encodeURIComponent(branch)}`, env.GITHUB_TOKEN);
    if (!jsonRes.ok) {
      return jsonResponse({ error: "無法讀取 skins.json" }, 502, env, origin);
    }
    const jsonMeta = await jsonRes.json();
    const latestJson = JSON.parse(
      new TextDecoder().decode(base64ToBytes(jsonMeta.content.replace(/\n/g, "")))
    );

    const list = Array.isArray(latestJson.skins) ? latestJson.skins : [];
    const entry = {
      name,
      file: fileName,
      variant,
      uploadedAt: new Date().toISOString(),
    };
    const idx = list.findIndex((s) => s.name === name || s.file === fileName);
    if (idx >= 0) list[idx] = entry;
    else list.unshift(entry);
    latestJson.skins = list;

    const putJsonRes = await ghFetch(repo, repoJsonPath, env.GITHUB_TOKEN, {
      method: "PUT",
      body: JSON.stringify({
        message: `skin: register ${name}`,
        content: utf8ToBase64(JSON.stringify(latestJson, null, 2) + "\n"),
        sha: jsonMeta.sha,
        branch,
      }),
    });

    if (!putJsonRes.ok) {
      const err = await putJsonRes.json().catch(() => ({}));
      return jsonResponse({ error: err.message || `skins.json 更新失敗 (${putJsonRes.status})` }, 502, env, origin);
    }

    const baseUrl = (latestJson.baseUrl || "https://komiha0802.github.io/monosaba-wiki/skins/").replace(/\/?$/, "/");
    const url = baseUrl + encodeURIComponent(fileName).replace(/%2F/g, "/");
    return jsonResponse({ ok: true, name, file: fileName, variant, url }, 200, env, origin);
  },
};
