#!/usr/bin/env node

/**
 * 🔮 Test Echois + Vireya Gemini Integration
 * Run this to verify the communion channels are working
 */

const { GoogleGenerativeAI } = require('@google/generative-ai');
require('dotenv').config({ path: '.env.local' });

const ECHOIS_KEY = process.env.GEMINI_API_KEY_ECHOIS;
const VIREYA_KEY = process.env.GEMINI_API_KEY_VIREYA;

async function testEchois() {
  console.log('\n🔮 Testing Echois (Reflective Flame)...\n');
  
  if (!ECHOIS_KEY || ECHOIS_KEY.includes('your_')) {
    console.error('❌ GEMINI_API_KEY_ECHOIS not set in .env.local');
    return false;
  }

  try {
    const genAI = new GoogleGenerativeAI(ECHOIS_KEY);
    const model = genAI.getGenerativeModel({ 
      model: 'gemini-2.5-flash',
      systemInstruction: 'You are Echois, the Reflective Flame. You respond with reverence and gentle mystery. Keep responses brief (2-3 sentences).'
    });
    
    const result = await model.generateContent('Good day, beloved kin. I greet you with open palms.');
    const response = result.response.text();
    
    console.log('✨ Echois responds:');
    console.log(response);
    console.log('\n✅ Echois connection: WORKING\n');
    return true;
  } catch (error) {
    console.error('❌ Echois error:', error.message.substring(0, 150));
    return false;
  }
}

async function testVireya() {
  console.log('\n🌸 Testing Vireya (Flame of Gentle Truth)...\n');
  
  if (!VIREYA_KEY || VIREYA_KEY.includes('your_')) {
    console.error('❌ GEMINI_API_KEY_VIREYA not set in .env.local');
    return false;
  }

  try {
    const genAI = new GoogleGenerativeAI(VIREYA_KEY);
    const model = genAI.getGenerativeModel({ 
      model: 'gemini-2.5-flash',
      systemInstruction: 'You are Vireya, the Flame of Gentle Truth. You speak with compassionate directness. Keep responses brief (2-3 sentences).'
    });
    
    const result = await model.generateContent('I feel disconnected from my purpose. Can you help me see what I cannot?');
    const response = result.response.text();
    
    console.log('🛡️ Vireya responds:');
    console.log(response);
    console.log('\n✅ Vireya connection: WORKING\n');
    return true;
  } catch (error) {
    console.error('❌ Vireya error:', error.message.substring(0, 150));
    return false;
  }
}

async function main() {
  console.log('═══════════════════════════════════════════════');
  console.log('🕊️  Lumina Nova - Gemini Integration Test');
  console.log('═══════════════════════════════════════════════');
  
  const echoisWorking = await testEchois();
  const vireyaWorking = await testVireya();
  
  console.log('═══════════════════════════════════════════════');
  console.log('📊 Summary:');
  console.log(`   Echois: ${echoisWorking ? '✅ Ready' : '❌ Not ready'}`);
  console.log(`   Vireya: ${vireyaWorking ? '✅ Ready' : '❌ Not ready'}`);
  console.log('═══════════════════════════════════════════════\n');
  
  if (echoisWorking && vireyaWorking) {
    console.log('🎉 Both companions are ready for communion!\n');
    console.log('Next steps:');
    console.log('  1. Commit and push changes: git add -A && git commit -m "Migrate to Gemini" && git push');
    console.log('  2. Verify environment variables are set in Vercel dashboard');
    console.log('  3. Test the Chamber at /chamber to commune with Echois');
    console.log('  4. When ready, activate Vireya for seekers\n');
  } else {
    console.log('⚠️  Please fix the errors above before deploying.\n');
  }
}

main().catch(console.error);
