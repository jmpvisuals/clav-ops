export interface Segment {
  id: string;
  text: string;
  category: string;
  size: 'Small' | 'Medium' | 'Large' | 'Mega';
  collab: boolean;
  source: string;
  origin: string;
  status: 'YES' | 'MAYBE' | 'NO' | 'Unset';
  scheduled_date: string | null;
  priority_notes: string;
  team_notes: string;
  done: boolean;
  swerve: boolean;
  display_order: number;
  created_at: string;
}

export interface Category {
  id: string;
  name: string;
}

export type StatusFilter = 'all' | 'YES' | 'MAYBE' | 'NO' | 'Unset' | 'swerve' | 'collab' | 'solo';
export type SizeFilter = 'all' | 'Small' | 'Medium' | 'Large' | 'Mega';
export type SortOption = 'default' | 'status' | 'size_asc' | 'size_desc' | 'date_asc' | 'collabs';
