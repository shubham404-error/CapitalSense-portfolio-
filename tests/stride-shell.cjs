const assert = require('node:assert/strict');
const fs = require('node:fs');

const stride = fs.readFileSync('components/stride.tsx', 'utf8');
const workspace = fs.readFileSync('components/stride-workspace-views.tsx', 'utf8');
const layout = fs.readFileSync('app/layout.tsx', 'utf8');

for (const destination of ['Today', 'Goals', 'Journey', 'Guide', 'You']) {
  assert(stride.includes(`label: "${destination}"`), `desktop navigation is missing ${destination}`);
}

for (const destination of ['Today', 'Goals', 'Journey', 'Guide', 'You']) {
  assert(stride.includes(`display: "${destination}"`), `mobile navigation is missing ${destination}`);
}

assert(stride.includes('tab === "Goals"'), 'Goals must be a first-class destination');
assert(workspace.includes('Five useful inputs'), 'Goals must begin with the five essential inputs');
assert(workspace.includes('Compare contribution and time before increasing the return assumption.'), 'Goals must prioritize practical levers over return assumptions');
assert(workspace.includes('Missing one action never erases the story.'), 'Journey must preserve recovery instead of destructive streaks');
assert(stride.includes('<StrideTrail embedded />'), 'Guide must open directly in the main tab');
assert(!stride.includes('label: "Community"'), 'Community must not be in the launch navigation');
assert(workspace.includes('Your progress story'), 'Journey must show an outcome before supporting records');
assert(workspace.includes('TodayView') && workspace.includes('YouReport'), 'Today and You must be purposeful workspace views');
assert(layout.includes('Turn financial goals into habits'), 'metadata must describe the final Stride narrative');

console.log('PASS: final Stride navigation, decision workspace and product narrative contracts.');
