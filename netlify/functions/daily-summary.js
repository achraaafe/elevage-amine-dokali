/**
 * Netlify Scheduled Function: Résumé quotidien Telegram
 * Exécuté tous les jours à 07:00 (heure du Maroc, UTC+1)
 * 
 * Envoie:
 * - Vaccins et traitements du jour et des 3 prochains jours
 * - Mises bas prévues sous 7 jours
 * - Agneaux à sevrer ou à peser
 * - Tâches du jour
 * - Échéances de paiement clients
 */

const { createClient } = require('@supabase/supabase-js');

exports.handler = async (event, context) => {
  try {
    const supabaseUrl = process.env.SUPABASE_URL;
    const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
    const telegramBotToken = process.env.TELEGRAM_BOT_TOKEN;
    const telegramChatId = process.env.TELEGRAM_CHAT_ID;

    if (!telegramBotToken || !telegramChatId) {
      console.log('Telegram configuration missing, skipping');
      return { statusCode: 200, body: 'Skipped: Telegram config missing' };
    }

    const supabase = createClient(supabaseUrl, supabaseServiceKey);

    // Récupérer les paramètres de la ferme
    const { data: settings } = await supabase
      .from('farm_settings')
      .select('*')
      .single();

    if (!settings?.telegram_notifications_enabled) {
      console.log('Notifications disabled, skipping');
      return { statusCode: 200, body: 'Skipped: Notifications disabled' };
    }

    const today = new Date();
    const todayStr = today.toISOString().split('T')[0];
    const in3Days = new Date(today);
    in3Days.setDate(in3Days.getDate() + 3);
    const in3DaysStr = in3Days.toISOString().split('T')[0];
    const in7Days = new Date(today);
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
      // Traitements des 3 prochains jours
      supabase
        .from('health_treatments')
        .select('*, animals(tag_number, name)')
        .gte('administered_date', todayStr)
        .lte('administered_date', in3DaysStr),
      
      // Mises bas prévues sous 7 jours
      supabase
        .from('gestations')
        .select('*, animals(tag_number, name)')
        .eq('status', 'confirmed')
        .gte('expected_due_date', todayStr)
        .lte('expected_due_date', in7DaysStr),
      
      // Naissances récentes (agneaux à sevrer/peser)
      supabase
        .from('births')
        .select('*, animals(tag_number, name)')
        .gte('birth_date', todayStr)
        .order('birth_date', { ascending: false })
        .limit(10),
      
      // Tâches du jour
      supabase
        .from('tasks')
        .select('*')
        .eq('status', 'pending')
        .lte('due_date', todayStr),
      
      // Transactions à payer (clients)
      supabase
        .from('transactions')
        .select('*')
        .eq('type', 'expense')
        .eq('payment_method', 'credit')
        .gte('date', todayStr)
        .lte('date', in7DaysStr),
    ]);

    // Construire le message
    let message = `
📊 <b>Résumé Quotidien - ${formatDate(todayStr)}</b>
${settings.farm_name || 'Élevage Ovin Sardi'}
`;

    // Traitements
    if (treatments.data && treatments.data.length > 0) {
      message += `\n💉 <b>Traitements à effectuer</b>\n`;
      treatments.data.forEach(t => {
        const animal = t.animals?.tag_number || t.animals?.name || 'N/A';
        message += `• ${animal}: ${t.medication_name} (${formatDate(t.administered_date)})\n`;
      });
    }

    // Mises bas imminentes
    if (gestations.data && gestations.data.length > 0) {
      message += `\n🤰 <b>Mises bas prévues (7 jours)</b>\n`;
      gestations.data.forEach(g => {
        const animal = g.animals?.tag_number || g.animals?.name || 'N/A';
        message += `• ${animal}: ${formatDate(g.expected_due_date)}\n`;
      });
    }

    // Naissances récentes
    if (births.data && births.data.length > 0) {
      message += `\n👶 <b>Naissances récentes</b>\n`;
      births.data.forEach(b => {
        const animal = b.animals?.tag_number || b.animals?.name || 'N/A';
        message += `• ${animal}: ${b.live_lambs} agneaux vivants (${formatDate(b.birth_date)})\n`;
      });
    }

    // Tâches
    if (tasks.data && tasks.data.length > 0) {
      message += `\n✅ <b>Tâches du jour</b>\n`;
      tasks.data.forEach(t => {
        message += `• ${t.title}${t.due_date ? ` (${formatDate(t.due_date)})` : ''}\n`;
      });
    }

    // Paiements
    if (transactions.data && transactions.data.length > 0) {
      message += `\n💰 <b>Échéances de paiement</b>\n`;
      transactions.data.forEach(t => {
        message += `• ${t.counterparty_name || 'N/A'}: ${t.amount} DH (${formatDate(t.date)})\n`;
      });
    }

    if (message === `
📊 <b>Résumé Quotidien - ${formatDate(todayStr)}</b>
${settings.farm_name || 'Élevage Ovin Sardi'}
`) {
      message += `\n✨ Rien à signaler aujourd'hui`;
    }

    message += `\n\n<i>Envoyé par Sardi Farm Manager</i>`;

    // Envoyer à Telegram
    const response = await fetch(
      `https://api.telegram.org/bot${telegramBotToken}/sendMessage`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          chat_id: telegramChatId,
          text: message,
          parse_mode: 'HTML',
        }),
      }
    );

    const result = await response.json();

    if (!result.ok) {
      throw new Error(result.description);
    }

    console.log('Daily summary sent successfully');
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
