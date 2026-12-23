import type { createSupabase } from '$lib/server/supabase';

declare global {
	namespace App {
		interface Locals {
			supabase: ReturnType<typeof createSupabase>;
			userId: string | null;
		}
	}
}

export {};
