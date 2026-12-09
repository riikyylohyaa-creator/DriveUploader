import { google } from "googleapis";

export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({ status: "error", message: "Method not allowed" });
  }

  try {
    const { fileName, mimeType } = req.body;
    if (!fileName) {
      return res.status(400).json({ status: "error", message: "Nama file wajib diisi." });
    }

    // 1. Autentikasi pakai OAuth2 akun Gmail pribadi
    const oauth2Client = new google.auth.OAuth2(
      process.env.GOOGLE_CLIENT_ID,
      process.env.GOOGLE_CLIENT_SECRET
    );

    oauth2Client.setCredentials({
      refresh_token: process.env.GOOGLE_REFRESH_TOKEN,
    });

    const { token } = await oauth2Client.getAccessToken();

    // 2. Minta Resumable Upload URL ke Google Drive
    const origin = req.headers.origin || "*";

    const initRes = await fetch(
      "https://www.googleapis.com/upload/drive/v3/files?uploadType=resumable",
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json; charset=UTF-8",
          "X-Upload-Content-Type": mimeType || "application/octet-stream",
          Origin: origin,
        },
        body: JSON.stringify({
          name: fileName,
          parents: [process.env.GOOGLE_DRIVE_FOLDER_ID],
        }),
      }
    );

    if (!initRes.ok) {
      const errText = await initRes.text();
      throw new Error(`Gagal inisiasi upload: ${errText}`);
    }

    const uploadUrl = initRes.headers.get("location");

    return res.status(200).json({
      status: "success",
      uploadUrl,
    });
  } catch (error) {
    console.error("Init upload error:", error);
    return res.status(500).json({
      status: "error",
      message: error.message || "Gagal membuat sesi upload.",
    });
  }
}
