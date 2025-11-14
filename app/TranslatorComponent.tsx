"use client";

import { useState, useEffect, useTransition } from "react";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Select, SelectTrigger, SelectContent, SelectItem, SelectValue } from "@/components/ui/select";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {  ArrowLeftRight, Trash2 } from "lucide-react";

const languages = [
  { code: "en", label: "English" },
  { code: "es", label: "Spanish" },
  { code: "fr", label: "French" },
  { code: "sw", label: "Swahili" },
  { code: "ar", label: "Arabic" },
  { code: "de", label: "German" },
];

export default function AdvancedTranslator() {
  const [text, setText] = useState("");
  const [translated, setTranslated] = useState("");
  const [targetLang, setTargetLang] = useState("en");
  const [sourceLang, setSourceLang] = useState("auto");
  const [history, setHistory] = useState<{ input: string; output: string }[]>([]);
  const [pending, startTransition] = useTransition();

  // Auto translate when typing
  useEffect(() => {
    const delay = setTimeout(() => {
      if (text.trim()) translateText();
    }, 1000);
    return () => clearTimeout(delay);
  }, [text, targetLang]);

  // Translate function (LibreTranslate demo API)
  const translateText =  () =>{
    startTransition(async () => {
  const response = await fetch("/api/translate?provider=mymemory", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      text: text,
      sourceLang: sourceLang,
      targetLang: targetLang,
    }),
  });

  const data = await response.json();
  setTranslated(data.translatedText);
  });
};



  // Swap languages
  const swapLanguages = () => {
    const temp = targetLang;
    setTargetLang(sourceLang === "auto" ? "en" : sourceLang);
    setSourceLang(temp);
    setText(translated);
    setTranslated("");
  };

  // Clear fields
  const clearAll = () => {
    setText("");
    setTranslated("");
    setHistory([]);
  };

  return (
    <Card className="max-w-4xl mx-auto mt-8 shadow-xl border rounded-xl">
      <CardHeader>
        <CardTitle className="text-2xl font-semibold">Advanced Translator</CardTitle>
      </CardHeader>

      <CardContent className="space-y-6">
        {/* Language Selectors */}
        <div className="flex flex-col sm:flex-row gap-4">
          <div className="flex-1">
            <label className="font-medium">From</label>
            <Select onValueChange={setSourceLang} value={sourceLang}>
              <SelectTrigger>
                <SelectValue placeholder="Auto Detect" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="auto">Auto Detect</SelectItem>
                {languages.map((lang) => (
                  <SelectItem key={lang.code} value={lang.code}>
                    {lang.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          

          {/* Swap Button */}
          <Button
            variant="secondary"
            onClick={swapLanguages}
            className="self-end"
          >
            <ArrowLeftRight className="w-4 h-4 mr-2" />
            Swap
          </Button>

          <div className="flex-1">
            <label className="font-medium">To</label>
            <Select onValueChange={setTargetLang} value={targetLang}>
              <SelectTrigger>
                <SelectValue placeholder="Select Language" />
              </SelectTrigger>
              <SelectContent>
                {languages.map((lang) => (
                  <SelectItem key={lang.code} value={lang.code}>
                    {lang.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>

        {/* Textareas */}
        <div className="grid sm:grid-cols-2 gap-4">
          <Textarea
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="Enter text to translate..."
            className="h-48"
          />

          <Textarea
            value={pending ? "Translating..." : translated}
            readOnly
            placeholder="Translated text will appear here..."
            className="h-48 bg-gray-50"
          />
        </div>

        {/* Action Buttons */}
        <div className="flex gap-4">
          <Button onClick={translateText} disabled={pending}>
            {pending ? "Translating..." : "Translate"}
          </Button>

          <Button variant="destructive" onClick={clearAll}>
            <Trash2 className="w-4 h-4 mr-2" />
            Clear
          </Button>
        </div>

        {/* History */}
        {history.length > 0 && (
          <div className="mt-6">
            <h3 className="font-semibold mb-2">Translation History</h3>
            <ul className="space-y-3 max-h-40 overflow-y-auto p-2 border rounded-lg bg-gray-50">
              {history.map((item, i) => (
                <li key={i} className="text-sm bg-white p-2 rounded shadow">
                  <b>Input:</b> {item.input} <br />
                  <b>Output:</b> {item.output}
                </li>
              ))}
            </ul>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
