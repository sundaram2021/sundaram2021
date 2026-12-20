import test from 'node:test';
import assert from 'node:assert/strict';
import {activity, summarize} from './activity.mjs';
import {scene} from './scene.mjs';

const end = '2026-01-02';
function days(counts) {
  return counts.map((contributionCount, i) => ({
    date:new Date(Date.parse(end) - i * 86400000).toISOString().slice(0,10),
    contributionCount,
  }));
}

test('rolling week and an uninterrupted streak cross the year boundary', () => {
  const input = days([15,1,2,3,4,5,6,7,8,0,1]);
  assert.deepEqual(summarize(input.reverse(),end), {today:15,weekly:36,streak:9,mood:'hearts'});
});

test('a quiet morning keeps yesterday’s streak, a missed day ends it', () => {
  assert.equal(summarize(days([0,3,2,0,0,0,0]),end).streak,2);
  assert.equal(summarize(days([0,0,5,5,0,0,0]),end).streak,0);
  assert.equal(summarize(days([1,0,5,5,0,0,0]),end).streak,1);
});

test('the robot has five activity states', () => {
  const faces = new Set();
  for (const [today, yesterday, expected] of [
    [0,0,'asleep'], [0,2,'resting'], [1,1,'happy'], [5,1,'excited'], [15,1,'hearts']
  ]) {
    const stats = summarize(days([today,yesterday,0,0,0,0,0]),end);
    assert.equal(stats.mood,expected);
    faces.add(scene(stats));
  }
  assert.equal(faces.size,5);
});

test('invalid days must never reset the live counter', () => {
  for (const input of [[],days([1,2]),days([0,0,0,0,0,0,-2]),days([1,1,1,1,1,1,1]),[...days([1]),...days([2])]]) {
    assert.throws(()=>summarize(input,end));
  }
});

test('long streaks, multiple PR pages, private and own repos', async t => {
  const mockToken = process.env.GH_TOKEN;
  process.env.GH_TOKEN = 'offline-test';
  t.after(()=>{ if (mockToken === undefined) delete process.env.GH_TOKEN; else process.env.GH_TOKEN=mockToken; });
  const history=days([...Array(400).fill(1),0]);
  t.mock.method(globalThis,'fetch',async (_,options)=>{
    const {variables,query}=JSON.parse(options.body);
    const repository=(nameWithOwner,visibility='PUBLIC')=>({repository:{nameWithOwner,visibility}});
    const user=query.includes('Calendar(') ? {
      contributionsCollection:{contributionCalendar:{weeks:[{contributionDays:history.filter(
        d=>d.date>=variables.from.slice(0,10) && d.date<=variables.to.slice(0,10)
      )}]}}
    } : {pullRequests:{
      totalCount:5,
      nodes:variables.after ? [repository('two/b'),repository('one/A')] :
        [repository('one/a'),repository('sundaram2021/own'),repository('hidden/r','PRIVATE')],
      pageInfo:{hasNextPage:!variables.after,endCursor:'next'}
    }};
    return Response.json({data:{user}});
  });
  assert.deepEqual(await activity(Date.parse(end)),{today:1,weekly:7,streak:400,mood:'excited',merges:3,repos:2});
});
