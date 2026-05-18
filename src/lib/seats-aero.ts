const SEATS_AERO_API_KEY = process.env.SEATS_AERO_API_KEY;
const BASE_URL = "https://api.seats.aero/v1";

export interface SearchParams {
  origin: string;
  destination: string;
  startDate?: string;
  endDate?: string;
  cabin?: "economy" | "premium_economy" | "business" | "first";
}

export async function searchAvailability(params: SearchParams) {
  if (!SEATS_AERO_API_KEY) {
    throw new Error("SEATS_AERO_API_KEY is not set");
  }

  const searchParams = new URLSearchParams({
    origin: params.origin,
    destination: params.destination,
  });

  if (params.startDate) searchParams.append("start_date", params.startDate);
  if (params.endDate) searchParams.append("end_date", params.endDate);
  if (params.cabin) searchParams.append("cabin", params.cabin);

  const response = await fetch(`${BASE_URL}/search?${searchParams.toString()}`, {
    headers: {
      "Partner-Api-Key": SEATS_AERO_API_KEY as string,
      "Accept": "application/json",
    },
    next: { revalidate: 3600 }, // Cache for 1 hour
  });

  if (!response.ok) {
    const error = await response.text();
    throw new Error(`Seats.aero API error: ${response.status} ${error}`);
  }

  return await response.json();
}

export async function getCachedAvailability(origin: string, destination: string) {
    // Some endpoints use /cached
  const response = await fetch(`${BASE_URL}/cached?origin=${origin}&destination=${destination}`, {
    headers: {
      "Partner-Api-Key": SEATS_AERO_API_KEY as string,
      "Accept": "application/json",
    },
  });
    return await response.json();
}
