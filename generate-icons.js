// Run with Node.js to generate extension icons as PNG files
// Usage: node generate-icons.js

const fs = require('fs');
const path = require('path');

// Simple SVG icon - a cute chibi face
function generateSvgIcon(size) {
  const half = size / 2;
  const eyeSize = Math.max(3, size * 0.1);
  const faceSize = size * 0.7;
  const faceR = faceSize / 2;

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 ${size} ${size}">
  <defs>
    <radialGradient id="bg" cx="50%" cy="50%" r="50%">
      <stop offset="0%" style="stop-color:#FFB6C1"/>
      <stop offset="100%" style="stop-color:#FF69B4"/>
    </radialGradient>
  </defs>
  <!-- Background circle -->
  <circle cx="${half}" cy="${half}" r="${half * 0.9}" fill="url(#bg)"/>
  <!-- Face -->
  <circle cx="${half}" cy="${half + 2}" r="${faceR * 0.6}" fill="#FFE4E1"/>
  <!-- Left ear -->
  <polygon points="${half - faceR * 0.45},${half - faceR * 0.5} ${half - faceR * 0.1},${half - faceR * 0.1} ${half - faceR * 0.55},${half - faceR * 0.15}" fill="#FFB6C1"/>
  <!-- Right ear -->
  <polygon points="${half + faceR * 0.45},${half - faceR * 0.5} ${half + faceR * 0.1},${half - faceR * 0.1} ${half + faceR * 0.55},${half - faceR * 0.15}" fill="#FFB6C1"/>
  <!-- Left eye -->
  <ellipse cx="${half - faceR * 0.2}" cy="${half}" rx="${eyeSize}" ry="${eyeSize * 1.3}" fill="#2C2C2C"/>
  <ellipse cx="${half - faceR * 0.18}" cy="${half - eyeSize * 0.3}" rx="${eyeSize * 0.35}" ry="${eyeSize * 0.35}" fill="white" opacity="0.8"/>
  <!-- Right eye -->
  <ellipse cx="${half + faceR * 0.2}" cy="${half}" rx="${eyeSize}" ry="${eyeSize * 1.3}" fill="#2C2C2C"/>
  <ellipse cx="${half + faceR * 0.22}" cy="${half - eyeSize * 0.3}" rx="${eyeSize * 0.35}" ry="${eyeSize * 0.35}" fill="white" opacity="0.8"/>
  <!-- Blush -->
  <ellipse cx="${half - faceR * 0.35}" cy="${half + faceR * 0.15}" rx="${eyeSize * 0.7}" ry="${eyeSize * 0.4}" fill="#FFB6C1" opacity="0.6"/>
  <ellipse cx="${half + faceR * 0.35}" cy="${half + faceR * 0.15}" rx="${eyeSize * 0.7}" ry="${eyeSize * 0.4}" fill="#FFB6C1" opacity="0.6"/>
  <!-- Mouth -->
  <path d="M${half - eyeSize * 0.5},${half + faceR * 0.25} Q${half},${half + faceR * 0.45} ${half + eyeSize * 0.5},${half + faceR * 0.25}" fill="none" stroke="#FF69B4" stroke-width="1" stroke-linecap="round"/>
</svg>`;
}

// Convert SVG data URI to a buffer we can save as... well we need actual PNG conversion
// Since we can't easily convert SVG to PNG without a library, let's create a small base placeholder
// We'll use a simple approach: save SVGs and also create a tiny valid PNG

function createMinimalPNG(size) {
  // Create a minimal valid PNG file with a colored square
  // This is a tiny 1x1 pixel PNG, we'll scale it... actually no.
  // Let's use the SVG approach and save as SVG icons, browsers accept SVG for icons
  return generateSvgIcon(size);
}

const sizes = [16, 48, 128];
iconsDir = path.join(__dirname, 'icons');

if (!fs.existsSync(iconsDir)) {
  fs.mkdirSync(iconsDir, { recursive: true });
}

sizes.forEach(size => {
  const svg = generateSvgIcon(size);
  // Some browsers accept SVG icons, but Chrome extension requires PNG
  // We'll save as SVG and note the user needs to convert, or use data URI approach
  fs.writeFileSync(path.join(iconsDir, `icon${size}.svg`), svg);
  console.log(`Created icon${size}.svg`);
});

// Also create a simple script to generate PNG using canvas if available
console.log('\nIcon SVGs generated!');
console.log('To convert to PNG, you can use a tool like:');
console.log('  - npx svgexport icons/icon128.svg icons/icon128.png 128:128');
console.log('  - Or use an online converter');
console.log('\nFor development, Chrome can load SVG icons if you modify the manifest.');
console.log('Alternatively, the extension will work with the default icons in dev mode.');
