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

    // 1. Ambil access token dari Service Account
    const auth = new google.auth.GoogleAuth({
      credentials: {
        client_email: process.env.GOOGLE_CLIENT_EMAIL,
        private_key: process.env.GOOGLE_PRIVATE_KEY.replace(/\\n/g, "\n"),
      },
      scopes: ["https://www.googleapis.com/auth/drive.file"],
    });

    const client = await auth.getClient();
    const { token } = await client.getAccessToken();

    // 2. Minta Resumable Upload URL ke Google Drive
    // Header 'Origin' WAJIB diteruskan agar browser tidak kena blokir CORS saat upload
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

    // 3. Ambil URL upload dari header 'location'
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
