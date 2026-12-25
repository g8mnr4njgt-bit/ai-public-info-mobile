let records = [];
let currentKeyword = "";
const $ = id => document.getElementById(id);

function openSearch(engine) {
  const q = $("keyword").value.trim();
  if (!q) { alert("请先输入检索关键词"); return; }
  currentKeyword = q;
  const urls = {
    bing: "https://www.bing.com/search?q=",
    google: "https://www.google.com/search?q=",
    duck: "https://duckduckgo.com/?q="
  };
  // Search only for public web pages; do not construct queries for sensitive records.
  window.open(urls[engine] + encodeURIComponent(q), "_blank", "noopener");
}
$("searchBtn").addEventListener("click", () => openSearch("bing"));
$("keyword").addEventListener("keydown", e => { if(e.key==="Enter") openSearch("bing"); });
document.querySelectorAll(".chip").forEach(b => b.addEventListener("click", () => openSearch(b.dataset.engine)));

function parseCSV(text) {
  const lines = text.replace(/^\uFEFF/,"").split(/\r?\n/).filter(x=>x.trim());
  if (!lines.length) return [];
  const parseLine = line => {
    const out=[]; let cur="", quoted=false;
    for(let i=0;i<line.length;i++){
      const c=line[i];
      if(c === '"' && line[i+1] === '"' && quoted){cur+='"';i++;}
      else if(c === '"') quoted=!quoted;
      else if(c === ',' && !quoted){out.push(cur);cur="";}
      else cur+=c;
    }
    out.push(cur); return out;
  };
  const headers=parseLine(lines[0]).map(x=>x.trim());
  return lines.slice(1).map(line=>{
    const vals=parseLine(line), obj={};
    headers.forEach((h,i)=>obj[h]=vals[i]??"");
    return obj;
  });
}
function normalizeRecords(data) {
  if(!Array.isArray(data)) throw new Error("JSON 顶层必须是数组");
  return data.filter(x=>x && typeof x==="object" && !Array.isArray(x)).slice(0,5000);
}
function escapeHtml(s){return String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));}
function render() {
  $("recordCount").textContent=records.length;
  const fields=new Set(records.flatMap(r=>Object.keys(r)));
  $("fieldCount").textContent=fields.size;
  const q=$("keyword").value.trim().toLowerCase();
  const matches=q?records.filter(r=>Object.values(r).some(v=>String(v).toLowerCase().includes(q))):records;
  $("matchCount").textContent=matches.length;
  if(!records.length){$("dataResults").className="results empty";$("dataResults").textContent="尚未导入数据。";$("analysis").className="analysis empty";$("analysis").textContent="导入数据后可查看关联摘要。";return;}
  $("dataResults").className="results";
  $("dataResults").innerHTML=matches.slice(0,60).map((r,i)=>{
    const pairs=Object.entries(r).slice(0,8).map(([k,v])=>`<span>${escapeHtml(k)}：${escapeHtml(v)}</span>`).join("");
    return `<div class="record"><strong>记录 ${i+1}</strong>${pairs}</div>`;
  }).join("") || '<div class="empty">没有匹配记录。</div>';
  const counts={};
  records.forEach(r=>Object.entries(r).forEach(([k,v])=>{
    const val=String(v??"").trim();
    if(val.length>2){const key=k+"::"+val;counts[key]=(counts[key]||0)+1;}
  }));
  const shared=Object.entries(counts).filter(([,n])=>n>1).sort((a,b)=>b[1]-a[1]).slice(0,12);
  $("analysis").className="analysis";
  $("analysis").innerHTML=shared.length
    ? "<strong>发现相同字段值（仅供人工核验）：</strong>"+shared.map(([k,n])=>`<div class="record">${escapeHtml(k.split("::")[0])} = ${escapeHtml(k.split("::")[1])} <span>出现 ${n} 次；不能据此确认身份关系</span></div>`).join("")
    : "暂未发现重复字段值。";
}
$("fileInput").addEventListener("change", async e=>{
  const file=e.target.files[0]; if(!file)return;
  try{
    const content=await file.text();
    const data=file.name.toLowerCase().endsWith(".json")?JSON.parse(content):parseCSV(content);
    records=normalizeRecords(data); render();
  }catch(err){alert("文件读取失败："+err.message);}
  e.target.value="";
});
$("sampleBtn").addEventListener("click",()=>{
  records=[
    {姓名:"示例用户甲",邮箱:"demo-a@example.com",公开主页:"https://example.com/a",来源:"用户提供的示例资料",日期:"2026-01-10"},
    {姓名:"示例用户乙",邮箱:"demo-b@example.com",公开主页:"https://example.com/b",来源:"用户提供的示例资料",日期:"2026-01-12"},
    {企业名称:"示例科技有限公司",关联人:"示例用户甲",来源:"虚构演示数据",日期:"2026-02-01"}
  ];render();
});
$("exportJson").addEventListener("click",()=>download("检索数据.json",JSON.stringify({keyword:$("keyword").value,records},null,2),"application/json"));
$("exportTxt").addEventListener("click",()=>{
  const lines=["AI 多源信息检索报告","生成时间："+new Date().toLocaleString(),"检索关键词："+($("keyword").value||"未填写"),"记录数量："+records.length,"","记录摘要："];
  records.forEach((r,i)=>{lines.push(`\n[记录 ${i+1}]`);Object.entries(r).forEach(([k,v])=>lines.push(`${k}：${v}`));});
  lines.push("\n说明：本报告仅整理用户导入的数据；字段相同不代表身份关系已证实。请确认数据来源、授权和准确性。");
  download("检索分析报告.txt",lines.join("\n"),"text/plain;charset=utf-8");
});
function download(name,content,type){const a=document.createElement("a"),url=URL.createObjectURL(new Blob([content],{type}));a.href=url;a.download=name;a.click();URL.revokeObjectURL(url);}
$("clearBtn").addEventListener("click",()=>{if(confirm("确定清空本页面内存中的数据吗？")){records=[];render();}});
render();
if("serviceWorker" in navigator && location.protocol.startsWith("http")) navigator.serviceWorker.register("./sw.js").catch(()=>{});
