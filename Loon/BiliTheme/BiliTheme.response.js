/* BiliTheme: Theme Response */
/**
 * 哔哩主题 — 官方装扮商城详情页原生衣服图标一键注入（三端通用）
 * 本地版：脚本内置于 .plugin 文件
 */
const VERSION = "3.1.3";
const STORAGE_ROOT = "BiliTheme";
let modified = false;

/* **************** 平台适配层 **************** */
const $app = typeof $loon !== "undefined" ? "Loon"
	: typeof $environment !== "undefined" && $environment["surge-version"] ? "Surge"
	: typeof $task !== "undefined" ? "Quantumult X"
	: typeof $environment !== "undefined" && $environment["stash-version"] ? "Stash"
	: "Unknown";

function storeRead(root) {
	let raw;
	if ($app === "Quantumult X") raw = $prefs.valueForKey(root);
	else raw = $persistentStore.read(root);
	if (typeof raw !== "string") return raw ?? {};
	try { return JSON.parse(raw); } catch { return {}; }
}
function storeWrite(root, obj) {
	const raw = JSON.stringify(obj);
	if ($app === "Quantumult X") return $prefs.setValueForKey(raw, root);
	return $persistentStore.write(raw, root);
}

/* **************** 配置读取 **************** */
function getTheme() {
	const d = storeRead(STORAGE_ROOT);
	if (d && typeof d === "object") {
		if (d.item_id) return d;
		if (d.config && d.config.skin && d.config.skin.item_id) return d.config.skin;
	}
	return null;
}
function getSettings() {
	const theme = getTheme();
	return { Switch: !!theme, Skin: theme || {} };
}

/* **************** garb API **************** */
const GARB_BENEFIT = "https://api.bilibili.com/x/garb/v2/user/suit/benefit?item_id=";
const GARB_SUIT_DETAIL = "https://api.bilibili.com/x/garb/v2/mall/suit/detail?item_id=";
const UA = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0 Safari/537.36";

function extractParts(d) {
	const si = (d && d.suit_items) || {};
	const pick = (k) => (Array.isArray(si[k]) ? si[k][0] : si[k]) || null;
	const p = (d && d.properties) || {};
	const own = { item_id: String(d?.item_id ?? ""), name: d?.name || "", properties: p };
	const gSkin = pick("skin");
	const skin = gSkin?.properties?.package_url ? gSkin : (p.package_url ? own : null);
	const gLoad = pick("loading");
	const loading = gLoad?.properties?.loading_url ? gLoad : (p.loading_url ? own : null);
	const gBg = pick("space_bg");
	const bp = gBg?.properties || {};
	const spaceBg = (bp.image1_landscape || bp.image1_portrait) ? gBg
		: ((p.image1_landscape || p.image1_portrait) ? own : null);
	return { skin, loading, spaceBg };
}

async function fetchItemFull(id) {
	let j = await httpGet(GARB_BENEFIT + id + "&part=emoji_package");
	if (j && j.code === 0 && j.data && (j.data.suit_items !== undefined || j.data.properties)) return j.data;
	j = await httpGet(GARB_SUIT_DETAIL + id + "&part=suit");
	if (j && j.code === 0 && j.data) return j.data;
	return null;
}

async function fetchSuit(itemId, ids) {
	const uniq = [...new Set((ids && ids.length ? ids : [itemId]).map(String).filter(Boolean))];
	const parts = { skin: null, loading: null, spaceBg: null };
	let name = "";
	for (const id of uniq) {
		const item = await fetchItemFull(id);
		if (!item) continue;
		const p = extractParts(item);
		if (!parts.skin && p.skin) { parts.skin = p.skin; name = item.name || ""; }
		if (!parts.loading && p.loading) parts.loading = p.loading;
		if (!parts.spaceBg && p.spaceBg) parts.spaceBg = p.spaceBg;
	}
	if (!parts.skin || !parts.skin.properties?.package_url) return null;
	return {
		name: name || parts.skin.name || String(itemId),
		item_id: String(parts.skin.item_id || itemId),
		ids: uniq,
		skin: parts.skin,
		loading: parts.loading,
		space_bg: parts.spaceBg,
	};
}

function httpGet(url, timeoutMs = 8000) {
	return new Promise((resolve) => {
		let settled = false, timer = null;
		const fin = (v) => { if (settled) return; settled = true; if (timer) { try { clearTimeout(timer); } catch {} } resolve(v); };
		const ok = (text) => { try { fin(JSON.parse(text)); } catch { fin(null); } };
		if (typeof setTimeout === "function") timer = setTimeout(() => fin(null), timeoutMs);
		const done = (err, resp, data) => {
			if (err) return fin(null);
			const body = typeof data === "string" ? data : (typeof resp?.body === "string" ? resp.body : null);
			if (body == null) return fin(null);
			ok(body);
		};
		if ($app === "Quantumult X") {
			$task.fetch({ url, headers: { "User-Agent": UA } }).then((resp) => ok(resp?.body), () => fin(null));
		} else {
			$httpClient.get({ url, headers: { "User-Agent": UA } }, done);
		}
	});
}

/* **************** 注入: 原生衣服图标接管 **************** */
const DETAIL_INJECT_SNIPPET = `<style id="bili-theme-inject-style">
.bt-toast{position:fixed;top:50%;left:50%;transform:translate(-50%,-50%) scale(.9);background:rgba(20,20,20,.88);backdrop-filter:blur(20px);-webkit-backdrop-filter:blur(20px);border:1px solid rgba(255,255,255,.15);color:#fff;padding:13px 20px;border-radius:14px;z-index:1000000;pointer-events:none;opacity:0;transition:all .22s cubic-bezier(.2,.8,.2,1);box-shadow:0 8px 32px rgba(0,0,0,.45);text-align:center;width:max-content;max-width:92vw;box-sizing:border-box}
.bt-toast.bt-show{opacity:1;transform:translate(-50%,-50%) scale(1)}
.bt-toast-title{font-size:14.5px;font-weight:600;color:#fff;line-height:1.4}
.bt-toast-name{font-size:13px;font-weight:500;color:rgba(255,255,255,.88);margin-top:4px;line-height:1.4;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:100%}
</style>
<div class="bt-toast" id="btToast">
  <div class="bt-toast-title" id="btToastTitle"></div>
  <div class="bt-toast-name" id="btToastName"></div>
</div>
<script>
(function(){
if(window.__biliThemeInjected)return;
window.__biliThemeInjected=true;
var cur=null;
function toast(title,name){
  var t=document.getElementById("btToast");var tt=document.getElementById("btToastTitle");var tn=document.getElementById("btToastName");
  if(!t||!tt)return;
  tt.textContent=title||"";
  if(tn){tn.textContent=name||"";tn.style.display=name?"block":"none";}
  t.classList.add("bt-show");
  clearTimeout(t._tm);
  t._tm=setTimeout(function(){t.classList.remove("bt-show")},2400);
}
var _f=window.fetch;
if(typeof _f==="function"){
  window.fetch=async function(){
    var res=await _f.apply(this,arguments);
    try{
      var u=typeof arguments[0]==="string"?arguments[0]:(arguments[0]&&arguments[0].url)||"";
      if(u.indexOf("garb/v2/mall/suit/detail")!==-1||u.indexOf("garb/v2/user/suit/benefit")!==-1){
        res.clone().json().then(function(j){
          var d=j&&j.data;if(!d)return;
          var si=d.suit_items||{};var sk=Array.isArray(si.skin)?si.skin[0]:si.skin;
          var id=(sk&&sk.item_id)||d.item_id;
          if(id){cur={item_id:String(id),ids:String(id),name:d.name||(sk&&sk.name)||"个性装扮",cover:(d.properties&&d.properties.image_cover)||(sk&&sk.properties&&sk.properties.image_cover)||""}}
        }).catch(function(){})
      }
    }catch(e){}
    return res;
  };
}

async function handleInject(){
  var p=new URLSearchParams(window.location.search);
  var act=p.get("act_id");var id=p.get("id");
  var suit=null;
  if(act){
    toast("正在识别当前卡池装扮…","");
    try{
      var activeEl=document.querySelector(".tab-item.active,.tab-item[class*='active'],[class*='tab'][class*='active']");
      var activeTitle=(activeEl?activeEl.textContent:"").trim();
      var tabIdx=-1;
      if(activeEl&&activeEl.parentNode){
        var allTabs=Array.prototype.slice.call(activeEl.parentNode.children);
        tabIdx=allTabs.indexOf(activeEl);
      }
      var r=await _f("https://api.bilibili.com/x/vas/dlc_act/asset_bag?act_id="+act).then(function(x){return x.json()});
      var d=r&&r.data;
      var cl=(d&&d.collect_list)||[];
      var sl=((d&&d.lottery_simple_list)||[]).filter(function(x){return Number(x&&x.lottery_id)!==0});
      var matchedLottery=null;
      if(sl.length>0){
        if(activeTitle){
          matchedLottery=sl.find(function(x){
            return x&&x.lottery_name&&(activeTitle.indexOf(x.lottery_name)!==-1||x.lottery_name.indexOf(activeTitle)!==-1);
          });
        }
        if(!matchedLottery&&tabIdx>=0&&tabIdx<sl.length){
          matchedLottery=sl[tabIdx];
        }
      }
      var target=null;
      if(matchedLottery){
        target=cl.find(function(x){
          return Number(x&&x.redeem_item_type)===5&&String(x&&x.lottery_id)===String(matchedLottery.lottery_id);
        });
      }
      if(!target){
        target=cl.find(function(x){return Number(x&&x.redeem_item_type)===5});
      }
      if(target){
        suit={
          item_id:String(target.redeem_item_id||"").split("&")[0],
          ids:String(target.redeem_item_id||""),
          name:target.redeem_item_name||target.name||(matchedLottery?matchedLottery.lottery_name+"个性主题":"活动主题套装"),
          cover:target.redeem_item_image||target.redeem_detail_image||""
        };
      }
    }catch(err){}
  }else if(id){
    if(cur&&cur.item_id===String(id)){
      suit=cur;
    }else{
      toast("正在获取装扮详情…","");
      try{
        var r=await _f("https://api.bilibili.com/x/garb/v2/user/suit/benefit?item_id="+id+"&part=emoji_package").then(function(x){return x.json()});
        var dt=(r&&r.data)||{};
        var si=dt.suit_items||{};var sk=Array.isArray(si.skin)?si.skin[0]:si.skin;
        var realId=(sk&&sk.item_id)||dt.item_id||id;
        suit={
          item_id:String(realId),
          ids:String(realId),
          name:dt.name||(sk&&sk.name)||"个性装扮",
          cover:(dt.properties&&dt.properties.image_cover)||(sk&&sk.properties&&sk.properties.image_cover)||""
        };
        cur=suit;
      }catch(err){}
    }
  }else if(cur){
    suit=cur;
  }
  if(!suit||!suit.item_id){toast("未检测到可注入主题","");return}
  toast("正在注入装扮…","👕「"+suit.name+"」");
  try{
    var qs=new URLSearchParams({item_id:suit.item_id,ids:suit.ids,name:suit.name,cover:suit.cover||""}).toString();
    var sv=await _f("https://app.bilibili.com/settings/theme/api/select",{method:"POST",headers:{"Content-Type":"application/x-www-form-urlencoded"},body:qs}).then(function(x){return x.json()});
    if(sv&&sv.saved){
      toast("🎉 装扮注入成功","👕「"+(sv.name||suit.name)+"」");
    }else{
      toast((sv&&sv.error)||"注入失败","");
    }
  }catch(err){toast("请求失败，请检查网络与代理","");}
}

function findTshirtEl(){
  var share=document.querySelector('.share-icon,[class*="share-icon"],[class*="share"]');
  if(share&&share.previousElementSibling)return share.previousElementSibling;
  var allIcons=document.querySelectorAll('.icon,[class*="icon"],svg');
  for(var i=0;i<allIcons.length;i++){
    var it=allIcons[i];
    var iconAttr=(it.getAttribute&&it.getAttribute("icon"))||"";
    if(iconAttr.indexOf("tshirt")!==-1)return it;
  }
  for(var j=0;j<allIcons.length;j++){
    var el=allIcons[j];
    if(el.closest&&el.closest('.share-icon,[class*="share"],[class*="back"]'))continue;
    var r=el.getBoundingClientRect();
    if(r.top>=0&&r.top<100&&r.right>(window.innerWidth-130)&&r.right<(window.innerWidth-30))return el;
  }
  return null;
}

function updateOverlay(){
  var target=findTshirtEl();
  if(!target)return;
  var r=target.getBoundingClientRect();
  if(r.width<=0||r.height<=0)return;
  var ov=document.getElementById("btTshirtOverlay");
  if(!ov){
    ov=document.createElement("div");
    ov.id="btTshirtOverlay";
    ov.style.cssText="position:fixed;z-index:9999999;cursor:pointer;-webkit-tap-highlight-color:transparent;background:transparent;";
    ov.addEventListener("click",function(e){
      e.stopPropagation();
      e.preventDefault();
      handleInject();
    });
    ov.addEventListener("touchstart",function(e){e.stopPropagation();},{passive:true});
    document.body.appendChild(ov);
  }
  ov.style.left=Math.max(0,r.left-6)+"px";
  ov.style.top=Math.max(0,r.top-6)+"px";
  ov.style.width=(r.width+12)+"px";
  ov.style.height=(r.height+12)+"px";
  ov.style.display="block";
}

var _cnt=0;
var _tm=setInterval(function(){
  updateOverlay();
  _cnt++;
  if(_cnt>40){clearInterval(_tm);setInterval(updateOverlay,1200);}
},150);
window.addEventListener("scroll",updateOverlay,{passive:true});
window.addEventListener("resize",updateOverlay);

document.addEventListener("click",function(e){
  var el=e.target;
  var t=findTshirtEl();
  if(t&&(t===el||(t.contains&&t.contains(el)))){
    e.stopPropagation();
    e.stopImmediatePropagation();
    e.preventDefault();
    handleInject();
  }
},true);
})();
</script>`;

function injectDetailHtml(html) {
	if (typeof html !== "string" || html.includes("bili-theme-inject-style")) return html;
	if (html.includes("</body>")) {
		return html.replace("</body>", DETAIL_INJECT_SNIPPET + "\n</body>");
	}
	return html + DETAIL_INJECT_SNIPPET;
}

/* **************** 注入: 皮肤 + 加载动画 **************** */
function buildUserEquip(skin) {
	const p = skin.properties || {};
	const bool = (v) => v === "true" ? true : v === "false" ? false : v;
	const data = {
		color_mode: p.color_mode ?? "light",
		color: p.color ?? "#212121",
		color_second_page: p.color_second_page ?? "#ffffff",
	};
	if (p.side_bg_color !== undefined) data.side_bg_color = p.side_bg_color;
	if (p.tail_color !== undefined) data.tail_color = p.tail_color;
	if (p.tail_color_selected !== undefined) data.tail_color_selected = p.tail_color_selected;
	if (p.tail_icon_ani !== undefined) data.tail_icon_ani = bool(p.tail_icon_ani);
	if (p.tail_icon_ani_mode !== undefined) data.tail_icon_ani_mode = p.tail_icon_ani_mode;
	if (p.tail_icon_mode !== undefined) data.tail_icon_mode = p.tail_icon_mode;
	if (p.head_myself_mp4_play !== undefined) data.head_myself_mp4_play = p.head_myself_mp4_play;

	return {
		id: Number(skin.item_id || 0),
		name: skin.name || "",
		package_url: p.package_url || "",
		package_md5: p.package_md5 || "",
		ver: Number(p.ver || 0),
		data,
	};
}

function buildLoadEquip(loading) {
	if (!loading?.properties?.loading_url) return null;
	return {
		id: Number(loading.item_id || 0),
		loading_url: loading.properties.loading_url,
		ver: Number(loading.properties.ver || 0),
	};
}

async function injectSkinResponse(data, skinConfig) {
	const itemId = skinConfig?.item_id;
	if (!itemId) return data;
	const suit = await fetchSuit(itemId, skinConfig.ids);
	if (!suit?.skin) {
		console.log(`[BiliTheme] 警告: 未获取到主题皮肤素材 (item_id: ${itemId})，已放行原始响应`);
		return data;
	}
	data.data = data.data || {};
	const ue = buildUserEquip(suit.skin);
	data.data.user_equip = ue;
	data.data.skin_colors = data.data.skin_colors || [];
	data.data.skin_colors.push({ id: ue.id, color_mode: ue.data.color_mode });
	const le = buildLoadEquip(suit.loading);
	if (le) data.data.load_equip = le;
	modified = true;
	const parts = ["皮肤", le ? "加载动画" : null].filter(Boolean).join("+");
	console.log(`[BiliTheme] 皮肤与加载动画注入成功:「${suit.name || skinConfig.name || "个性装扮"}」(${parts})`);
	return data;
}

/* **************** 注入: 个人空间头图 **************** */
function injectSpaceBg(data, suit) {
	const sp = suit?.space_bg?.properties || {};
	const land = sp.image1_landscape;
	const port = sp.image1_portrait;
	if (!land && !port) return data;
	data.data = data.data || {};
	const d = data.data;
	d.images = d.images || {};
	d.images.collection_top_simple = d.images.collection_top_simple || { has_top: true, top: { count: 1, result: [] } };
	const top = d.images.collection_top_simple.top;
	top.count = 1;
	const item = {
		default_image: land || port,
		long_image: port || land,
		width: 1242,
		height: 1988,
		image_type: 1,
	};
	top.result = [{
		action: "space_bg",
		garb_extra: { space_item_id: Number(suit.space_bg.item_id || suit.item_id) },
		has_garb: true,
		item: { image: item, long_image: item },
	}];
	modified = true;
	return data;
}

async function handleSpaceResponse(data, skinConfig, vmid, reqMid) {
	if (!skinConfig?.item_id) return data;
	if (vmid && reqMid && String(vmid) !== String(reqMid)) return data;
	const suit = await fetchSuit(skinConfig.item_id, skinConfig.ids);
	if (!suit?.space_bg) return data;
	const res = injectSpaceBg(data, suit);
	console.log(`[BiliTheme] 空间头图注入成功:「${suit.name || skinConfig.name || "个性装扮"}」(UID: ${vmid || reqMid || "当前用户"})`);
	return res;
}

/* **************** 主调度 **************** */
(async () => {
	const urlStr = $request.url;
	const u = new URL(urlStr.replace(/^https?:\/\//, "https://"));
	const path = u.pathname;
	const settings = getSettings();

	/* 1. 官方装扮商城详情页 HTML 注入 */
	if (u.hostname === "www.bilibili.com" && (path.includes("/h5/mall/digital-card/home") || path.includes("/h5/mall/suit/detail"))) {
		const raw = typeof $response.body === "string" ? $response.body : "";
		if (raw) {
			const mod = injectDetailHtml(raw);
			if (mod !== raw) {
				console.log("[BiliTheme] 商城详情页接管成功: 衣服图标覆盖层与注入钩子已就绪");
				const headers = $response.headers || {};
				headers["content-type"] = "text/html; charset=utf-8";
				delete headers["content-length"];
				if ($app === "Quantumult X") $done({ status: $response.status || 200, headers, body: mod });
				else $done({ response: { status: $response.status || 200, headers, body: mod } });
				return;
			}
		}
		$done({});
		return;
	}

	/* 2. 主题皮肤与个人空间 API 响应注入 */
	let rawBody = $response.body;
	if (!rawBody || typeof rawBody !== "string") { $done({}); return; }
	let data;
	try { data = JSON.parse(rawBody); } catch { $done({}); return; }

	if (path === "/x/resource/show/skin") {
		if (settings.Switch && settings.Skin?.item_id) {
			data = await injectSkinResponse(data, settings.Skin);
		}
	} else if (path === "/x/v2/space") {
		if (settings.Switch && settings.Skin?.item_id) {
			const vmid = u.searchParams.get("vmid");
			const reqMid = $request.headers?.["x-bili-mid"] || $request.headers?.["X-Bili-Mid"];
			data = await handleSpaceResponse(data, settings.Skin, vmid, reqMid);
		}
	}

	if (modified) {
		const body = JSON.stringify(data);
		if ($app === "Quantumult X") $done({ body });
		else $done({ response: { body } });
	} else {
		$done({});
	}
})();

