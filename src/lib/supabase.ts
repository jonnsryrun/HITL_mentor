/// <reference types="vite/client" />
import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || 'https://xslldyhouksjpcgdurtj.supabase.co';
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY || 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InhzbGxkeWhvdWtzanBjZ2R1cnRqIiwicm9sZSI6ImFub24iLCJpYXQiOjE3Nzc0NDc0NDcsImV4cCI6MjA5MzAyMzQ0N30.GCFjUV8dhZw6_ZrtNyQr2JI6uD1iClZm4OpfBDgM2AU';

export const supabase = createClient(supabaseUrl, supabaseAnonKey);
