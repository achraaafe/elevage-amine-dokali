/**
 * Netlify Scheduled Function: Résumé quotidien WhatsApp
 * Exécuté tous les jours à l'heure configurée (heure du Maroc, UTC+1)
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
    const callMeBotApiKey = process.env.CALLMEBOT_API_KEY;

    if (!callMeBotApiKey) {
      console.log('WhatsApp configuration missing, skipping');
      return { statusCode: 200, body: 'Skipped: WhatsApp config missing' };
    }

    const supabase = createClient(supabaseUrl, supabaseServiceKey);

    // Récupérer les paramètres de la ferme
    const { data: settings } = await supabase
      .from('farm_settings')
      .select('*')
      .single();

    if (!settings?.whatsapp_enabled || !settings?.whatsapp_number) {
      console.log('WhatsApp notifications disabled or number not configured, skipping');
      return { statusCode: 200, body: 'Skipped: WhatsApp disabled or number missing' };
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

    // Construire le message WhatsApp (format texte simple, pas HTML)
    let message = `📊 *ملخص يومي - ${formatDate(todayStr)}*\n`;
    message += `${settings.farm_name || 'Élevage Ovin Sardi'}\n\n`;

    // Traitements
    if (treatments.data && treatments.data.length > 0) {
      message += `💉 *Traitements à effectuer*\n`;
      treatments.data.forEach(t => {
        const animal = t.animals?.tag_number || t.animals?.name || 'N/A';
        message += `• ${animal}: ${t.medication_name} (${formatDate(t.administered_date)})\n`;
      });
    }

    // Mises bas imminentes
    if (gestations.data && gestations.data.length > 0) {
      message += `\n🤰 *Mises bas prévues (7 jours)*\n`;
      gestations.data.forEach(g => {
        const animal = g.animals?.tag_number || g.animals?.name || 'N/A';
        message += `• ${animal}: ${formatDate(g.expected_due_date)}\n`;
      });
    }

    // Naissances récentes
    if (births.data && births.data.length > 0) {
      message += `\n👶 *Naissances récentes*\n`;
      births.data.forEach(b => {
        const animal = b.animals?.tag_number || b.animals?.name || 'N/A';
        message += `• ${animal}: ${b.live_lambs} agneaux vivants (${formatDate(b.birth_date)})\n`;
      });
    }

    // Tâches
    if (tasks.data && tasks.data.length > 0) {
      message += `\n✅ *Tâches du jour*\n`;
      tasks.data.forEach(t => {
        message += `• ${t.title}${t.due_date ? ` (${formatDate(t.due_date)})` : ''}\n`;
      });
    }

    // Paiements
    if (transactions.data && transactions.data.length > 0) {
      message += `\n💰 *Échéances de paiement*\n`;
      transactions.data.forEach(t => {
        message += `• ${t.counterparty_name || 'N/A'}: ${t.amount} DH (${formatDate(t.date)})\n`;
      });
    }

    if (message === `📊 *ملخص يومي - ${formatDate(todayStr)}*\n${settings.farm_name || 'Élevage Ovin Sardi'}\n\n`) {
      message += `✨ Rien à signaler aujourd'hui\n`;
    }

    message += `\n_Envoyé par Sardi Farm Manager_`;

    // Envoyer via CallMeBot WhatsApp API
    const phoneNumber = settings.whatsapp_number;
    const whatsappUrl = `https://api.callmebot.com/whatsapp.php?phone=${encodeURIComponent(phoneNumber)}&text=${encodeURIComponent(message)}&apikey=${callMeBotApiKey}`;
    
    const response = await fetch(whatsappUrl);
    const result = await response.text();

    if (!result.includes('Message sent successfully')) {
      throw new Error('Failed to send WhatsApp message: ' + result);
    }

    console.log('Daily summary sent successfully via WhatsApp');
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

