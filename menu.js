/* phone menu: opens, closes with Escape, and closes when a link is chosen */
(function(){
var d=document,b=d.getElementById('site-menu'),n=d.getElementById('site-navigation');
function menu(o){n.classList.toggle('open',o);b.setAttribute('aria-expanded',String(o))}
b.hidden=false;b.addEventListener('click',function(){menu(!n.classList.contains('open'))});
d.addEventListener('keydown',function(e){if(e.key==='Escape'&&n.classList.contains('open')){menu(false);b.focus()}});
n.querySelectorAll('a').forEach(function(a){a.addEventListener('click',function(){menu(false)})});
})();
