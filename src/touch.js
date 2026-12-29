// Планшет может распознать второй палец как жест увеличения даже при touch-action:none.
// Отменяем действия браузера. Стик и кнопки получают независимые события pointer.
(()=>{
 const touch=document.getElementById('touch');
 const capture={capture:true,passive:false};
 function stop(e){if(e.cancelable)e.preventDefault()}
 for(const name of ['gesturestart','gesturechange','gestureend']){
  window.addEventListener(name,stop,capture)
 }
 function guard(e){
  const node=e.target;
  if(node.closest?.('input,textarea'))return;
  if(e.touches?.length>1||(!touch.hidden&&!node.closest?.('#tools')&&!node.closest?.('#practiceTools'))){
   stop(e)
  }
 }
 for(const name of ['touchstart','touchmove','touchend','dblclick']){
  window.addEventListener(name,guard,capture)
 }
})();
