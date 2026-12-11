import { json } from "../lib/http.js";

// The public shelf no longer takes briefs. Older clients that still POST here
// get a refusal and no row, so a removed form cannot create work nobody sells.
export async function quoteHandler() {
  return json(
    { error: "Custom packages are not for sale. Pro export is the only paid product." },
    410,
  );
}
