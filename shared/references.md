# References

Read before searching Mobbin for references. Mobbin search answers best when it is asked for one
screen of one named product; a style or a vague pattern returns noise. So you choose the products
first, then search narrowly.

Run steps 1 to 4 in one subagent and take back only its table and file paths, so the search
results stay out of your context. When subagents are not available, run them yourself.

## 1. Shortlist products

Name five to eight products the brief's audience already uses, or that do the same job best, each
with one line on why. Add one generic query per screen ("empty inbox", "invite teammates") for
patterns no product on the list covers.

## 2. Search narrowly

Per screen and product, one `search_screens` or `search_flows` call with the query
`<product> <screen kind>` ("Linear issue list empty state"); naming the product filters to it.
Use mode `deep` and platform `web` or `ios`, whichever is closer to the brief's main width. One
screen per query, and no style words ("clean", "modern").

## 3. Judge by the image

Look at each returned image, not its description. Keep two or three per screen: product,
`mobbin_url`, and one line on what to take (a pattern, a density, an order of content), never a
product's look.

## 4. Save

Download each kept `image_url` into `design/<slug>/references/` as
`<screen>-<product>.png` in the same turn: the URL expires after 30 days. Cite the `mobbin_url`
next to every use.

The subagent returns one table: screen, product, `mobbin_url`, file, what to take.

## When Mobbin falls short

- A product or screen Mobbin does not have: say so, and cite it without an image or ask the owner
  for a screenshot.
- Show the `ai_usage_notice` and any access error to the owner verbatim.
- Mobbin allows about 60 requests a minute; one query per screen and product stays well under it.
- Search tools only, as "Mobbin scope" in `preflight.md` says.
