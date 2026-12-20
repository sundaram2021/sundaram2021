// Only aggregate public activity leaves this module. All dates are GitHub calendar
// dates. Yesterday's streak stays active until a full day has been missed.
const DAY = 86_400_000;
const iso = ms => new Date(ms).toISOString().slice(0, 10);
const previous = date => iso(Date.parse(date) - DAY);
const login = 'sundaram2021';

async function github(query, variables) {
  if (!process.env.GH_TOKEN) throw Error('Set GH_TOKEN or run the profile workflow.');
  const response = await fetch('https://api.github.com/graphql', {
    method: 'POST',
    headers: {
      Authorization: 'Bearer ' + process.env.GH_TOKEN,
      'User-Agent': 'sundaram2021-profile',
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({query, variables: {login, ...variables}}),
    signal: AbortSignal.timeout(30000),
  });
  if (!response.ok) throw Error('GitHub returned ' + response.status);
  const {data, errors} = await response.json();
  if (errors?.length || !data?.user) throw Error(errors?.[0]?.message ?? 'Missing GitHub user');
  return data.user;
}

export function summarize(days, end) {
  const counts = new Map();
  for (const {date, contributionCount} of days) {
    if (!Number.isSafeInteger(contributionCount) || contributionCount < 0 || counts.has(date))
      throw Error('Invalid or duplicate calendar day');
    counts.set(date, contributionCount);
  }
  let date = end, weekly = 0, streak = 0, unbroken = true;
  for (let age = 0; age < 7 || unbroken; age++, date = previous(date)) {
    const n = counts.get(date);
    if (n === undefined) throw Error('Incomplete calendar at ' + date);
    if (age < 7) weekly += n;
    if (n && unbroken) streak++;
    if (!n && age > 0) unbroken = false;
  }
  const today = counts.get(end);
  const mood = !weekly ? 'asleep' : !today ? 'resting' : today >= 15 ? 'hearts' :
    today >= 5 || streak >= 7 ? 'excited' : 'happy';
  return {today, weekly, streak, mood};
}

async function calendar(end) {
  const days = [];
  let last = end;
  for (;;) {
    const first = iso(Date.parse(last) - 363 * DAY);
    const {contributionsCollection} = await github(`
      query Calendar($login: String!, $from: DateTime!, $to: DateTime!) {
        user(login: $login) {
          contributionsCollection(from: $from, to: $to) {
            contributionCalendar { weeks { contributionDays { date contributionCount } } }
          }
        }
      }`, {from: first + 'T00:00:00Z', to: last + 'T23:59:59Z'});
    const slice = contributionsCollection.contributionCalendar.weeks
      .flatMap(w => w.contributionDays).filter(d => d.date >= first && d.date <= last);
    if (!slice.length) throw Error('Empty contribution calendar');
    days.push(...slice);
    if (slice.some(d => d.date !== end && d.contributionCount === 0)) return summarize(days, end);
    last = previous(first); // A streak longer than the first window.
  }
}

// Page through merged PRs directly so a search-result cap cannot truncate the total.
async function externalMerges() {
  const repos = new Set(), visited = new Set();
  let after = null, merges = 0, expected, seen = 0;
  do {
    const {pullRequests} = await github(`
      query Pulls($login: String!, $after: String) {
        user(login: $login) {
          pullRequests(states: MERGED, first: 100, after: $after) {
            totalCount
            nodes { repository { nameWithOwner visibility } }
            pageInfo { hasNextPage endCursor }
          }
        }
      }`, {after});
    expected ??= pullRequests.totalCount;
    for (const {repository} of pullRequests.nodes) {
      seen++;
      if (repository.visibility !== 'PUBLIC') continue;
      const key = repository.nameWithOwner.toLowerCase();
      if (key.split('/')[0] === login) continue;
      repos.add(key);
      merges++;
    }
    if (!pullRequests.pageInfo.hasNextPage) break;
    after = pullRequests.pageInfo.endCursor;
    if (!after || visited.has(after)) throw Error('Invalid PR cursor');
    visited.add(after);
  } while (true);
  if (seen !== expected || !merges) throw Error('Incomplete merge history');
  return {merges, repos: repos.size};
}

export async function activity(now = Date.now()) {
  const [days, pulls] = await Promise.all([calendar(iso(now)), externalMerges()]);
  return {...days, ...pulls};
}
