"use client";

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Trash2, History, ArrowRight } from "lucide-react";
import { getSavedSearches, deleteSavedSearch } from "@/lib/actions/flights";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

interface SavedSearchesProps {
  onSelect: (search: any) => void;
  refreshTrigger: number;
}

export function SavedSearches({ onSelect, refreshTrigger }: SavedSearchesProps) {
  const [savedSearches, setSavedSearches] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchSearches = async () => {
    try {
      const data = await getSavedSearches();
      setSavedSearches(data);
    } catch (error) {
      console.error("Failed to fetch saved searches:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSearches();
  }, [refreshTrigger]);

  const handleDelete = async (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    try {
      await deleteSavedSearch(id);
      fetchSearches();
    } catch (error) {
      console.error("Failed to delete search:", error);
    }
  };

  if (savedSearches.length === 0 && !loading) return null;

  return (
    <Card className="border-none bg-gray-50/50 dark:bg-zinc-900/20 shadow-none">
      <CardHeader className="pb-3 px-4 pt-4">
        <CardTitle className="text-xs font-bold uppercase tracking-widest text-gray-400 dark:text-gray-500 flex items-center gap-2">
            <History className="w-3 h-3" /> Recently Saved Routes
        </CardTitle>
      </CardHeader>
      <CardContent className="px-4 pb-4">
        <div className="flex flex-wrap gap-3">
          {loading ? (
            <div className="text-xs text-gray-400 dark:text-gray-500 animate-pulse">Loading saved searches...</div>
          ) : (
            savedSearches.map((search) => (
              <div 
                key={search.id}
                onClick={() => onSelect(search)}
                className="group relative flex items-center gap-3 bg-white dark:bg-zinc-950 border border-gray-100 dark:border-zinc-800 rounded-lg pl-3 pr-2 py-2 cursor-pointer hover:border-blue-400 dark:hover:border-blue-600 hover:shadow-md transition-all active:scale-[0.98]"
              >
                <div className="flex items-center gap-2">
                    <span className="font-black text-sm text-gray-900 dark:text-gray-100">{search.origin}</span>
                    <ArrowRight className="w-3 h-3 text-gray-400 dark:text-gray-500" />
                    <span className="font-black text-sm text-gray-900 dark:text-gray-100">{search.destination}</span>
                </div>
                
                <div className="h-4 w-px bg-gray-100 dark:bg-zinc-800 mx-1" />
                
                <div className="flex flex-col">
                    <span className="text-[10px] font-bold text-gray-400 dark:text-gray-500 leading-tight">
                        {search.startDate ? new Date(search.startDate).toLocaleDateString(undefined, { month: 'short', day: 'numeric' }) : 'Anytime'}
                    </span>
                    <span className="text-[9px] font-black text-blue-600 dark:text-blue-400 uppercase">
                        {search.cabins.length > 0 ? search.cabins.join(", ") : "All Cabins"}
                    </span>
                </div>

                <button 
                  onClick={(e) => handleDelete(search.id, e)}
                  className="opacity-0 group-hover:opacity-100 ml-2 p-1 text-gray-300 dark:text-gray-600 hover:text-red-500 dark:hover:text-red-400 transition-all rounded-md hover:bg-red-50 dark:hover:bg-red-950/20"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            ))
          )}
        </div>
      </CardContent>
    </Card>
  );
}
