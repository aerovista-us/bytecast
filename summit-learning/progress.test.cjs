const {test}=require('node:test');
const assert=require('node:assert/strict');
const vm=require('node:vm');
const fs=require('node:fs');
const html=fs.readFileSync(__dirname+'/practice.html','utf8');
const source=html.split('<script>')[1].split('function dayKey')[0];
function boot(raw=null,failWrite=false){let stored=raw,writes=0;const elements={};const c=vm.createContext({document:{getElementById:id=>elements[id]||(elements[id]={})},localStorage:{getItem:()=>stored,setItem:(_,v)=>{if(failWrite)throw Error('quota');stored=v;writes++;}},URL,Blob,setTimeout});vm.runInContext(source,c);return {run:s=>vm.runInContext(s,c),stored:()=>stored,writes:()=>writes};}
test('legacy backup retains completion and activity draft',()=>{const c=boot();assert.equal(c.run("validateState({...defaults(),completed:{onboard:[0,1]},drafts:{'onboard:2':{answer:'1',note:'unfinished'}}}).drafts['onboard:2'].note"),'unfinished');});
test('malformed storage stays intact and blocks automatic writes',()=>{for(const raw of ['{broken','null','{"notes":[null]}']){const c=boot(raw);assert.equal(c.run('save()'),false);assert.equal(c.stored(),raw);assert.equal(c.writes(),0);}});
test('invalid view recovers to Start Here',()=>{const c=boot();assert.equal(c.run("validateState({...defaults(),view:'missing'}).view"),'home');});
test('invalid nested records rejected without changing state',()=>{const c=boot();for(const patch of ["notes:[null]","activity:[{}]","drafts:{'onboard:0':{answer:99,note:''}}","completed:{onboard:[12]}","journal:{'Learning reflection':123}"]){assert.throws(()=>c.run(`validateState({...defaults(),${patch}})`));}assert.equal(c.run('state.name'),'Explorer');});
test('quota failure reports unsaved state',()=>{const c=boot(null,true);assert.equal(c.run('save()'),false);assert.equal(c.run('storageOK'),false);});
test('journal drafts survive serialized round trip',()=>{const c=boot();assert.equal(c.run("validateState(JSON.parse(JSON.stringify({...defaults(),journal:{'Learning reflection':'Come back to this'}}))).journal['Learning reflection']"),'Come back to this');});
test('unknown and prototype fields are not copied',()=>{const c=boot();assert.equal(c.run("Object.hasOwn(validateState({...defaults(),unknown:42}),'unknown')"),false);});
