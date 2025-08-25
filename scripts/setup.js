#!/usr/bin/env node

const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

console.log('🏥 AI Doctor Setup Script');
console.log('========================\n');

// Check if .env.local exists
const envPath = path.join(process.cwd(), '.env.local');
if (!fs.existsSync(envPath)) {
  console.log('📝 Creating .env.local file...');
  
  const envContent = `# OpenAI Configuration
OPENAI_API_KEY=your_openai_api_key_here

# Database Configuration (PostgreSQL)
DATABASE_URL=postgresql://postgres:password@localhost:5432/ai_doctor_db

# Server Configuration
PORT=3001
NODE_ENV=development
FRONTEND_URL=http://localhost:3000

# JWT Secret for Authentication
JWT_SECRET=your_jwt_secret_here

# Rate Limiting
RATE_LIMIT_WINDOW_MS=900000
RATE_LIMIT_MAX_REQUESTS=100
`;

  fs.writeFileSync(envPath, envContent);
  console.log('✅ .env.local file created');
  console.log('⚠️  Please update the API keys in .env.local before starting the application\n');
} else {
  console.log('✅ .env.local file already exists\n');
}

// Check if PostgreSQL is running
console.log('🔍 Checking PostgreSQL connection...');
try {
  execSync('pg_isready -h localhost -p 5432', { stdio: 'ignore' });
  console.log('✅ PostgreSQL is running');
} catch (error) {
  console.log('❌ PostgreSQL is not running');
  console.log('💡 You can start PostgreSQL with:');
  console.log('   - Docker: docker run --name ai_doctor_db -e POSTGRES_DB=ai_doctor_db -e POSTGRES_PASSWORD=password -p 5432:5432 -d postgres:15-alpine');
  console.log('   - Or install PostgreSQL locally and start the service\n');
}

// Check Node.js version
const nodeVersion = process.version;
const majorVersion = parseInt(nodeVersion.slice(1).split('.')[0]);
if (majorVersion >= 18) {
  console.log(`✅ Node.js version ${nodeVersion} is compatible`);
} else {
  console.log(`❌ Node.js version ${nodeVersion} is too old. Please upgrade to Node.js 18+`);
}

console.log('\n🚀 Setup complete!');
console.log('\nNext steps:');
console.log('1. Update API keys in .env.local');
console.log('2. Start PostgreSQL database');
console.log('3. Run: npm install');
console.log('4. Run: npm run dev:full');
console.log('\nFor more information, see README.md');
