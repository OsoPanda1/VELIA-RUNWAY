import type { Database } from '@/integrations/supabase/types';
import type { ModelLevel } from './models';

export type Opportunity = Database['public']['Tables']['castings']['Row'];
export type Category = 'casting' | 'diseno' | 'desfile';
export const CATEGORIES: { id: Category; label: string }[] = [{ id: 'casting', label: 'Castings' }, { id: 'diseno', label: 'Diseñadores' }, { id: 'desfile', label: 'Desfiles' }];
export function mexicoDate(now = new Date()) {
  return new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Mexico_City', year: 'numeric', month: '2-digit', day: '2-digit' }).format(now);
}
export function isOpen(c: Pick<Opportunity, 'closed' | 'deadline'>, today = mexicoDate()) {
  return !c.closed && (!c.deadline || c.deadline >= today);
}
export function canApply(type: string | undefined, level: ModelLevel | undefined, c: Pick<Opportunity, 'closed' | 'deadline' | 'target_levels'>, today = mexicoDate()) {
  return type === 'model' && !!level && isOpen(c, today) && c.target_levels.includes(level);
}