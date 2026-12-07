(function(root){
'use strict';
class FlowModel {
 constructor(){this.reset();}
 reset(c={}){this.c={flow:4,target:2,valve:100,bias:0,temp:25,shortfall:0,disconnect:false,drop:false,...c};this.t=0;this.volume=0;this.flow=0;this.pulses=0;this.fraction=0;this.measured=0;this.cap=100;this.status='ready';this.frameCount=0;this.dropped=0;this.lastFrame=null;this.lastRx=null;this.referenceAtRx=0;this.history=[];this.nextFrame=.1;this.reason='';}
 start(){if(this.status==='complete')return;this.status='running';}
 pause(){if(this.status==='running')this.status='paused';}
 tick(dt){if(this.status!=='running')return;dt=Math.min(Math.max(dt,0),.1);this.t+=dt;
 const set=this.c.flow*this.c.valve/100;this.flow+=(set-this.flow)*(1-Math.exp(-dt/.45));
 const limit=Math.min(5,this.c.target*(1-this.c.shortfall/100));const dv=Math.max(0,Math.min(this.flow*dt/60,limit-this.volume));this.volume+=dv;
 if(!this.c.disconnect){const noise=1+.004*Math.sin(this.t*7.3);this.fraction+=dv*450*(1+this.c.bias/100)*noise;const n=Math.floor(this.fraction);this.fraction-=n;this.pulses+=n;this.measured=this.pulses/450;}
 this.cap=100+(this.c.temp-25)*.12+.08*Math.sin(this.t*2.4);
 if(this.t+1e-8>=this.nextFrame){this.nextFrame+=.1;this.emit();this.history.push({time:this.t,trueVolume:this.volume,measuredVolume:this.c.disconnect?null:this.measured,flow:this.flow,temp:this.c.temp,cap:this.c.disconnect?null:this.cap,received:!this.c.drop});}
 if(this.volume>=limit-1e-9){this.volume=limit;this.flow=0;this.status='complete';this.reason=this.c.shortfall?'Dispenser stopped early':'Target volume reached';this.emit();}
 }
 emit(){this.frameCount++;if(this.c.drop){this.dropped++;return;}const a=new Uint8Array(8),d=new DataView(a.buffer);d.setUint32(0,Math.round(this.measured*1000),true);d.setUint16(4,Math.round(this.flow*1000/60),true);a[6]=this.c.disconnect?0:1;a[7]=this.frameCount%256;this.lastFrame=a;this.lastRx=this.t;this.referenceAtRx=this.volume;}
 get stale(){return this.lastRx===null||this.t-this.lastRx>.5;}
 get valid(){return !this.c.disconnect&&!this.stale&&!!this.lastFrame?.[6];}
 get decoded(){if(!this.lastFrame)return null;const d=new DataView(this.lastFrame.buffer);return {volume:d.getUint32(0,true)/1000,flow:d.getUint16(4,true)*60/1000,valid:!!this.lastFrame[6]};}
}
root.FlowModel=FlowModel;if(typeof module!=='undefined')module.exports=FlowModel;
})(typeof window!=='undefined'?window:globalThis);
