"use client";

import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { setConfig } from "@/lib/actions/config";
import { Key, Save, CheckCircle2 } from "lucide-react";

interface ConfigManagerProps {
  initialApiKey: string | null;
}

export function ConfigManager({ initialApiKey }: ConfigManagerProps) {
  const [apiKey, setApiKey] = useState(initialApiKey || "");
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setSuccess(false);
    try {
      await setConfig("SEATS_AERO_API_KEY", apiKey);
      setSuccess(true);
      setTimeout(() => setSuccess(false), 3000);
    } catch (error) {
      console.error("Failed to save config:", error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card className="border-t-4 border-t-indigo-600 dark:border-zinc-800 dark:border-t-indigo-500">
      <CardHeader>
        <div className="flex items-center gap-3">
            <div className="bg-indigo-100 dark:bg-indigo-900/30 p-2 rounded-lg text-indigo-700 dark:text-indigo-400">
                <Key className="w-5 h-5" />
            </div>
            <div>
                <CardTitle className="dark:text-gray-100">System Configuration</CardTitle>
                <CardDescription className="dark:text-gray-400">Global settings for the PointsTracker application.</CardDescription>
            </div>
        </div>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSave} className="space-y-6 max-w-2xl">
          <div className="space-y-2">
            <Label htmlFor="seats-aero-key" className="text-xs font-black uppercase tracking-wider text-gray-500 dark:text-zinc-500">
                Seats.aero Partner API Key
            </Label>
            <div className="flex gap-3">
                <Input 
                    id="seats-aero-key"
                    type="password"
                    placeholder="pro_..." 
                    className="font-mono dark:bg-zinc-900 dark:border-zinc-800 dark:text-gray-100"
                    value={apiKey} 
                    onChange={(e) => setApiKey(e.target.value)}
                />
                <Button type="submit" disabled={loading} className="bg-indigo-600 hover:bg-indigo-700 dark:bg-indigo-500 dark:hover:bg-indigo-600 font-bold gap-2 min-w-[120px]">
                    {loading ? "Saving..." : success ? <><CheckCircle2 className="w-4 h-4" /> Saved</> : <><Save className="w-4 h-4" /> Save Key</>}
                </Button>
            </div>
            <p className="text-[10px] text-gray-400 dark:text-zinc-500 font-medium italic">
                This key is used for real-time award flight searches. It is stored securely in the database and overrides any environment variables.
            </p>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}
