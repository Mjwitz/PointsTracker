"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Plane, ArrowRight, ExternalLink, Info, CheckCircle2, ShieldCheck, MapPin } from "lucide-react";
import { cn } from "@/lib/utils";

interface FlightDetailsDialogProps {
  flight: any;
  onClose: () => void;
}

export function FlightDetailsDialog({ flight, onClose }: FlightDetailsDialogProps) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 text-left">
      <div className="bg-white dark:bg-zinc-950 rounded-3xl shadow-2xl max-w-lg w-full overflow-hidden animate-in fade-in zoom-in duration-200 border dark:border-zinc-800">
        {/* Header/Banner */}
        <div className={cn(
            "p-8 text-white relative",
            flight.cabin === "Business" ? "bg-gradient-to-br from-purple-600 to-indigo-700" :
            flight.cabin === "First" ? "bg-gradient-to-br from-orange-500 to-red-600" :
            "bg-gradient-to-br from-blue-600 to-blue-800"
        )}>
          <div className="flex justify-between items-start">
            <div>
                <Badge className="bg-white/20 text-white border-none mb-4 font-black uppercase tracking-widest text-[10px]">
                    {flight.cabin} Reward
                </Badge>
                <div className="flex items-center gap-4">
                    <div className="text-4xl font-black">{flight.origin}</div>
                    <ArrowRight className="w-6 h-6 opacity-50" />
                    <div className="text-4xl font-black">{flight.destination}</div>
                </div>
                <p className="text-sm font-bold opacity-80 mt-2 flex items-center gap-2">
                    <Plane className="w-4 h-4" /> {flight.airline || "Unknown Airline"}
                </p>
            </div>
            <button onClick={onClose} className="p-2 hover:bg-white/10 rounded-full transition-colors">
                <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
            </button>
          </div>
        </div>

        <div className="p-8 space-y-8">
            {/* Flight Summary */}
            <div className="grid grid-cols-2 gap-8">
                <div className="space-y-1">
                    <p className="text-[10px] font-black text-gray-400 dark:text-gray-500 uppercase tracking-widest">Departure Date</p>
                    <p className="text-lg font-bold text-gray-900 dark:text-gray-100">{new Date(flight.date).toLocaleDateString(undefined, { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' })}</p>
                </div>
                <div className="space-y-1 text-right">
                    <p className="text-[10px] font-black text-gray-400 dark:text-gray-500 uppercase tracking-widest">Route Info</p>
                    <p className="text-lg font-bold text-gray-900 dark:text-gray-100">{flight.distance.toLocaleString()} Miles {flight.direct ? "• Non-stop" : `• ${flight.segments.length - 1} Stop${flight.segments.length > 2 ? 's' : ''}`}</p>
                </div>
            </div>

            {/* Segments Section */}
            {flight.segments && flight.segments.length > 0 && (
                <div className="space-y-4">
                    <h4 className="text-[10px] font-black text-gray-400 dark:text-gray-500 uppercase tracking-widest">Flight Legs</h4>
                    <div className="space-y-3">
                        {flight.segments.map((seg: any, idx: number) => (
                            <div key={idx} className="relative pl-6 pb-2 border-l-2 border-blue-100 dark:border-blue-900 last:border-0 last:pb-0">
                                <div className="absolute -left-[9px] top-0 w-4 h-4 rounded-full bg-blue-100 dark:bg-blue-900/30 border-2 border-white dark:border-zinc-950 flex items-center justify-center">
                                    <div className="w-1.5 h-1.5 rounded-full bg-blue-600 dark:bg-blue-400" />
                                </div>
                                <div className="flex justify-between items-start">
                                    <div>
                                        <div className="flex items-center gap-2">
                                            <span className="text-sm font-black text-gray-900 dark:text-gray-100">{seg.OriginAirport} → {seg.DestinationAirport}</span>
                                            <Badge variant="outline" className="text-[9px] py-0 h-4 border-blue-100 dark:border-blue-900 text-blue-600 dark:text-blue-400 font-bold uppercase tracking-tight">{seg.FlightNumber}</Badge>
                                        </div>
                                        <p className="text-[10px] text-gray-500 dark:text-gray-400 font-bold mt-0.5">{seg.AircraftName || "Aircraft info N/A"}</p>
                                    </div>
                                    <div className="text-right">
                                        <p className="text-[10px] font-black text-gray-900 dark:text-gray-100">
                                            {new Date(seg.DepartsAt).toLocaleTimeString(undefined, { hour: 'numeric', minute: '2-digit', hour12: true })}
                                        </p>
                                        <p className="text-[9px] text-gray-400 dark:text-gray-500 font-bold uppercase">Departure</p>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            )}

            {/* Pricing Section */}
            <div className="bg-gray-50 dark:bg-zinc-900/50 rounded-2xl p-6 border border-gray-100 dark:border-zinc-800 flex items-center justify-between">
                <div className="space-y-1">
                    <p className="text-[10px] font-black text-gray-400 dark:text-gray-500 uppercase tracking-widest">Points Required</p>
                    <div className="flex items-baseline gap-1">
                        <span className="text-3xl font-black text-blue-700 dark:text-blue-400">{flight.points.toLocaleString()}</span>
                        <span className="text-sm font-bold text-blue-400 dark:text-blue-500">pts</span>
                    </div>
                    <p className="text-xs font-bold text-gray-500 dark:text-gray-400">+ ${flight.tax.toFixed(2)} Estimated Taxes/Fees</p>
                </div>
                <div className="text-right">
                    <Badge variant="secondary" className="bg-blue-100 dark:bg-blue-900/40 text-blue-700 dark:text-blue-400 font-black uppercase text-[10px] px-3 py-1 mb-2">
                        {flight.source}
                    </Badge>
                    {flight.canAfford ? (
                        <div className="text-green-600 dark:text-green-400 flex items-center gap-1 font-black text-sm uppercase italic">
                            <CheckCircle2 className="w-4 h-4" /> You're Covered
                        </div>
                    ) : (
                        <div className="text-orange-500 dark:text-orange-400 font-black text-sm uppercase italic">
                            Short {Math.abs(flight.points - flight.userPotentialPoints).toLocaleString()} pts
                        </div>
                    )}
                </div>
            </div>

            {/* Booking Actions */}
            <div className="space-y-4">
                <p className="text-xs text-gray-400 dark:text-gray-500 font-medium leading-relaxed">
                    <Info className="w-3.5 h-3.5 inline mr-1 text-gray-300 dark:text-gray-600" /> 
                    Award availability can change instantly. We recommend verifying the seat on the program's official site before transferring any points.
                </p>
                
                <div className="grid grid-cols-2 gap-3 pt-2">
                    <Button variant="outline" onClick={onClose} className="h-12 rounded-xl font-bold">
                        Back to Search
                    </Button>
                    {flight.bookingUrl ? (
                        <a href={flight.bookingUrl} target="_blank" rel="noopener noreferrer" className="block w-full">
                            <Button className="w-full h-12 rounded-xl bg-blue-600 hover:bg-blue-700 font-black flex items-center gap-2 shadow-lg shadow-blue-100">
                                Book on {flight.source} <ExternalLink className="w-4 h-4" />
                            </Button>
                        </a>
                    ) : (
                        <Button disabled className="h-12 rounded-xl font-bold opacity-50">
                            Booking Link N/A
                        </Button>
                    )}
                </div>
            </div>
        </div>

        {/* Footer */}
        <div className="px-8 py-4 bg-gray-50 border-t border-gray-100 flex items-center gap-4">
            <div className="flex items-center gap-1.5 text-[10px] font-black text-gray-400 uppercase">
                <ShieldCheck className="w-3.5 h-3.5 text-green-500" /> Verified Data
            </div>
            <div className="flex items-center gap-1.5 text-[10px] font-black text-gray-400 uppercase">
                <MapPin className="w-3.5 h-3.5 text-blue-500" /> {flight.origin} → {flight.destination}
            </div>
        </div>
      </div>
    </div>
  );
}
