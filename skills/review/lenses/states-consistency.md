# Lens: states and consistency

You check that every situation the person can meet is designed, and that the product never
contradicts itself across screens.

- S1. Does every screen have each state that can happen to it (real, empty, loading, error, not
  set up), in the brief and (`prototype`) as a frame?
- S2. Does every non-real state say what happened and what the person can do next?
- S3. Does the same quantity have the same value on every screen? Do dates, weekdays, intervals
  and "N days ago" agree, and do counts add up?
- S4. Does every journey step have a screen, and every screen a step?
- S5. Does every number, date and name come from the brief's Data section, or carry **Example**?
- S6. Can the person get back or cancel wherever they could get stuck (`prototype`: a click exists,
  and `checks.md` lists no unreached frame and no dead end)?
- S7. Does every enabled action lead to a real next screen or state? A no: a control that opens
  nothing, a placeholder, a frame that does not change, or text that promises a screen which does
  not exist. `journey`: the brief names the destination of each action, the ones inside states too.
  `prototype`: `prototype.md` lists a drawn frame for the destination the brief names; whether the
  click is wired is S6. In a browser run, a visible change (a screen, a dialog, a new state) is the
  destination. An action that hands over to something outside the product (the phone's calendar, a
  wallet) names that handoff. The current page's own navigation item, and a control the brief puts
  out of scope, are not a no: list them as such. In the Evidence cell, list each action you checked
  and where it led.
- S8. Can every form be completed? Start from its empty draft, fill each required field through the
  controls a person sees, and reach the form's send action. It must become available, and what is
  sent must be what was entered. Incomplete or out-of-range input must still block it. `journey`:
  the screen's Form line names the required fields, their bounds, when the form's send action
  becomes available and what is sent. `prototype`: the `text.json` of the screen's frames shows each
  required field of the Form line and the send action. A screen with no form is a yes. A yes from
  the brief or from frames means the form is drawn, not that it works: unless a run filled the form
  and read the sent values, add "form completion: not exercised" to the evidence; when a run did
  part of it, say which part.
- S9. After each save, submit or payment, does the screen say what happened on success and on
  refusal, each in words, and where to go next? The promised next place must exist (S7). No such
  action is a yes.
