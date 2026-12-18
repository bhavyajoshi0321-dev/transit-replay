import test from 'node:test';import assert from 'node:assert/strict';import {clock,interpolate,active,routes,metrics} from '../dist/model.js';
test('interpolation and clamping',()=>{const p=[{x:0,y:0},{x:10,y:20},{x:20,y:0}];assert.deepEqual(interpolate(p,.25),{x:5,y:10});assert.deepEqual(interpolate(p,2),p[2]);assert.equal(interpolate([],0),null);});
test('midnight service day',()=>{assert.equal(clock(1440),'00:00 +1 day');assert.equal(clock(1439),'23:59');assert.ok(active(routes[0],1440,true).length);});
test('empty service and delay',()=>{assert.deepEqual(active(routes[0],1360,true),[]);assert.notDeepEqual(active(routes[0],1400,true),active(routes[0],1400,false));assert.equal(metrics(routes[0]).scheduled,20);assert.equal(metrics(routes[0]).delay,2.6);});
