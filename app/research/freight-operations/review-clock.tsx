"use client";

import { useState } from "react";
import { Button } from "@astryxdesign/core/Button";
import { Stack } from "@astryxdesign/core/Stack";
import { Text } from "@astryxdesign/core/Text";

export function ReviewClock() {
  const [start, setStart] = useState<number>();
  const [seconds, setSeconds] = useState<number[]>([]);
  function tick() {
    const now = performance.now();
    if (start === undefined) setStart(now);
    else {
      setSeconds([...seconds, (now - start) / 1000]);
      setStart(undefined);
    }
  }
  return <Stack gap={2} hAlign="start">
    <Text as="p">Open a sample, start the timer and stop when you reach a decision. Copy each time into the worksheet. The timer runs until you stop it. Reloading clears the results.</Text>
    <Button className="btn ghost" label={start === undefined ? "Start a review" : "Stop and record time"} onClick={tick}/>
    <output aria-live="polite">{start !== undefined ? "Timing this review…" : seconds.length
      ? "Seconds per review in completion order · " + seconds.map(t => t.toFixed(1)).join(", ")
      : "Ready to time your first review."}</output>
    {seconds.length > 0 && start === undefined && <Button variant="ghost" label="Clear my times" onClick={() => setSeconds([])}/>}
  </Stack>;
}
