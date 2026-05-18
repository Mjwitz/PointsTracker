"use server";

import { auth } from "@/auth";
import { getUserPointBalances, getProgramTransferRules } from "@/lib/actions/catalog";
import { prisma } from "@/lib/prisma";
import { revalidatePath } from "next/cache";
import { getConfig } from "@/lib/actions/config";

const SEATS_AERO_API_KEY_ENV = process.env.SEATS_AERO_API_KEY;
const BASE_URL = "https://seats.aero/partnerapi";

export interface FlightSearchParams {
  origin: string;
  destination: string;
  startDate?: string;
  endDate?: string;
  cabins?: string[]; // e.g. ["economy", "business"]
}

export async function searchFlights(params: FlightSearchParams) {
  const session = await auth();
  const userId = session?.user?.id || "default-user";

  const dbApiKey = await getConfig("SEATS_AERO_API_KEY");
  const activeApiKey = dbApiKey || SEATS_AERO_API_KEY_ENV;

  if (!activeApiKey) {
    throw new Error("Seats.aero API key is not configured.");
  }

  // 1. Fetch availability from Seats.aero
  const searchUrl = new URL(`${BASE_URL}/search`);
  searchUrl.searchParams.append("origin_airport", params.origin);
  searchUrl.searchParams.append("destination_airport", params.destination);
  
  // If only one cabin is selected, we can pass it to the API to reduce data
  if (params.cabins && params.cabins.length === 1) {
    searchUrl.searchParams.append("cabin", params.cabins[0]);
  }

  try {
    const response = await fetch(searchUrl.toString(), {
      headers: {
        "Partner-Authorization": activeApiKey,
        "Accept": "application/json",
      },
      next: { revalidate: 300 }, // Cache results for 5 minutes
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error("Seats.aero API Error:", errorText);
      throw new Error(`Seats.aero API error: ${response.status}`);
    }

    const data = await response.json();
    let flightResults = data.data || [];

    // Filter by Date Range if provided
    if (params.startDate || params.endDate) {
      flightResults = flightResults.filter((f: any) => {
        const flightDate = new Date(f.Date);
        if (params.startDate && flightDate < new Date(params.startDate)) return false;
        if (params.endDate && flightDate > new Date(params.endDate)) return false;
        return true;
      });
    }

    // 2. Fetch user points and transfer rules for comparison
    const userBalances = await getUserPointBalances(userId);
    const transferRules = await getProgramTransferRules();

    // Mapping for Seats.aero source names to our database partner names
    const programAliasMap: Record<string, string[]> = {
        "flyingblue": ["Air France-KLM Flying Blue"],
        "aeroplan": ["Air Canada Aeroplan"],
        "united": ["United Airlines MileagePlus"],
        "american": ["American Airlines AAdvantage"],
        "delta": ["Delta SkyMiles"],
        "alaska": ["Alaska Airlines Mileage Plan"],
        "jetblue": ["JetBlue TrueBlue"],
        "virginatlantic": ["Virgin Atlantic Flying Club"],
        "avios": ["British Airways Executive Club", "Iberia Plus", "Aer Lingus", "Qatar Airways Privilege Club"],
        "lifemiles": ["Avianca LifeMiles"],
        "krisflyer": ["Singapore Airlines KrisFlyer"],
        "milesandsmiles": ["Turkish Airlines Miles&Smiles"],
        "asiamiles": ["Cathay Pacific Asia Miles"],
        "etihad": ["Etihad Guest"],
        "emirates": ["Emirates Skywards"],
        "qantas": ["Qantas Frequent Flyer"],
        "ana": ["ANA Mileage Club"],
        "mileagebank": ["Japan Airlines Mileage Bank"],
        "aeromexico": ["Aeromexico Club Premier"],
        "rapidrewards": ["Southwest Airlines Rapid Rewards"],
        "finnair": ["Finnair Plus"],
        "tap": ["TAP Air Portugal"],
        "hawaiian": ["Hawaiian Airlines Miles"],
        "smiles": ["GOL Smiles"],
        "hyatt": ["World of Hyatt"],
        "marriott": ["Marriott Bonvoy"],
        "hilton": ["Hilton Honors"],
        "choice": ["Choice Privileges"],
        "wyndham": ["Wyndham Rewards"],
        "ihg": ["IHG One Rewards"],
        "accor": ["Accor Live Limitless"]
    };

    // 3. Map results and check affordability
    const results = flightResults.flatMap((flight: any) => {
      // Find rules for the program this flight is bookable through
      const source = flight.Source.toLowerCase(); 
      const aliases = programAliasMap[source] || [source];
      
      const parsePoints = (val: any) => {
        if (val === undefined || val === null) return 0;
        const n = typeof val === 'string' ? parseInt(val.replace(/,/g, ''), 10) : Number(val);
        return isNaN(n) ? 0 : n;
      };

      const cabinOptions = [
        { 
          id: "economy",
          name: "Economy", 
          points: parsePoints(flight.YMileageCost), 
          available: flight.YAvailable === true,
          airline: flight.YAirlines,
          direct: flight.YDirect === true,
          tax: parsePoints(flight.YTotalTaxes) / 100
        },
        { 
          id: "premium",
          name: "Premium Economy", 
          points: parsePoints(flight.WMileageCost), 
          available: flight.WAvailable === true,
          airline: flight.WAirlines,
          direct: flight.WDirect === true,
          tax: parsePoints(flight.WTotalTaxes) / 100
        },
        { 
          id: "business",
          name: "Business", 
          points: parsePoints(flight.JMileageCost), 
          available: flight.JAvailable === true,
          airline: flight.JAirlines,
          direct: flight.JDirect === true,
          tax: parsePoints(flight.JTotalTaxes) / 100
        },
        { 
          id: "first",
          name: "First", 
          points: parsePoints(flight.FMileageCost), 
          available: flight.FAvailable === true,
          airline: flight.FAirlines,
          direct: flight.FDirect === true,
          tax: parsePoints(flight.FTotalTaxes) / 100
        },
      ].filter(c => c.available && c.points > 0);

      // Filter based on user's cabin selection if provided
      const filteredCabins = params.cabins && params.cabins.length > 0 
        ? cabinOptions.filter(c => params.cabins?.includes(c.id))
        : cabinOptions;

      // Map each available (and filtered) cabin as a separate result row
      return filteredCabins.map(cabin => {
        const potentialPoints = transferRules
          .filter(rule => 
            aliases.some(alias => rule.transferPartner.name.toLowerCase().includes(alias.toLowerCase())) ||
            aliases.some(alias => alias.toLowerCase().includes(rule.transferPartner.name.toLowerCase()))
          )
          .reduce((sum, rule) => {
            const balance = userBalances.find(ub => ub.rewardProgramId === rule.rewardProgramId)?.balance || 0;
            return sum + (balance * rule.ratio);
          }, 0);

        const canAfford = potentialPoints >= cabin.points && cabin.points > 0;

        return {
          id: `${flight.ID}-${cabin.id}`,
          origin: flight.Route?.OriginAirport || "UNK",
          destination: flight.Route?.DestinationAirport || "UNK",
          date: flight.Date,
          airline: cabin.airline,
          source: flight.Source,
          direct: cabin.direct,
          cabin: cabin.name,
          points: cabin.points,
          tax: cabin.tax,
          canAfford,
          userPotentialPoints: Math.floor(potentialPoints)
        };
      });
    });

    // 4. Fetch trip details for top results to get flight numbers (limit to top 40 unique IDs for performance)
    const uniqueIds = Array.from(new Set(results.map((r: any) => r.id.split('-')[0]))).slice(0, 40);
    const tripDetailsMap: Record<string, any[]> = {};

    await Promise.all(uniqueIds.map(async (id: any) => {
        try {
            const tripResp = await fetch(`${BASE_URL}/trips/${id}`, {
                headers: { 
                    "Partner-Authorization": activeApiKey!,
                    "Accept": "application/json" 
                },
                next: { revalidate: 3600 } // Cache trips for 1 hour
            });
            if (tripResp.ok) {
                const tripData = await tripResp.json();
                tripDetailsMap[id] = tripData.data || [];
            }
        } catch (e) {
            console.error(`Failed to fetch trips for ${id}:`, e);
        }
    }));

    const getBookingUrl = (source: string, origin: string, dest: string, date: string) => {
      const d = new Date(date).toISOString().split('T')[0];
      switch (source.toLowerCase()) {
        case "united": return `https://www.united.com/en/us/fsr/chooseFlights?f=${origin}&t=${dest}&d=${d}&tt=1&at=1&sc=7&px=1&taxls=1&idx=1`;
        case "aeroplan": return `https://www.aircanada.com/en-ca/search?d1=${d}&o1=${origin}&destination1=${dest}`;
        case "american": return `https://www.aa.com/booking/find-flights?tripType=oneWay&originAirport=${origin}&destinationAirport=${dest}&departureDate=${d}&passengers=1&bookingClass=award`;
        case "alaska": return `https://www.alaskaair.com/booking/search?type=one-way&fromCity=${origin}&toAirport=${dest}&departureDate=${d}&isAward=true`;
        case "delta": return `https://www.delta.com/flight-search/search-results?type=oneWay&origin=${origin}&destination=${dest}&date=${d}&passengers=1&fareFamily=BE`;
        case "jetblue": return `https://www.jetblue.com/booking/flights?origin=${origin}&destination=${dest}&departure=${d}&isAward=true`;
        case "virginatlantic": return `https://www.virginatlantic.com/booking/search-results?origin=${origin}&destination=${dest}&date=${d}&tripType=oneWay&passengers=1&bookingClass=award`;
        case "flyingblue": return `https://www.flyingblue.com/en/earn-and-spend/flights/reward-tickets`;
        case "lifeblue": return `https://www.flyingblue.com/en/earn-and-spend/flights/reward-tickets`;
        default: return null;
      }
    };

    const finalResults = results.map((r: any) => {
        const flightId = r.id.split('-')[0];
        const rawFlight = flightResults.find((f: any) => f.ID === flightId);
        
        const trips = tripDetailsMap[flightId] || [];
        // Find the best trip for this cabin (e.g. lowest taxes or fewest stops)
        const cabinTrips = trips.filter(t => t.Cabin.toLowerCase() === r.cabin.toLowerCase());
        const bestTrip = cabinTrips.sort((a, b) => (a.Stops - b.Stops) || (a.TotalTaxes - b.TotalTaxes))[0];

        return {
            ...r,
            flightNumber: bestTrip?.FlightNumbers || r.airline || "Multiple",
            distance: rawFlight?.Route?.Distance || 0,
            bookingUrl: getBookingUrl(r.source, r.origin, r.destination, r.date),
            segments: bestTrip?.AvailabilitySegments || []
        };
    });

    return finalResults.sort((a: any, b: any) => new Date(a.date).getTime() - new Date(b.date).getTime() || a.points - b.points);
  } catch (error: any) {
    console.error("Search Action Error:", error);
    throw new Error(error.message || "Failed to search flights");
  }
}

// Saved Searches
export async function saveSearch(data: {
  origin: string;
  destination: string;
  startDate?: string;
  endDate?: string;
  cabins?: string[];
}) {
  const session = await auth();
  const userId = session?.user?.id || "default-user";

  const saved = await prisma.savedSearch.create({
    data: {
      userId,
      origin: data.origin.toUpperCase(),
      destination: data.destination.toUpperCase(),
      startDate: data.startDate,
      endDate: data.endDate,
      cabins: data.cabins || [],
    },
  });

  revalidatePath("/flights");
  return saved;
}

export async function getSavedSearches() {
  const session = await auth();
  const userId = session?.user?.id || "default-user";

  return await prisma.savedSearch.findMany({
    where: { userId },
    orderBy: { createdAt: "desc" },
  });
}

export async function deleteSavedSearch(id: string) {
  await prisma.savedSearch.delete({
    where: { id },
  });
  revalidatePath("/flights");
}
