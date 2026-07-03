export interface TorrentResult {
  infoHash: string;
  name: string;
  sizeBytes: number;
  seeders: number;
  leechers: number;
  numFiles?: number;
  source: string;
  magnet: string;
  added?: number;
}

export interface Source {
  id: string;
  label: string;
  group: string;
  homepage: string;
}

export interface SourceGroup {
  group: string;
  sources: Source[];
}