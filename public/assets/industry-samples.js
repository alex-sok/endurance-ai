// The homepage shows the recheck. In the catalog visitors can change the
// source record and see how the decision changes.
const requirement = 120;
const onHand = 92;
const reservation = 12;
const original = 42;
const issued = 48;
const revision = 'Friday’s revision';

export const shortages = {
  label: 'Check reservations',
  policy: `Monday’s run needs ${requirement} housings. The shelf holds ${onHand}. Change the reservation to see how many the crew can use.`,
  fields: [
    { key: 'reserved', type: 'number', label: 'Reserved for another job', value: reservation, min: 0, max: onHand, step: 1 },
  ],
  run({ reserved = reservation } = {}) {
    const available = onHand - reserved;
    const short = requirement - available;
    return {
      title: 'Monday’s production run',
      counts: { requirement, onHand, reserved, available, short },
      summary: reserved > 0
        ? `The shelf still holds ${onHand}. Monday’s crew can use ${available} of the ${requirement} it needs, so the shortage has grown from ${requirement - onHand} to ${short}.`
        : `All ${onHand} housings are available for Monday’s run. The crew still needs ${short} more.`,
      headers: ['Record', 'Housings'],
      rows: [
        ['Monday’s run', requirement],
        ['On the shelf', onHand],
        ['Reserved for another job', reserved],
        ['Available for this run', available],
        ['Shortage', short],
      ],
    };
  },
};

export const addenda = {
  label: 'Check the takeoff',
  policy: `Addendum 3 raises the hardware count from ${original} to ${issued} sets. Which number is in the latest takeoff?`,
  fields: [
    { key: 'takeoff', type: 'select', label: 'Sets in the latest takeoff', value: String(issued), options: [String(original), String(issued)] },
  ],
  run({ takeoff = issued } = {}) {
    const counted = Number(takeoff);
    const delta = issued - counted;
    return {
      title: 'Addendum 3 · Door hardware',
      summary: delta === 0
        ? `The takeoff already says ${counted}. Leave the quantity alone. Adding six again would put ${counted + issued - original} sets in the bid.`
        : `The takeoff still says ${counted}. Price six more sets to bring the bid to ${issued}.`,
      headers: ['Record', 'Sets'],
      rows: [
        ['Original schedule', original],
        ['Addendum 3', issued],
        ['Latest takeoff', counted],
        ['Sets still to add', delta],
      ],
    };
  },
};

export const drawingReview = {
  label: 'Compare the revision',
  policy: 'The original door schedule and the specification disagree about D14. Which schedule is the design lead reviewing?',
  fields: [
    { key: 'schedule', type: 'select', label: 'Door schedule', value: revision, options: ['Original', revision] },
  ],
  run({ schedule = revision } = {}) {
    const revised = schedule === revision;
    return {
      title: 'Door D14 · Drawing review',
      summary: revised
        ? 'The ratings now match. The design lead still needs to check that both records refer to the same door, building and issue. The comment stays open.'
        : 'The ratings disagree. Keep the comment open and ask the design lead to check both references.',
      headers: ['Record', 'Finding'],
      rows: [
        ['Door mark', 'D14'],
        ['Schedule', schedule],
        ['Rating', revised ? 'Matches spec' : 'Differs from spec'],
        ['Review comment', 'Open'],
      ],
    };
  },
};
