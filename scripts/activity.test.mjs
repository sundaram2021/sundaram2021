import test from 'node:test';
import assert from 'node:assert/strict';
import {activity, summarize} from './activity.mjs';
import {scene} from './scene.mjs';
import {render} from './header.mjs';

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
  const result = await activity(Date.parse(end));
  assert.deepEqual(result,{today:1,weekly:7,streak:400,mood:'excited',merges:3,repos:2});
  checkLabels(result);
});

// Look at the actual on-screen text, not metadata, CSS or coordinates.
function checkLabels(stats) {
  const {today, weekly, streak, merges, repos} = stats;
  for (const mobile of [false, true]) {
    const svg = render(stats, mobile);
    const labels = [...svg.matchAll(/<text\b[^>]*>(.*?)<\/text>/gs)]
      .map(match => match[1].replace(/<[^>]+>/g, ''));
    for (const label of [
      `${today} today`,
      `${weekly} ${weekly === 1 ? 'contribution' : 'contributions'} in 7 days`,
      `${streak}-day streak`,
      `${merges} merged PRs in ${repos} repos`,
    ]) assert.ok(labels.includes(label), `Missing ${label} in ${mobile ? 'mobile' : 'desktop'} header`);
  }
}

test('both headers reflect new activity, including zero contributions today', () => {
  for (const [counts,merges,repos] of [
    [[0,0,0,0,0,0,0],12,3],
    [[1,0,0,0,0,0,0],13,4],
    [[23,2,5,7,0,6,9],101,34],
    [[0,23,2,5,7,0,6],103,35],
  ]) checkLabels({...summarize(days(counts),end), merges, repos});
});
