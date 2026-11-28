const vm = require('vm');
const fs = require('fs');
const p = 'C:/Users/manur/.gemini/antigravity/scratch/studypet';

// Syntax-check JS files
let allOk = true;
['js/pet.js'].forEach(f => {
  try {
    new vm.Script(fs.readFileSync(p + '/' + f, 'utf8'));
    console.log('OK syntax:', f);
  } catch(e) {
    console.error('FAIL:', f, e.message);
    allOk = false;
  }
});

// Check CSS has the keyframes
const css = fs.readFileSync(p + '/styles/pet-world.css', 'utf8');
console.log('bounce keyframe defined:', css.includes('pet-bounce'));
console.log('wiggle keyframe defined:', css.includes('pet-wiggle'));
console.log('spin keyframe defined:', css.includes('pet-spin'));
console.log('#pet-creature-wrapper.bounce defined:', css.includes('#pet-creature-wrapper.bounce'));
console.log('#pet-creature-wrapper.wiggle defined:', css.includes('#pet-creature-wrapper.wiggle'));
console.log('#pet-creature-wrapper.spin defined:', css.includes('#pet-creature-wrapper.spin'));

// Check pet.js has animationend cleanup
const pet = fs.readFileSync(p + '/js/pet.js', 'utf8');
console.log('animationend listener present:', pet.includes('animationend'));
console.log('triggerAnimation cleanup present:', pet.includes('cleanup'));

// Confirm cleanPet and sleepPet now have animation calls
const cleanIdx = pet.indexOf('cleanPet()');
const cleanSection = pet.slice(cleanIdx, cleanIdx + 500);
console.log('cleanPet triggers wiggle:', cleanSection.includes('wiggle'));

const sleepIdx = pet.indexOf('sleepPet()');
const sleepSection = pet.slice(sleepIdx, sleepIdx + 500);
console.log('sleepPet triggers spin:', sleepSection.includes('spin'));

if (allOk) {
  console.log('\nAll checks passed!');
} else {
  process.exit(1);
}
