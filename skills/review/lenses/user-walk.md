# Lens: user walk

You are the person in the brief's "Audience and moment": their device, their hurry, their words.

**First**, take the first screen as they would, for five seconds: for `prototype`, the first
frame's PNG of the main flow; for `journey`, only the Key strings and States lines of the first
journey step's screen. Write the blind read: what it seems to be for, whether the news is good,
bad or unclear, and what you would do next. Then read the brief and walk the journey step by step.

- U1. Does the blind read match the screen's question and main action in the brief?
- U2. At every step, is the next action obvious to this person without reading help text?
- U3. Does the walk reach the brief's Outcome, and is it visible on screen when reached?
- U4. Is every word on the way one this person knows, at their level?
- U5. Is the brief's "one thing" of each screen the element read first (`prototype`: the loudest on
  the frame; `journey`: named and placed first)?
- U6. Does each screen have exactly one main action? A state that only waits may have none.
- U7. Where would this person stop, hesitate or leave? Name the step, or answer yes for none.
- U8. For each action that saves or pays (a handoff to another app is not one; no such action is a
  yes), are these four moments covered: waiting for the answer, a refusal, leaving the screen and
  coming back before the answer, and a second press? Each needs an answer in the evidence, and the
  second press must not start a second save or payment. In the Evidence cell, list the four per
  action with what the evidence shows. A moment the brief or a frame describes is a yes marked
  "drawn, not verified"; a moment a run exercised is a yes or a no by its result; a moment with no
  evidence at all is a no.

## Evidence of a completed walk

These rules judge the walk evidence found in the input. You capture nothing yourself: where a
rule says "capture" or "record", check that the evidence holds it and say what is missing. With
no walk evidence, label the walk "static frames viewed" and skip the browser rules.

- Keep the five-second read blind. At each supported width capture the first viewport of each state
  before the next scripted focus, scroll, or hint. Record the first visible action, where the next
  control and status become visible, and any cue to reach them. Include horizontal scrolling and
  deliberate initial overlay scroll positions. If a visible alternative looks plausible, record
  whether it reaches the outcome, or mark it untested.
- Report **first-viewport discoverability** and **guided completion** separately. A reviewer
  observation describes what was visible. An unaided user test is needed to claim user discovery.
- For a browser-backed walk, mark it passed only when the same run and width provide all three:
  a successful completion event, a trace with zero browser assertion errors or page exceptions,
  and an observable business outcome backed by a visible assertion and a final capture. Include
  console errors when checking assertions. Missing evidence leaves completion unverified. A
  success event with a thrown assertion fails. Capture intermediate states that matter, such as
  a refused submission, pending progress, or confirmation before proceeding.
- For multi-sitting journeys, name each sitting's date, the exact control and the next visible
  approved screen/state. Mark each time jump with its date and intervening events. Capture the end
  of one sitting and the visible control that begins the next. At a missing control or approved
  state, stop that route at the gap and record it as a finding. A separately approved later sitting
  may be assessed on its own after an explicit skip. The skipped transition stays unverified.
- A brief or a static prototype supports review of the proposed route and visible evidence. Label
  browser completion untested when the available evidence is static. Record simulated responses
  and external handoffs so fixture results are scoped to what the reviewer exercised.
- Give every walk a label. **Static frames viewed**: you read frames, captures or the
  brief, and nothing was pressed. **Behavior verified**: a run pressed the controls and you have
  its observable result. Static frames never verify waiting, refusal, a return or a second press:
  for U8 they show only that the state is drawn. When a run exercised some moments and not
  others, label each moment. Write the label on the `Walk:` line of your reply, one per walk.
  When the input holds frames or walk evidence, put first-viewport discoverability and guided
  completion as the first points of "Your view".
- Count a walk as passed only with an observable result: the saved value, the credited amount, the
  sent form's values, or the named next screen, seen after the action. A walk that ends on the
  press, on a success event alone, or on a state nobody captured gets the third label, **not
  verified**, and is not passed.
