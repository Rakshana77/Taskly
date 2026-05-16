import { createClient } from '@supabase/supabase-js';

const supabaseUrl = 'https://nsdvzkddnqabxghzkjpa.supabase.co';
const supabaseAnonKey = 'sb_publishable_8u49tZcPF78qDlYzwGcwOA_yVAXXSbV';

export const supabase = createClient(supabaseUrl, supabaseAnonKey);
