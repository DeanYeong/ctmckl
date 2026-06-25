import type { RoleSuggestion } from "./types";

interface MinimalMember {
  id: string;
  name: string;
  is_active: boolean;
}

interface MinimalRole {
  id: string;
  name: string;
}

interface HistoryRow {
  member_id: string | null;
  role_id: string;
  meeting_date: string; // ISO date, from the related meeting
}

interface SuggestInput {
  members: MinimalMember[];
  roles: MinimalRole[];
  history: HistoryRow[];
  unavailableMemberIds?: string[];
}

/**
 * Suggests one member per role for an upcoming meeting, based on rotation
 * fairness: members who have never done a role are suggested first, then
 * whoever did it longest ago. Avoids suggesting the same member twice in
 * the same meeting unless the club doesn't have enough active members.
 */
export function suggestAssignments({
  members,
  roles,
  history,
  unavailableMemberIds = [],
}: SuggestInput): RoleSuggestion[] {
  const eligible = members.filter(
    (m) => m.is_active && !unavailableMemberIds.includes(m.id)
  );

  const lastDoneByKey = new Map<string, string>();
  for (const row of history) {
    if (!row.member_id) continue;
    const key = `${row.member_id}::${row.role_id}`;
    const existing = lastDoneByKey.get(key);
    if (!existing || row.meeting_date > existing) {
      lastDoneByKey.set(key, row.meeting_date);
    }
  }

  const usedThisMeeting = new Set<string>();
  const suggestions: RoleSuggestion[] = [];

  const sortedRoles = [...roles];

  for (const role of sortedRoles) {
    const ranked = eligible
      .map((member) => ({
        member,
        last: lastDoneByKey.get(`${member.id}::${role.id}`),
      }))
      .sort((a, b) => {
        if (!a.last && b.last) return -1;
        if (a.last && !b.last) return 1;
        if (!a.last && !b.last) return a.member.name.localeCompare(b.member.name);
        if (a.last! < b.last!) return -1;
        if (a.last! > b.last!) return 1;
        return 0;
      });

    const fresh = ranked.find((r) => !usedThisMeeting.has(r.member.id));
    const pick = fresh ?? ranked[0];

    if (pick) {
      usedThisMeeting.add(pick.member.id);
      suggestions.push({
        role_id: role.id,
        role_name: role.name,
        suggested_member_id: pick.member.id,
        suggested_member_name: pick.member.name,
        reason: pick.last
          ? `Last did this role on ${pick.last}`
          : "Has never done this role",
      });
    } else {
      suggestions.push({
        role_id: role.id,
        role_name: role.name,
        suggested_member_id: null,
        suggested_member_name: null,
        reason: "No available members",
      });
    }
  }

  return suggestions;
}
