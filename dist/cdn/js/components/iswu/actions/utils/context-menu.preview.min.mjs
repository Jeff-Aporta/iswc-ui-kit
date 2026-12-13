async function c(n){let o=n.main,e=document.getElementById("log");if(!e)return;let i=t=>{e.textContent=t+`
`+(e.textContent??""),e.scrollTop=0};document.querySelectorAll("iswc-context-menu").forEach(t=>{t.addEventListener("iswc-select",s=>{let r=s.detail;i(`[${new Date().toLocaleTimeString()}] ${r?.value??""}`)})})}function m(){}export{c as mount,m as unmount};
