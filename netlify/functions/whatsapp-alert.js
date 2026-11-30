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
    const callMeBotApiKey = process.env.CALLMEBOT_API_KEY;
    
    if (!callMeBotApiKey) {
      return { 
        statusCode: 200, 
        body: JSON.stringify({ 
          success: false, 
          error: 'مفتاح API CallMeBot غير موجود. يرجى إضافته في متغيرات البيئة (CALLMEBOT_API_KEY)' 
        }) 
      };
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
          error: 'الإشعارات غير مفعلة أو رقم الواتساب غير موجود' 
        }) 
      };
    }

    const phoneNumber = settings.whatsapp_number;
    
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
        body: JSON.stringify({ success: true, message: 'تم إرسال الرسالة بنجاح' }) 
      };
    } else if (result.includes('API key not found')) {
      return { 
        statusCode: 200, 
        body: JSON.stringify({ 
          success: false, 
          error: 'مفتاح API غير صحيح. يرجى التحقق من CALLMEBOT_API_KEY' 
        }) 
      };
    } else if (result.includes('phone number not activated')) {
      return { 
        statusCode: 200, 
        body: JSON.stringify({ 
          success: false, 
          error: 'رقم الواتساب غير مفعل على CallMeBot. يرجى تفعيله أولاً على https://www.callmebot.com/whatsapp.php' 
        }) 
      };
    } else {
      return { 
        statusCode: 200, 
        body: JSON.stringify({ 
          success: false, 
          error: 'فشل إرسال الرسالة: ' + result 
        }) 
      };
    }

  } catch (error) {
    console.error('WhatsApp notification error:', error);
    return { 
      statusCode: 500, 
      body: JSON.stringify({ success: false, error: 'حدث خطأ غير متوقع' }) 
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
