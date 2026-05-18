"use client";

import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Search, PlaneTakeoff, PlaneLanding, Calendar, AlertCircle, CheckCircle2, BookmarkPlus, BookmarkCheck, ArrowRight } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Checkbox } from "@/components/ui/checkbox";
import { searchFlights, saveSearch } from "@/lib/actions/flights";
import { cn } from "@/lib/utils";
import { SavedSearches } from "@/components/flights/saved-searches";
import { FlightDetailsDialog } from "@/components/flights/flight-details-dialog";

const CABIN_OPTIONS = [
    { id: "economy", label: "Economy" },
    { id: "premium", label: "Premium Economy" },
    { id: "business", label: "Business" },
    { id: "first", label: "First" },
];

export default function FlightSearchPage() {
  const [origin, setOrigin] = useState("");
  const [destination, setDestination] = useState("");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [selectedCabins, setSelectedCabins] = useState<string[]>([]);
  
  const [results, setResults] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [refreshSavedTrigger, setRefreshSavedTrigger] = useState(0);
  const [selectedFlight, setSelectedFlight] = useState<any | null>(null);

  const handleCabinToggle = (cabinId: string) => {
    setSelectedCabins(prev => 
        prev.includes(cabinId) 
            ? prev.filter(id => id !== cabinId) 
            : [...prev, cabinId]
    );
  };

  const handleSearch = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!origin || !destination) return;

    setLoading(true);
    setError(null);
    try {
      const data = await searchFlights({ 
        origin, 
        destination,
        startDate: startDate || undefined,
        endDate: endDate || undefined,
        cabins: selectedCabins.length > 0 ? selectedCabins : undefined
      });
      setResults(data);
      if (data.length === 0) {
        setError("No award availability found for these filters.");
      }
    } catch (err: any) {
      setError(err.message || "Failed to fetch flight data.");
    } finally {
      setLoading(false);
    }
  };

  const handleSaveSearch = async () => {
    if (!origin || !destination) return;
    setSaving(true);
    try {
        await saveSearch({
            origin,
            destination,
            startDate: startDate || undefined,
            endDate: endDate || undefined,
            cabins: selectedCabins
        });
        setRefreshSavedTrigger(prev => prev + 1);
    } catch (error) {
        console.error("Failed to save search:", error);
    } finally {
        setSaving(false);
    }
  };

  const handleSelectSaved = (search: any) => {
    setOrigin(search.origin);
    setDestination(search.destination);
    setStartDate(search.startDate || "");
    setEndDate(search.endDate || "");
    setSelectedCabins(search.cabins || []);
    // Trigger search after state update
    setTimeout(() => handleSearch(), 100);
  };

  return (
    <div className="space-y-8">
      <div className="flex justify-between items-start">
        <div>
            <h1 className="text-3xl font-bold tracking-tight">Flight Search</h1>
            <p className="text-gray-500 dark:text-gray-400 mt-2">Real-time award availability via Seats.aero API.</p>
        </div>
        <SavedSearches onSelect={handleSelectSaved} refreshTrigger={refreshSavedTrigger} />
      </div>

      <Card className="border-t-4 border-t-blue-600 shadow-lg shadow-blue-50 dark:shadow-none">
        <CardHeader className="flex flex-row items-center justify-between">
          <div>
            <CardTitle>Find Award Flights</CardTitle>
            <CardDescription>Search for flights bookable with your points across multiple dates and cabins.</CardDescription>
          </div>
          <Button 
            variant="outline" 
            onClick={handleSaveSearch} 
            disabled={saving || !origin || !destination}
            className="font-bold gap-2"
          >
            {saving ? "Saving..." : <><BookmarkPlus className="w-4 h-4" /> Save Route</>}
          </Button>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSearch} className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                {/* Route Section */}
                <div className="space-y-2">
                    <label className="text-xs font-bold text-gray-400 dark:text-gray-500 uppercase tracking-wider flex items-center gap-2">
                        <PlaneTakeoff className="w-3.5 h-3.5" /> Origin
                    </label>
                    <Input 
                        placeholder="e.g. JFK" 
                        className="font-bold h-11"
                        value={origin} 
                        onChange={(e) => setOrigin(e.target.value.toUpperCase())}
                        maxLength={3}
                        required
                    />
                </div>
                <div className="space-y-2">
                    <label className="text-xs font-bold text-gray-400 dark:text-gray-500 uppercase tracking-wider flex items-center gap-2">
                        <PlaneLanding className="w-3.5 h-3.5" /> Destination
                    </label>
                    <Input 
                        placeholder="e.g. LHR" 
                        className="font-bold h-11"
                        value={destination} 
                        onChange={(e) => setDestination(e.target.value.toUpperCase())}
                        maxLength={3}
                        required
                    />
                </div>

                {/* Dates Section */}
                <div className="space-y-2">
                    <label className="text-xs font-bold text-gray-400 dark:text-gray-500 uppercase tracking-wider flex items-center gap-2">
                        <Calendar className="w-3.5 h-3.5" /> Start Date
                    </label>
                    <Input 
                        type="date"
                        className="h-11"
                        value={startDate} 
                        onChange={(e) => setStartDate(e.target.value)}
                    />
                </div>
                <div className="space-y-2">
                    <label className="text-xs font-bold text-gray-400 dark:text-gray-500 uppercase tracking-wider flex items-center gap-2">
                        <Calendar className="w-3.5 h-3.5" /> End Date
                    </label>
                    <Input 
                        type="date"
                        className="h-11"
                        value={endDate} 
                        onChange={(e) => setEndDate(e.target.value)}
                    />
                </div>
            </div>

            {/* Cabins Section */}
            <div className="space-y-3">
                <label className="text-xs font-bold text-gray-400 dark:text-gray-500 uppercase tracking-wider">Select Cabins</label>
                <div className="flex flex-wrap gap-6">
                    {CABIN_OPTIONS.map((cabin) => (
                        <div key={cabin.id} className="flex items-center space-x-2 bg-gray-50 dark:bg-zinc-900/50 px-3 py-2.5 rounded-lg border border-gray-100 dark:border-zinc-800 transition-colors hover:bg-gray-100 dark:hover:bg-zinc-800">
                            <Checkbox 
                                id={`cabin-${cabin.id}`} 
                                checked={selectedCabins.includes(cabin.id)}
                                onCheckedChange={() => handleCabinToggle(cabin.id)}
                            />
                            <label 
                                htmlFor={`cabin-${cabin.id}`}
                                className="text-sm font-semibold leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70 cursor-pointer"
                            >
                                {cabin.label}
                            </label>
                        </div>
                    ))}
                </div>
            </div>

            <Button type="submit" disabled={loading} className="w-full bg-blue-600 hover:bg-blue-700 h-12 text-lg font-bold shadow-lg shadow-blue-100 dark:shadow-none transition-all active:scale-[0.98]">
              {loading ? "Searching availability..." : (
                <>
                  <Search className="w-5 h-5 mr-2" />
                  Search Award Flights
                </>
              )}
            </Button>
          </form>
          {error && (
            <div className="mt-6 p-4 bg-orange-50 dark:bg-orange-950/20 border border-orange-100 dark:border-orange-900/30 text-orange-700 dark:text-orange-400 rounded-xl flex items-center gap-3 text-sm font-medium">
              <AlertCircle className="w-5 h-5" />
              {error}
            </div>
          )}
        </CardContent>
      </Card>

      {results.length > 0 && (
        <Card className="border-none shadow-2xl shadow-gray-200 dark:shadow-none overflow-hidden">
          <CardHeader className="border-b border-gray-50 dark:border-zinc-800 pb-6 bg-white dark:bg-zinc-950">
            <div className="flex justify-between items-center">
              <div>
                <CardTitle className="text-xl">Award Availability</CardTitle>
                <CardDescription>Showing {results.length} redemption opportunities</CardDescription>
              </div>
              <Badge variant="outline" className="px-4 py-1.5 text-sm font-black border-blue-200 dark:border-blue-800 text-blue-700 dark:text-blue-400 bg-blue-50/50 dark:bg-blue-900/20 uppercase tracking-tighter">
                {origin} <ArrowRight className="w-3 h-3 mx-2 inline" /> {destination}
              </Badge>
            </div>
          </CardHeader>
          <CardContent className="p-0">
            <div className="overflow-x-auto">
              <Table>
                <TableHeader className="bg-gray-50/80 dark:bg-zinc-900/80">
                  <TableRow className="hover:bg-transparent border-none">
                    <TableHead className="px-6 font-black text-gray-400 dark:text-gray-500 uppercase text-[10px] tracking-widest h-12">Date</TableHead>
                    <TableHead className="font-black text-gray-400 dark:text-gray-500 uppercase text-[10px] tracking-widest h-12">Flight #</TableHead>
                    <TableHead className="font-black text-gray-400 dark:text-gray-500 uppercase text-[10px] tracking-widest h-12">Airline / Route</TableHead>
                    <TableHead className="font-black text-gray-400 dark:text-gray-500 uppercase text-[10px] tracking-widest h-12">Program</TableHead>
                    <TableHead className="font-black text-gray-400 dark:text-gray-500 uppercase text-[10px] tracking-widest h-12">Cabin</TableHead>
                    <TableHead className="font-black text-gray-400 dark:text-gray-500 uppercase text-[10px] tracking-widest h-12">Cost</TableHead>
                    <TableHead className="px-6 text-right font-black text-gray-400 dark:text-gray-500 uppercase text-[10px] tracking-widest h-12">Action</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {results.map((r) => (
                    <TableRow 
                        key={r.id} 
                        onClick={() => setSelectedFlight(r)}
                        className="hover:bg-blue-50/30 dark:hover:bg-blue-900/10 transition-colors group cursor-pointer border-gray-50 dark:border-zinc-800"
                    >
                      <TableCell className="px-6 py-5 font-bold text-gray-900 dark:text-gray-100">
                        {new Date(r.date).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })}
                      </TableCell>
                      <TableCell>
                        <div className="font-black text-blue-600 dark:text-blue-400 bg-blue-50/50 dark:bg-blue-900/20 px-2 py-1 rounded text-xs inline-block">
                            {r.flightNumber}
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="font-black text-gray-800 dark:text-gray-200 text-base">{r.airline || "Multiple Airlines"}</div>
                        <div className="flex items-center gap-1.5 mt-1">
                            <span className="text-[10px] font-black text-blue-600 dark:text-blue-400 bg-blue-50 dark:bg-blue-900/30 px-2 py-0.5 rounded-full uppercase tracking-tighter border border-blue-100 dark:border-blue-900">{r.origin} → {r.destination}</span>
                            {r.direct && <span className="text-[10px] font-black text-green-600 dark:text-green-400 bg-green-50 dark:bg-green-900/30 px-2 py-0.5 rounded-full uppercase tracking-tighter border border-green-100 dark:border-green-900 italic">Non-stop</span>}
                        </div>
                      </TableCell>
                      <TableCell>
                        <Badge variant="secondary" className="font-black text-[10px] uppercase tracking-widest bg-gray-100/80 dark:bg-zinc-800/80 text-gray-600 dark:text-gray-400 border-none px-2.5 py-1">{r.source}</Badge>
                      </TableCell>
                      <TableCell>
                        <span className={cn(
                            "text-xs font-black uppercase tracking-widest px-2 py-1 rounded-md",
                            r.cabin === "Business" ? "bg-purple-50 dark:bg-purple-900/20 text-purple-700 dark:text-purple-400" : 
                            r.cabin === "First" ? "bg-orange-50 dark:bg-orange-900/20 text-orange-700 dark:text-orange-400" :
                            r.cabin === "Premium Economy" ? "bg-blue-50 dark:bg-blue-900/20 text-blue-700 dark:text-blue-400" :
                            "bg-gray-50 dark:bg-zinc-900/50 text-gray-600 dark:text-gray-400"
                        )}>
                            {r.cabin}
                        </span>
                      </TableCell>
                      <TableCell>
                        <div className="flex flex-col">
                            <span className="font-black text-blue-700 dark:text-blue-400 text-lg leading-none">{r.points.toLocaleString()} <span className="text-[10px] text-blue-400 dark:text-blue-500">PTS</span></span>
                            <span className="text-[10px] font-bold text-gray-400 dark:text-gray-500 mt-1 uppercase tracking-tighter">+ ${r.tax.toFixed(2)} TAX</span>
                        </div>
                      </TableCell>
                      <TableCell className="px-6 text-right">
                        <div className="flex flex-col items-end gap-1">
                            {r.canAfford ? (
                                <div className="bg-green-600 text-white text-[9px] font-black uppercase px-2 py-0.5 rounded-sm flex items-center gap-1 shadow-sm group-hover:scale-105 transition-transform">
                                    <CheckCircle2 className="w-2.5 h-2.5" /> Book Now
                                </div>
                            ) : (
                                <div className="bg-gray-100 dark:bg-zinc-800 text-gray-400 dark:text-gray-500 text-[9px] font-black uppercase px-2 py-0.5 rounded-sm">
                                    Need {Math.abs(r.points - r.userPotentialPoints).toLocaleString()} pts
                                </div>
                            )}
                            <span className="text-[8px] font-bold text-gray-400 dark:text-gray-500 uppercase tracking-widest">Click for Details</span>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </CardContent>
        </Card>
      )}

      {selectedFlight && (
        <FlightDetailsDialog 
            flight={selectedFlight} 
            onClose={() => setSelectedFlight(null)} 
        />
      )}
    </div>
  );
}
