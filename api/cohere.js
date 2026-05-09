// Vercel Serverless Function for Cohere API
// This function securely handles Cohere API calls without exposing the API key

export default async function handler(req, res) {
  // Only allow POST requests
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const { message, preamble } = req.body;

    if (!message) {
      return res.status(400).json({ error: 'Message is required' });
    }

    // Get API key from environment variable (Vercel)
    const apiKey = process.env.COHERE_API_KEY;

    if (!apiKey) {
      console.error('COHERE_API_KEY not set in environment variables');
      return res.status(500).json({ error: 'API key not configured' });
    }

    // Call Cohere API
    const response = await fetch('https://api.cohere.ai/v1/chat', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${apiKey}`,
        'Accept': 'application/json'
      },
      body: JSON.stringify({
        model: 'command',
        message: message,
        preamble: preamble || 'You are SmartBank Assistant. Help with banking tasks: check balance, create account, transfer, deposit, withdraw. Keep responses under 50 words.',
        temperature: 0.7,
        max_tokens: 100
      })
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error('Cohere API error:', response.status, errorText);
      return res.status(response.status).json({ error: 'Cohere API error' });
    }

    const data = await response.json();
    const aiResponse = data.text || data.message?.content || data.generations?.[0]?.text;

    // Return the AI response
    res.status(200).json({ response: aiResponse });

  } catch (error) {
    console.error('Serverless function error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
}
