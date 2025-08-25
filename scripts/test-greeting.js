#!/usr/bin/env node

const axios = require('axios');

async function testGreetingFlow() {
  console.log('🧪 Testing Greeting Flow');
  console.log('========================\n');

  const baseURL = 'http://localhost:3000/api';
  
  try {
    // Test 1: Simple greeting
    console.log('1. Testing simple "hello"...');
    const response1 = await axios.post(`${baseURL}/chat`, {
      message: "hello",
      history: []
    });
    
    console.log('Response:', response1.data.response);
    console.log('Phase:', response1.data.consultationPhase);
    console.log('Emotion:', response1.data.emotion);
    console.log('');

    // Test 2: Follow-up after greeting
    console.log('2. Testing follow-up after greeting...');
    const response2 = await axios.post(`${baseURL}/chat`, {
      message: "I have a headache",
      history: [
        { sender: 'user', text: "hello" },
        { sender: 'doctor', text: response1.data.response }
      ]
    });
    
    console.log('Response:', response2.data.response);
    console.log('Phase:', response2.data.consultationPhase);
    console.log('Confidence:', response2.data.confidence);
    console.log('Severity:', response2.data.severity);
    console.log('');

    console.log('✅ Greeting flow test completed!');
    
  } catch (error) {
    console.error('❌ Test failed:', error.message);
    if (error.response) {
      console.error('Response data:', error.response.data);
    }
  }
}

async function main() {
  await testGreetingFlow();
}

main().catch(console.error);
