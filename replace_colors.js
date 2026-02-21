const fs = require('fs');
const path = require('path');

function replaceColors(dir) {
  const files = fs.readdirSync(dir);
  for (let file of files) {
    const fullPath = path.join(dir, file);
    if (fs.statSync(fullPath).isDirectory()) {
      replaceColors(fullPath);
    } else if (fullPath.endsWith('.tsx') || fullPath.endsWith('.ts')) {
      let content = fs.readFileSync(fullPath, 'utf8');
      let newContent = content
        .replace(/bg-blue-/g, 'bg-teal-')
        .replace(/text-blue-/g, 'text-teal-')
        .replace(/border-blue-/g, 'border-teal-')
        .replace(/shadow-blue-/g, 'shadow-teal-')
        .replace(/from-blue-/g, 'from-teal-')
        .replace(/to-blue-/g, 'to-teal-')
        .replace(/ring-blue-/g, 'ring-teal-')
        .replace(/bg-indigo-/g, 'bg-emerald-')
        .replace(/text-indigo-/g, 'text-emerald-')
        .replace(/border-indigo-/g, 'border-emerald-')
        .replace(/shadow-indigo-/g, 'shadow-emerald-')
        .replace(/from-indigo-/g, 'from-emerald-')
        .replace(/to-indigo-/g, 'to-emerald-')
        .replace(/ring-indigo-/g, 'ring-emerald-')
        .replace(/bg-purple-/g, 'bg-teal-')
        .replace(/text-purple-/g, 'text-teal-')
        .replace(/border-purple-/g, 'border-teal-')
        .replace(/shadow-purple-/g, 'shadow-teal-')
        .replace(/from-purple-/g, 'from-teal-')
        .replace(/to-purple-/g, 'to-teal-')
        .replace(/ring-purple-/g, 'ring-teal-');
      
      if (content !== newContent) {
        fs.writeFileSync(fullPath, newContent, 'utf8');
        console.log('Updated: ' + fullPath);
      }
    }
  }
}

replaceColors('/Users/rishabhrai/Coding/Hospital/src/app/doctor');
replaceColors('/Users/rishabhrai/Coding/Hospital/src/app/patient');
console.log('Done!');
