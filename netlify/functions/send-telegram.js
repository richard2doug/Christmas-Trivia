// netlify/functions/send-telegram.js
export async function handler(event) {
  // Only allow POST requests
  if (event.httpMethod !== "POST") {
    return { statusCode: 405, body: "Method Not Allowed" };
  }

  try {
    // Parse the form data sent from your page
    const data = JSON.parse(event.body);
    const { first_name, last_name, email, phone, telegram, location, favorite_song, dream_request } = data;

    // Format the message for Telegram
    const message = `
🎄 *New Christmas Trivia Entry!*
--------------------
👤 *Name:* ${first_name} ${last_name}
📧 *Email:* ${email}
📞 *Phone:* ${phone}
✈️ *Telegram:* ${telegram || "Not provided"}
🌍 *Location:* ${location}
🎵 *Favorite Song:* ${favorite_song || "Not provided"}
💭 *Dream Request:* ${dream_request || "Not provided"}
    `;

    // Send the message to Telegram
    const tgResponse = await fetch(
      `https://api.telegram.org/bot${process.env.TELEGRAM_BOT_TOKEN}/sendMessage`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          chat_id: process.env.TELEGRAM_CHAT_ID,
          text: message,
          parse_mode: "Markdown",
        }),
      }
    );

    if (!tgResponse.ok) {
      const errText = await tgResponse.text();
      console.error("Telegram API error:", errText);
      return { statusCode: 502, body: "Failed to send message to Telegram" };
    }

    return {
      statusCode: 200,
      body: JSON.stringify({ success: true, message: "Entry sent to Telegram!" }),
    };
  } catch (err) {
    console.error("Function error:", err);
    return { statusCode: 500, body: JSON.stringify({ error: "Internal Server Error" }) };
  }
}
