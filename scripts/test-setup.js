#!/usr/bin/env node

const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

console.log('🧪 AI Doctor Setup Test');
console.log('======================\n');

let allTestsPassed = true;

// Test 1: Check if .env.local exists
console.log('1. Checking environment configuration...');
const envPath = path.join(process.cwd(), '.env.local');
if (fs.existsSync(envPath)) {
  const envContent = fs.readFileSync(envPath, 'utf8');
  if (envContent.includes('your_openai_api_key_here')) {
    console.log('   ⚠️  .env.local exists but contains placeholder values');
  } else {
    console.log('   ✅ .env.local is configured');
  }
} else {
  console.log('   ❌ .env.local not found');
  allTestsPassed = false;
}

// Test 2: Check if node_modules exists
console.log('\n2. Checking dependencies...');
const nodeModulesPath = path.join(process.cwd(), 'node_modules');
if (fs.existsSync(nodeModulesPath)) {
  console.log('   ✅ Dependencies are installed');
} else {
  console.log('   ❌ Dependencies not installed. Run: npm install');
  allTestsPassed = false;
}

// Test 3: Check if PostgreSQL is accessible
console.log('\n3. Checking PostgreSQL connection...');
try {
  execSync('pg_isready -h localhost -p 5432', { stdio: 'ignore' });
  console.log('   ✅ PostgreSQL is accessible');
} catch (error) {
  console.log('   ❌ PostgreSQL is not accessible');
  console.log('      💡 Start PostgreSQL with: docker run --name ai_doctor_db -e POSTGRES_DB=ai_doctor_db -e POSTGRES_PASSWORD=password -p 5432:5432 -d postgres:15-alpine');
  allTestsPassed = false;
}

// Test 4: Check if ports are available
console.log('\n4. Checking port availability...');
try {
  execSync('lsof -i :3000', { stdio: 'ignore' });
  console.log('   ⚠️  Port 3000 is in use (Next.js might already be running)');
} catch (error) {
  console.log('   ✅ Port 3000 is available');
}

try {
  execSync('lsof -i :3001', { stdio: 'ignore' });
  console.log('   ⚠️  Port 3001 is in use (Backend might already be running)');
} catch (error) {
  console.log('   ✅ Port 3001 is available');
}

// Test 5: Check file structure
console.log('\n5. Checking project structure...');
const requiredFiles = [
  'package.json',
  'next.config.js',
  'tailwind.config.js',
  'app/page.tsx',
  'app/layout.tsx',
  'components/DoctorAvatar.tsx',
  'components/ChatInterface.tsx',
  'components/VoiceInput.tsx',
  'backend/server.js',
  'types/chat.ts'
];

let missingFiles = [];
requiredFiles.forEach(file => {
  if (!fs.existsSync(path.join(process.cwd(), file))) {
    missingFiles.push(file);
  }
});

if (missingFiles.length === 0) {
  console.log('   ✅ All required files are present');
} else {
  console.log('   ❌ Missing files:', missingFiles.join(', '));
  allTestsPassed = false;
}

// Summary
console.log('\n📊 Test Summary');
console.log('==============');
if (allTestsPassed) {
  console.log('✅ All tests passed! Your AI Doctor app is ready to run.');
  console.log('\n🚀 Start the application with:');
  console.log('   npm run dev:full');
} else {
  console.log('❌ Some tests failed. Please fix the issues above before starting the application.');
  console.log('\n🔧 Run the setup script:');
  console.log('   npm run setup');
}

console.log('\n📖 For more information, see README.md');
