document.addEventListener('DOMContentLoaded',()=>{
  if(window.renderMathInElement)renderMathInElement(document.querySelector('.notes-content')||document.body,{delimiters:[{left:'\\(',right:'\\)',display:false},{left:'\\[',right:'\\]',display:true},{left:'$$',right:'$$',display:true},{left:'$',right:'$',display:false}],throwOnError:false,strict:false});
});
