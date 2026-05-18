"use server";

import Parser from "rss-parser";

const parser = new Parser();

const FEEDS = [
  { name: "Frequent Miler", url: "https://frequentmiler.com/feed/" },
  { name: "One Mile at a Time", url: "https://onemileatatime.com/feed/" },
  { name: "Doctor of Credit", url: "https://www.doctorofcredit.com/category/credit-cards/feed/" },
  { name: "View from the Wing", url: "https://viewfromthewing.com/feed/" }
];

export async function getPointsNews() {
  try {
    const feedResults = await Promise.all(
      FEEDS.map(async (feed) => {
        try {
          const res = await parser.parseURL(feed.url);
          return res.items.map(item => ({
            ...item,
            source: feed.name,
            pubDate: item.pubDate ? new Date(item.pubDate).toISOString() : new Date().toISOString()
          }));
        } catch (e) {
          console.error(`Failed to fetch feed ${feed.name}:`, e);
          return [];
        }
      })
    );

    // Flatten and sort by date
    const allItems = feedResults.flat().sort((a, b) => 
      new Date(b.pubDate).getTime() - new Date(a.pubDate).getTime()
    );

    // Return top 10
    return allItems.slice(0, 10);
  } catch (error) {
    console.error("Error in getPointsNews:", error);
    return [];
  }
}
