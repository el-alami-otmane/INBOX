/**
 * Unified AI Service supporting Gemini, Mistral, and OpenAI.
 * Uses the provider and apiKey from settings.
 */
const axios = require('axios');

async function callAI(provider, apiKey, prompt) {
  if (!apiKey) throw new Error('API key is missing.');

  switch (provider) {
    case 'gemini':
      return callGemini(apiKey, prompt);
    case 'mistral':
      return callMistral(apiKey, prompt);
    case 'openai':
      return callOpenAI(apiKey, prompt);
    default:
      throw new Error(`Unsupported AI provider: ${provider}`);
  }
}

// ---------- Gemini (matching your working frontend) ----------
async function callGemini(apiKey, prompt) {
  const url = 'https://generativelanguage.googleapis.com/v1beta/models/gemini-flash-latest:generateContent';
  try {
    const response = await axios.post(
      url,
      { contents: [{ parts: [{ text: prompt }] }] },
      {
        headers: {
          'Content-Type': 'application/json',
          'X-goog-api-key': apiKey,
        },
        timeout: 30000,
      }
    );
    const text = response.data?.candidates?.[0]?.content?.parts?.[0]?.text;
    if (!text) throw new Error('No response from Gemini');
    return text.trim();
  } catch (error) {
    console.error('Gemini API error:', error.response?.data || error.message);
    throw new Error(`Gemini: ${error.response?.data?.error?.message || error.message}`);
  }
}

// ---------- Mistral ----------
async function callMistral(apiKey, prompt) {
  const url = 'https://api.mistral.ai/v1/chat/completions';
  try {
    const response = await axios.post(
      url,
      {
        model: 'mistral-small-latest',
        messages: [{ role: 'user', content: prompt }],
        temperature: 0.7,
      },
      {
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${apiKey}`,
        },
        timeout: 30000,
      }
    );
    const text = response.data?.choices?.[0]?.message?.content;
    if (!text) throw new Error('No response from Mistral');
    return text.trim();
  } catch (error) {
    console.error('Mistral API error:', error.response?.data || error.message);
    throw new Error(`Mistral: ${error.response?.data?.message || error.message}`);
  }
}

// ---------- OpenAI ----------
async function callOpenAI(apiKey, prompt) {
  const url = 'https://api.openai.com/v1/chat/completions';
  try {
    const response = await axios.post(
      url,
      {
        model: 'gpt-3.5-turbo',
        messages: [{ role: 'system', content: 'You are a professional assistant.' }, { role: 'user', content: prompt }],
        temperature: 0.7,
      },
      {
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${apiKey}`,
        },
        timeout: 30000,
      }
    );
    const text = response.data?.choices?.[0]?.message?.content;
    if (!text) throw new Error('No response from OpenAI');
    return text.trim();
  } catch (error) {
    console.error('OpenAI API error:', error.response?.data || error.message);
    throw new Error(`OpenAI: ${error.response?.data?.error?.message || error.message}`);
  }
}

module.exports = { callAI };