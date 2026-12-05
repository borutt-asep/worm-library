// Helper DOM kecil: $ (getElementById) dan toast.
const $=s=>document.getElementById(s);

const toast=t=>{
  const e=$('toast');
  e.textContent=t;
  e.classList.add('on');
  clearTimeout(toast.t);
  toast.t=setTimeout(()=>e.classList.remove('on'),2800);
};
