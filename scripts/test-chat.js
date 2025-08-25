#!/usr/bin/env node

const axios = require('axios');

async function testChat() {
  console.log('🧪 Testing Chat Functionality');
  console.log('============================\n');

  const baseURL = 'http://localhost:3000/api';
  
  try {
    // Test 1: Greeting
    console.log('1. Testing greeting...');
    const response1 = await axios.post(`${baseURL}/chat`, {
      message: "Hello",
      history: []
    });
    
    console.log('Response:', response1.data.response.substring(0, 150) + '...');
    console.log('Phase:', response1.data.consultationPhase);
    console.log('Emotion:', response1.data.emotion);
    console.log('');

    // Test 2: Medical symptom
    console.log('2. Testing medical symptom...');
    const response2 = await axios.post(`${baseURL}/chat`, {
      message: "I have a headache",
      history: []
    });
    
    console.log('Response:', response2.data.response.substring(0, 150) + '...');
    console.log('Phase:', response2.data.consultationPhase);
    console.log('Confidence:', response2.data.confidence);
    console.log('Severity:', response2.data.severity);
    console.log('');

    // Test 3: Follow-up response (simulating conversation)
    console.log('3. Testing follow-up response...');
    const response3 = await axios.post(`${baseURL}/chat`, {
      message: "The headache is on the right side and started yesterday",
      history: [
        { sender: 'user', text: "I have a headache" },
        { sender: 'doctor', text: response2.data.response }
      ]
    });
    
    console.log('Response:', response3.data.response.substring(0, 150) + '...');
    console.log('Phase:', response3.data.consultationPhase);
    console.log('Confidence:', response3.data.confidence);
    console.log('Severity:', response3.data.severity);
    console.log('');

    console.log('✅ Chat functionality is working!');
    console.log('\n🌐 You can now test the application at: http://localhost:3000');
    
  } catch (error) {
    console.error('❌ Test failed:', error.message);
    if (error.response) {
      console.error('Response data:', error.response.data);
    }
  }
}

// Check if servers are running
async function checkServers() {
  try {
    await axios.get('http://localhost:3000');
    return true;
  } catch (error) {
    return false;
  }
}

async function main() {
  console.log('🔍 Checking if servers are running...');
  const serversRunning = await checkServers();
  
  if (!serversRunning) {
    console.log('❌ Servers are not running. Please start them first:');
    console.log('   npm run dev:full');
    return;
  }
  
  console.log('✅ Servers are running. Starting tests...\n');
  await testChat();
}

main().catch(console.error);
