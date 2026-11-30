// WhatsApp Notification Service using CallMeBot API
// This is a free, simple option for personal use
// To get your API key: https://www.callmebot.com/whatsapp.php

const { createClient } = require('@supabase/supabase-js');

exports.handler = async (event, context) => {
  // Only allow POST requests
  if (event.httpMethod !== 'POST') {
    return { statusCode: 405, body: 'Method Not Allowed' };
  }

  try {
    const supabaseUrl = process.env.SUPABASE_URL;
    const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
    
    if (!supabaseUrl || !supabaseServiceKey) {
      return { statusCode: 500, body: JSON.stringify({ error: 'Missing Supabase credentials' }) };
    }

    const supabase = createClient(supabaseUrl, supabaseServiceKey);
    const { type, data } = JSON.parse(event.body);

    // Get farm settings to check if WhatsApp is enabled
    const { data: settings } = await supabase
      .from('farm_settings')
      .select('whatsapp_enabled, whatsapp_number')
      .single();

    if (!settings || !settings.whatsapp_enabled || !settings.whatsapp_number) {
      return { 
        statusCode: 200, 
        body: JSON.stringify({ 
          success: false, 
          error: 'WhatsApp notifications not enabled or number not configured' 
        }) 
      };
    }

    const phoneNumber = settings.whatsapp_number;
    const callMeBotApiKey = process.env.CALLMEBOT_API_KEY;

    if (!callMeBotApiKey) {
      return { 
        statusCode: 500, 
        body: JSON.stringify({ 
          success: false, 
          error: 'CALLMEBOT_API_KEY not configured in environment variables' 
        }) 
      };
    }

    let message = '';
    
    if (type === 'test') {
      message = data.message || 'Test de notification Sardi Farm Manager';
    } else if (type === 'daily_summary') {
      message = formatDailySummary(data);
    } else {
      message = data.message || 'Notification Sardi Farm Manager';
    }

    // Call CallMeBot API
    const callMeBotUrl = `https://api.callmebot.com/whatsapp.php?phone=${encodeURIComponent(phoneNumber)}&text=${encodeURIComponent(message)}&apikey=${callMeBotApiKey}`;
    
    const response = await fetch(callMeBotUrl);
    const result = await response.text();

    if (result.includes('Message sent successfully')) {
      return { 
        statusCode: 200, 
        body: JSON.stringify({ success: true, message: 'WhatsApp message sent successfully' }) 
      };
    } else {
      return { 
        statusCode: 200, 
        body: JSON.stringify({ 
          success: false, 
          error: 'Failed to send WhatsApp message: ' + result 
        }) 
      };
    }

  } catch (error) {
    console.error('WhatsApp notification error:', error);
    return { 
      statusCode: 500, 
      body: JSON.stringify({ success: false, error: error.message }) 
    };
  }
};

function formatDailySummary(data) {
  const { animals, births, gestations, feedStock } = data;
  
  let summary = `🐑 *ملخص يومي - الضيعة*\n\n`;
  summary += `📊 *الإحصائيات:*\n`;
  summary += `- عدد الأغنام: ${animals?.total || 0}\n`;
  summary += `- الأغنام الحوامل: ${gestations?.confirmed || 0}\n`;
  summary += `- الولادات اليوم: ${births?.today || 0}\n`;
  summary += `- مخزون العلف: ${feedStock?.status || 'عادي'}\n\n`;
  summary += `📅 التاريخ: ${new Date().toLocaleDateString('ar-MA')}`;
  
  return summary;
}
