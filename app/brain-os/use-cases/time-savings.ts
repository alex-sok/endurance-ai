// The freight defaults are times reported by one customer for planning a truckload.
export const PLAN_MINUTES = { manual: 120, assisted: 0.5 };
export const WORKING_DAYS = 5;
export const WORKING_WEEKS = 48;

export function weeklyTaskHours(people: number, tasksPerDay: number, minutesSaved: number) {
  return (people * tasksPerDay * WORKING_DAYS * minutesSaved) / 60;
}

export function weeklyPlanningHours(loads: number, times = PLAN_MINUTES) {
  return (loads * (times.manual - times.assisted)) / 60;
}
