function isSimulated() {
  return !process.env.WHATSAPP_ACCESS_TOKEN;
}

export async function sendMessage(to: string, text: string): Promise<boolean> {
  if (isSimulated()) {
    console.log('[MUSA] Modo simulado — WhatsApp no conectado');
    console.log(`  To: ${to}`);
    console.log(`  Message: ${text.substring(0, 80)}...`);
    return true;
  }

  const phoneNumberId = process.env.WHATSAPP_PHONE_NUMBER_ID!;
  const accessToken = process.env.WHATSAPP_ACCESS_TOKEN!;

  const res = await fetch(
    `https://graph.facebook.com/v19.0/${phoneNumberId}/messages`,
    {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${accessToken}`,
      },
      body: JSON.stringify({
        messaging_product: 'whatsapp',
        to,
        type: 'text',
        text: { body: text },
      }),
    }
  );

  return res.ok;
}

export async function sendImage(to: string, imageUrl: string, caption: string): Promise<boolean> {
  if (isSimulated()) {
    console.log('[MUSA] Modo simulado — WhatsApp imagen no enviada');
    console.log(`  To: ${to}, Image: ${imageUrl}`);
    return true;
  }

  const phoneNumberId = process.env.WHATSAPP_PHONE_NUMBER_ID!;
  const accessToken = process.env.WHATSAPP_ACCESS_TOKEN!;

  const res = await fetch(
    `https://graph.facebook.com/v19.0/${phoneNumberId}/messages`,
    {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${accessToken}`,
      },
      body: JSON.stringify({
        messaging_product: 'whatsapp',
        to,
        type: 'image',
        image: { link: imageUrl, caption },
      }),
    }
  );

  return res.ok;
}
