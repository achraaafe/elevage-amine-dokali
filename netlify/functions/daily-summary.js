/**
 * Netlify Scheduled Function: Résumé quotidien Telegram
 * Exécuté toutes les 15 minutes
 * Envoie le résumé uniquement si l'heure actuelle (Africa/Casablanca) correspond
 * à l'heure configurée (fenêtre de 15 min) et si pas déjà envoyé aujourd'hui
 */

const { createClient } = require('@supabase/supabase-js');

exports.handler = async (event, context) => {
  try {
    const supabaseUrl = process.env.SUPABASE_URL;
    const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
    const telegramBotToken = process.env.TELEGRAM_BOT_TOKEN;

    if (!telegramBotToken) {
      console.log('Telegram configuration missing (TELEGRAM_BOT_TOKEN), skipping');
      return { statusCode: 200, body: 'Skipped: TELEGRAM_BOT_TOKEN missing' };
    }

    const supabase = createClient(supabaseUrl, supabaseServiceKey);

    // Récupérer les paramètres de la ferme
    const { data: settings } = await supabase
      .from('farm_settings')
      .select('*')
      .single();

    if (!settings?.telegram_enabled || !settings?.telegram_chat_id) {
      console.log('Telegram notifications disabled or chat_id not configured, skipping');
      return { statusCode: 200, body: 'Skipped: Telegram disabled or chat_id missing' };
    }

    // Vérifier si le résumé a déjà été envoyé aujourd'hui
    const today = new Date().toISOString().split('T')[0];
    if (settings.telegram_last_summary_date === today) {
      console.log('Summary already sent today, skipping');
      return { statusCode: 200, body: 'Skipped: Already sent today' };
    }

    // Vérifier si l'heure actuelle correspond à l'heure configurée (fenêtre de 15 min)
    const shouldSend = shouldSendSummary(settings.telegram_daily_summary_time);
    if (!shouldSend) {
      console.log('Not the configured time, skipping');
      return { statusCode: 200, body: 'Skipped: Not the configured time' };
    }

    const todayStr = today;
    const in3Days = new Date();
    in3Days.setDate(in3Days.getDate() + 3);
    const in3DaysStr = in3Days.toISOString().split('T')[0];
    const in7Days = new Date();
    in7Days.setDate(in7Days.getDate() + 7);
    const in7DaysStr = in7Days.toISOString().split('T')[0];

    // Récupérer les données
    const [
      treatments,
      gestations,
      births,
      tasks,
      transactions,
    ] = await Promise.all([
      supabase
        .from('health_treatments')
        .select('*, animals(tag_number, name)')
        .gte('administered_date', todayStr)
        .lte('administered_date', in3DaysStr),
      
      supabase
        .from('gestations')
        .select('*, animals(tag_number, name)')
        .eq('status', 'confirmed')
        .gte('expected_due_date', todayStr)
        .lte('expected_due_date', in7DaysStr),
      
      supabase
        .from('births')
        .select('*, animals(tag_number, name)')
        .gte('birth_date', todayStr)
        .order('birth_date', { ascending: false })
        .limit(10),
      
      supabase
        .from('tasks')
        .select('*')
        .eq('status', 'pending')
        .lte('due_date', todayStr),
      
      supabase
        .from('transactions')
        .select('*')
        .eq('type', 'expense')
        .eq('payment_method', 'credit')
        .gte('date', todayStr)
        .lte('date', in7DaysStr),
    ]);

    // Construire le message Telegram
    let message = `📊 <b>ملخص يومي - ${formatDate(todayStr)}</b>\n`;
    message += `${settings.farm_name || 'Élevage Ovin Sardi'}\n\n`;

    if (treatments.data && treatments.data.length > 0) {
      message += `💉 <b>علاجات يجب القيام بها</b>\n`;
      treatments.data.forEach(t => {
        const animal = t.animals?.tag_number || t.animals?.name || 'N/A';
        message += `• ${animal}: ${t.medication_name} (${formatDate(t.administered_date)})\n`;
      });
    }

    if (gestations.data && gestations.data.length > 0) {
      message += `\n🤰 <b>ولادات متوقعة (7 أيام)</b>\n`;
      gestations.data.forEach(g => {
        const animal = g.animals?.tag_number || g.animals?.name || 'N/A';
        message += `• ${animal}: ${formatDate(g.expected_due_date)}\n`;
      });
    }

    if (births.data && births.data.length > 0) {
      message += `\n👶 <b>ولادات حديثة</b>\n`;
      births.data.forEach(b => {
        const animal = b.animals?.tag_number || b.animals?.name || 'N/A';
        message += `• ${animal}: ${b.live_lambs} حملان أحياء (${formatDate(b.birth_date)})\n`;
      });
    }

    if (tasks.data && tasks.data.length > 0) {
      message += `\n✅ <b>مهام اليوم</b>\n`;
      tasks.data.forEach(t => {
        message += `• ${t.title}${t.due_date ? ` (${formatDate(t.due_date)})` : ''}\n`;
      });
    }

    if (transactions.data && transactions.data.length > 0) {
      message += `\n💰 <b>مواعيد الدفع</b>\n`;
      transactions.data.forEach(t => {
        message += `• ${t.counterparty_name || 'N/A'}: ${t.amount} درهم (${formatDate(t.date)})\n`;
      });
    }

    if (message === `📊 <b>ملخص يومي - ${formatDate(todayStr)}</b>\n${settings.farm_name || 'Élevage Ovin Sardi'}\n\n`) {
      message += `✨ لا شيء للإبلاغ عنه اليوم\n`;
    }

    message += `\n<i>أرسلت من Sardi Farm Manager</i>`;

    // Envoyer via Telegram Bot API
    const telegramUrl = `https://api.telegram.org/bot${telegramBotToken}/sendMessage`;
    
    const response = await fetch(telegramUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        chat_id: settings.telegram_chat_id,
        text: message,
        parse_mode: 'HTML',
      }),
    });
    
    const result = await response.json();

    if (!result.ok) {
      throw new Error('Failed to send Telegram message: ' + result.description);
    }

    // Marquer comme envoyé aujourd'hui
    await supabase
      .from('farm_settings')
      .update({ telegram_last_summary_date: today });

    console.log('Daily summary sent successfully via Telegram');
    return {
      statusCode: 200,
      body: JSON.stringify({ success: true }),
    };
  } catch (error) {
    console.error('Daily summary error:', error);
    return {
      statusCode: 500,
      body: JSON.stringify({ success: false, error: error.message }),
    };
  }
};

function formatDate(dateStr) {
  if (!dateStr) return 'N/A';
  const date = new Date(dateStr);
  return date.toLocaleDateString('fr-MA', { day: '2-digit', month: '2-digit', year: 'numeric' });
}

function shouldSendSummary(configuredTime) {
  // Get current time in Africa/Casablanca (UTC+1)
  const now = new Date();
  const casablancaTime = new Date(now.toLocaleString('en-US', { timeZone: 'Africa/Casablanca' }));
  
  const currentHours = casablancaTime.getHours();
  const currentMinutes = casablancaTime.getMinutes();
  const currentTotalMinutes = currentHours * 60 + currentMinutes;
  
  const [configHours, configMinutes] = configuredTime.split(':').map(Number);
  const configTotalMinutes = configHours * 60 + configMinutes;
  
  // Check if current time is within 15 minutes of configured time
  const diff = Math.abs(currentTotalMinutes - configTotalMinutes);
  return diff <= 15;
}


