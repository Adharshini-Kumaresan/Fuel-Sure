const assert=require('node:assert/strict');const Model=require('../dist/model.js');
function run(c){const m=new Model();m.reset(c);m.start();for(let i=0;i<30000&&m.status==='running';i++)m.tick(.05);assert.equal(m.status,'complete');return m;}
let m=run({});assert.equal(m.volume,2);assert.ok(Math.abs(m.measured-2)<.01);assert.equal(m.decoded.volume,Math.round(m.measured*1000)/1000);assert.ok(m.valid);assert.equal(m.decoded.flow,0);
m=run({shortfall:10});assert.equal(m.volume,1.8);assert.ok(m.measured<1.81);
m=run({bias:8});assert.equal(m.volume,2);assert.ok(m.measured>2.15&&m.measured<2.17);
const slow=run({valve:25});assert.ok(slow.t>100);assert.equal(slow.volume,2);
m=run({disconnect:true});assert.equal(m.volume,2);assert.equal(m.measured,0);assert.equal(m.valid,false);assert.equal(m.lastFrame[6],0);
m=run({drop:true});assert.equal(m.lastFrame,null);assert.ok(m.dropped>200);assert.equal(m.valid,false);
m=new Model();m.start();m.tick(.05);m.pause();const snapshot=JSON.stringify(m);m.tick(.1);assert.equal(JSON.stringify(m),snapshot);m.start();m.tick(.1);assert.ok(m.volume>0);m.reset();assert.equal(m.t,0);assert.equal(m.volume,0);assert.equal(m.lastFrame,null);
m=new Model();m.c.valve=0;m.start();for(let i=0;i<100;i++)m.tick(.05);assert.equal(m.volume,0);m.c.valve=100;for(let i=0;i<100;i++)m.tick(.05);assert.ok(m.volume>0);assert.ok(m.volume<=5);
console.log('PASS: normal transfer, under-delivery, bias, valve restriction, sensor failure, CAN loss, pause/resume, reset and closed valve.');
