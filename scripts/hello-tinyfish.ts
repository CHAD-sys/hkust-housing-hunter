import { runTinyFish } from "../lib/tinyfish.js";

const result = await runTinyFish({
  url: "https://scrapeme.live/shop",
  goal: "Extract the first 3 product names and prices. Return JSON array: [{name, price_gbp:number}]. No commentary.",
});

console.log(JSON.stringify(result, null, 2));
