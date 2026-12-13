import {test} from 'node:test';
import assert from 'node:assert/strict';
import {quote,packages} from './packages.mjs';
test("quote 1",()=>assert.equal(quote(1500,"USD",1.44),1500)));
test("quote 2",()=>assert.equal(quote(2500,"CAD",1.44),3600)));
test("quote 3",()=>assert.equal(quote(4500,"CAD",1.44),6480)));
test("quote 4",()=>assert.equal(quote(1500,"CAD",1.44),2160)));
test("quote 5",()=>assert.equal(quote(2500,"CAD",""),null)));
test("quote 6",()=>assert.equal(quote(2500,"CAD",-1),null)));
test('standard package rates',()=>assert.deepEqual(packages.map(p=>p.usd/p.count),[250,225]));

test('only standard and growth offered',()=>assert.deepEqual(packages.map(p=>p.id),['standard','growth']));
