const fs=require('fs');
const hub='writing/bridge', dir='assets/books/bridge/';
const vols=[[1,9],[10,21],[22,33],[34,45],[46,57],[58,67]], names=['卷一','卷二','卷三','卷四','卷五','卷六'];
const routes=[...vols.map((_,j)=>hub+'/volume-'+(j+1)),hub+'/ending'];
function publish(i,p,{write,top,section,get,desc,link,title,u,T,h,storyMarkup}) {
 const book=get(i,p), end=T(i,'真结局附录','True-ending appendix','真エンディング付録');
 const contents=T(i,'章节目录','Chapter contents','章の目次');
 const back=()=>link(i,hub,T(i,'返回全书目录','Back to book contents','全巻目次へ'));
 const label=j=>T(i,names[j]+' · 第 '+vols[j].join('–')+' 回','Volume '+(j+1)+' · Chapters '+vols[j].join('–'),'第'+(j+1)+'巻・第'+vols[j].join('〜')+'話');
 const toc=(links,name)=>'<nav class="story-toc" aria-label="'+h(name)+'">'+links.join('')+'</nav>';
 const a=(href,text)=>'<a href="'+href+'">'+h(text)+'</a>';
 const spoiler=T(i,'含正文结局剧透，建议读完第 67 回再打开。','Contains ending spoilers. Read Chapter 67 first.','結末のネタバレを含みます。第67話の後にお読みください。');
 const reading=(nav,body)=>section(T(i,'中文原文','Chinese original','中国語原文'),nav+'<article class="story-reader" lang="zh-CN">'+body+'</article>','','story-section');
 const download=file=>'<p><a class="more" href="/'+dir+file+'.txt" download="bridge-'+file+'.md">'+T(i,'下载中文原文','Download Chinese original','中国語原文を保存')+'</a></p>';
 const show=route=>fs.readFileSync(dir+route+'.txt','utf8').replace(/\r\n/g,'\n').trim();
 write(i,hub,book,top(i,hub,book,desc(i,p))+section(T(i,'六卷目录','Contents: six volumes','全六巻目次'),toc(routes.slice(0,6).map((s,j)=>a(u(i,s),label(j))),T(i,'分卷阅读','Read by volume','巻ごとに読む')))+section(end,'<p>'+h(spoiler)+'</p>'+link(i,routes[6],end))+section(T(i,'继续探索','Keep exploring','さらに探索'),link(i,'writing',title(i,'writing'))));
 for(let j=0;j<vols.length;j++){
   const file='volume-'+(j+1), route=routes[j], source=show(file),[first,last]=vols[j];
   const chapters=[...source.matchAll(/^\ufeff?#[ \t\ufeff]+第\s*(\d+)\s*回[^\S\n]*[：:][ \t]*([^\n]+)$/gm)];
   if(chapters[0]?.index!==0||chapters.length!==last-first+1||chapters.some((m,k)=>Number(m[1])!==first+k))throw Error('Invalid Bridge chapters in '+file);
   const navigation=toc(chapters.map(m=>a('#chapter-'+m[1],'第'+m[1]+'回：'+m[2])),contents)+download(file);
   const body=chapters.map((m,k)=>'<section aria-labelledby="chapter-'+m[1]+'"><h2 id="chapter-'+m[1]+'">'+h('第'+m[1]+'回：'+m[2])+'</h2>'+storyMarkup(source.slice(m.index+m[0].length,chapters[k+1]?.index??source.length))+'</section>').join('\n');
   const onward=back()+' '+(j<5?link(i,routes[j+1],label(j+1)):link(i,routes[6],end));
   write(i,route,book+' · '+label(j),top(i,route,label(j),book)+reading(navigation,body)+section(T(i,'继续阅读','Keep reading','続きを読む'),onward));
 }
 const ending=show('ending').replace(/^\ufeff/,''), nl=ending.indexOf('\n');
 if(nl<1||!ending.startsWith('# 真结局附录'))throw Error('Invalid Bridge ending');
 write(i,routes[6],book+' · '+end,top(i,routes[6],end,spoiler)+reading(download('ending'),'<h2>'+h(ending.slice(2,nl))+'</h2>'+storyMarkup(ending.slice(nl).replace(/^#{1,6}[ \t]*$/gm,'')))+section(T(i,'全书目录','Book contents','全巻目次'),back()));
}
module.exports={publish,routes};
