import { createClient } from '@supabase/supabase-js';
import * as fs from 'fs';
import * as path from 'path';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;

if (!supabaseUrl || !supabaseKey) {
  console.error('Missing NEXT_PUBLIC_SUPABASE_URL or NEXT_PUBLIC_SUPABASE_ANON_KEY in environment');
  console.error('Run: source .env.local  (or export them manually)');
  process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseKey);

interface RawIdea {
  id: number;
  text: string;
  size: string;
  collab: boolean;
  swerve: boolean;
  done: boolean;
  status: string;
  origin?: string;
  scheduledDate?: string;
  priorityNotes?: string;
  teamNotes?: string;
  category?: string;
}

function extractIdeasFromHTML(filePath: string): RawIdea[] {
  const html = fs.readFileSync(filePath, 'utf-8');
  const match = html.match(/let\s+ideas\s*=\s*(\[[\s\S]*?\]);/);
  if (!match) {
    throw new Error('Could not find ideas array in HTML file');
  }
  return JSON.parse(match[1]);
}

function mapToSegment(idea: RawIdea, index: number) {
  const statusMap: Record<string, string> = {
    yes: 'YES',
    maybe: 'MAYBE',
    no: 'NO',
    unset: 'Unset',
    '': 'Unset',
  };

  const sizeMap: Record<string, string> = {
    small: 'Small',
    medium: 'Medium',
    large: 'Large',
    mega: 'Mega',
  };

  return {
    text: idea.text,
    category: idea.category || 'Other',
    size: sizeMap[idea.size?.toLowerCase()] || 'Small',
    collab: idea.collab || false,
    source: idea.swerve ? '*Swerve' : 'Original',
    origin: idea.origin || '',
    status: statusMap[idea.status?.toLowerCase()] || 'Unset',
    scheduled_date: idea.scheduledDate || null,
    priority_notes: idea.priorityNotes || '',
    team_notes: idea.teamNotes || '',
    done: idea.done || false,
    swerve: idea.swerve || false,
    display_order: index,
  };
}

async function seed() {
  console.log('🌱 Starting seed...');

  // Find HTML file
  const htmlPath = process.argv[2] || path.resolve(__dirname, '../../Downloads/clav_ops_final.html');

  if (!fs.existsSync(htmlPath)) {
    // Try common locations
    const candidates = [
      path.resolve(__dirname, '../clav_ops_final.html'),
      path.resolve(process.env.HOME || '', 'Downloads/clav_ops_final.html'),
    ];
    const found = candidates.find((p) => fs.existsSync(p));
    if (!found) {
      console.error(`HTML file not found. Pass it as an argument: npx ts-node scripts/seed.ts /path/to/file.html`);
      process.exit(1);
    }
    console.log(`Found HTML at: ${found}`);
    const ideas = extractIdeasFromHTML(found);
    await insertData(ideas);
  } else {
    console.log(`Using HTML at: ${htmlPath}`);
    const ideas = extractIdeasFromHTML(htmlPath);
    await insertData(ideas);
  }
}

async function insertData(ideas: RawIdea[]) {
  const segments = ideas.map((idea, i) => mapToSegment(idea, i));
  console.log(`📦 Parsed ${segments.length} segments`);

  // Insert in batches of 50
  for (let i = 0; i < segments.length; i += 50) {
    const batch = segments.slice(i, i + 50);
    const { error } = await supabase.from('segments').insert(batch);
    if (error) {
      console.error(`Error inserting batch ${i / 50 + 1}:`, error.message);
    } else {
      console.log(`✅ Inserted batch ${i / 50 + 1} (${batch.length} records)`);
    }
  }

  console.log('🎉 Seed complete!');
}

seed().catch(console.error);
