async function r(i){let o=i.main,t=document.getElementById("log"),n=document.querySelector("iswc-full-calendar");t&&n&&(n.addEventListener("iswc-event-click",s=>{let e=s.detail;t.textContent=`${e.event.title} @ ${e.event.date} ${e.event.start}
`+t.textContent}),n.addEventListener("iswc-reserva-click",s=>{let e=s.detail,a=`Reservation ${e.reserva.cliente??""} (${e.reserva.mesa??""}) @ ${e.reserva.fecha}
`;t.textContent=a+t.textContent}))}function c(){}export{r as mount,c as unmount};
