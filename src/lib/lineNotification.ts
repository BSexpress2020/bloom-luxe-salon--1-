export const sendLineNotification = async (userId: string, message: string, webhookUrl?: string) => {
  const url = webhookUrl || import.meta.env.VITE_GAS_WEBHOOK_URL;
  
  console.log('[LINE Notify] Attempting to send notification:', { userId, message, url });

  if (!url) {
    console.warn('[LINE Notify] GAS Webhook URL is not set. Skipping.');
    return;
  }

  if (!userId) {
    console.warn('[LINE Notify] No User ID provided. Skipping.');
    return;
  }

  try {
    // Note: Google Apps Script Webhooks often require 'no-cors' if they don't handle OPTIONS requests correctly,
    // but 'no-cors' prevents sending JSON bodies effectively. 
    // We assume the GAS script is configured to handle CORS (doOptions) or we might need to change this to 'no-cors' and use query params if it fails.
    const response = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'text/plain;charset=utf-8', // GAS often handles text/plain better for avoiding preflight in some cases, or just standard JSON
      },
      body: JSON.stringify({
        userId,
        message,
      }),
    });

    console.log('[LINE Notify] Response status:', response.status);
    
    if (!response.ok) {
      const text = await response.text();
      console.error('[LINE Notify] Failed to send:', text);
    } else {
      console.log('[LINE Notify] Notification sent successfully');
    }
  } catch (error) {
    console.error('[LINE Notify] Error sending notification:', error);
  }
};
