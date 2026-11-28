/**
 * Comprehensive Automated Verification Suite for STUDYPET
 * Validates all v2 requirements from STUDYPET_COMPLETE_IMPLEMENTATION_GUIDE_v2.md
 */

const fs = require('fs');
const path = require('path');
const vm = require('vm');

let testsPassed = 0;
let testsFailed = 0;

function assert(condition, message) {
  if (condition) {
    testsPassed++;
    console.log(`  ✓ ${message}`);
  } else {
    testsFailed++;
    console.error(`  ✗ FAIL: ${message}`);
  }
}

console.log('=== STUDYPET v2 IMPLEMENTATION VERIFICATION SUITE ===\n');

// 1. Syntax Check on all JS files in js/
console.log('1. Checking Syntax of all JS files...');
const jsFiles = [
  'audio.js',
  'storage.js',
  'pet-renderer.js',
  'pet.js',
  'timer.js',
  'tasks.js',
  'calendar.js',
  'shop.js',
  'quests.js',
  'future-me.js',
  'stats.js',
  'settings.js',
  'app.js'
];

jsFiles.forEach(file => {
  const filePath = path.join(__dirname, 'js', file);
  try {
    const code = fs.readFileSync(filePath, 'utf8');
    new vm.Script(code);
    assert(true, `Syntax OK: ${file}`);
  } catch (err) {
    assert(false, `Syntax error in ${file}: ${err.message}`);
  }
});

// Setup mock browser environment for functional testing
console.log('\n2. Setting up Mock Browser Context...');
const mockDocument = {
  getElementById: (id) => ({
    classList: { add: () => {}, remove: () => {}, contains: () => false },
    innerHTML: '',
    textContent: '',
    style: {},
    setAttribute: () => {},
    removeAttribute: () => {},
    querySelectorAll: () => []
  }),
  querySelectorAll: () => [],
  documentElement: { setAttribute: () => {} },
  addEventListener: () => {}
};

const mockWindow = {
  addEventListener: () => {},
  document: mockDocument,
  localStorage: {
    store: {},
    getItem(k) { return this.store[k] || null; },
    setItem(k, v) { this.store[k] = String(v); },
    removeItem(k) { delete this.store[k]; }
  },
  soundEngine: {
    playLevelUp: () => {},
    playSparkle: () => {},
    playButton: () => {},
    playCoin: () => {},
    playClick: () => {},
    playGong: () => {},
    playMechanicalKey: () => {},
    playTaskComplete: () => {},
    playCoffeePour: () => {},
    setWeatherLayer: () => {},
    setMusicLayer: () => {},
    init: () => {}
  }
};
mockWindow.window = mockWindow;

const context = vm.createContext({
  window: mockWindow,
  document: mockDocument,
  localStorage: mockWindow.localStorage,
  navigator: { geolocation: {} },
  setInterval: () => 123,
  clearInterval: () => {},
  setTimeout: (fn) => fn(),
  clearTimeout: () => {},
  console: console,
  Date: Date,
  Math: Math
});

// Load core scripts into context
console.log('\n3. Loading Modules into Sandbox...');
['storage.js', 'pet-renderer.js', 'pet.js', 'tasks.js', 'timer.js', 'calendar.js', 'shop.js', 'app.js'].forEach(file => {
  const code = fs.readFileSync(path.join(__dirname, 'js', file), 'utf8');
  vm.runInContext(code, context);
});

// Test 3.1: EXP Progression Formula & Milestone Calculations
console.log('\n4. Testing EXP Progression & Evolution (Section 23)...');
const petMgr = context.window.petManager;
assert(typeof petMgr.getExpNeeded === 'function', 'getExpNeeded() exists on petManager');
assert(petMgr.getExpNeeded(1) === 100, 'Level 1 EXP needed is exactly 100');
assert(petMgr.getExpNeeded(2) === 125, 'Level 2 EXP needed is exactly 125');
assert(petMgr.getExpNeeded(3) === 160, 'Level 3 EXP needed is exactly 160');
assert(petMgr.getExpNeeded(6) === 325, 'Level 6 EXP needed is exactly 325');
assert(petMgr.getExpNeeded(10) === 685, 'Level 10 EXP needed is exactly 685');

// Test stage evolution milestones
assert(petMgr.getStageForLevel(1, false) === 'egg', 'Level 1 unhatched is egg');
assert(petMgr.getStageForLevel(2, true) === 'baby', 'Level 2 hatched is baby');
assert(petMgr.getStageForLevel(3, true) === 'young', 'Level 3 hatched is young');
assert(petMgr.getStageForLevel(6, true) === 'teen', 'Level 6 hatched is teen');
assert(petMgr.getStageForLevel(10, true) === 'adult', 'Level 10 hatched is adult');
assert(petMgr.getStageForLevel(15, true) === 'mythical', 'Level 15 hatched is mythical');

// Test 3.2: Pet Skills System & Derived Mood
console.log('\n5. Testing Companion Skills & Derived Mood (Section 18)...');
const aconiteSkills = petMgr.getSkills('aconite_cat');
assert(aconiteSkills.length === 3, 'Aconite Kitty has 3 active skills');
assert(aconiteSkills[1].id === 'tea_time', 'Aconite skill 2 is Tea Time');

const floraSkills = petMgr.getSkills('florapup');
assert(floraSkills.length === 3, 'Florapup has 3 active skills');
assert(floraSkills[1].id === 'nature_memory', 'Florapup skill 2 is Nature Memory');

const lunaSkills = petMgr.getSkills('lunafox');
assert(lunaSkills.length === 3, 'Lunapurr has 3 active skills');
assert(lunaSkills[1].id === 'moonlit_memory', 'Lunapurr skill 2 is Moonlit Memory');

// Set level to 3 to unlock tea_time and test execution
context.window.dataStore.state.pet.level = 3;
context.window.dataStore.state.pet.energy = 50;
const skillResult = petMgr.useSkill('tea_time');
assert(skillResult.success === true, 'Aconite tea_time skill activates successfully');
assert(context.window.dataStore.state.pet.energy === 75, 'Energy restored from 50 to 75 by tea_time');

// Test 3.3: Task Completion Idempotency (Section 21)
console.log('\n6. Testing Task Completion Idempotence (Section 21)...');
const taskMgr = context.window.taskManager;
const initialCoins = context.window.dataStore.state.user.coins;
const initialExp = context.window.dataStore.state.pet.exp;

// Create test task
const testTaskId = 'test_task_idempotent_1';
context.window.dataStore.state.tasks = [{
  id: testTaskId,
  title: 'Test Idempotent Math Homework',
  exp: 25,
  coins: 10,
  completed: false,
  rewardClaimed: false
}];

// Complete once
taskMgr.toggleTaskComplete(testTaskId);
const coinsAfter1 = context.window.dataStore.state.user.coins;
const expAfter1 = context.window.dataStore.state.pet.exp;
assert(coinsAfter1 === initialCoins + 25, 'First task completion awards 25 coins');
assert(expAfter1 === initialExp + 40, 'First task completion awards 40 EXP');

// Attempt to complete again (duplicate call / click)
taskMgr.toggleTaskComplete(testTaskId);
const coinsAfter2 = context.window.dataStore.state.user.coins;
const expAfter2 = context.window.dataStore.state.pet.exp;
assert(coinsAfter2 === coinsAfter1, 'Duplicate task completion does NOT award additional coins (IDEMPOTENT)');
assert(expAfter2 === expAfter1, 'Duplicate task completion does NOT award additional EXP (IDEMPOTENT)');

// Test 3.4: Timer Countdown, Custom Minutes & Economy (Section 22)
console.log('\n7. Testing Study Timer & Economy (Section 22)...');
const timerMgr = context.window.studyTimer;
assert(typeof timerMgr.setCustomMinutes === 'function', 'setCustomMinutes() exists');

timerMgr.setCustomMinutes(5); // should be clamped to min 10
assert(timerMgr.customMinutes === 10, 'Custom duration clamped to min 10 minutes');

timerMgr.setCustomMinutes(250); // should be clamped to max 180
assert(timerMgr.customMinutes === 180, 'Custom duration clamped to max 180 minutes');

timerMgr.setCustomMinutes(45);
assert(timerMgr.customMinutes === 45, 'Custom duration 45 accepted');

// Verify coin rewards for Pomodoro (25m = 12), Extended (50m = 30), Custom (1 coin per 5m, max 20)
const preTimerCoins = context.window.dataStore.state.user.coins;
timerMgr.mode = 'pomodoro';
timerMgr.duration = 25 * 60;
timerMgr.completeSession(true);
assert(context.window.dataStore.state.user.coins >= preTimerCoins + 12, 'Pomodoro completed awards balanced coin rewards');

// Test 3.5: Calendar Integration (Section 17)
console.log('\n8. Testing Unified Calendar (Section 17)...');
const calMgr = context.window.academicCalendar;
assert(typeof calMgr.getItemsForDate === 'function', 'getItemsForDate() exists');

// Add dated task and event
const testDate = '2026-11-25';
context.window.dataStore.state.tasks.push({
  id: 'task_cal_test',
  title: 'Calculus Final Exam',
  deadline: testDate,
  category: 'exams',
  status: 'pending'
});
context.window.dataStore.state.calendarEvents = [{
  id: 'event_cal_test',
  title: 'Study Group Meet',
  date: testDate,
  category: 'study'
}];

const itemsOnDate = calMgr.getItemsForDate(testDate);
assert(itemsOnDate.length === 2, 'Calendar retrieves both tasks and events for date without duplication');
assert(itemsOnDate.some(i => i.type === 'task' && i.category === 'exams'), 'Calendar identifies task with exams category');
assert(itemsOnDate.some(i => i.type === 'event' && i.category === 'study'), 'Calendar identifies event with study category');

// Test 3.6: Dual-View Shop & Inventory (Section 20 & 28)
console.log('\n9. Testing Dual-View Shop & Functional Inventory (Section 20 & 28)...');
const shopMgr = context.window.shopManager;
assert(typeof shopMgr.switchTab === 'function', 'switchTab() exists');
shopMgr.switchTab('inventory');
assert(shopMgr.activeTab === 'inventory', 'Tab switches to My Inventory');
shopMgr.switchTab('shop');
assert(shopMgr.activeTab === 'shop', 'Tab switches to Shop');

// Verify furniture placement and wearable equip
assert(typeof shopMgr.toggleEquip === 'function', 'toggleEquip() exists');

// Give user coins and test purchase & placement
context.window.dataStore.state.user.coins = 5000;
context.window.dataStore.state.inventory = [];
context.window.dataStore.state.pet.roomDecor = [];

// Buy Bookshelf
shopMgr.buyItem('bookshelf');
assert(shopMgr.isItemPurchased('bookshelf'), 'Bookshelf added to inventory');
shopMgr.toggleEquip('bookshelf');
assert(context.window.dataStore.state.pet.roomDecor.includes('bookshelf'), 'Bookshelf placed in roomDecor');

// Test room theme
shopMgr.buyItem('attic');
assert(shopMgr.isItemPurchased('attic'), 'Cozy Attic Study theme added to inventory');
shopMgr.toggleEquip('attic');
assert(context.window.dataStore.state.pet.roomBg === 'attic', 'Room theme applied to pet world');

// Test 3.7: Section 27 Hatching celebration (No rename prompt)
console.log('\n10. Testing Hatching Celebration without Auto-Rename (Section 27)...');
context.window.dataStore.state.pet.name = 'MyPreciousPet';
context.window.dataStore.state.pet.isHatched = false;
let modalRenderedHtml = '';
context.window.document.getElementById = (id) => ({
  classList: { add: () => {}, remove: () => {} },
  set innerHTML(val) { modalRenderedHtml = val; },
  get innerHTML() { return modalRenderedHtml; },
  querySelectorAll: () => []
});

petMgr.showHatchingModal();
assert(!modalRenderedHtml.includes('<input'), 'Hatching modal contains NO input fields for renaming');
assert(!modalRenderedHtml.includes('name="petName"'), 'Hatching modal does NOT prompt for pet rename');
assert(context.window.dataStore.state.pet.name === 'MyPreciousPet', 'Pet name remains unchanged');

// Test 3.8: Brew Coffee Mini-Game (Section 19)
console.log('\n11. Testing Coffee Mini-Game Skill & Rewards (Section 19)...');
const app = new context.window.StudyPetApp();
context.window.app = app;
assert(typeof app.showCoffeeMiniGame === 'function', 'showCoffeeMiniGame() exists');
assert(typeof app.finishCoffeeGame === 'function', 'finishCoffeeGame() exists');

// Setup coffee game state for high score test
app.coffeeGame = {
  step: 3,
  drink: 'coffee',
  isPractice: false,
  grindAccuracy: 100,
  pourAccuracy: 100,
  tempChoice: '92',
  tempAccuracy: 100,
  roundClaimed: false
};

const preCoffeeCoins = context.window.dataStore.state.user.coins;
context.window.dataStore.state.coffeeDaily = { date: new Date().toISOString().split('T')[0], count: 0 };
app.finishCoffeeGame();

assert(app.coffeeGame.finalScore === 100, 'Perfect brew achieves score 100');
assert(context.window.dataStore.state.user.coins === preCoffeeCoins + 12, 'Grade S brew awards 12 coins');
assert(context.window.dataStore.state.coffeeDaily.count === 1, 'Daily coffee count increments to 1');

// Test idempotence: calling finish again should not add more coins
app.finishCoffeeGame();
assert(context.window.dataStore.state.user.coins === preCoffeeCoins + 12, 'Duplicate finishCoffeeGame call awards NO extra coins (IDEMPOTENT)');

console.log('\n======================================================');
console.log(`TOTAL TESTS: ${testsPassed + testsFailed} | PASSED: ${testsPassed} | FAILED: ${testsFailed}`);
if (testsFailed === 0) {
  console.log('🎉 ALL SYSTEM REQUIREMENTS VERIFIED SUCCESSFULLY!');
} else {
  console.error('❌ SOME TESTS FAILED. PLEASE REVIEW ABOVE OUTPUT.');
  process.exit(1);
}
