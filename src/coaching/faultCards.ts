import faults from '../../shared/fault_cards/faults.json';
import strengths from '../../shared/fault_cards/strengths.json';

// The only way app code may read the coaching cards (D45). A test fails if anything else
// imports the JSON, so a draft can't reach a climber by accident. The worker (step 26) must
// apply the same rule.
export type FaultCard = (typeof faults)[number] | (typeof strengths)[number];

type Reviewable = { status: string; reviewed_by: string | null; reviewed_at: string | null };

export const isApproved = (card: Reviewable) =>
  card.status === 'approved' && !!card.reviewed_by && !!card.reviewed_at;

export function usableCards(cards: FaultCard[] = [...faults, ...strengths]) {
  return cards.filter(isApproved);
}
