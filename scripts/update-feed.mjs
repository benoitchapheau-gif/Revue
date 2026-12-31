import fs from "node:fs/promises";
import path from "node:path";

const [sourcePath, mp3Path, durationArg] = process.argv.slice(2);
if (!sourcePath || !mp3Path) throw new Error("Usage: node scripts/update-feed.mjs <source.txt> <episode.mp3> [duration]");
const owner = "benoitchapheau-gif";
const repository = "Revue";
const base = "https://" + owner + ".github.io/" + repository;
const feedUrl = base + "/feed.xml";
const coverUrl = base + "/podcast-cover.svg";
const releaseBase = "https://github.com/" + owner + "/" + repository + "/releases/download/podcast-latest/";
const dateMatch = path.basename(sourcePath).match(/(20\d{2})-(\d{2})-(\d{2})/);
const date = dateMatch ? dateMatch[0] : new Date().toISOString().slice(0, 10);
const [, year, month, day] = date.match(/(\d{4})-(\d{2})-(\d{2})/);
const pubDate = new Date(Date.UTC(Number(year), Number(month) - 1, Number(day), 7, 0, 0)).toUTCString();
const dateFr = new Intl.DateTimeFormat("fr-FR", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" }).format(new Date(Date.UTC(Number(year), Number(month) - 1, Number(day))));
const title = "Revue de presse — " + dateFr;
const fileName = path.basename(mp3Path);
const audioUrl = releaseBase + encodeURIComponent(fileName);
const size = (await fs.stat(mp3Path)).size;
const duration = Math.max(0, Math.round(Number(durationArg) || 0));
const esc = value => String(value).replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;").replaceAll('"', "&quot;").replaceAll("'", "&apos;");
const item = `  <item>
    <title>${esc(title)}</title>
    <description>${esc("L'Essentiel du monde, la revue de presse mondiale en dialogue entre Camille et Alex. Épisode du " + dateFr + ".")}</description>
    <guid isPermaLink="false">ma-revue-camille-alex-${date}</guid>
    <pubDate>${pubDate}</pubDate>
    <enclosure url="${esc(audioUrl)}" length="${size}" type="audio/mpeg"/>
    <itunes:author>L'Essentiel du monde</itunes:author>
    <itunes:duration>${duration}</itunes:duration>
    <itunes:episodeType>full</itunes:episodeType>
  </item>`;
let xml;
try { xml = await fs.readFile("feed.xml", "utf8"); }
catch {
  xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom" xmlns:itunes="http://www.itunes.com/dtds/podcast-1.0.dtd">
<channel>
  <title>L'Essentiel du monde — Camille &amp; Alex</title>
  <link>${base}/podcast.html</link>
  <description>Une revue de presse mondiale, mise en perspective et racontée à deux voix. Camille présente, Alex questionne. Nouvel épisode chaque jour.</description>
  <language>fr-FR</language>
  <copyright>© L'Essentiel du monde</copyright>
  <managingEditor>contact@github.com (L'Essentiel du monde)</managingEditor>
  <webMaster>contact@github.com (L'Essentiel du monde)</webMaster>
  <lastBuildDate>${new Date().toUTCString()}</lastBuildDate>
  <atom:link href="${feedUrl}" rel="self" type="application/rss+xml"/>
  <itunes:author>L'Essentiel du monde</itunes:author>
  <itunes:summary>L'Essentiel du monde : la revue de presse mondiale en français, avec Camille et Alex. Actualité internationale, économie, société, technologie et géopolitique, avec contexte et nuances.</itunes:summary>
  <itunes:explicit>false</itunes:explicit>
  <itunes:category text="News"/>
  <itunes:image href="${coverUrl}"/>
  <image><url>${coverUrl}</url><title>L'Essentiel du monde — Camille &amp; Alex</title><link>${base}/podcast.html</link></image>
</channel>
</rss>`;
}
const channelEnd = xml.lastIndexOf("</channel>");
if (channelEnd < 0) throw new Error("feed.xml invalide : balise </channel> absente.");
const existing = [...xml.matchAll(/<item>[\s\S]*?<guid[^>]*>([\s\S]*?)<\/guid>[\s\S]*?<\/item>/g)];
let items = existing.map(match => match[0]).filter(old => !old.includes("ma-revue-camille-alex-" + date));
items.unshift(item);
items = items.slice(0, 100);
const channelStart = xml.indexOf("<channel>");
const header = xml.slice(0, channelStart + "<channel>".length);
const channelContent = xml.slice(channelStart + "<channel>".length, channelEnd);
const opening = channelContent.replace(/<lastBuildDate>[\s\S]*?<\/lastBuildDate>/, "<lastBuildDate>" + new Date().toUTCString() + "</lastBuildDate>").replace(/\s*<item>[\s\S]*?<\/item>/g, "").trimEnd();
const finalXml = header + "\n" + opening + "\n" + items.join("\n") + "\n</channel>\n</rss>\n";
await fs.writeFile("feed.xml", finalXml, "utf8");
console.log("Flux RSS mis à jour avec " + items.length + " épisode(s) : " + feedUrl);
