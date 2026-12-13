async function c(n){let o=n.main,t=document.getElementById("log");if(!t)return;function i(e){t.textContent=e+`
`+t.textContent,t.scrollTop=0}document.querySelectorAll("iswc-dock").forEach(e=>{e.addEventListener("iswc-select",l=>{let s=l.detail;i(`select: ${s.item.getAttribute("label")}`)})})}function r(){}export{c as mount,r as unmount};
