import {test} from 'node:test';import assert from 'node:assert/strict';import {getContribution,moveStage,wholeJobs,opportunityTotals} from './presentation.mjs';import {calculate} from './calculator.mjs';
test('economics and navigation',()=>{assert.equal(getContribution('calculate','',12000,8000),4000);assert.equal(getContribution('calculate','',0,0),0);assert.equal(getContribution('calculate','',100,200),-100);assert.equal(getContribution('calculate','',100,''),null);assert.equal(getContribution('calculate','',100,-10),null);assert.equal(getContribution('direct','',100,200),null);assert.equal(getContribution('direct',-100,'',''),-100);assert.equal(moveStage(0,-1),0);assert.equal(moveStage(3,1),3);assert.equal(moveStage(2,1),3)});
test('end to end example math',()=>{const r=calculate({estimates:10,price:2500,contribution:getContribution('calculate','',12000,8000),closeRate:30});assert.equal(r.breakEvenJobs,1);assert.equal(r.expectedNet,9500);assert.equal(r.expectedWins,3)});
test('whole jobs on every package',()=>{for(let n=1;n<=100;n++){for(let w=0;w<=10;w++){const result=wholeJobs(n,w);assert.ok(Number.isInteger(result)&&result>=0&&result<=n)}}assert.equal(wholeJobs(10,3),3);assert.equal(wholeJobs(20,3),6);assert.equal(wholeJobs(5,3),2)});

test('opportunity revenue and profit 1',()=>assert.deepEqual(opportunityTotals(3,12000,4000),{"revenue":36000,"profit":12000}));
test('opportunity revenue and profit 2',()=>assert.deepEqual(opportunityTotals(1,12000,4000),{"revenue":12000,"profit":4000}));
test('opportunity revenue and profit 3',()=>assert.deepEqual(opportunityTotals(0,12000,4000),{"revenue":0,"profit":0}));
test('opportunity revenue and profit 4',()=>assert.deepEqual(opportunityTotals(3,"",4000),{"revenue":null,"profit":12000}));
test('opportunity revenue and profit 5',()=>assert.deepEqual(opportunityTotals(3,12000,null),{"revenue":36000,"profit":null}));
test('opportunity revenue and profit 6',()=>assert.deepEqual(opportunityTotals(2,1000,-100),{"revenue":2000,"profit":-200}));
test('opportunity revenue and profit 7',()=>assert.deepEqual(opportunityTotals(3,-1,0),{"revenue":null,"profit":0}));
test('opportunity revenue and profit 8',()=>assert.deepEqual(opportunityTotals(1.2,12000,4000),{"revenue":null,"profit":null}));
test('opportunity revenue and profit 9',()=>assert.deepEqual(opportunityTotals(10,17000,5800),{"revenue":170000,"profit":58000}));
test('opportunity revenue and profit 10',()=>assert.deepEqual(opportunityTotals(3,0.1,0.05),{"revenue":0.3,"profit":0.15}));

test('margin uses percentage points and rounds profit per job to cents',()=>{
  const profit=getContribution('margin','',12000,30);
  assert.equal(profit,3600);
  assert.equal(getContribution('margin','',12500.50,27.5),3437.64);
  assert.equal(getContribution('margin','',100,0),0);
  assert.equal(getContribution('margin','',100,100),100);
  assert.equal(getContribution('margin','',100,-5),-5);
  assert.deepEqual(opportunityTotals(3,12000,profit),{revenue:36000,profit:10800});
  const result=calculate({estimates:10,price:2500,contribution:profit,closeRate:30});
  assert.equal(result.breakEvenJobs,1);
  assert.equal(result.expectedNet,8300);
});
test('blank or invalid margin assumptions do not produce projections',()=>{
  for(const [job,margin] of [['',30],[12000,''],[100,101],[100,2.555],[-1,50]])
    assert.equal(getContribution('margin','',job,margin),null);
});
