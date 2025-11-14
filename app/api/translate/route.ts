export async function POST(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const provider = searchParams.get("provider") || "mymemory"; 
    const { text, sourceLang, targetLang } = await req.json();
    if (!text || !sourceLang || !targetLang) {
      return Response.json({ error: "Missing parameters" }, { status: 400 });
    }
    let translatedText = "";

    if (provider === "mymemory") {
      const response = await fetch(
        `https://api.mymemory.translated.net/get?q=${encodeURIComponent(
          text
        )}&langpair=${sourceLang}|${targetLang}`
      );
      if (!response.ok) throw new Error("MyMemory API failed");
      const data = await response.json();
      translatedText = data?.responseData?.translatedText;
    }
    return Response.json({ translatedText });

  } catch (error) {
    return Response.json(
      { error: "Translation failed", details: error },
      { status: 500 }
    );
  }
}
