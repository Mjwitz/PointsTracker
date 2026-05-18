import { getPointsNews } from "@/lib/actions/news";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Newspaper, ExternalLink, Calendar } from "lucide-react";
import { cn } from "@/lib/utils";

export async function NewsFeed() {
  const news = await getPointsNews();

  if (news.length === 0) {
    return null;
  }

  return (
    <Card className="col-span-full shadow-sm border-gray-100 dark:border-zinc-800 overflow-hidden">
      <CardHeader className="bg-gray-50/50 dark:bg-zinc-900/20 border-b border-gray-100 dark:border-zinc-800 pb-4">
        <div className="flex items-center gap-3">
            <div className="bg-blue-600 p-2 rounded-xl text-white">
                <Newspaper className="w-5 h-5" />
            </div>
            <div>
                <CardTitle className="text-xl">Points & Miles Intelligence</CardTitle>
                <CardDescription className="dark:text-gray-400">Latest industry news, welcome offers, and transfer bonuses.</CardDescription>
            </div>
        </div>
      </CardHeader>
      <CardContent className="p-0">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 divide-y md:divide-y-0 md:divide-x divide-gray-50 dark:divide-zinc-800">
          {news.map((item: any, idx) => (
            <a 
                key={idx} 
                href={item.link} 
                target="_blank" 
                rel="noopener noreferrer"
                className="p-6 group hover:bg-blue-50/30 dark:hover:bg-blue-900/10 transition-all flex flex-col h-full"
            >
              <div className="flex justify-between items-start mb-3">
                <Badge variant="outline" className="text-[9px] font-black uppercase tracking-widest border-blue-100 dark:border-blue-900/50 text-blue-600 dark:text-blue-400 bg-blue-50/50 dark:bg-blue-900/10 px-2 py-0.5">
                    {item.source}
                </Badge>
                <ExternalLink className="w-3 h-3 text-gray-300 dark:text-zinc-700 group-hover:text-blue-400 transition-colors" />
              </div>
              
              <h3 className="font-black text-gray-800 dark:text-gray-100 text-sm leading-tight line-clamp-3 mb-auto group-hover:text-blue-700 dark:group-hover:text-blue-400 transition-colors">
                {item.title}
              </h3>
              
              <div className="mt-4 flex items-center gap-2 text-[10px] font-bold text-gray-400 dark:text-zinc-500 uppercase tracking-tighter">
                <Calendar className="w-3 h-3" />
                {new Date(item.pubDate).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}
              </div>
            </a>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}
