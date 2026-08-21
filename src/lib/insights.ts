import {
  computeStreak,
  sessionSetCount,
  sessionVolume,
  sessionsThisWeek,
  type WorkoutSession,
} from "@/lib/fitforge-store";
import { EXERCISES_BY_ID, MUSCLE_GROUPS, type MuscleGroup } from "@/lib/exercise-library";

export type Insight = {
  id: string;
  title: string;
  body: string;
  tone: "good" | "warn" | "info";
};

const WEEK_MS = 7 * 86400000;

/** Completed sets per muscle group over the given sessions. */
export function setsByGroup(sessions: WorkoutSession[]): Record<MuscleGroup, number> {
  const counts = Object.fromEntries(MUSCLE_GROUPS.map((group) => [group, 0])) as Record<
    MuscleGroup,
    number
  >;

  for (const session of sessions) {
    for (const exercise of session.exercises) {
      if (!exercise.definitionId) continue;
      const definition = EXERCISES_BY_ID.get(exercise.definitionId);
      if (!definition) continue;
      counts[definition.group] += exercise.sets.filter((set) => set.completed).length;
    }
  }

  return counts;
}

/**
 * Derive coaching notes from the actual log. Everything here is computed from
 * history — there is no model call behind it.
 */
export function buildInsights(history: WorkoutSession[]): Insight[] {
  if (history.length === 0) {
    return [
      {
        id: "empty",
        title: "Nothing to read yet",
        body: "Finish a workout or two and Max will start pointing out patterns — which muscle groups you favour, how your volume is trending, and when you are due for a session.",
        tone: "info",
      },
    ];
  }

  const insights: Insight[] = [];
  const now = Date.now();

  const thisWeek = history.filter((session) => session.startedAt >= now - WEEK_MS);
  const lastWeek = history.filter(
    (session) => session.startedAt >= now - 2 * WEEK_MS && session.startedAt < now - WEEK_MS,
  );

  // Volume trend, week over week.
  const thisVolume = thisWeek.reduce((total, session) => total + sessionVolume(session), 0);
  const lastVolume = lastWeek.reduce((total, session) => total + sessionVolume(session), 0);

  if (lastVolume > 0 && thisVolume > 0) {
    const change = Math.round(((thisVolume - lastVolume) / lastVolume) * 100);
    if (change >= 10) {
      insights.push({
        id: "volume-up",
        title: `Volume up ${change}% this week`,
        body: "That is a real jump. Keep an eye on sleep and joint soreness — big weekly increases are where niggles usually start.",
        tone: change > 40 ? "warn" : "good",
      });
    } else if (change <= -10) {
      insights.push({
        id: "volume-down",
        title: `Volume down ${Math.abs(change)}% this week`,
        body: "A lighter week is fine if it is deliberate. If it is not, the easiest fix is adding one set to your main lift rather than a whole extra session.",
        tone: "info",
      });
    } else {
      insights.push({
        id: "volume-steady",
        title: "Volume is holding steady",
        body: "Week-over-week tonnage is within 10%. Consistent is exactly what you want between overload pushes.",
        tone: "good",
      });
    }
  }

  // Neglected muscle groups over the last month.
  const recent = history.filter((session) => session.startedAt >= now - 4 * WEEK_MS);
  const groups = setsByGroup(recent);
  const trained = MUSCLE_GROUPS.filter((group) => groups[group] > 0);
  const neglected = MUSCLE_GROUPS.filter(
    (group) => groups[group] === 0 && group !== "cardio",
  );

  if (trained.length >= 2 && neglected.length > 0) {
    insights.push({
      id: "neglected",
      title: `No ${neglected.slice(0, 2).join(" or ")} work in a month`,
      body: `You have logged sets for ${trained.join(", ")} but nothing for ${neglected.join(", ")}. Even two sets a week keeps those from falling behind.`,
      tone: "warn",
    });
  }

  const busiest = [...MUSCLE_GROUPS].sort((a, b) => groups[b] - groups[a])[0];
  if (groups[busiest] > 0) {
    insights.push({
      id: "focus",
      title: `${busiest[0].toUpperCase()}${busiest.slice(1)} is your focus`,
      body: `${groups[busiest]} sets in the last four weeks — more than any other group. Worth checking that matches what you are actually training for.`,
      tone: "info",
    });
  }

  // Streak and cadence.
  const streak = computeStreak(history);
  if (streak >= 3) {
    insights.push({
      id: "streak",
      title: `${streak}-day streak`,
      body: "Consistency is doing more for you right now than any programme tweak would. Protect it.",
      tone: "good",
    });
  }

  const last = history[0];
  const daysSince = Math.floor((now - last.startedAt) / 86400000);
  if (daysSince >= 4) {
    insights.push({
      id: "gap",
      title: `${daysSince} days since your last session`,
      body: `Your last workout was ${last.name}. Repeating it is the lowest-friction way back in — the targets are already filled out.`,
      tone: "warn",
    });
  }

  // Average session density.
  const avgSets = Math.round(
    history.reduce((total, session) => total + sessionSetCount(session), 0) / history.length,
  );
  insights.push({
    id: "density",
    title: `About ${avgSets} sets per session`,
    body:
      avgSets < 10
        ? "On the short side. If sessions feel easy, add a set to your first two exercises before adding a whole new movement."
        : avgSets > 25
          ? "That is a lot of work per session. If progress has stalled, cutting the tail end of your workouts often helps more than adding to it."
          : "That sits in a productive range for most lifters.",
    tone: "info",
  });

  const perWeek = sessionsThisWeek(history);
  if (perWeek >= 5) {
    insights.push({
      id: "frequency",
      title: `${perWeek} sessions this week`,
      body: "High frequency works, but only with recovery to match. Make at least one of those a genuinely light day.",
      tone: "warn",
    });
  }

  return insights;
}
