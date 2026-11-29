/**
 * Netlify Scheduled Function: Backup hebdomadaire
 * Exécuté tous les lundis à 07:00 (heure du Maroc, UTC+1)
 * 
 * Exporte toutes les données en JSON et les envoie comme document Telegram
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

    // Récupérer toutes les données
    const tables = [
      'animals',
      'weights',
      'breedings',
      'gestations',
      'births',
      'health_treatments',
      'health_campaigns',
      'medications',
      'feed_inventory',
      'transactions',
      'farm_settings',
    ];

    const backupData = {};
    for (const table of tables) {
      const { data } = await supabase.from(table).select('*');
      backupData[table] = data || [];
    }

    // Créer le fichier JSON
    const backupJson = JSON.stringify(backupData, null, 2);
    const filename = `sardi-farm-backup-${new Date().toISOString().split('T')[0]}.json`;

    // Envoyer le message avec le fichier
    const message = `
💾 <b>Backup Hebdomadaire</b>

📅 ${new Date().toLocaleDateString('fr-MA', { weekday: 'long', day: '2-digit', month: '2-digit', year: 'numeric' })}
🏢 ${settings.farm_name || 'Élevage Ovin Sardi'}

<i>Document de sauvegarde ci-joint</i>
`;

    // Envoyer d'abord le message
    await fetch(`https://api.telegram.org/bot${telegramBotToken}/sendMessage`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        chat_id: telegramChatId,
        text: message,
        parse_mode: 'HTML',
      }),
    });

    // Envoyer le fichier JSON
    const formData = new FormData();
    formData.append('chat_id', telegramChatId);
    formData.append('document', new Blob([backupJson], { type: 'application/json' }), filename);
    formData.append('caption', `Backup Sardi Farm Manager - ${filename}`);

    await fetch(`https://api.telegram.org/bot${telegramBotToken}/sendDocument`, {
      method: 'POST',
      body: formData,
    });

    console.log('Weekly backup sent successfully');
    return {
      statusCode: 200,
      body: JSON.stringify({ success: true }),
    };
  } catch (error) {
    console.error('Weekly backup error:', error);
    return {
      statusCode: 500,
      body: JSON.stringify({ success: false, error: error.message }),
    };
  }
};
