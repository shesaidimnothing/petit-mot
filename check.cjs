const fs=require('fs'),html=fs.readFileSync('dist/index.html','utf8')
let localStorage={},menu={},app={},art={innerHTML:'svg'},window={},scrollTo=()=>{},document={getElementById:()=>({scrollIntoView(){}})}
eval([...html.matchAll(/<script>([\s\S]*?)<\/script>/g)][0][1]+fs.readFileSync('dist/course.js','utf8')+'\n'+[...html.matchAll(/<script>([\s\S]*?)<\/script>/g)][1][1]+`
function verify(){if(app.innerHTML.includes('undefined'))throw Error(current+' '+stage);for(let m of app.innerHTML.matchAll(/onclick="([^"]*)"/g))new Function(m[1])}
for(let i=0;i<18;i++){
if(notes[i].length!==10)throw Error(i)
lesson(i)
for(let s=0;s<10;s++){
verify()
if([2,3,5,6,7,9].includes(s)){answer('bad');answer([2,3,9].includes(s)?0:data[i][s===6?4:9]);if(!locked)throw Error(s)}
advance()
}
verify()
}
for(let f of [home,stats,guides,practice]){f();verify()}
for(let j=0;j<8;j++){start(j);verify()}
console.log(done.length,state.xp,num(71),num(92))
`)
