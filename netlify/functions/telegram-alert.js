/**
 * Netlify Function: Envoi d'alertes Telegram instantanées
 * 
 * Utilisation: POST /api/telegram-alert
 * Body: { type: 'birth' | 'sale' | 'death' | 'low_stock', data: {...} }
 */

const { createClient } = require('@supabase/supabase-js');

exports.handler = async (event, context) => {
  // Vérifier la méthode
  if (event.httpMethod !== 'POST') {
    return { statusCode: 405, body: 'Method Not Allowed' };
  }

  try {
    const { type, data } = JSON.parse(event.body);
    const supabaseUrl = process.env.SUPABASE_URL;
    const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
    const telegramBotToken = process.env.TELEGRAM_BOT_TOKEN;
    const telegramChatId = process.env.TELEGRAM_CHAT_ID;

    if (!telegramBotToken || !telegramChatId) {
      return { statusCode: 400, body: 'Telegram configuration missing' };
    }

    // Récupérer les paramètres de la ferme pour vérifier si les notifications sont activées
    const supabase = createClient(supabaseUrl, supabaseServiceKey);
    const { data: settings } = await supabase
      .from('farm_settings')
      .select('telegram_notifications_enabled')
      .single();

    if (!settings?.telegram_notifications_enabled) {
      return { statusCode: 200, body: JSON.stringify({ success: true, message: 'Notifications disabled' }) };
    }

    // Construire le message selon le type
    let message = '';
    const emoji = getEmoji(type);

    switch (type) {
      case 'birth':
        message = formatBirthMessage(data, emoji);
        break;
      case 'sale':
        message = formatSaleMessage(data, emoji);
        break;
      case 'death':
        message = formatDeathMessage(data, emoji);
        break;
      case 'low_stock':
        message = formatLowStockMessage(data, emoji);
        break;
      default:
        return { statusCode: 400, body: 'Invalid alert type' };
    }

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

    return {
      statusCode: 200,
      body: JSON.stringify({ success: true }),
    };
  } catch (error) {
    console.error('Telegram alert error:', error);
    return {
      statusCode: 500,
      body: JSON.stringify({ success: false, error: error.message }),
    };
  }
};

function getEmoji(type) {
  const emojis = {
    birth: '👶',
    sale: '💰',
    death: '💔',
    low_stock: '⚠️',
  };
  return emojis[type] || '📢';
}

function formatBirthMessage(data, emoji) {
  return `
${emoji} <b>Nouvelle naissance enregistrée</b>

🐑 Brebis: ${data.eweName || data.eweTag}
🐏 Bélier: ${data.ramName || data.ramTag || 'N/A'}
📅 Date: ${formatDate(data.birthDate)}
👶 Agneaux: ${data.liveLambs} vivants, ${data.stillbornLambs} mort-nés
📝 Notes: ${data.notes || 'Aucune'}

<i>Enregistré dans Sardi Farm Manager</i>
  `.trim();
}

function formatSaleMessage(data, emoji) {
  return `
${emoji} <b>Vente enregistrée</b>

🐑 Animal: ${data.animalName || data.animalTag}
👤 Client: ${data.customerName || 'N/A'}
💰 Prix: ${data.salePrice} DH
⚖️ Poids: ${data.weight ? data.weight + ' kg' : 'N/A'}
📅 Date: ${formatDate(data.saleDate)}
💳 Paiement: ${data.paymentMethod}

<i>Enregistré dans Sardi Farm Manager</i>
  `.trim();
}

function formatDeathMessage(data, emoji) {
  return `
${emoji} <b>Décès enregistré</b>

🐑 Animal: ${data.animalName || data.animalTag}
📅 Date: ${formatDate(data.deathDate)}
📝 Cause: ${data.cause || 'Non spécifiée'}
📝 Notes: ${data.notes || 'Aucune'}

<i>Enregistré dans Sardi Farm Manager</i>
  `.trim();
}

function formatLowStockMessage(data, emoji) {
  return `
${emoji} <b>⚠️ Stock de fourrage bas</b>

🌾 ${data.name}
📊 Quantité actuelle: ${data.quantityKg} kg
📉 Seuil minimum: ${data.minThresholdKg} kg

<i>Veuillez restocker dès que possible</i>
  `.trim();
}

function formatDate(dateStr) {
  if (!dateStr) return 'N/A';
  const date = new Date(dateStr);
  return date.toLocaleDateString('fr-MA', { day: '2-digit', month: '2-digit', year: 'numeric' });
}
