import React, { useState, useEffect, useRef, useMemo } from "react";
import {
  Map, Sprout, RefreshCw, CalendarDays, Plus, Trash2, X, Upload, Leaf, Apple,
  TreeDeciduous, Sun, AlertTriangle, Check, Info, Ruler, ChevronLeft, Grid3x3,
  Home, Scissors, Droplets, Clock, Cherry, ZoomIn, ZoomOut, Compass as Compass2, CloudSun, Settings, Pencil, ArrowRight, Search, FileText, Printer, RotateCw, Undo2, Fence, Egg, Bird, Move, Crosshair, EyeOff
} from "lucide-react";

/* ------------------------------------------------------------------ *
 *  Lifestyle Block Manager — v2
 *  Property overview → sections → bed grids / tree markers.
 *  Tuned to the Franklin / Auckland climate (NZ).
 * ------------------------------------------------------------------ */

const C = {
  bg: "#E9E5D7", panel: "#F5F3EA", panel2: "#FBFAF4",
  ink: "#24302A", fern: "#33503F", fernDk: "#26412F",
  sage: "#7C9A78", sageSoft: "#AFC2A4", soil: "#7A5A3F",
  harvest: "#C2772E", beet: "#9B3B4E", line: "#D2CCB9", muted: "#6C7062",
};

const FAMILIES = {
  fabaceae:       { label: "Legumes",      color: "#6E8B5A", group: "legume" },
  brassicaceae:   { label: "Brassicas",    color: "#4F7888", group: "brassica" },
  solanaceae:     { label: "Nightshades",  color: "#B4503F", group: "fruiting" },
  cucurbitaceae:  { label: "Cucurbits",    color: "#C28F2E", group: "fruiting" },
  poaceae:        { label: "Corn",         color: "#BC9A3E", group: "fruiting" },
  apiaceae:       { label: "Carrot family",color: "#C2772E", group: "root" },
  amaryllidaceae: { label: "Onion family", color: "#8A6FA0", group: "root" },
  amaranthaceae:  { label: "Beet family",  color: "#9B3B4E", group: "root" },
  chenopodiaceae: { label: "Beet family (leaf)", color: "#A5646B", group: "brassica" },
  asteraceae:     { label: "Lettuce family",color:"#7FA05B", group: "flexible" },
  convolvulaceae: { label: "Kūmara",       color: "#A0703E", group: "flexible" },
  lamiaceae:      { label: "Herbs",        color: "#5E8A6E", group: "flexible" },
  berryfam:       { label: "Berries",      color: "#A23E55", group: "flexible" },
  polygonaceae:   { label: "Rhubarb family", color: "#9B5B6E", group: "flexible" },
  asparagaceae:   { label: "Asparagus family", color: "#6E9A6A", group: "flexible" },
};

const ROTATION_SEQUENCE = ["legume", "brassica", "fruiting", "root"];
const GROUP_LABEL = { legume: "Legumes", brassica: "Brassicas", fruiting: "Fruiting crops", root: "Roots & alliums", flexible: "Flexible" };
const GROUP_WHY = {
  legume: "Peas & beans fix nitrogen, leaving soil richer for what follows.",
  brassica: "Leafy, hungry feeders that love the banked nitrogen.",
  fruiting: "Tomatoes, pumpkins & corn — heavy feeders; give them rich soil.",
  root: "Carrots, onions & beets prefer leaner soil, so they finish the cycle.",
};
const FEED_BY_GROUP = {
  legume: "No extra nitrogen needed — a little potash helps the pods fill.",
  brassica: "Side-dress with compost or a nitrogen feed mid-growth.",
  fruiting: "Liquid-feed every 2–3 weeks once flowering starts.",
  root: "Go easy on nitrogen; potash supports clean, firm roots.",
  flexible: "A liquid feed every few weeks keeps leaf growth steady.",
};

const MONTHS = ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];
const TALL_VEG = new Set(["Sweetcorn", "Climbing beans", "Tomato", "Brussels sprouts", "Jerusalem artichoke"]);
const MAP_W = { compact: 420, medium: 580, large: 780, xlarge: 1040 }; // how wide the interior map/grid may grow (per area)
const MAP_W_PHONE = { compact: 200, medium: 280, large: 360, xlarge: 460 }; // same presets, scaled down — on a phone the desktop values are all wider than the screen, so they'd otherwise have no effect

// ---- companion planting (curated, common NZ home-garden crops) ----
const COMPANION_GROUPS = {
  brassica: ["Cabbage", "Broccoli", "Cauliflower", "Kale", "Brussels sprouts", "Pak choi", "Kohlrabi", "Turnip", "Swede"],
  allium: ["Onion", "Garlic", "Leek", "Shallot", "Spring onion"],
  legume: ["Peas", "Snow peas", "Dwarf beans", "Climbing beans", "Broad beans", "Runner beans"],
  cucurbit: ["Pumpkin", "Courgette", "Zucchini", "Cucumber", "Squash", "Melon"],
};
const GROUP_WORD = { brassica: "brassicas", allium: "the onion family", legume: "peas & beans", cucurbit: "the pumpkin family" };
const COMPANIONS = {
  Tomato: { good: ["Basil", "Parsley", "Carrot", "Onion", "Lettuce", "Marigold"], avoid: ["Potato", "*brassica", "Fennel"] },
  Basil: { good: ["Tomato", "Capsicum", "Lettuce"], avoid: [] },
  Carrot: { good: ["Onion", "Leek", "Lettuce", "Radish", "*legume", "Tomato"], avoid: ["Dill", "Fennel"] },
  Onion: { good: ["Carrot", "Beetroot", "Lettuce", "Silverbeet", "Tomato"], avoid: ["*legume"] },
  Garlic: { good: ["Carrot", "Beetroot", "Tomato"], avoid: ["*legume"] },
  Leek: { good: ["Carrot", "Celery", "Onion"], avoid: ["*legume"] },
  Lettuce: { good: ["Carrot", "Radish", "Onion", "Strawberry", "Beetroot"], avoid: [] },
  Peas: { good: ["Carrot", "Sweetcorn", "Cucumber", "Radish"], avoid: ["*allium"] },
  "Dwarf beans": { good: ["Sweetcorn", "Cucumber", "Carrot", "Potato"], avoid: ["*allium"] },
  "Climbing beans": { good: ["Sweetcorn", "Cucumber", "Radish"], avoid: ["*allium", "Beetroot"] },
  "Broad beans": { good: ["Carrot", "Potato", "Sweetcorn"], avoid: ["*allium"] },
  Cabbage: { good: ["Beetroot", "Onion", "Silverbeet", "Dill", "Celery"], avoid: ["Tomato", "*legume", "Strawberry"] },
  Broccoli: { good: ["Beetroot", "Onion", "Celery", "Dill"], avoid: ["Tomato", "Strawberry"] },
  Cauliflower: { good: ["Beetroot", "Onion", "Celery"], avoid: ["Tomato", "Strawberry"] },
  Kale: { good: ["Beetroot", "Onion", "Silverbeet"], avoid: ["Tomato", "Strawberry"] },
  Potato: { good: ["*legume", "Sweetcorn", "Cabbage"], avoid: ["Tomato", "*cucurbit", "Sunflower"] },
  Sweetcorn: { good: ["*legume", "*cucurbit", "Potato"], avoid: ["Tomato"] },
  Pumpkin: { good: ["Sweetcorn", "*legume"], avoid: ["Potato"] },
  Courgette: { good: ["Sweetcorn", "*legume", "Nasturtium"], avoid: ["Potato"] },
  Cucumber: { good: ["*legume", "Sweetcorn", "Lettuce", "Radish"], avoid: ["Potato"] },
  Beetroot: { good: ["Onion", "*brassica", "Lettuce", "Silverbeet"], avoid: ["Climbing beans"] },
  Silverbeet: { good: ["Beetroot", "Onion", "*brassica"], avoid: [] },
  Spinach: { good: ["Strawberry", "*brassica", "Lettuce"], avoid: [] },
  Strawberry: { good: ["Lettuce", "Spinach", "Borage"], avoid: ["*brassica"] },
  Capsicum: { good: ["Basil", "Tomato", "Carrot"], avoid: ["*legume"] },
  Celery: { good: ["Leek", "Cabbage", "Onion"], avoid: [] },
  Parsley: { good: ["Tomato", "Carrot"], avoid: [] },
};
const tokenMatches = (tok, name) => tok.startsWith("*") ? (COMPANION_GROUPS[tok.slice(1)] || []).includes(name) : tok === name;
const tokenWord = (tok) => tok.startsWith("*") ? (GROUP_WORD[tok.slice(1)] || tok.slice(1)) : tok;
const companionInfo = (name) => COMPANIONS[name] || null;
// do two crops dislike each other?
function badNeighbours(a, b) {
  if (a === b) return false;
  const dis = (x, y) => { const i = COMPANIONS[x]; return i ? (i.avoid || []).some((t) => tokenMatches(t, y)) : false; };
  return dis(a, b) || dis(b, a);
}
const DEFAULT_PLACE = { name: "Glenbrook", region: "Franklin, NZ", lat: -37.21, lon: 174.74, hemisphere: "south" };
// season respects hemisphere; northern months map to their opposite-season equivalent
const seasonOf = (m, hemi = "south") => { const mm = hemi === "north" ? ((m + 5) % 12) + 1 : m;
  return [12,1,2].includes(mm) ? "Summer" : [3,4,5].includes(mm) ? "Autumn" : [6,7,8].includes(mm) ? "Winter" : "Spring"; };
const monthShiftFor = (place) => (place && place.hemisphere === "north") ? 6 : 0;
const shiftMonths = (arr, s) => (arr || []).map((m) => ((m - 1 + s) % 12) + 1);

// veg: sow months for Glenbrook, spacing(cm), sun, days-to-harvest(d), note
const VEG = [
  { name:"Tomato", fam:"solanaceae", sow:[9,10,11,12], spacing:50, sun:"Full sun", d:80, note:"Start under cover Aug–Sep; plant out after frost (Oct). Stake & de-lateral.", tasks:[{name:"Liquid feed",months:[11,12,1,2]},{name:"Remove laterals",months:[11,12,1]}] },
  { name:"Capsicum", fam:"solanaceae", sow:[10,11,12], spacing:45, sun:"Full sun", d:90, hmode:"months", hmon:[1,2,3,4,5], note:"Loves a sheltered sunny corner. Slow to start, then picks for months." },
  { name:"Chilli", fam:"solanaceae", sow:[10,11,12], spacing:40, sun:"Full sun", d:100, hmode:"months", hmon:[1,2,3,4,5], note:"Heat-hungry; great in a pot against a warm wall. Picks over a long season." },
  { name:"Eggplant", fam:"solanaceae", sow:[10,11,12], spacing:50, sun:"Full sun", d:90, note:"Needs a long warm spell — your hottest spot." },
  { name:"Potato", fam:"solanaceae", sow:[8,9,10,11,12], spacing:35, sun:"Full sun", d:100, note:"Plant after last frost; mound soil as they grow.", tasks:[{name:"Mound up soil",months:[10,11]}] },
  { name:"Courgette", fam:"cucurbitaceae", sow:[10,11,12,1], spacing:90, sun:"Full sun", d:50, note:"Wildly productive — two plants feed a family. Pick young." },
  { name:"Pumpkin", fam:"cucurbitaceae", sow:[10,11,12], spacing:120, sun:"Full sun", d:110, note:"Needs room to ramble. Cure in sun before storing." },
  { name:"Cucumber", fam:"cucurbitaceae", sow:[10,11,12,1], spacing:45, sun:"Full sun", d:55, note:"Train up a frame to save space and keep fruit clean." },
  { name:"Sweetcorn", fam:"poaceae", sow:[10,11,12], spacing:35, sun:"Full sun", d:80, note:"Plant in a block, not a row, for good pollination." },
  { name:"Dwarf beans", fam:"fabaceae", sow:[10,11,12,1], spacing:15, sun:"Full sun", d:55, note:"Quick & heavy; sow a fresh patch every few weeks." },
  { name:"Climbing beans", fam:"fabaceae", sow:[10,11,12], spacing:20, sun:"Full sun", d:65, note:"Up a teepee; crops for months over summer." },
  { name:"Broad beans", fam:"fabaceae", sow:[3,4,5,6,7], spacing:20, sun:"Full sun", d:120, note:"The classic winter legume — sow now through mid-winter." },
  { name:"Peas", fam:"fabaceae", sow:[3,4,8,9], spacing:8, sun:"Full sun", d:70, note:"Best in cooler months here; give them something to climb." },
  { name:"Cabbage", fam:"brassicaceae", sow:[1,2,3,4,8,9,10], spacing:45, sun:"Full sun", d:90, note:"Net against white butterfly. Steady feeder.", tasks:[{name:"Net vs white butterfly",months:[10,11,12,1,2]}] },
  { name:"Broccoli", fam:"brassicaceae", sow:[1,2,3,4,8,9], spacing:45, sun:"Full sun", d:75, note:"Keep cutting side shoots after the main head." },
  { name:"Cauliflower", fam:"brassicaceae", sow:[1,2,3,11,12], spacing:50, sun:"Full sun", d:95, note:"Fussier than broccoli — steady moisture & rich soil." },
  { name:"Kale", fam:"brassicaceae", sow:[1,2,3,4,9,10], spacing:40, sun:"Full–part sun", d:60, note:"Tough as old boots; sweeter after a cold snap." },
  { name:"Brussels sprouts", fam:"brassicaceae", sow:[10,11,12], spacing:60, sun:"Full sun", d:120, note:"Long season — sow late spring for a winter harvest." },
  { name:"Bok choy", fam:"brassicaceae", sow:[2,3,4,8,9,10], spacing:20, sun:"Part sun", d:45, note:"Fast; bolts in heat, so favour the cooler shoulders." },
  { name:"Rocket", fam:"brassicaceae", sow:[3,4,5,8,9,10], spacing:15, sun:"Part sun", d:35, note:"Cut-and-come-again. Peppery and quick." },
  { name:"Radish", fam:"brassicaceae", sow:[2,3,4,5,8,9,10,11], spacing:5, sun:"Full–part sun", d:28, note:"Ready in ~4 weeks — a great kids' crop & gap-filler." },
  { name:"Turnip / Swede", fam:"brassicaceae", sow:[1,2,3,4], spacing:15, sun:"Full sun", d:60, note:"Autumn-sown for winter roots." },
  { name:"Lettuce", fam:"asteraceae", sow:[1,2,3,8,9,10,11,12], spacing:25, sun:"Part–full sun", d:50, note:"Sow little and often; afternoon shade helps in summer." },
  { name:"Carrot", fam:"apiaceae", sow:[1,2,3,8,9,10,11,12], spacing:5, sun:"Full sun", d:75, note:"Loose stone-free soil; keep moist while germinating." },
  { name:"Parsnip", fam:"apiaceae", sow:[9,10,11,12], spacing:8, sun:"Full sun", d:120, note:"Slow to germinate; sweetens with winter cold." },
  { name:"Celery", fam:"apiaceae", sow:[9,10,11], spacing:25, sun:"Part sun", d:100, note:"Thirsty — never let it dry out." },
  { name:"Beetroot", fam:"amaranthaceae", sow:[1,2,3,8,9,10,11,12], spacing:10, sun:"Full sun", d:60, note:"Easy; the leaves are good eating too." },
  { name:"Silverbeet", fam:"chenopodiaceae", sow:[2,3,4,8,9,10,11], spacing:30, sun:"Part–full sun", d:55, hmode:"months", hmon:[1,2,3,4,5,6,7,8,9,10,11,12], note:"Near year-round here; pick outer leaves and it keeps giving." },
  { name:"Spinach", fam:"chenopodiaceae", sow:[3,4,5,8,9], spacing:15, sun:"Part sun", d:45, note:"Prefers cool months; bolts in heat." },
  { name:"Onion", fam:"amaryllidaceae", sow:[4,5,6,7], spacing:10, sun:"Full sun", d:150, note:"Long-day types from seed in autumn–winter for summer bulbs." },
  { name:"Garlic", fam:"amaryllidaceae", sow:[5,6,7], spacing:15, sun:"Full sun", d:210, note:"Tradition: plant by the shortest day, lift by the longest.", tasks:[{name:"Stop watering",months:[11]},{name:"Lift & dry bulbs",months:[12]}] },
  { name:"Leek", fam:"amaryllidaceae", sow:[9,10,11,12], spacing:15, sun:"Full sun", d:120, note:"Trench and blanch the stems for length." },
  { name:"Spring onion", fam:"amaryllidaceae", sow:[2,3,4,8,9,10,11], spacing:5, sun:"Full–part sun", d:60, note:"Quick & forgiving; sow in clumps." },
  { name:"Shallot", fam:"amaryllidaceae", sow:[5,6,7], spacing:15, sun:"Full sun", d:150, note:"Plant winter, harvest summer — garlic's milder cousin." },
  { name:"Kūmara", fam:"convolvulaceae", sow:[10,11], spacing:35, sun:"Full sun", d:150, note:"Plant tupu once soil warms; needs a long warm summer." },
  { name:"Basil", fam:"lamiaceae", sow:[10,11,12,1], spacing:25, sun:"Full sun", d:40, hmode:"months", hmon:[12,1,2,3,4], note:"Warmth only — sulks in cold. Pinch tips to bush out." },
  { name:"Coriander", fam:"lamiaceae", sow:[3,4,5,8,9], spacing:15, sun:"Part sun", d:45, hmode:"months", hmon:[4,5,6,7,8,9,10], note:"Bolts in heat; sow in cooler months for leaf." },
  { name:"Parsley", fam:"apiaceae", sow:[2,3,9,10,11], spacing:20, sun:"Part–full sun", d:70, hmode:"months", hmon:[1,2,3,4,5,6,7,8,9,10,11,12], note:"Slow to start but a long, generous cropper." },
  { name:"Mint", fam:"lamiaceae", sow:[9,10,11,12,1,2], spacing:30, sun:"Part–full sun", d:60, hmode:"months", hmon:[9,10,11,12,1,2,3,4,5], note:"Vigorous perennial — contain it in a pot or it takes over. Cut often." },
  { name:"Thyme", fam:"lamiaceae", sow:[9,10,11], spacing:25, sun:"Full sun", d:90, hmode:"months", hmon:[1,2,3,4,5,6,7,8,9,10,11,12], note:"Woody perennial; loves dry, sunny spots. Trim after flowering." },
  { name:"Oregano / Marjoram", fam:"lamiaceae", sow:[9,10,11], spacing:30, sun:"Full sun", d:80, hmode:"months", hmon:[11,12,1,2,3,4], note:"Heat-loving perennial; flavour intensifies in a lean, sunny bed." },
  { name:"Rosemary", fam:"lamiaceae", sow:[9,10,11], spacing:60, sun:"Full sun", d:180, hmode:"months", hmon:[1,2,3,4,5,6,7,8,9,10,11,12], note:"Shrubby perennial — easiest from a cutting. Drought-hardy once set." },
  { name:"Sage", fam:"lamiaceae", sow:[9,10,11], spacing:45, sun:"Full sun", d:90, hmode:"months", hmon:[1,2,3,4,5,6,7,8,9,10,11,12], note:"Perennial; trim to keep bushy. Dislikes wet feet." },
  { name:"Tarragon", fam:"asteraceae", sow:[9,10], spacing:45, sun:"Full–part sun", d:90, note:"French tarragon from division/cuttings — seed-grown is the bland Russian kind." },
  { name:"Dill", fam:"apiaceae", sow:[9,10,11,1,2], spacing:20, sun:"Full sun", d:60, hmode:"months", hmon:[11,12,1,2,3], note:"Bolts quickly — sow a little, often. Good by carrots & beans." },
  { name:"Fennel (Florence)", fam:"apiaceae", sow:[9,10,11,1,2], spacing:30, sun:"Full sun", d:90, note:"Swelling bulbs from autumn sowings; keep moist or it bolts." },
  { name:"Chives", fam:"amaryllidaceae", sow:[8,9,10,11], spacing:15, sun:"Full–part sun", d:80, hmode:"months", hmon:[9,10,11,12,1,2,3,4,5], note:"Clumping perennial; snip outer leaves and it keeps coming." },
  { name:"Rhubarb", fam:"polygonaceae", sow:[6,7,8], spacing:90, sun:"Full–part sun", d:365, note:"Plant crowns in winter; don't harvest the first year. Never eat the leaves." },
  { name:"Asparagus", fam:"asparagaceae", sow:[7,8,9], spacing:40, sun:"Full sun", d:730, note:"Plant crowns into a permanent bed; wait two years before cropping — then decades of spears." },
  { name:"Globe artichoke", fam:"asteraceae", sow:[8,9,10], spacing:90, sun:"Full sun", d:180, note:"Big handsome perennial; harvest the buds before they open." },
  { name:"Kohlrabi", fam:"brassicaceae", sow:[1,2,3,8,9,10], spacing:20, sun:"Full sun", d:60, note:"Quick & mild; harvest at tennis-ball size before it turns woody." },
  { name:"Mizuna", fam:"brassicaceae", sow:[2,3,4,8,9,10], spacing:20, sun:"Part sun", d:40, note:"Mild mustard; cut-and-come-again through the cooler months." },
  { name:"Mustard greens", fam:"brassicaceae", sow:[2,3,4,8,9], spacing:20, sun:"Part sun", d:45, note:"Peppery leaves; favour the cooler shoulders or it bolts." },
  { name:"Watercress", fam:"brassicaceae", sow:[9,10,11,2,3], spacing:15, sun:"Part sun", d:50, note:"Loves wet feet — keep constantly moist, or grow in a pot sitting in a saucer." },
  { name:"Celeriac", fam:"apiaceae", sow:[9,10,11], spacing:30, sun:"Full sun", d:150, note:"Long season; steady moisture for a good swollen root." },
  { name:"Endive", fam:"asteraceae", sow:[1,2,3,8,9], spacing:30, sun:"Part–full sun", d:80, note:"Blanch the heart a couple of weeks before cutting to cut bitterness." },
];

const FRUIT = [
  { name:"Apple", group:"Pip fruit", plant:"Bare-root Jun–Aug", harvest:"Feb–Apr", hmon:[2,3,4], prune:"Winter, while dormant", feed:"Compost + balanced fertiliser early spring", note:"Thin fruit in Nov; copper spray at leaf-fall & bud-burst for black spot.", tasks:[{name:"Winter prune",months:[6,7]},{name:"Copper spray (leaf-fall & bud-burst)",months:[5,9]},{name:"Thin fruit",months:[11]},{name:"Feed",months:[9]}] },
  { name:"Pear", group:"Pip fruit", plant:"Bare-root Jun–Aug", harvest:"Feb–Apr", hmon:[2,3,4], prune:"Winter, while dormant", feed:"Compost early spring", note:"Watch for codling moth in summer; copper as for apples.", tasks:[{name:"Winter prune",months:[6,7]},{name:"Feed",months:[9]},{name:"Codling moth traps",months:[10,11]}] },
  { name:"Nashi pear", group:"Pip fruit", plant:"Bare-root Jun–Aug", harvest:"Feb–Mar", hmon:[2,3], prune:"Winter, while dormant", feed:"Compost early spring", note:"Thin hard in spring — they over-set. Pick when they part easily from the spur.", tasks:[{name:"Winter prune",months:[7]},{name:"Thin fruit",months:[10,11]},{name:"Feed",months:[9]}] },
  { name:"Quince", group:"Pip fruit", plant:"Bare-root Jun–Aug", harvest:"Apr–May", hmon:[4,5], prune:"Winter, lightly", feed:"Compost early spring", note:"Hardy and ornamental; fruit needs cooking. Leave to ripen fully gold.", tasks:[{name:"Winter prune",months:[7]},{name:"Feed",months:[9]}] },
  { name:"Plum", group:"Stone fruit", plant:"Bare-root Jun–Aug", harvest:"Dec–Feb", hmon:[12,1,2], prune:"Summer, after fruiting (not wet winter)", feed:"Compost early spring", note:"Summer pruning avoids silver leaf. Copper at bud-swell.", tasks:[{name:"Summer prune",months:[1,2]},{name:"Copper spray (bud-swell)",months:[8]},{name:"Feed",months:[9]}] },
  { name:"Peach", group:"Stone fruit", plant:"Bare-root Jun–Aug", harvest:"Dec–Feb", hmon:[12,1,2], prune:"After harvest, late summer", feed:"Compost + potash spring", note:"Copper + oil at bud-swell for leaf curl — timing is everything.", tasks:[{name:"Copper + oil for leaf curl",months:[7,8]},{name:"Prune after harvest",months:[2,3]},{name:"Feed",months:[9]}] },
  { name:"Nectarine", group:"Stone fruit", plant:"Bare-root Jun–Aug", harvest:"Dec–Feb", hmon:[12,1,2], prune:"After harvest, late summer", feed:"Compost + potash spring", note:"Like peaches, prone to leaf curl — copper + oil at bud-swell is the key spray.", tasks:[{name:"Copper + oil for leaf curl",months:[7,8]},{name:"Prune after harvest",months:[2,3]},{name:"Feed",months:[9]}] },
  { name:"Apricot", group:"Stone fruit", plant:"Bare-root Jun–Aug", harvest:"Dec–Jan", hmon:[12,1], prune:"Dry summer weather", feed:"Compost early spring", note:"Needs a sheltered, sunny spot.", tasks:[{name:"Prune in dry weather",months:[1,2]},{name:"Feed",months:[9]}] },
  { name:"Cherry", group:"Stone fruit", plant:"Bare-root Jun–Aug", harvest:"Dec–Jan", hmon:[12,1], prune:"Summer, after fruiting", feed:"Compost early spring", note:"Net against birds as they colour. Prune only in dry summer weather.", tasks:[{name:"Summer prune",months:[1,2]},{name:"Net against birds",months:[11,12]},{name:"Feed",months:[9]}] },
  { name:"Almond", group:"Nut", plant:"Bare-root Jun–Aug", harvest:"Feb–Mar", hmon:[2,3], prune:"After harvest", feed:"Compost early spring", note:"Flowers very early — a frost in bloom costs the crop. Give it the warmest spot.", tasks:[{name:"Prune after harvest",months:[3]},{name:"Feed",months:[9]}] },
  { name:"Walnut", group:"Nut", plant:"Bare-root Jun–Aug", harvest:"Apr–May", hmon:[4,5], prune:"Late summer (avoid bleeding)", feed:"Compost early spring", note:"Big, long-lived tree — give it room. Prune only in late summer.", tasks:[{name:"Prune (late summer)",months:[2]},{name:"Feed",months:[9]}] },
  { name:"Macadamia", group:"Nut", plant:"Spring", harvest:"Apr–Jul", hmon:[4,5,6,7], prune:"Light, after harvest", feed:"Citrus/general fertiliser spring & summer", note:"Slow but generous evergreen; shelter from frost when young.", tasks:[{name:"Light prune",months:[8]},{name:"Feed",months:[9,12]}] },
  { name:"Feijoa", group:"Subtropical", plant:"Spring or autumn", harvest:"Apr–May", hmon:[4,5], prune:"After harvest, late autumn", feed:"Citrus/general fertiliser spring & summer", note:"Hardy here. Plant two varieties for better fruit set. Great as a hedge.", tasks:[{name:"Prune after harvest",months:[5,6]},{name:"Feed",months:[9,12]}] },
  { name:"Avocado", group:"Subtropical", plant:"Spring", harvest:"Aug–Nov", hmon:[8,9,10,11], prune:"Light, after fruiting", feed:"Citrus/general fertiliser spring & summer", note:"Shelter from wind & frost when young; must have free-draining soil — never wet feet.", tasks:[{name:"Light prune",months:[11]},{name:"Feed",months:[9,12]},{name:"Deep mulch",months:[10]}] },
  { name:"Tamarillo", group:"Subtropical", plant:"Spring", harvest:"May–Aug", hmon:[5,6,7,8], prune:"After fruiting", feed:"Citrus/general fertiliser spring & summer", note:"Fast but short-lived (~5 yrs) and frost-tender — plant a fresh one every few years.", tasks:[{name:"Prune after fruiting",months:[11]},{name:"Feed",months:[9,12]}] },
  { name:"Persimmon", group:"Subtropical", plant:"Bare-root Jun–Aug", harvest:"Apr–Jun", hmon:[4,5,6], prune:"Winter, lightly", feed:"Compost early spring", note:"Astringent types need to go soft-ripe; non-astringent (Fuyu) eat crisp.", tasks:[{name:"Winter prune",months:[7]},{name:"Feed",months:[9]}] },
  { name:"Olive", group:"Subtropical", plant:"Spring", harvest:"May–Jun", hmon:[5,6], prune:"After harvest", feed:"Compost early spring", note:"Loves sun and sharp drainage; drought-hardy once established. Fruit needs curing.", tasks:[{name:"Prune after harvest",months:[7,8]},{name:"Feed",months:[9]}] },
  { name:"Fig", group:"Subtropical", plant:"Winter (dormant)", harvest:"Feb–Apr", hmon:[2,3,4], prune:"Winter, lightly", feed:"Light compost spring", note:"Thrives warm & dry; container-growing curbs its vigour.", tasks:[{name:"Winter prune",months:[7]},{name:"Feed",months:[9]}] },
  { name:"Pomegranate", group:"Subtropical", plant:"Spring", harvest:"Apr–May", hmon:[4,5], prune:"Winter, lightly — remove suckers", feed:"Light compost spring", note:"Wants full sun and shelter — a warm, sheltered spot helps fruit ripen and colour well here. Heavy rain near harvest can split the fruit; remove root suckers each winter.", tasks:[{name:"Winter prune & remove suckers",months:[7]},{name:"Feed",months:[9]}] },
  { name:"Lemon", group:"Citrus", plant:"Spring", harvest:"Most of year (peak winter)", hmon:[5,6,7,8], prune:"Light, after fruiting", feed:"Citrus food early spring & late summer", note:"Frost-tender when young — shelter it; mulch, never let it dry.", tasks:[{name:"Citrus feed",months:[9,2]},{name:"Light prune",months:[3]}] },
  { name:"Lemonade", group:"Citrus", plant:"Spring", harvest:"Autumn–winter", hmon:[5,6,7,8], prune:"Light, after fruiting", feed:"Citrus food spring & late summer", note:"Sweeter than a lemon, eaten fresh; among the hardier citrus.", tasks:[{name:"Citrus feed",months:[9,2]},{name:"Light prune",months:[3]}] },
  { name:"Lime", group:"Citrus", plant:"Spring", harvest:"Autumn–winter", hmon:[4,5,6,7], prune:"Light, after fruiting", feed:"Citrus food spring & late summer", note:"The most frost-tender citrus — warm sheltered wall or a pot you can move.", tasks:[{name:"Citrus feed",months:[9,2]},{name:"Frost protection",months:[6,7]}] },
  { name:"Kaffir lime", group:"Citrus", plant:"Spring", harvest:"Leaves year-round", hmon:[], prune:"Pinch to shape", feed:"Citrus food spring & late summer", note:"Grown for its fragrant double leaves; very frost-tender, so a pot is ideal.", tasks:[{name:"Citrus feed",months:[9,2]},{name:"Frost protection",months:[6,7]}] },
  { name:"Mandarin", group:"Citrus", plant:"Spring", harvest:"Autumn–winter", hmon:[5,6,7,8], prune:"Light, after fruiting", feed:"Citrus food spring & late summer", note:"Warm, north-facing, sheltered spot is best. Easy-peel and reliably sweet.", tasks:[{name:"Citrus feed",months:[9,2]},{name:"Light prune",months:[9]}] },
  { name:"Orange", group:"Citrus", plant:"Spring", harvest:"Winter–spring", hmon:[6,7,8,9], prune:"Light, after fruiting", feed:"Citrus food spring & late summer", note:"Warm, north-facing, sheltered spot is best. Holds on the tree well once ripe.", tasks:[{name:"Citrus feed",months:[9,2]},{name:"Light prune",months:[9]}] },
  { name:"Grapefruit", group:"Citrus", plant:"Spring", harvest:"Winter–spring", hmon:[7,8,9], prune:"Light, after fruiting", feed:"Citrus food spring & late summer", note:"Big tree, long-hanging fruit that sweetens the longer it stays on.", tasks:[{name:"Citrus feed",months:[9,2]}] },
  { name:"Grape", group:"Vine", plant:"Winter (dormant)", harvest:"Mar–Apr", hmon:[3,4], prune:"Winter, while dormant", feed:"Compost early spring", note:"Needs a sturdy frame and a sunny wall; trim leaves in summer for airflow.", tasks:[{name:"Winter prune",months:[7]},{name:"Summer trim & thin",months:[12,1]},{name:"Feed",months:[9]}] },
  { name:"Passionfruit", group:"Vine", plant:"Spring", harvest:"Mar–May", hmon:[3,4,5], prune:"Spring", feed:"Citrus/general fertiliser spring & summer", note:"Short-lived, frost-tender vine — give it a strong fence and replace every few years.", tasks:[{name:"Spring prune",months:[9]},{name:"Feed",months:[9,12]}] },
];

const BERRY = [
  { name:"Raspberry", icon:"cane", plant:"Winter, bare-root", harvest:"Dec–Feb", hmon:[12,1,2], prune:"Cut fruited canes to ground after harvest; tie in new canes", feed:"Compost + potash in spring", note:"Give them a wire frame and they'll spread happily.", tasks:[{name:"Remove fruited canes",months:[3,4]},{name:"Feed",months:[9]}] },
  { name:"Blueberry", icon:"bush", plant:"Winter–spring", harvest:"Dec–Feb", hmon:[12,1,2], prune:"Light winter prune; remove old wood after 4–5 yrs", feed:"Acid (azalea) fertiliser in spring", note:"Needs acidic soil (pH 4.5–5.5) — a dedicated bed or pot.", tasks:[{name:"Light winter prune",months:[7]},{name:"Acid feed",months:[9]},{name:"Net against birds",months:[12]}] },
  { name:"Boysenberry", icon:"cane", plant:"Winter", harvest:"Dec–Jan", hmon:[12,1], prune:"Remove fruited canes after harvest", feed:"Compost in spring", note:"Vigorous — keep it on a sturdy frame.", tasks:[{name:"Remove fruited canes",months:[2,3]},{name:"Feed",months:[9]}] },
  { name:"Blackberry (thornless)", icon:"cane", plant:"Winter", harvest:"Jan–Feb", hmon:[1,2], prune:"Remove fruited canes after harvest", feed:"Compost in spring", note:"Choose a thornless variety; train new canes along wires as they grow.", tasks:[{name:"Remove fruited canes",months:[3,4]},{name:"Feed",months:[9]}] },
  { name:"Loganberry", icon:"cane", plant:"Winter", harvest:"Dec–Jan", hmon:[12,1], prune:"Remove fruited canes after harvest", feed:"Compost in spring", note:"Raspberry × blackberry — tart, heavy cropper on a frame.", tasks:[{name:"Remove fruited canes",months:[2,3]},{name:"Feed",months:[9]}] },
  { name:"Tayberry", icon:"cane", plant:"Winter", harvest:"Dec–Jan", hmon:[12,1], prune:"Remove fruited canes after harvest", feed:"Compost in spring", note:"Sweeter, larger loganberry type; same cane care.", tasks:[{name:"Remove fruited canes",months:[2,3]},{name:"Feed",months:[9]}] },
  { name:"Blackcurrant", icon:"bush", plant:"Winter, bare-root", harvest:"Dec–Jan", hmon:[12,1], prune:"Winter: remove a third of the oldest wood", feed:"Compost + potash spring", note:"Tolerates a little shade.", tasks:[{name:"Winter prune",months:[7]},{name:"Feed",months:[9]}] },
  { name:"Redcurrant", icon:"bush", plant:"Winter, bare-root", harvest:"Dec–Jan", hmon:[12,1], prune:"Winter, open-centre on a permanent framework", feed:"Compost + potash spring", note:"Fruits on older wood — prune differently to blackcurrant.", tasks:[{name:"Winter prune",months:[7]},{name:"Feed",months:[9]},{name:"Net against birds",months:[12]}] },
  { name:"Whitecurrant", icon:"bush", plant:"Winter, bare-root", harvest:"Dec–Jan", hmon:[12,1], prune:"Winter, as redcurrant", feed:"Compost + potash spring", note:"Sweeter, milder redcurrant; same care.", tasks:[{name:"Winter prune",months:[7]},{name:"Feed",months:[9]}] },
  { name:"Gooseberry", icon:"bush", plant:"Winter", harvest:"Nov–Dec", hmon:[11,12], prune:"Open-centre prune in winter", feed:"Compost spring", note:"Watch for sawfly stripping the leaves.", tasks:[{name:"Winter prune",months:[7]},{name:"Feed",months:[9]},{name:"Check for sawfly",months:[10,11]}] },
  { name:"Cranberry", icon:"bush", plant:"Spring", harvest:"Mar–Apr", hmon:[3,4], prune:"Light, after harvest", feed:"Acid fertiliser in spring", note:"Low spreading mat; wants acidic, constantly moist soil.", tasks:[{name:"Acid feed",months:[9]}] },
  { name:"Strawberry", icon:"bush", plant:"Autumn–winter runners", harvest:"Oct–Jan", hmon:[10,11,12,1], prune:"Trim old leaves & runners after fruiting", feed:"Potash-rich feed at flowering", note:"Mulch with straw; replace plants every ~3 years.", tasks:[{name:"Trim old leaves & runners",months:[3]},{name:"Feed at flowering",months:[9]},{name:"Straw mulch",months:[10]}], availableIn:["garden","greenhouse"] },
];

const SECTION_KINDS = {
  garden:     { label:"Vegetable garden", icon:Sprout,        color:"#4F7888", uses:"beds" },
  greenhouse: { label:"Greenhouse",        icon:Home,          color:"#7FA05B", uses:"beds" },
  orchard:    { label:"Orchard",           icon:TreeDeciduous, color:"#5E7E4E", uses:"plants" },
  berry:      { label:"Berry patch",       icon:Cherry,        color:"#A23E55", uses:"plants" },
  paddock:    { label:"Paddock",           icon:Fence,         color:"#6E8B5A", uses:"stock", grazes:true },
  zone:       { label:"Chicken zone",      icon:Egg,            color:"#A8742A", uses:"zone" }, // a group of coops, laid out inside it
  coop:       { label:"Coop & run",        icon:Bird,           color:"#C28F2E", uses:"stock" },
};
// livestock species — which areas they live in, and the usual mob classes
const SPECIES = {
  sheep:   { label: "Sheep",         emoji: "🐑", areas: ["paddock"], classes: ["Ewes", "Lambs", "Hoggets", "Wethers", "Ram"], log: ["health", "drench", "shear", "weight", "wool", "meat", "note"] },
  goat:    { label: "Goats",         emoji: "🐐", areas: ["paddock"], classes: ["Does", "Kids", "Wethers", "Buck"], log: ["health", "drench", "weight", "milk", "meat", "note"] },
  cattle:  { label: "Cattle",        emoji: "🐄", areas: ["paddock"], classes: ["Cows", "Calves", "Steers", "Heifers", "Bull"], log: ["health", "drench", "weight", "milk", "meat", "note"] },
  pig:     { label: "Pigs",          emoji: "🐖", areas: ["paddock"], classes: ["Sows", "Weaners", "Growers", "Boar"], log: ["health", "weight", "meat", "note"] },
  chicken: { label: "Chickens",      emoji: "🐔", areas: ["coop"],    classes: ["Chick", "Pullet", "Hen", "Rooster", "Cockerel", "Broiler"], log: ["health", "weight", "eggs", "meat", "note"] },
};
const SP_MIGRATE = { broiler: "chicken", layer: "chicken" };
const CHICKEN_KLASS_FIX = { Hens: "Hen", Pullets: "Pullet", Broilers: "Broiler", Roosters: "Rooster", Chicks: "Chick" };
const speciesFor = (kind) => Object.entries(SPECIES).filter(([, v]) => v.areas.includes(kind)).map(([k, v]) => ({ key: k, ...v }));
const mobHead = (m) => (m && Array.isArray(m.individuals)) ? m.individuals.length : 0;
const mobClassCounts = (m) => { const counts = {}; (m.individuals || []).forEach((a) => { const c = a.klass || "—"; counts[c] = (counts[c] || 0) + 1; });
  const order = SPECIES[m.species]?.classes || []; return Object.keys(counts).sort((a, b) => ((order.indexOf(a) + 1) || 99) - ((order.indexOf(b) + 1) || 99)).map((c) => ({ klass: c, n: counts[c] })); };
// drop individualised mobs that have been emptied of animals, unless they carry whole-mob records
const pruneEmptyMobs = (sections) => sections.map((s) => ({ ...s, mobs: (s.mobs || []).filter((m) => !(Array.isArray(m.individuals) && m.individuals.length === 0 && (m.ferts || []).length === 0 && (m.history || []).length === 0)) }));

// species seasonal jobs. mode "calendar" = recurs in set months; "interval" = due N units after last done (read from the mob's journal). Months are southern-hemisphere.
const LIVESTOCK_TASKS = {
  sheep: [
    { name: "Facial eczema watch", mode: "calendar", months: [1, 2, 3, 4, 5], detail: "Warm, humid danger period (peak Feb–Apr) — follow local spore counts; zinc dosing or boluses; graze safer/longer pasture and don't force them into dead litter." },
    { name: "Flystrike watch", mode: "calendar", months: [11, 12, 1, 2, 3, 4], detail: "Warm, damp weather — check the back end and dags; crutch and consider a preventive pour-on." },
    { name: "Crutch", mode: "interval", every: 6, unit: "months", detail: "Crutch before lambing and again over summer to cut flystrike risk." },
    { name: "Shear", mode: "interval", every: 12, unit: "months", detail: "Main shear once the weather's settled warm." },
    { name: "Drench (worms)", mode: "interval", every: 6, unit: "weeks", detail: "Lambs over their first summer — ideally off faecal egg counts, not just the clock." },
    { name: "Lambing", mode: "calendar", months: [8, 9], detail: "Main lambing — set-stock on good cover, check ewes, watch for cast or trouble." },
  ],
  cattle: [
    { name: "Facial eczema watch", mode: "calendar", months: [1, 2, 3, 4, 5], detail: "Zinc dosing (young stock especially); watch spore counts; avoid grazing hard into the danger litter." },
    { name: "Calving", mode: "calendar", months: [7, 8, 9], detail: "Springer checks; magnesium pre-calving to ward off milk fever and grass staggers." },
    { name: "Drench young stock", mode: "interval", every: 8, unit: "weeks", detail: "Calves and yearlings carry the worms — drench to plan." },
  ],
  goat: [
    { name: "Facial eczema watch", mode: "calendar", months: [1, 2, 3, 4, 5], detail: "Goats are very susceptible — zinc dosing, safe pasture, and watch spore counts closely." },
    { name: "Drench (worms)", mode: "interval", every: 4, unit: "weeks", detail: "Goats need more frequent worm control than sheep — monitor and drench to plan." },
    { name: "Hoof trim", mode: "interval", every: 3, unit: "months", detail: "Check and trim hooves, more often in wet spells." },
    { name: "Kidding", mode: "calendar", months: [8, 9, 10], detail: "Spring kidding — shelter for the kids, keep an eye on the does." },
  ],
  pig: [
    { name: "Shade & wallow", mode: "calendar", months: [11, 12, 1, 2, 3], detail: "Pigs can't sweat — make sure of shade and a wallow through the summer heat." },
    { name: "Worm & condition check", mode: "interval", every: 6, unit: "months", detail: "Worm to a plan and check condition." },
  ],
  chicken: [
    { name: "Mite & coop check", mode: "interval", every: 4, unit: "weeks", detail: "Check for red mite and refresh bedding, more often in warm months." },
    { name: "Coop clean", mode: "interval", every: 2, unit: "weeks", detail: "Refresh bedding and clean out regularly." },
    { name: "Heat management", mode: "calendar", months: [12, 1, 2], detail: "Shade, cool water and airflow on hot days." },
    { name: "Winter lay", mode: "calendar", months: [5, 6, 7], detail: "Laying slows with the short days — add light if you want eggs through winter." },
  ],
};
const TASK_UNIT_DAYS = { days: 1, weeks: 7, months: 30 };
// merge built-in species with the person's edits (data.stockEdits overrides tasks/classes per species)
function buildStock(data) {
  const edits = (data && data.stockEdits) || {};
  const out = {};
  Object.entries(SPECIES).forEach(([key, base]) => { const e = edits[key] || {};
    out[key] = { key, label: e.label || base.label, emoji: base.emoji, areas: base.areas,
      classes: e.classes || base.classes, log: e.log || base.log || ["health", "weight", "note"], tasks: (e.tasks || LIVESTOCK_TASKS[key] || []) };
  });
  return out;
}
// when a task was last done for a mob (explicit task entries, plus matching journal actions)
function lastTaskDone(mob, name) { const n = name.toLowerCase(); let last = null;
  const scan = (arr) => (arr || []).forEach((f) => { const match = (f.type === "task" && f.task === name)
      || (f.type === "drench" && n.includes("drench")) || (f.type === "drench" && n.includes("worm"))
      || (f.type === "shear" && (n.includes("shear") || n.includes("crutch")));
    if (match && f.date && (!last || f.date > last)) last = f.date; });
  scan(mob.ferts); (mob.individuals || []).forEach((a) => scan(a.ferts));
  return last;
}
function intervalStatus(mob, task) {
  if (task.mode !== "interval") return null;
  const span = (task.every || 1) * (TASK_UNIT_DAYS[task.unit] || 1);
  const last = lastTaskDone(mob, task.name); const today = dayKey(new Date());
  if (!last) return { never: true, due: true, last: null };
  const nextDk = dayKey(new Date(last)) + span;
  return { never: false, due: today >= nextDk, overdue: today - nextDk, dueIn: nextDk - today, last };
}
// ---- coop care: things done to a whole coop rather than to one hen ----
// section.coopLog = [{ id, type:"grit", date } | { id, type:"hold", what, start, last|null, days }]
// A hold is treated feed that means "don't eat the eggs for a while". It starts the day she starts feeding it and runs until `days` days after
// the LAST day it was fed. While `last` is null she is still feeding it, so there is no end date yet.
const coopLogOf = (s) => Array.isArray(s && s.coopLog) ? s.coopLog : [];
const holdEnd = (h) => h.last ? addDays(h.last, Math.max(0, Number(h.days) || 0)) : null; // the last day eggs are held (null = still feeding)
const holdCovers = (h, iso) => { const d = dayStr(iso); return !!d && !!h.start && d >= dayStr(h.start) && (!h.last || d <= holdEnd(h)); };
const eggsHeldOn = (s, iso) => coopLogOf(s).some((e) => e.type === "hold" && holdCovers(e, iso));
// what is stopping the eggs being eaten from this coop right now (null when nothing is)
function holdSummary(s, today = todayISO()) {
  const hs = coopLogOf(s).filter((e) => e.type === "hold" && holdCovers(e, today)); if (!hs.length) return null;
  const ongoing = hs.find((h) => !h.last);
  if (ongoing) return { ongoing: true, until: null, what: ongoing.what, hold: ongoing };
  const until = hs.map(holdEnd).sort().pop(); const hold = hs.find((h) => holdEnd(h) === until);
  return { ongoing: false, until, what: hold.what, hold };
}
const lastGrit = (s) => coopLogOf(s).filter((e) => e.type === "grit" && e.date).map((e) => dayStr(e.date)).sort().pop() || null;
const agoLabel = (iso) => { const n = daysBetween(iso, todayISO());
  return n <= 0 ? "today" : n === 1 ? "yesterday" : n < 14 ? `${n} days ago` : n < 60 ? `${Math.round(n / 7)} weeks ago` : `${Math.round(n / 30)} months ago`; };
// tidy whatever was saved: drop broken entries, keep dates as plain YYYY-MM-DD, keep the days sensible
function cleanCoopLog(list) {
  const iso = (v) => /^\d{4}-\d{2}-\d{2}/.test(String(v || "")) ? dayStr(v) : null; const out = []; const seen = new Set();
  (Array.isArray(list) ? list : []).forEach((e) => { if (!e || typeof e !== "object") return;
    const id = e.id && !seen.has(e.id) ? e.id : uid(); seen.add(id);
    if (e.type === "grit") { const date = iso(e.date); if (date) out.push({ id, type: "grit", date }); }
    else if (e.type === "hold") { const start = iso(e.start); if (!start) return; let last = iso(e.last); if (last && last < start) last = start;
      out.push({ id, type: "hold", what: String(e.what || "").slice(0, 80), start, last, days: Math.min(365, Math.max(0, Math.round(Number(e.days) || 0))) }); } });
  return out;
}
// eggs a coop's journal says were laid on a date it was on hold
const heldEggsIn = (s) => (s.mobs || []).filter((m) => m.species === "chicken").reduce((n, m) => n + (m.ferts || []).filter((f) => f.type === "eggs" && f.qty != null && eggsHeldOn(s, f.date)).reduce((q, f) => q + (Number(f.qty) || 0), 0), 0);

// livestock journal entry kinds
const STOCK_LOG = {
  health: { label: "Health / treatment", icon: "💉" },
  drench: { label: "Drench", icon: "💧" },
  shear: { label: "Shear / crutch", icon: "✂️" },
  weight: { label: "Weight", icon: "⚖️", unit: "kg" },
  eggs: { label: "Eggs", icon: "🥚", unit: "eggs", product: true },
  milk: { label: "Milk", icon: "🥛", unit: "L", product: true },
  wool: { label: "Wool", icon: "🧶", unit: "kg", product: true },
  meat: { label: "Meat", icon: "🥩", unit: "kg", product: true },
  birth: { label: "Births", icon: "🐣", count: true },
  death: { label: "Deaths", icon: "❌", count: true },
  sold: { label: "Sold", icon: "🏷️", count: true },
  note: { label: "Note", icon: "📝" },
};
// suggested transient states per species (you can add your own too)
const STOCK_STATES = {
  sheep:   ["In-lamb", "Lambing", "Lame", "Flystruck", "Unwell", "Bottle/orphan"],
  goat:    ["In-kid", "Kidding", "Lame", "Unwell", "Bottle/orphan"],
  cattle:  ["In-calf", "Springer", "Calving", "Lame", "Unwell"],
  pig:     ["In-pig", "Farrowing", "Unwell"],
  chicken: ["Clucky / broody", "Moulting", "Off-lay", "Unwell", "Isolated"],
};
// suggested breeds per species (free text — these just populate a picklist)
const STOCK_BREEDS = {
  sheep:   ["Romney", "Suffolk", "Wiltshire", "Perendale", "Coopworth", "Dorper", "East Friesian", "Texel"],
  goat:    ["Boer", "Saanen", "Nubian", "Toggenburg", "Feral"],
  cattle:  ["Angus", "Hereford", "Jersey", "Friesian", "Kiwicross", "Highland", "Dexter", "Belted Galloway"],
  pig:     ["Kunekune", "Berkshire", "Large Black", "Tamworth", "Duroc"],
  chicken: ["Brown Shaver", "Hyline Brown", "Plymouth Rock", "Orpington", "Wyandotte", "Leghorn", "Rhode Island Red", "Silkie", "Australorp", "Araucana", "Frizzle", "Barnevelder", "Light Sussex", "Pekin"],
};

// plural headings for the "Areas at a glance" list, which groups areas by type
const KIND_PLURAL = { garden: "Vegetable gardens", greenhouse: "Greenhouses", orchard: "Orchards", berry: "Berry patches", paddock: "Paddocks", zone: "Chicken zones", coop: "Coops & runs" };
// areas ordered by type (same order as the add-area buttons), then alphabetically by name ("Orchard 2" before "Orchard 10");
// the hidden scattered-trees area always goes last
function sortedAreas(sections) {
  const order = Object.keys(SECTION_KINDS);
  const byName = (a, b) => String(a.name || "").localeCompare(String(b.name || ""), undefined, { numeric: true, sensitivity: "base" });
  const top = sections.filter((s) => !s.parentId).sort((a, b) => (a.loose ? 1 : 0) - (b.loose ? 1 : 0) || order.indexOf(a.kind) - order.indexOf(b.kind) || byName(a, b));
  const out = [];
  top.forEach((s) => { out.push(s); sections.filter((c) => c.parentId === s.id).sort(byName).forEach((c) => out.push(c)); }); // a zone's coops follow it
  return out;
}
const areaGroup = (s, all = []) => { if (s.parentId) { const p = all.find((x) => x.id === s.parentId); if (p) return areaGroup(p, all); } return s.loose ? "loose" : s.kind; };

// animals living in a stock area, summed by species — for the little icons on the property map
function stockBadges(s) {
  const by = {}; (s.mobs || []).forEach((m) => { const n = mobHead(m); if (n) by[m.species] = (by[m.species] || 0) + n; });
  return Object.entries(by).map(([sp, n]) => ({ sp, n, emoji: SPECIES[sp]?.emoji || "🐾" }));
}
// total real-world area (m²) of the beds in a garden/greenhouse, when the area's size is known
function bedAreaM2(s, secReal) {
  if (!secReal) return null;
  const t = (s.beds || []).reduce((n, b) => { const r = realOf(b.w, b.h, secReal); return n + (r ? r.w * r.l : 0); }, 0);
  return t > 0 ? Math.round(t) : null;
}
// --- chicken zones: an area that holds coops. A coop inside a zone is still a normal coop area (so its animals, egg logs,
// reports and jobs all work as before); it just carries parentId and its box is a % of the zone instead of the property.
const kidsOf = (sections, zoneId) => sections.filter((s) => s.parentId === zoneId);

// animals living in an area; a zone adds up all its coops
function areaBadges(sections, s) {
  if (SECTION_KINDS[s.kind]?.uses === "zone") {
    const by = {}; kidsOf(sections, s.id).forEach((c) => stockBadges(c).forEach((b) => { by[b.sp] = (by[b.sp] || 0) + b.n; }));
    return Object.entries(by).map(([sp, n]) => ({ sp, n, emoji: SPECIES[sp]?.emoji || "🐾" }));
  }
  return stockBadges(s);
}

// the box (in % of the property) that comfortably surrounds some coops
function zoneBoxAround(coops) {
  const x0 = Math.min(...coops.map((c) => c.x)), y0 = Math.min(...coops.map((c) => c.y));
  const x1 = Math.max(...coops.map((c) => c.x + c.w)), y1 = Math.max(...coops.map((c) => c.y + c.h));
  const padX = Math.max(1.5, (x1 - x0) * 0.12), padY = Math.max(1.5, (y1 - y0) * 0.12);
  const x = clamp(x0 - padX, 0, 100), y = clamp(y0 - padY, 0, 100);
  return { x, y, w: clamp(x1 + padX, 0, 100) - x, h: clamp(y1 + padY, 0, 100) - y };
}

// bring standalone coops into a zone: each keeps exactly the same spot and real-world size (its box is just re-expressed relative to the zone)
function adoptCoops(d, zoneId, coopIds) {
  const z = d.sections.find((s) => s.id === zoneId); if (!z) return d;
  const ids = new Set(coopIds);
  return { ...d, sections: d.sections.map((c) => {
    if (!ids.has(c.id) || c.kind !== "coop" || c.parentId) return c;
    const w = Math.min(100, c.w / z.w * 100), h = Math.min(100, c.h / z.h * 100);
    return { ...c, parentId: z.id, x: clamp((c.x - z.x) / z.w * 100, 0, 100 - w), y: clamp((c.y - z.y) / z.h * 100, 0, 100 - h), w, h };
  }) };
}

// delete a zone but keep its coops (and animals): they go back onto the property map where they were
function releaseCoops(d, zoneId) {
  const z = d.sections.find((s) => s.id === zoneId); if (!z) return d;
  return { ...d, sections: d.sections.filter((s) => s.id !== zoneId).map((c) => {
    if (c.parentId !== zoneId) return c;
    const { parentId, ...rest } = c;
    return { ...rest, x: z.x + c.x / 100 * z.w, y: z.y + c.y / 100 * z.h, w: Math.max(0.2, c.w / 100 * z.w), h: Math.max(0.2, c.h / 100 * z.h) };
  }) };
}

// animals still in an area that gets deleted are archived rather than lost (same treatment as removing a mob)
function mobsToArchive(section) {
  return (section.mobs || []).flatMap((mob) => (mob.individuals || []).map((a) => ({ ...a, species: mob.species, klass: a.klass || mob.klass, fromMob: mob.name || SPECIES[mob.species]?.label, fromArea: section.name, status: "removed", archived: todayISO() })));
}

// where to drop a new tree so it never lands on top of the ones already there: the centre if it's free, otherwise the nearest free
// spot spiralling outwards (positions are % of the map)
function nextTreeSpot(plants, dia = 12) {
  const gap = Math.max(7, dia * 0.9);
  const free = (x, y) => (plants || []).every((p) => Math.hypot((p.x ?? 0) - x, (p.y ?? 0) - y) >= gap);
  if (free(50, 50)) return { x: 50, y: 50 };
  for (let r = gap; r <= 46; r += gap * 0.6) {
    const n = Math.max(6, Math.round(2 * Math.PI * r / gap));
    for (let i = 0; i < n; i++) { const a = (2 * Math.PI * i) / n, x = 50 + r * Math.cos(a), y = 50 + r * Math.sin(a); if (x >= 4 && x <= 96 && y >= 4 && y <= 96 && free(x, y)) return { x, y }; }
  }
  return { x: 50, y: 50 };
}

// where to drop a new bed so it doesn't land on top of the others: the free spot nearest the middle (positions/sizes are % of the area)
function nextBedSpot(beds, w, h) {
  const hit = (x, y) => (beds || []).some((b) => x < b.x + b.w && x + w > b.x && y < b.y + b.h && y + h > b.y);
  let best = null;
  for (let y = 3; y <= 97 - h; y += 3) for (let x = 3; x <= 97 - w; x += 3) {
    if (hit(x, y)) continue;
    const d = Math.hypot(x + w / 2 - 50, y + h / 2 - 50);
    if (!best || d < best.d) best = { x, y, d };
  }
  return best ? { x: best.x, y: best.y } : { x: Math.max(0, 50 - w / 2), y: Math.max(0, 50 - h / 2) };
}

// --- moving trees between areas (for merging areas) ---
const plantAreas = (sections) => sections.filter((s) => SECTION_KINDS[s.kind]?.uses === "plants");
// move plants from one plant area to another, keeping each at the same spot on the property and the same real size
function transferPlants(d, fromId, plantIds, toId) {
  if (fromId === toId) return d;
  const src = d.sections.find((s) => s.id === fromId), tgt = d.sections.find((s) => s.id === toId);
  if (!src || !tgt) return d;
  const ids = new Set(plantIds); const moving = (src.plants || []).filter((p) => ids.has(p.id)); if (!moving.length) return d;
  const boxOf = (a) => a.loose ? { x: 0, y: 0, w: 100, h: 100 } : a;
  const realOfArea = (a) => a.loose ? d.dimM : realOf(a.w, a.h, d.dimM);
  const sb = boxOf(src), tb = boxOf(tgt), sr = realOfArea(src), tr = realOfArea(tgt);
  const converted = moving.map((p) => {
    const ax = sb.x + p.x / 100 * sb.w, ay = sb.y + p.y / 100 * sb.h;
    const out = { ...p, x: clamp((ax - tb.x) / tb.w * 100, 3, 97), y: clamp((ay - tb.y) / tb.h * 100, 3, 97) };
    if (sr && tr) {
      if (p.shape === "hedge") { const r = realOf(p.w ?? 30, p.h ?? 8, sr); if (r) Object.assign(out, boxFromReal(r, tr)); }
      else { const isBush = p.icon === "bush" || p.icon === "cane"; out.dia = clamp((p.dia ?? (isBush ? 8 : 12)) / 100 * sr.w / tr.w * 100, 0.2, 80); }
    }
    return out;
  });
  return { ...d, sections: d.sections.map((a) => a.id === fromId ? { ...a, plants: (a.plants || []).filter((p) => !ids.has(p.id)) } : a.id === toId ? { ...a, plants: [...(a.plants || []), ...converted] } : a) };
}

function sectionCountLabel(s, all) {
  const k = SECTION_KINDS[s.kind];
  let n, word;
  if (k.uses === "beds") { n = (s.beds || []).length; word = "bed"; }
  else if (k.uses === "zone") { n = all ? kidsOf(all, s.id).length : 0; word = "coop"; }
  else if (k.uses === "plants") { n = (s.plants || []).length; word = "plant"; }
  else { n = (s.mobs || []).length; word = "mob"; }
  return { n, text: n ? `${n} ${word}${n === 1 ? "" : "s"}` : "empty" };
}

// ===================== persistence & helpers ======================
// Bump APP_BUILD on every deploy — it's shown in the header & settings so you
// can confirm the live site has refreshed to the latest version.
const APP_BUILD = "2026-12-08 · build 162";
const BUILD_NUM = Number((APP_BUILD.match(/build (\d+)/) || [])[1]) || 0;
// SCHEMA_VERSION: raise this whenever saved data changes shape in a way an OLDER copy of the app would mangle (a new kind of area,
// a new nesting rule…). Every save is stamped with it; a copy of the app that meets data from a newer layout refuses to save over it.
// 1 = everything up to the scattered-trees area; 2 = scattered-trees area + chicken zones;
// 3 = breakfence breaks inside paddocks (only stamped when a paddock actually has breaks, so older copies aren't locked out for nothing).
const SCHEMA_VERSION = 3;
const KEY = "glenbrook-garden:v2";
const uid = () => Math.random().toString(36).slice(2, 9);
const isoOf = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
const todayISO = () => isoOf(new Date());
// A calendar day, as "YYYY-MM-DD": a stored date string as-is, or a Date's LOCAL day. Plantings are compared by DAY, never by instant:
// "2026-11-30" parses as midnight UTC, which in NZ is 1pm local — so anything dated today looked "in the future" (hidden, or marked
// planned) every morning until the afternoon.
const dayStr = (v) => !v ? "" : typeof v === "string" ? v.slice(0, 10) : isoOf(v);
const fmtDate = (iso) => { if (!iso) return "—"; const d = new Date(iso); return `${d.getDate()} ${MONTHS[d.getMonth()]} ${d.getFullYear()}`; };
const addDays = (iso, n) => { const d = new Date(iso); d.setDate(d.getDate() + n); return isoOf(d); };
const dayKey = (d) => Math.floor((d.getTime() - d.getTimezoneOffset() * 60000) / 86400000);
const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));
// name search that ignores case and macrons/accents, so "kumara" finds "Kūmara" (and vice versa)
const foldText = (s) => String(s || "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
const nameMatches = (name, query) => { const q = foldText(query).trim(); return !q || foldText(name).includes(q); };

/* --- storage layer ---------------------------------------------------------
 * In the in-chat preview an injected window.storage is used. As a standalone
 * site that doesn't exist, so we fall back to IndexedDB — which (unlike
 * localStorage's ~5MB) comfortably holds the uploaded satellite/bed images.
 * Same code, both environments; data is keyed to the site address, so
 * redeploying new versions to the same URL keeps every bed.                 */
const hasHostStorage = () => typeof window !== "undefined" && window.storage && typeof window.storage.get === "function";
const IDB_DB = "glenbrook-garden", IDB_STORE = "kv";
function idbOpen() {
  return new Promise((res, rej) => {
    const rq = indexedDB.open(IDB_DB, 1);
    rq.onupgradeneeded = () => { const db = rq.result; if (!db.objectStoreNames.contains(IDB_STORE)) db.createObjectStore(IDB_STORE); };
    rq.onsuccess = () => res(rq.result); rq.onerror = () => rej(rq.error);
  });
}
async function idbGet(key) { const db = await idbOpen(); return new Promise((res, rej) => { const tx = db.transaction(IDB_STORE, "readonly"); const rq = tx.objectStore(IDB_STORE).get(key); rq.onsuccess = () => res(rq.result ?? null); rq.onerror = () => rej(rq.error); }); }
async function idbSet(key, value) { const db = await idbOpen(); return new Promise((res, rej) => { const tx = db.transaction(IDB_STORE, "readwrite"); tx.objectStore(IDB_STORE).put(value, key); tx.oncomplete = () => res(); tx.onerror = () => rej(tx.error); }); }

async function rawGet(key) {
  if (hasHostStorage()) { const r = await window.storage.get(key); return r && r.value != null ? r.value : null; }
  try { return await idbGet(key); } catch (e) { try { return localStorage.getItem(key); } catch { return null; } }
}
async function rawSet(key, value) {
  if (hasHostStorage()) { await window.storage.set(key, value); return; }
  try { await idbSet(key, value); } catch (e) { try { localStorage.setItem(key, value); } catch {} }
}

const blank = { propertyName: "Our Lifestyle Block", bg: null, sections: [], place: DEFAULT_PLACE, customPlants: { veg: [], fruit: [], berry: [] }, plantEdits: {}, harvests: [], meatLog: [], customBreeds: {}, eggLedger: { feed: [], sales: [], purchases: [], birdSales: [] }, viewMode: "auto", phoneLanding: "season", skips: {}, snoozes: {}, stockDone: {} };

function normalize(d) {
  if (!d) return blank;
  let base;
  // migrate v1 (flat beds) into a single garden section
  if (d.beds && !d.sections) {
    const beds = d.beds.map((b) => ({
      id: b.id, name: b.name, kind: b.kind === "tree" ? "tree" : "veg",
      x: b.x, y: b.y, w: b.w, h: b.h, cols: 4, rows: 3, notes: b.notes || "",
      cells: (b.plantings || []).map((p, i) => ({
        id: uid(), r: Math.floor(i / 4), c: i % 4, plant: p.plant, fam: p.fam,
        planted: todayISO(), removed: null, ferts: [], notes: "",
      })),
    }));
    base = { ...blank, propertyName: d.propertyName || blank.propertyName,
      sections: [{ id: uid(), name: "Main garden", kind: "garden", x: 30, y: 30, w: 40, h: 35, bg: d.bg || null, beds, plants: [] }] };
  } else {
    base = { ...blank, ...d, sections: (d.sections || []).map((s) => ({ ...s, beds: s.beds || [], plants: s.plants || [] })), place: d.place || DEFAULT_PLACE,
      customPlants: { veg: [], fruit: [], berry: [], ...(d.customPlants || {}) }, plantEdits: d.plantEdits || {}, harvests: d.harvests || [], meatLog: d.meatLog || [] };
  }
  // migrate each bed from one-crop-per-cell into grouped plantings on a 0.25 m grid; migrate counted mobs into named animals
  const FRUIT_RENAME = { "Peach / Nectarine": "Peach", "Mandarin / Orange": "Mandarin" };
  base.sections = base.sections.map((s) => { const sr = realOf(s.w, s.h, base.dimM);
    return { ...s, beds: (s.beds || []).map((b) => {
      if (b.plantings) return b;
      const grid = bedFineGrid(b, realOf(b.w, b.h, sr));
      return { ...b, plantings: cellsToPlantings(b, grid), grid: { w: grid.gw, h: grid.gh }, sq: grid.sq };
    }),
    plants: (s.plants || []).map((p) => FRUIT_RENAME[p.plant] ? { ...p, plant: FRUIT_RENAME[p.plant] } : p),
    mobs: (s.mobs || []).map((m) => {
      const species = SP_MIGRATE[m.species] || m.species; const fixK = (k) => species === "chicken" ? (CHICKEN_KLASS_FIX[k] || k) : k;
      if (Array.isArray(m.individuals) && m.individuals.length) { const { count, ...rest } = m; return { ...rest, species, klass: fixK(m.klass), individuals: m.individuals.map((a) => ({ ...a, klass: fixK(a.klass) })) }; }
      const n = m.count || 0; const klass = fixK(m.klass) || SPECIES[species]?.classes?.[0] || "Animal";
      const individuals = Array.from({ length: n }, (_, i) => ({ id: uid(), name: `${klass} ${i + 1}`, klass, born: "", notes: "", ferts: [] }));
      const { count, ...rest } = m; return { ...rest, species, klass, individuals };
    }) };
  });
  base.archive = (base.archive || []).map((r) => ({ ...r, species: SP_MIGRATE[r.species] || r.species }));
  base.harvests = (base.harvests || []).map((h) => FRUIT_RENAME[h.plant] ? { ...h, plant: FRUIT_RENAME[h.plant] } : h);
  // existing plantings carry the family they were given when planted — if a crop's canonical family
  // changes later (e.g. silverbeet/spinach moved out of the root group), resync already-planted records too
  const VEG_FAM_BY_NAME = {}; VEG.forEach((v) => { VEG_FAM_BY_NAME[v.name] = v.fam; });
  base.sections = base.sections.map((s) => ({ ...s, beds: (s.beds || []).map((b) => b.plantings ? { ...b, plantings: b.plantings.map((p) => {
    const f = VEG_FAM_BY_NAME[p.plant]; return (f && f !== p.fam) ? { ...p, fam: f } : p; }) } : b) }));
  // a planned planting that hasn't been confirmed keeps rolling forward (stays a plan) until it's marked planted
  const _tomorrow = addDays(todayISO(), 1);
  base.sections = base.sections.map((s) => ({ ...s, beds: (s.beds || []).map((b) => b.plantings ? { ...b, plantings: b.plantings.map((p) => (p.planned && !p.confirmed && p.planted && p.planted <= todayISO()) ? { ...p, planted: _tomorrow } : p) } : b) }));
  { const _hh = (q) => (q && q.harvestHold !== undefined) ? { ...q, harvestHold: cleanHarvestHold(q.harvestHold) } : q;
    base.sections = base.sections.map((s) => ({ ...s, ...(s.beds ? { beds: s.beds.map((b) => b.plantings ? { ...b, plantings: b.plantings.map(_hh) } : b) } : {}), ...(s.plants ? { plants: s.plants.map(_hh) } : {}) })); }
  if (base.stockEdits) { const e = { ...base.stockEdits }; ["layer", "broiler"].forEach((k) => { if (e[k]) { e.chicken = e.chicken || e[k]; delete e[k]; } }); base.stockEdits = e; }
  base.sections = base.sections.filter((s) => SECTION_KINDS[s.kind]);
  { // an out-of-date copy of the app can drop a chicken zone but keep the coops inside it. Rebuild the zone so they're grouped again
    // (their layout inside it is intact; only the zone's own position/size on the property is lost, so it returns mid-map to be placed).
    const known = new Set(base.sections.map((s) => s.id)); const missing = [];
    base.sections.forEach((s) => { if (s.parentId && !known.has(s.parentId) && !missing.includes(s.parentId)) missing.push(s.parentId); });
    if (missing.length) {
      lastRepairs.zones += missing.length;
      base.sections = [...base.sections, ...missing.map((pid, i) => ({ id: pid, name: "Chicken zone (restored)", kind: "zone", x: 28 + i * 4, y: 28 + i * 4, w: 24, h: 24, bg: null, beds: [], plants: [], mobs: [] }))];
    } }
  // Areas show a live crop of the property photo; older builds saved a per-area image.
  // Strip those leftovers so every area falls back to the crop consistently.
  base.sections = base.sections.map((s) => { const { bg, bgAR, ...rest } = s;
    return { ...rest, beds: (rest.beds || []).map((b) => { const { bg: bbg, bgAR: bbgAR, ...brest } = b; return brest; }) }; });
  base.eggLedger = { feed: (base.eggLedger?.feed) || [], sales: (base.eggLedger?.sales) || [], purchases: (base.eggLedger?.purchases) || [], birdSales: (base.eggLedger?.birdSales) || [] };
  base.skips = base.skips || {};
  base.ignored = base.ignored || {};
  base.stockDone = base.stockDone || {};
  { const _td = todayISO(); base.snoozes = Object.fromEntries(Object.entries(base.snoozes || {}).filter(([, v]) => typeof v === "string" && v >= _td)); }
  base.viewMode = base.viewMode || "auto"; base.phoneLanding = base.phoneLanding || "season";
  base.sections = pruneEmptyMobs(base.sections);
  base.sections = base.sections.map((s) => (s.kind === "paddock" && s.breaks) ? { ...s, breaks: cleanBreakList(s.breaks) } : s);
  base.sections = base.sections.map((s) => s.coopLog ? { ...s, coopLog: cleanCoopLog(s.coopLog) } : s);
  return base;
}

// ---- version guard: stop an out-of-date copy of the app from saving over data a newer copy has written ----
const schemaOf = (d) => Number(d && d.schemaVersion) || 1;
const buildOf = (d) => Number(d && d.savedByBuild) || 0;
// short, readable reason for a failed sync (shown in Settings so a bad setup can be diagnosed from a phone)
const errText = (e) => { try { const m = (e && (e.message || e.error_description || e.details)) || String(e); const c = e && (e.code || e.status); return String(m).slice(0, 160) + (c ? ` [${c}]` : ""); } catch { return "unknown error"; } };
const stampOf = (d) => ({ ...d, schemaVersion: hasBreaks(d) ? 3 : 2, savedByBuild: BUILD_NUM });
// hard = the data uses a newer layout than this copy understands (opening + saving it could scramble it)
// soft = saved by a newer build, but a layout we understand
function versionStatus(d) {
  if (!d || typeof d !== "object") return null;
  if (schemaOf(d) > SCHEMA_VERSION) return { level: "hard", build: buildOf(d) };
  if (buildOf(d) > BUILD_NUM) return { level: "soft", why: "data", build: buildOf(d) };
  return null;
}
// an out-of-date copy drops areas it doesn't know (a chicken zone) but keeps the coops that were inside it
function hasOrphanedCoops(d) { const secs = (d && d.sections) || []; const ids = new Set(secs.map((x) => x.id)); return secs.some((x) => x.parentId && !ids.has(x.parentId)); }

let writeLocked = false;      // once set, nothing is saved or pushed until the app is reloaded with a newer build
let noticeSink = null, pendingNotice = null;
const emitNotice = (n) => { if (n.level === "hard") writeLocked = true; if (!(pendingNotice && pendingNotice.level === "hard" && n.level !== "hard")) pendingNotice = n; if (noticeSink) noticeSink(n); };
let localHadOrphans = false;  // our own stored copy had coops cut off from their zone
let lastRepairs = { zones: 0 }; // what normalize() had to rebuild, so the app can tell the person

// read the version stamp straight out of the stored text (cheap — no need to parse a multi-MB garden on every save)
const peekStamp = (txt) => { const a = /"schemaVersion":\s*(\d+)/.exec(txt || ""), b = /"savedByBuild":\s*(\d+)/.exec(txt || ""); return { schemaVersion: a ? Number(a[1]) : 1, savedByBuild: b ? Number(b[1]) : 0 }; };

function inspectLoaded(raw) {
  const st = versionStatus(raw);
  if (st) emitNotice(st.level === "hard" ? st : { level: "soft", why: "data", build: st.build });
  if (hasOrphanedCoops(raw)) localHadOrphans = true;
}
async function loadData() {
  try { const v = await rawGet(KEY); if (v) { const raw = JSON.parse(v); inspectLoaded(raw); return normalize(raw); } } catch (e) {}
  try { const old = await rawGet("glenbrook-garden:v1"); if (old) return normalize(JSON.parse(old)); } catch (e) {}
  return blank;
}
async function saveData(d) {
  if (writeLocked) return;
  try {
    // look at what's already stored before overwriting it: another tab or device running a newer app may have saved since we loaded
    const cur = await rawGet(KEY);
    if (cur) { const st = versionStatus(peekStamp(cur)); if (st && st.level === "hard") { emitNotice(st); return; } }
    if (writeLocked) return;
    await rawSet(KEY, JSON.stringify(stampOf(d)));
  } catch (e) { console.error(e); }
}

// fetch the latest app files, bypassing every cache, and swap them in (your saved garden isn't touched)
async function updateApp() {
  try {
    if (typeof navigator !== "undefined" && navigator.serviceWorker && navigator.serviceWorker.getRegistrations) {
      const regs = await navigator.serviceWorker.getRegistrations(); await Promise.all(regs.map((r) => r.unregister()));
    }
    if (typeof caches !== "undefined" && caches.keys) { const keys = await caches.keys(); await Promise.all(keys.map((k) => caches.delete(k))); }
  } catch (e) {}
  location.reload();
}
// has a newer version of the app been published? Compare the script this page is running with the one a fresh visit would get.
// true = yes, false = up to date, null = couldn't tell (offline etc.)
async function newerDeployAvailable() {
  try {
    const mine = [...document.scripts].map((el) => el.getAttribute("src") || "").find((u) => /assets\/index-[\w-]+\.js/.test(u));
    if (!mine) return false;
    const r = await fetch(`./index.html?_=${Date.now()}`, { cache: "no-store" });
    if (!r.ok) return null;
    const m = (await r.text()).match(/assets\/index-[\w-]+\.js/);
    return m ? !mine.includes(m[0]) : null;
  } catch (e) { return null; }
}

// the "your app is out of date" screen (hard) and the banners (soft / info)
function UpdateNotice({ notice, onDismiss, onViewOnly }) {
  const [busy, setBusy] = useState(false);
  if (!notice) return null;
  const update = () => { setBusy(true); updateApp(); };
  if (notice.level === "hard" && !notice.viewOnly) return (
    <div style={{ position: "fixed", inset: 0, zIndex: 300, background: "rgba(20,28,22,.78)", display: "flex", alignItems: "center", justifyContent: "center", padding: 18 }}>
      <div style={{ ...card, maxWidth: 420, width: "100%", padding: 22, textAlign: "center" }}>
        <div style={{ fontSize: 34, lineHeight: 1 }}>🔄</div>
        <h2 style={{ fontFamily: "'Fraunces', Georgia, serif", fontSize: 21, color: C.fernDk, margin: "10px 0 8px" }}>Please update the app</h2>
        <p style={{ fontSize: 13.5, color: C.ink, lineHeight: 1.55, margin: "0 0 8px" }}>Your garden was last saved by a newer version of this app{notice.build ? ` (build ${notice.build})` : ""}. This copy is build {BUILD_NUM} and is out of date — if it carried on, it could scramble your garden.</p>
        <p style={{ fontSize: 13.5, color: C.ink, lineHeight: 1.55, margin: "0 0 14px" }}><strong>Nothing has been changed or saved.</strong> Tap <strong>Update now</strong> to fetch the latest version; your garden stays exactly as it is.</p>
        <button onClick={update} style={{ ...btn(C.fern), width: "100%", justifyContent: "center" }}>{busy ? "Updating…" : "Update now"}</button>
        <button onClick={onViewOnly} style={{ ...linkBtn, marginTop: 14, fontSize: 12 }}>Just let me look (read-only — nothing will be saved)</button>
      </div>
    </div>);
  const tone = notice.level === "hard" ? C.beet : notice.level === "info" ? C.fern : C.harvest;
  const text = notice.level === "hard" ? "Read-only — this copy of the app is out of date, so nothing you change is being saved."
    : notice.level === "info" ? notice.msg
    : notice.why === "deploy" ? "A newer version of the app has been published."
    : `Your garden was last saved by a newer version of the app (build ${notice.build}); this copy is build ${BUILD_NUM}.`;
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 10, flexWrap: "wrap", padding: "calc(8px + env(safe-area-inset-top, 0px)) 14px 8px", background: hexA(tone, .12), borderBottom: `1px solid ${hexA(tone, .5)}`, fontSize: 12.5, color: C.ink, lineHeight: 1.45 }}>
      <span style={{ flex: "1 1 220px" }}>{text}{notice.level === "soft" ? " Update to stay in step with your other devices." : ""}</span>
      {notice.level !== "info" && <button onClick={update} style={{ ...btn(tone), padding: "6px 12px", fontSize: 12.5 }}>{busy ? "Updating…" : "Update now"}</button>}
      {notice.level !== "hard" && <button onClick={onDismiss} style={iconBtn} title="Dismiss"><X size={15} /></button>}
    </div>);
}

// shown when you sign into an empty account on a phone/computer that is holding a different account's garden
function AccountSwitchPrompt({ email, onBlank, onKeep, onSignOut }) {
  return (
    <div style={{ position: "fixed", inset: 0, zIndex: 310, background: "rgba(20,28,22,.78)", display: "flex", alignItems: "center", justifyContent: "center", padding: 18 }}>
      <div style={{ ...card, maxWidth: 420, width: "100%", padding: 22 }}>
        <h2 style={{ fontFamily: "'Fraunces', Georgia, serif", fontSize: 20, color: C.fernDk, margin: "0 0 8px", textAlign: "center" }}>Whose garden is this?</h2>
        <p style={{ fontSize: 13.5, color: C.ink, lineHeight: 1.55, margin: "0 0 8px" }}>You've signed in{email ? <> as <strong>{email}</strong></> : ""}, and that account is empty. But this device is still holding a garden from a <strong>different account</strong>.</p>
        <p style={{ fontSize: 13.5, color: C.ink, lineHeight: 1.55, margin: "0 0 14px" }}>Nothing has been uploaded yet. What should this account start with?</p>
        <button onClick={onBlank} data-switch="blank" style={{ ...btn(C.fern), width: "100%", justifyContent: "center" }}>Start with a blank garden</button>
        <p style={{ fontSize: 11.5, color: C.muted, margin: "5px 0 12px", lineHeight: 1.45 }}>The other account's garden stays safe in the cloud — sign back in to it any time.</p>
        <button onClick={onKeep} data-switch="keep" style={{ ...btnOutline(C.fern), width: "100%", justifyContent: "center" }}>Use the garden on this device</button>
        <p style={{ fontSize: 11.5, color: C.muted, margin: "5px 0 0", lineHeight: 1.45 }}>Copies it into this account. Pick this if it's really yours.</p>
        <div style={{ textAlign: "center", marginTop: 14 }}><button onClick={onSignOut} data-switch="signout" style={{ ...linkBtn, fontSize: 12 }}>Sign out instead</button></div>
      </div>
    </div>);
}

// Settings: check for a newer version on demand
function UpdateChecker() {
  const [st, setSt] = useState("idle"); // idle | checking | latest | newer | unsure
  const [busy, setBusy] = useState(false);
  const check = async () => { setSt("checking"); const r = await newerDeployAvailable(); setSt(r === null ? "unsure" : r ? "newer" : "latest"); };
  return (
    <div style={{ marginTop: 8, display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
      <button onClick={check} disabled={st === "checking"} style={{ ...btnOutline(C.fern), padding: "6px 11px", fontSize: 12.5 }}><RefreshCw size={13} /> {st === "checking" ? "Checking…" : "Check for updates"}</button>
      {st === "latest" && <span style={{ fontSize: 12, color: C.fern }}>✓ You have the latest version.</span>}
      {st === "unsure" && <span style={{ fontSize: 12, color: C.muted }}>Couldn't check right now (offline?).</span>}
      {st === "newer" && <><span style={{ fontSize: 12, color: C.harvest, fontWeight: 600 }}>A newer version is available.</span><button onClick={() => { setBusy(true); updateApp(); }} style={{ ...btn(C.harvest), padding: "6px 11px", fontSize: 12.5 }}>{busy ? "Updating…" : "Update now"}</button></>}
    </div>);
}

// --- sync safety: never let a blank/new device clobber a real cloud garden ---
const isEmptyGarden = (d) => !d || ((d.sections || []).length === 0 && !d.bg);
const _syncKey = (uid) => `glenbrook-garden:synced:${uid || "anon"}`;
const hasSyncedBefore = (uid) => { try { return localStorage.getItem(_syncKey(uid)) === "1"; } catch { return false; } };
// which account the garden stored on THIS device belongs to. Without it, signing into a second (empty) account on the same phone would
// quietly upload the first account's garden into it.
const OWNER_KEY = "glenbrook-garden:owner";
const getOwner = () => { try { return localStorage.getItem(OWNER_KEY) || ""; } catch { return ""; } };
const markSynced = (uid) => { try { localStorage.setItem(_syncKey(uid), "1"); if (uid) localStorage.setItem(OWNER_KEY, uid); } catch {} };

// Box geometry (x,y,w,h in %) is the source of truth. A box's real-world size is
// derived from its parent's real size; typing a size converts back to a box %.
const realOf = (boxW, boxH, parent) => (parent && parent.w && parent.l)
  ? { w: Math.round((boxW / 100) * parent.w * 10) / 10, l: Math.round((boxH / 100) * parent.l * 10) / 10 }
  : null;
// floor is 0.2% of the parent (not 2%) — on a big property 2% is ~2.5 m, which silently stopped small gardens/beds being sized down
const boxFromReal = (real, parent) => ({ w: clamp((real.w || 0) / parent.w * 100, 0.2, 100), h: clamp((real.l || 0) / parent.l * 100, 0.2, 100) });
const dimLabel = (r) => r ? `${r.w}×${r.l}m` : null;

// ---- breakfence: temporary strips of fresh pasture inside a paddock -------------------------------------------------
// A "break" is a polygon (corner points as % of the paddock, so any outline works). Stock live in the paddock as normal; each break
// records the passes when the fence was on it. One break is grazed at a time (one mob per paddock).
// Stored on the paddock: section.breaks = [{ id, name, pts:[[x,y]…], planDays, passes:[{ in, out|null, head }] }]
const daysBetween = (a, b) => Math.round((new Date(dayStr(b)) - new Date(dayStr(a))) / 86400000);
const polyArea = (pts) => { let s = 0; for (let i = 0; i < pts.length; i++) { const [x1, y1] = pts[i], [x2, y2] = pts[(i + 1) % pts.length]; s += x1 * y2 - x2 * y1; } return Math.abs(s) / 2 / 10000; }; // fraction of the paddock
const polyCentre = (pts) => {
  let a = 0, cx = 0, cy = 0;
  for (let i = 0; i < pts.length; i++) { const [x1, y1] = pts[i], [x2, y2] = pts[(i + 1) % pts.length]; const f = x1 * y2 - x2 * y1; a += f; cx += (x1 + x2) * f; cy += (y1 + y2) * f; }
  if (Math.abs(a) < 1e-6) return [pts.reduce((s, p) => s + p[0], 0) / pts.length, pts.reduce((s, p) => s + p[1], 0) / pts.length];
  return [cx / (3 * a), cy / (3 * a)];
};
const lastPass = (b) => { const ps = b.passes || []; return ps.length ? ps[ps.length - 1] : null; };
const breakState = (b) => { const l = lastPass(b); return !l ? "planned" : l.out ? "grazed" : "active"; };
const breakLastOut = (b) => { const ps = (b.passes || []).filter((p) => p.out); return ps.length ? ps[ps.length - 1].out : null; };
const activeBreak = (s) => (s.breaks || []).find((b) => breakState(b) === "active") || null;
const breakDay = (b, today = todayISO()) => { const l = lastPass(b); return l && !l.out ? daysBetween(l.in, today) + 1 : 0; };
// days until the planned move (negative = overdue); null when no plan is set
const breakDueIn = (b, today = todayISO()) => { const l = lastPass(b); return (l && !l.out && b.planDays) ? daysBetween(today, addDays(dayStr(l.in), b.planDays)) : null; };
const breakLabel = (s, today = todayISO()) => { const b = activeBreak(s); return b ? `${b.name} · day ${breakDay(b, today)}${b.planDays ? ` of ${b.planDays}` : ""}` : null; };
// tidy saved breaks: drop shapeless ones, clamp corners, and make sure only ONE pass is open (two devices could have both started a break)
const cleanBreakList = (list) => {
  const out = (Array.isArray(list) ? list : []).map((b) => ({
    id: b.id || uid(), name: b.name || "Break",
    pts: (Array.isArray(b.pts) ? b.pts : []).filter((p) => Array.isArray(p) && Number.isFinite(p[0]) && Number.isFinite(p[1])).map((p) => [clamp(p[0], 0, 100), clamp(p[1], 0, 100)]),
    planDays: Number(b.planDays) > 0 ? Math.round(Number(b.planDays)) : null,
    passes: (Array.isArray(b.passes) ? b.passes : []).filter((p) => p && p.in).map((p) => ({ in: dayStr(p.in), out: p.out ? dayStr(p.out) : null, head: Number(p.head) || 0 })),
  })).filter((b) => b.pts.length >= 3);
  const open = out.filter((b) => breakState(b) === "active");
  if (open.length > 1) { const keep = open.reduce((a, b) => (lastPass(b).in > lastPass(a).in ? b : a)); const stop = lastPass(keep).in;
    return out.map((b) => (b !== keep && breakState(b) === "active") ? { ...b, passes: b.passes.map((p, i) => i === b.passes.length - 1 ? { ...p, out: stop } : p) } : b); }
  return out;
};
const hasBreaks = (d) => ((d && d.sections) || []).some((s) => (s.breaks || []).length);

function resizeImage(file, maxDim = 1280) {
  return new Promise((res, rej) => {
    const r = new FileReader();
    r.onerror = () => rej(new Error("read"));
    r.onload = () => { const img = new Image(); img.onerror = () => rej(new Error("decode"));
      img.onload = () => { let { width: w, height: h } = img;
        if (w > maxDim || h > maxDim) { const s = maxDim / Math.max(w, h); w = Math.round(w * s); h = Math.round(h * s); }
        const cv = document.createElement("canvas"); cv.width = w; cv.height = h;
        cv.getContext("2d").drawImage(img, 0, 0, w, h); res({ url: cv.toDataURL("image/jpeg", 0.78), ar: w / h }); };
      img.src = r.result; };
    r.readAsDataURL(file);
  });
}

function hexA(hex, a) { const n = parseInt(hex.slice(1), 16); return `rgba(${(n>>16)&255},${(n>>8)&255},${n&255},${a})`; }

// ---- effective plant library: built-ins + custom + per-plant edits ----
// varieties may be stored as a string (legacy) or a structured array
// [{ name, d?, hmon?, note? }]; normalize to the array form.
function varList(v) {
  if (Array.isArray(v)) return v.filter((x) => x && x.name);
  if (typeof v === "string" && v.trim()) return v.split(/[,;]/).map((s) => s.trim()).filter(Boolean).map((name) => ({ name }));
  return [];
}
const varietyTiming = (v) => v?.d ? `≈${v.d}d` : (v?.hmon && v.hmon.length) ? v.hmon.map((m) => MONTHS[m - 1]).join("–") : "";

// learn from logged harvests across every planting of a crop (+ mixed-bed logs)
function cropHarvestStats(data, name) {
  const firsts = [], totals = {}; let last = null, picks = 0;
  const addEntry = (h) => { picks++; if (h.qty != null) { const u = h.unit || "picks"; totals[u] = Math.round(((totals[u] || 0) + h.qty) * 100) / 100; } if (h.date && (!last || h.date > last)) last = h.date; };
  const visit = (it, plantedISO) => {
    const hs = (it.ferts || []).filter((f) => f.type === "harvest");
    hs.forEach(addEntry);
    if (hs.length && plantedISO) { const firstISO = hs.map((h) => h.date).sort()[0]; const d = Math.round((new Date(firstISO) - new Date(plantedISO)) / 86400000); if (d >= 0) firsts.push(d); }
  };
  (data.sections || []).forEach((s) => {
    (s.beds || []).forEach((b) => bedPlantings(b).map(plantingAsCell).forEach((c) => { if (c.plant === name) visit(c, c.planted); }));
    (s.plants || []).forEach((p) => { if (p.plant === name) visit(p, p.planted); });
  });
  (data.harvests || []).filter((h) => h.plant === name).forEach(addEntry);
  const avgFirst = firsts.length ? Math.round(firsts.reduce((a, b) => a + b, 0) / firsts.length) : null;
  const totalLabel = Object.entries(totals).map(([u, q]) => `${q} ${u}`).join(", ");
  return { picks, avgFirst, n: firsts.length, totalLabel, last };
}

// every harvest entry for a crop (per-bed logs + mixed-bed logs), oldest first
function allHarvests(data, name) {
  const out = [];
  (data.sections || []).forEach((s) => {
    (s.beds || []).forEach((b) => bedPlantings(b).map(plantingAsCell).forEach((c) => { if (c.plant === name) (c.ferts || []).filter((f) => f.type === "harvest").forEach((f) => out.push({ ...f, where: `${b.name} · ${s.name}` })); }));
    (s.plants || []).forEach((p) => { if (p.plant === name) (p.ferts || []).filter((f) => f.type === "harvest").forEach((f) => out.push({ ...f, where: s.name })); });
  });
  (data.harvests || []).filter((h) => h.plant === name).forEach((h) => { const sn = h.section ? (data.sections || []).find((s) => s.id === h.section)?.name : null; out.push({ ...h, where: sn ? `mixed · ${sn}` : "mixed / any bed" }); });
  return out.sort((a, b) => (a.date || "").localeCompare(b.date || ""));
}

// list of crop names that have any harvest logged anywhere
function harvestedCrops(data) {
  const set = new Set();
  (data.sections || []).forEach((s) => {
    (s.beds || []).forEach((b) => bedPlantings(b).map(plantingAsCell).forEach((c) => { if ((c.ferts || []).some((f) => f.type === "harvest")) set.add(c.plant); }));
    (s.plants || []).forEach((p) => { if ((p.ferts || []).some((f) => f.type === "harvest")) set.add(p.plant); });
  });
  (data.harvests || []).forEach((h) => set.add(h.plant));
  return [...set].sort();
}

// total "what you planted" for a crop across all its plantings (by unit)


function buildLibrary(data) {
  const edits = data.plantEdits || {};
  const cp = data.customPlants || {};
  const shift = monthShiftFor(data.place);
  const famColor = (p, type) => p.fam && FAMILIES[p.fam] ? FAMILIES[p.fam].color : type === "berry" ? FAMILIES.berryfam.color : C.soil;
  const apply = (p, type) => { const e = edits[p.name] || {};
    const merged = { ...p, ...e, type, custom: !!p.custom,
      color: e.color || p.color || famColor(p, type),
      fam: e.fam || p.fam || (type === "berry" ? "berryfam" : p.fam),
      hmode: e.hmode || p.hmode || (((e.hmon || p.hmon) || []).length ? "months" : p.hmode),
      availableIn: e.availableIn || p.availableIn || [],
      varieties: varList(e.varieties ?? p.varieties ?? NZ_VARIETIES[p.name]) };
    if (type === "veg") merged.sow = shiftMonths(merged.sow, shift); // canonical (NZ) → local hemisphere
    if (merged.hmon) merged.hmon = shiftMonths(merged.hmon, shift);
    if (Array.isArray(merged.tasks)) merged.tasks = merged.tasks.map((t) => ({ ...t, months: shiftMonths(t.months, shift) }));
    if (Array.isArray(merged.varieties)) merged.varieties = merged.varieties.map((v) => v.hmon ? { ...v, hmon: shiftMonths(v.hmon, shift) } : v);
    return merged; };
  const dedupe = (arr) => { const m = {}; arr.forEach((p) => { m[p.name] = m[p.name] ? { ...m[p.name], ...p } : p; }); return Object.values(m); };
  const veg = dedupe([...VEG, ...(cp.veg || [])]).map((p) => apply(p, "veg"));
  const fruit = dedupe([...FRUIT, ...(cp.fruit || [])]).map((p) => apply(p, "fruit"));
  const berry = dedupe([...BERRY, ...(cp.berry || [])]).map((p) => apply(p, "berry"));
  const byName = {}; [...veg, ...fruit, ...berry].forEach((p) => { if (!byName[p.name]) byName[p.name] = p; });
  return { veg, fruit, berry, byName,
    vegByName: (n) => byName[n] || veg.find((x) => x.name === n),
    fruitByName: (n) => fruit.find((x) => x.name === n) || (byName[n] && byName[n].plant ? byName[n] : null),
    berryByName: (n) => berry.find((x) => x.name === n) || (byName[n] && byName[n].plant ? byName[n] : null),
    color: (name, fam) => byName[name]?.color || (FAMILIES[fam]?.color) || C.fern };
}
// which library list is "native" to a section kind
const kindNativeType = (kind) => kind === "orchard" ? "fruit" : kind === "berry" ? "berry" : "veg";
// plants you can plant in a given section kind: its native list + anything opted-in via "available in"
function plantsForSection(lib, kind) {
  const nat = kindNativeType(kind);
  const seen = new Set(), out = [];
  lib[nat].forEach((p) => { if (!seen.has(p.name)) { seen.add(p.name); out.push(p); } });
  ["veg", "fruit", "berry"].forEach((t) => { if (t === nat) return; lib[t].forEach((p) => { if (!seen.has(p.name) && (p.availableIn || []).includes(kind)) { seen.add(p.name); out.push(p); } }); });
  return out;
}
const LibCtx = React.createContext(null);
const useLib = () => React.useContext(LibCtx);
// Cloud sync is injected by the standalone build (main.jsx). In the in-chat
// preview this stays null, so the app runs purely local. Shape when present:
// { configured, session, signIn, signUp, signOut, pull:()=>({data,updatedAt})|null, push:(payload)=>void }
const CloudCtx = React.createContext(null);
export { CloudCtx };
const useCloud = () => React.useContext(CloudCtx);

// common NZ home-garden varieties (general knowledge, in our own words —
// for the real depth, browse a retail catalogue like Kings Seeds or Egmont)
const NZ_VARIETIES = {
  "Tomato":"Money Maker, Russian Red, Sweet 100 (cherry), Roma (paste)", "Capsicum":"Californian Wonder, Yellow Bell",
  "Chilli":"Cayenne, Jalapeño, Habanero", "Eggplant":"Black Beauty, Listada di Gandia", "Potato":"Rocket & Swift (early); Agria, Rua (main)",
  "Courgette":"Black Beauty, Costata Romanesco", "Pumpkin":"Crown, Buttercup, Whangaparāoa Crown", "Cucumber":"Lebanese, Telegraph, Crystal Apple",
  "Sweetcorn":"Honey & Pearl, Sun & Snow", "Dwarf beans":"Tendergreen, Top Crop", "Climbing beans":"Scarlet Runner, Cobra",
  "Broad beans":"Coles Dwarf, Aquadulce", "Peas":"Greenfeast, Sugar Snap, Massey", "Cabbage":"Golden Acre, Sugarloaf, Drumhead",
  "Broccoli":"Marathon, Green Sprouting", "Cauliflower":"Phenomenal Early, All Year Round", "Kale":"Cavolo Nero, Red Russian, Curly Scotch",
  "Brussels sprouts":"Long Island, Evesham", "Bok choy":"Canton, Joi Choi", "Rocket":"Salad & Wild rocket", "Radish":"Cherry Belle, French Breakfast, Daikon",
  "Turnip / Swede":"Purple Top Milan; Champion swede", "Lettuce":"Cos, Buttercrunch, Great Lakes, Drunken Woman", "Carrot":"Topweight, Manchester Table, Nantes",
  "Parsnip":"Hollow Crown, Yatesnip", "Celery":"Tendercrisp, Green Utah", "Beetroot":"Detroit Dark Red, Boltardy, Golden",
  "Silverbeet":"Fordhook Giant, Bright Lights", "Spinach":"Winter Queen, Bloomsdale", "Onion":"Pukekohe Longkeeper, Red Shine",
  "Garlic":"Printanor, Takahue, Elephant", "Leek":"Musselburgh, Welsh Wonder", "Spring onion":"White Lisbon, Ishikura",
  "Shallot":"Golden Gourmet", "Kūmara":"Owairaka Red, Toka Toka Gold, Beauregard", "Basil":"Sweet Genovese, Lemon, Thai",
  "Coriander":"Slow-bolt / Calypso", "Parsley":"Italian flat-leaf, Moss Curled", "Strawberry":"Camarosa, Pajaro, Temptation",
};

// ---- zoom + compass + map frame --------------------------------
function ZoomBar({ zoom, setZoom }) {
  return (
    <span style={{ display: "inline-flex", alignItems: "center", gap: 6, fontSize: 12.5, color: C.muted }}>
      <ZoomOut size={15} color={C.fern} />
      <input type="range" min={1} max={4} step={0.1} value={zoom} onChange={(e) => setZoom(Number(e.target.value))} style={{ width: 110, accentColor: C.fern }} />
      <ZoomIn size={15} color={C.fern} />
      <span style={{ minWidth: 34 }}>{Math.round(zoom * 100)}%</span>
      {zoom !== 1 && <button onClick={() => setZoom(1)} style={linkBtn}>fit</button>}
    </span>
  );
}

const DIRS = ["top","top-right","right","bottom-right","bottom","bottom-left","left","top-left"];
const dirLabel = (deg) => DIRS[Math.round(((deg % 360) + 360) % 360 / 45) % 8];

function Compass({ north, hemi = "south" }) {
  const [open, setOpen] = useState(false);
  const sunDeg = hemi === "south" ? north : north + 180;
  const sun = dirLabel(sunDeg), shade = dirLabel(sunDeg + 180);
  const sunCard = hemi === "south" ? "north" : "south";
  return (
    <div style={{ position: "absolute", top: 8, right: 8, zIndex: 6, pointerEvents: "auto" }}>
      <button onClick={(e) => { e.stopPropagation(); setOpen((o) => !o); }} title="Sun & shade guidance"
        style={{ width: 46, height: 46, borderRadius: "50%", background: "rgba(38,65,47,.78)", border: "1.5px solid rgba(255,255,255,.6)", cursor: "pointer", padding: 0, position: "relative" }}>
        <div style={{ transform: `rotate(${north}deg)`, width: "100%", height: "100%", position: "relative" }}>
          <span style={{ position: "absolute", top: 1, left: "50%", transform: "translateX(-50%)", color: "#fff", fontSize: 11, fontWeight: 700 }}>N</span>
          <svg viewBox="0 0 46 46" style={{ position: "absolute", inset: 0 }}><polygon points="23,7 19,24 23,21 27,24" fill="#C2772E" /><polygon points="23,39 19,22 23,25 27,22" fill="#DfE6D8" /></svg>
        </div>
      </button>
      {open && (
        <div onClick={(e) => e.stopPropagation()} style={{ position: "absolute", top: 52, right: 0, width: 232, background: C.panel2, border: `1px solid ${C.line}`, borderRadius: 10, padding: "10px 12px", boxShadow: "0 6px 20px rgba(0,0,0,.2)" }}>
          <div style={{ fontSize: 12, color: C.fernDk, fontWeight: 600, marginBottom: 3 }}>North points to the {dirLabel(north)}</div>
          <p style={{ fontSize: 11.5, color: C.muted, lineHeight: 1.5, margin: 0 }}>At this latitude the midday sun sits in the <strong>{sunCard}</strong>, so the {sun} side gets the most light. Put tall crops — corn, climbing beans, staked tomatoes — on the {shade} side so they don't shade shorter ones, and tuck heat-shy leafy greens into the {shade} corners.</p>
        </div>)}
    </div>
  );
}

function NorthControl({ north, setNorth, hemi = "south" }) {
  return (
    <div style={{ background: C.panel, border: `1px solid ${C.line}`, borderRadius: 10, padding: "9px 12px", marginTop: 10 }}>
      <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
        <Compass2 size={15} color={C.fern} />
        <span style={{ fontSize: 12.5, fontWeight: 600, color: C.fernDk }}>North points to the {dirLabel(north)} of the map</span>
        <input type="range" min={0} max={359} value={north} onChange={(e) => setNorth(Number(e.target.value))} style={{ flex: "1 1 120px", accentColor: C.fern }} />
        <span style={{ fontSize: 11.5, color: C.muted, minWidth: 34 }}>{north}°</span>
      </div>
      <p style={{ fontSize: 11.5, color: C.muted, lineHeight: 1.5, margin: "6px 0 0" }}>Tap the compass on any map for sun &amp; shade tips.</p>
    </div>
  );
}

function MapShell({ mapRef, drag, bg, bgAR, defaultAR = "16 / 10", zoom = 1, setZoom, north, hemi, onBg, uploading, placeholder, crop, gray, lockTouch = false, children }) {
  // crop = { bg, ar, region:{x,y,w,h} } shows a sub-rectangle of a parent image
  const scrollRef = useRef(null);
  usePinchZoom(scrollRef, zoom, setZoom);
  // At Fit a tall map is taller than the screen and the page scrolls past it. The compass and zoom buttons ride along on the part of the
  // map that is actually on screen (measured, because `sticky` silently stops working under any ancestor with overflow set).
  const outerRef = useRef(null);
  const [seen, setSeen] = useState({ top: 0, bottom: 0 }); // the on-screen slice of the map, in px from its top edge
  useEffect(() => {
    const el = outerRef.current; if (!el) return;
    let raf = 0;
    const calc = () => { raf = 0; const r = el.getBoundingClientRect(); const vh = window.innerHeight || 800;
      const top = Math.max(0, Math.round(-r.top)), bottom = Math.max(top, Math.min(Math.round(r.height), Math.round(vh - r.top)));
      setSeen((p) => (p.top === top && p.bottom === bottom) ? p : { top, bottom }); };
    const on = () => { if (!raf) raf = requestAnimationFrame(calc); };
    calc();
    window.addEventListener("scroll", on, true); window.addEventListener("resize", on);
    const ro = typeof ResizeObserver !== "undefined" ? new ResizeObserver(on) : null; if (ro) ro.observe(el);
    return () => { if (raf) cancelAnimationFrame(raf); window.removeEventListener("scroll", on, true); window.removeEventListener("resize", on); if (ro) ro.disconnect(); };
  }, []);
  let bgStyle, aspect = bg && bgAR ? `${bgAR}` : defaultAR;
  const hasImg = !!(crop && crop.bg && crop.region) || !!bg;
  if (crop && crop.bg && crop.region) {
    const sx = clamp(crop.region.w, 2, 100) / 100, sy = clamp(crop.region.h, 2, 100) / 100;
    const px = clamp(crop.region.x, 0, 100) / 100, py = clamp(crop.region.y, 0, 100) / 100;
    const posX = sx >= 1 ? 0 : (px / (1 - sx)) * 100;
    const posY = sy >= 1 ? 0 : (py / (1 - sy)) * 100;
    bgStyle = `${posX}% ${posY}% / ${100 / sx}% ${100 / sy}% no-repeat url(${crop.bg})`;
    if (crop.ar) aspect = `${(sx / sy) * crop.ar}`;
  } else {
    bgStyle = bg ? `center/contain no-repeat url(${bg})` : "transparent";
  }
  return (
    <div ref={outerRef} style={{ position: "relative", width: "100%" }}>
      {/* paddingBottom: a marker near the bottom edge hangs its name label below the picture; this strip keeps that label from being clipped */}
      <div ref={scrollRef} style={{ position: "relative", width: "100%", maxHeight: zoom > 1 ? "68vh" : "none", overflow: zoom > 1 ? "auto" : "hidden", paddingBottom: 32, border: `1px solid ${C.line}`, borderRadius: 12, background: C.panel }}>
        <div ref={mapRef} onPointerMove={drag.onPointerMove} onPointerUp={drag.onPointerUp} onPointerLeave={drag.onPointerUp} onClick={onBg}
          style={{ position: "relative", width: `${zoom * 100}%`, aspectRatio: aspect, touchAction: lockTouch ? "none" : "auto" }}>
          {hasImg && <div style={{ position: "absolute", inset: 0, background: bgStyle, filter: gray ? "grayscale(1) contrast(.9) brightness(1.08)" : "none", pointerEvents: "none" }} />}
          {placeholder}
          {uploading && <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center", background: "rgba(0,0,0,.3)", color: "#fff" }}>Adding image…</div>}
          {children}
        </div>
      </div>
      {/* both sit outside the scrolling element entirely, so they stay pinned to the visible corner instead of scrolling/zooming with the content */}
      <div style={{ position: "absolute", left: 0, right: 0, top: seen.top, height: Math.max(seen.bottom - seen.top, 0), pointerEvents: "none", zIndex: 6 }}>
        {north != null && <Compass north={north} hemi={hemi} />}
        <MapZoomButtons zoom={zoom} setZoom={setZoom} />
      </div>
    </div>
  );
}

function MapZoomButtons({ zoom, setZoom, min = 1, max = 4 }) {
  if (!setZoom) return null;
  const bstyle = { width: 34, height: 34, borderRadius: "50%", border: "none", background: "rgba(38,65,47,.85)", color: "#fff", display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer", boxShadow: "0 2px 6px rgba(0,0,0,.35)" };
  const step = (d) => setZoom((z) => clamp(Math.round((z + d) * 10) / 10, min, max));
  return (
    <div style={{ position: "absolute", bottom: 8, right: 8, zIndex: 6, display: "flex", flexDirection: "column", gap: 6, pointerEvents: "auto" }}>
      <button onClick={() => step(0.5)} title="Zoom in" style={bstyle}><ZoomIn size={17} /></button>
      <button onClick={() => step(-0.5)} title="Zoom out" style={bstyle}><ZoomOut size={17} /></button>
      {zoom !== 1 && <button onClick={() => setZoom(1)} title="Fit to screen" style={{ ...bstyle, borderRadius: 8, fontSize: 9.5, fontWeight: 700 }}>FIT</button>}
    </div>
  );
}

// ---- weather (Open-Meteo, free & key-less) ----------------------
const WMO = (c) => {
  if (c === 0) return ["Clear", "☀️"]; if ([1,2].includes(c)) return ["Partly cloudy", "⛅"]; if (c === 3) return ["Overcast", "☁️"];
  if ([45,48].includes(c)) return ["Fog", "🌫️"]; if ([51,53,55,56,57].includes(c)) return ["Drizzle", "🌦️"];
  if ([61,63,65,80,81,82].includes(c)) return ["Rain", "🌧️"]; if ([66,67].includes(c)) return ["Freezing rain", "🌧️"];
  if ([71,73,75,77,85,86].includes(c)) return ["Snow", "🌨️"]; if ([95,96,99].includes(c)) return ["Thunderstorm", "⛈️"];
  return ["—", "🌡️"];
};

function weatherSuggestions(j, season) {
  const d = j.daily, cur = j.current, out = [];
  const warm = season !== "Winter";
  const rainSoon = (d.precipitation_probability_max?.[0] >= 55 || d.precipitation_probability_max?.[1] >= 55 || (d.precipitation_sum?.[0] + d.precipitation_sum?.[1]) >= 5);
  const dryAhead = [0,1,2].every((i) => (d.precipitation_probability_max?.[i] ?? 0) < 35) && (d.temperature_2m_max?.[0] ?? 0) >= 18;
  const minNext = Math.min(...[0,1,2].map((i) => d.temperature_2m_min?.[i] ?? 99));
  const windMax = Math.max(...[0,1,2].map((i) => d.wind_speed_10m_max?.[i] ?? 0));
  const humid = (cur.relative_humidity_2m ?? 0) >= 80;

  if (rainSoon) out.push(["💧", "Rain likely in the next day or two — skip the watering, and hold off spraying (it'll just wash off). Spray on a dry, still day."]);
  else if (dryAhead) out.push(["🚿", "Dry, warm days ahead — water deeply in the early morning, especially seedlings and anything in pots."]);
  if (minNext <= 3) out.push(["❄️", `Cold nights coming (down to ~${Math.round(minNext)}°C) — cover tender seedlings or move pots under shelter.`]);
  if (windMax >= 40) out.push(["🌬️", `Strong wind forecast (gusts to ~${Math.round(windMax)} km/h) — stake tall plants now and delay transplanting tender seedlings.`]);
  if (humid && warm && (cur.temperature_2m ?? 0) >= 18) out.push(["🍃", "Warm and humid — classic fungal weather. Improve airflow, water at the base (not the leaves), and consider a preventive copper spray on tomatoes."]);
  if (season === "Autumn" && !rainSoon) out.push(["🌱", "A good window to sow a cover crop (lupin, mustard or oats) on any bare beds — it protects and feeds the soil over winter."]);
  if (!out.length) out.push(["✔️", "Nothing urgent in the forecast — a steady week for normal jobs."]);
  return out;
}

function WeatherView({ place, hemi, month, display }) {
  const [st, setSt] = useState({ loading: true, error: null, data: null });
  useEffect(() => {
    let alive = true; setSt({ loading: true, error: null, data: null });
    const url = `https://api.open-meteo.com/v1/forecast?latitude=${place.lat}&longitude=${place.lon}&current=temperature_2m,relative_humidity_2m,weather_code,wind_speed_10m,precipitation&daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_sum,precipitation_probability_max,wind_speed_10m_max&timezone=auto&forecast_days=7`;
    fetch(url).then((r) => r.ok ? r.json() : Promise.reject(r.status)).then((j) => alive && setSt({ loading: false, error: null, data: j })).catch((e) => alive && setSt({ loading: false, error: String(e), data: null }));
    return () => { alive = false; };
  }, [place.lat, place.lon]);
  const season = seasonOf(month, hemi);

  return (
    <div>
      <h2 style={h2(display)}>Weather & jobs</h2>
      <p style={{ color: C.muted, fontSize: 13.5, marginTop: -4, marginBottom: 14, lineHeight: 1.5 }}>Live 7-day forecast for {place.name}, turned into garden jobs — when to water, when to spray (or not), and when to shelter or sow a cover crop.</p>

      {st.loading && <div style={{ ...card, color: C.muted }}>Fetching the {place.name} forecast…</div>}
      {st.error && <div style={{ ...card, color: C.ink }}>
        <strong style={{ color: C.beet }}>Couldn't reach the weather service from here.</strong>
        <p style={{ fontSize: 13, color: C.muted, marginTop: 6, lineHeight: 1.5 }}>The in-chat preview blocks some outside connections. This panel works reliably once the app runs as a standalone site — it pulls a free, key-less forecast from Open-Meteo. (Detail: {st.error})</p>
      </div>}

      {st.data && (() => {
        const j = st.data, cur = j.current, d = j.daily;
        const [cw, ce] = WMO(cur.weather_code);
        return (
          <div>
            <div style={{ ...card, display: "flex", alignItems: "center", gap: 16, flexWrap: "wrap", marginBottom: 14 }}>
              <div style={{ fontSize: 38 }}>{ce}</div>
              <div>
                <div style={{ fontFamily: display, fontSize: 26, fontWeight: 600, color: C.fernDk }}>{Math.round(cur.temperature_2m)}°C</div>
                <div style={{ fontSize: 13, color: C.muted }}>{cw} · humidity {cur.relative_humidity_2m}% · wind {Math.round(cur.wind_speed_10m)} km/h</div>
              </div>
            </div>

            <div style={{ display: "flex", gap: 6, overflowX: "auto", marginBottom: 16 }}>
              {d.time.map((t, i) => { const [, e] = WMO(d.weather_code[i]); const day = new Date(t).toLocaleDateString("en-NZ", { weekday: "short" });
                return (<div key={t} style={{ ...card, padding: "10px 8px", textAlign: "center", minWidth: 78, flex: "0 0 auto" }}>
                  <div style={{ fontSize: 12, fontWeight: 600, color: C.fernDk }}>{i === 0 ? "Today" : day}</div>
                  <div style={{ fontSize: 22, margin: "2px 0" }}>{e}</div>
                  <div style={{ fontSize: 12.5 }}><strong>{Math.round(d.temperature_2m_max[i])}°</strong> <span style={{ color: C.muted }}>{Math.round(d.temperature_2m_min[i])}°</span></div>
                  <div style={{ fontSize: 10.5, color: "#3a6ea8" }}>💧{d.precipitation_probability_max[i] ?? 0}%</div>
                </div>); })}
            </div>

            <h3 style={{ fontFamily: display, fontSize: 17, color: C.fernDk, margin: "0 0 8px" }}>Suggested jobs</h3>
            <div style={{ display: "grid", gap: 8 }}>
              {weatherSuggestions(j, season).map(([ic, text], i) => (
                <div key={i} style={{ ...card, display: "flex", gap: 10, alignItems: "flex-start", padding: "11px 13px" }}>
                  <span style={{ fontSize: 18 }}>{ic}</span><span style={{ fontSize: 13.5, lineHeight: 1.5 }}>{text}</span>
                </div>))}
            </div>
            <p style={{ fontSize: 11.5, color: C.muted, marginTop: 10 }}>Forecast: Open-Meteo · suggestions are rules of thumb — back them up with a look at the actual sky.</p>
          </div>
        );
      })()}
    </div>
  );
}

// =========================== root =================================
function useIsPhone() {
  const [phone, setPhone] = useState(() => typeof window !== "undefined" && window.matchMedia ? window.matchMedia("(max-width: 640px)").matches : false);
  useEffect(() => {
    if (typeof window === "undefined" || !window.matchMedia) return;
    const mq = window.matchMedia("(max-width: 640px)"); const on = () => setPhone(mq.matches);
    mq.addEventListener ? mq.addEventListener("change", on) : mq.addListener(on);
    return () => { mq.removeEventListener ? mq.removeEventListener("change", on) : mq.removeListener(on); };
  }, []);
  return phone;
}

export default function GardenManager() {
  const [data, setData] = useState(blank);
  const [loaded, setLoaded] = useState(false);
  const [tab, setTab] = useState("map");
  const [nav, setNav] = useState({ level: "overview", sectionId: null, bedId: null });
  const [sel, setSel] = useState(null); // selected detail item ref
  const [viewDate, setViewDate] = useState(() => new Date());
  const [showPlace, setShowPlace] = useState(false);
  const isPhone = useIsPhone();
  const [stockFocus, setStockFocus] = useState(null);
  const now = new Date(); const month = now.getMonth() + 1;
  const place = data.place || DEFAULT_PLACE; const hemi = place.hemisphere;
  const cloud = useCloud();
  const stampRef = useRef(0);        // updatedAt we last wrote
  const suppressRef = useRef(false); // skip one save cycle when adopting remote
  const initRef = useRef(true);      // skip the very first persist (the freshly-loaded value)
  const pushTimer = useRef(null);
  const saveTimer = useRef(null);    // debounce local writes (drags fire many updates)
  const latestRef = useRef(null);    // most recent payload, for flush-on-hide
  const undo = useRef({ stack: [], baseline: null, timer: null });
  const undoingRef = useRef(false);
  const [canUndo, setCanUndo] = useState(false);
  const [sync, setSync] = useState({ state: "idle", at: null }); // idle|syncing|synced|error
  const [notice, setNotice] = useState(null); // out-of-date screen / banners (never downgrades a hard notice)
  const [switchPrompt, setSwitchPrompt] = useState(null); // signed into a different, empty account on a device holding another account's garden
  const holdRef = useRef(false);     // while that question is open, nothing is pushed to the cloud
  useEffect(() => { // listen for notices raised anywhere (including module-level saves), and replay any raised before we mounted
    noticeSink = (n) => setNotice((cur) => (cur && cur.level === "hard" && n.level !== "hard") ? cur : n);
    if (pendingNotice) noticeSink(pendingNotice);
    return () => { noticeSink = null; };
  }, []);
  useEffect(() => { // is a newer version published? check shortly after opening, and whenever the app is brought back (at most every 10 min)
    let alive = true, last = 0;
    const run = async () => { if (!alive || Date.now() - last < 600000) return; last = Date.now(); if ((await newerDeployAvailable()) === true) emitNotice({ level: "soft", why: "deploy" }); };
    const t = setTimeout(run, 4000);
    const onVis = () => { if (document.visibilityState === "visible") run(); };
    document.addEventListener("visibilitychange", onVis);
    return () => { alive = false; clearTimeout(t); document.removeEventListener("visibilitychange", onVis); };
  }, []);
  // every cloud write goes through here: stamped with this build, and refused outright once the app knows it's out of date
  // also refuses while this device still belongs to a different account than the one signed in — whatever the timing of the sign-in check
  const guardedPush = (payload) => { const o = getOwner(), me = cloud?.session?.user?.id; const foreign = !!o && !!me && o !== me;
    return (writeLocked || holdRef.current || foreign) ? Promise.resolve() : cloud.push(stampOf(payload)); };

  // pull remote and decide which side wins — with strong guards so a blank or
  // brand-new device can never overwrite a real garden already in the cloud.
  const reconcile = React.useCallback(async () => {
    if (!cloud?.session) return;
    const uid = cloud.session.user?.id;
    setSync((s) => ({ ...s, state: "syncing" }));
    try {
      const remote = await cloud.pull();
      if (remote && remote.data) { // is the cloud copy newer than this app? then touch nothing
        const st = versionStatus(remote.data);
        if (st && st.level === "hard") { emitNotice(st); setSync({ state: "error", at: Date.now() }); return; }
        if (st) emitNotice({ level: "soft", why: "data", build: st.build });
      }
      const localStamp = stampRef.current || (data.updatedAt || 0);
      const firstTime = !hasSyncedBefore(uid);
      const adopt = (r) => { suppressRef.current = true; stampRef.current = r.updatedAt || 0;
        const a = normalize(r.data); setData(a); saveData({ ...a, updatedAt: r.updatedAt }); };

      if (!remote || isEmptyGarden(remote.data)) {
        // cloud is empty → seed it from local only if we actually have something
        if (!isEmptyGarden(data)) {
          const owner = getOwner();
          // this device is holding a different account's garden: don't upload it into this account without asking
          if (owner && owner !== uid) { holdRef.current = true; setSwitchPrompt((p) => p || { uid }); setSync({ state: "idle", at: null }); return; }
          await guardedPush({ ...data, updatedAt: localStamp || Date.now() });
        }
      } else {
        // cloud has a real garden
        const remoteNewer = (remote.updatedAt || 0) > localStamp;
        // our own copy has coops cut off from their zone (an out-of-date app did that) but the cloud copy is whole: the cloud wins
        const preferRemote = localHadOrphans && !hasOrphanedCoops(remote.data);
        if (firstTime || remoteNewer || isEmptyGarden(data) || preferRemote) {
          adopt(remote);
          if (preferRemote) emitNotice({ level: "info", msg: "Your chicken zone had been broken up by an out-of-date copy of the app — it's been put back from your cloud copy." });
        } else if (localStamp > (remote.updatedAt || 0)) await guardedPush({ ...data, updatedAt: localStamp });
        localHadOrphans = false;
      }
      markSynced(uid);
      setSync({ state: "synced", at: Date.now() });
    } catch (e) { setSync({ state: "error", at: Date.now(), msg: errText(e) }); }
  }, [cloud, data]);

  useEffect(() => { loadData().then((d) => {
    setData(d); stampRef.current = d.updatedAt || 0; setLoaded(true);
    if (lastRepairs.zones > 0) { emitNotice({ level: "info", msg: "A chicken zone had gone missing (an out-of-date copy of the app can do that). It's been rebuilt so your coops are grouped again — drag it over the coop area and set its size." }); lastRepairs.zones = 0; }
  }); }, []);

  const switchBlank = () => { // start this account from nothing; the other account's garden is untouched in the cloud
    const uid = switchPrompt?.uid; const b = normalize(null);
    suppressRef.current = true; stampRef.current = 0;
    setData(b); saveData({ ...b, updatedAt: 0 });
    undo.current = { stack: [], baseline: null, timer: null }; setCanUndo(false); setSel(null); setNav({ level: "overview", sectionId: null, bedId: null });
    holdRef.current = false; markSynced(uid); setSwitchPrompt(null); setSync({ state: "synced", at: Date.now() });
  };
  const switchKeep = async () => { // bring the garden on this device into this account
    const uid = switchPrompt?.uid; markSynced(uid); holdRef.current = false; setSwitchPrompt(null); setSync({ state: "syncing", at: null });
    try { await guardedPush({ ...data, updatedAt: stampRef.current || Date.now() }); setSync({ state: "synced", at: Date.now() }); }
    catch (e) { setSync({ state: "error", at: Date.now(), msg: errText(e) }); }
  };
  const switchSignOut = () => { holdRef.current = false; setSwitchPrompt(null); if (cloud?.signOut) cloud.signOut(); };

  // persist locally on every change, and push to cloud (debounced) when signed in
  useEffect(() => {
    if (!loaded) return;
    if (initRef.current) { initRef.current = false; return; } // don't re-persist/stamp the freshly-loaded value
    if (suppressRef.current) { suppressRef.current = false; return; }
    const stamp = Date.now(); stampRef.current = stamp;
    const payload = { ...data, updatedAt: stamp };
    latestRef.current = payload;
    clearTimeout(saveTimer.current);
    saveTimer.current = setTimeout(() => saveData(payload), 400); // debounce: a drag fires many updates
    if (cloud?.session) {
      setSync((s) => ({ ...s, state: "syncing" }));
      clearTimeout(pushTimer.current);
      pushTimer.current = setTimeout(() => {
        guardedPush(payload).then(() => setSync({ state: "synced", at: Date.now() })).catch((e) => setSync({ state: "error", at: Date.now(), msg: errText(e) }));
      }, 900);
    }
  }, [data, loaded]);

  // coarse undo: snapshot the pre-change state at action boundaries (debounced so a drag is one step)
  useEffect(() => {
    if (!loaded) return;
    const u = undo.current;
    if (undoingRef.current) { undoingRef.current = false; u.baseline = JSON.stringify(data); return; }
    if (u.baseline === null) { u.baseline = JSON.stringify(data); return; }
    clearTimeout(u.timer);
    u.timer = setTimeout(() => {
      const cur = JSON.stringify(data);
      if (cur !== u.baseline) { u.stack.push(u.baseline); if (u.stack.length > 25) u.stack.shift(); u.baseline = cur; setCanUndo(true); }
    }, 800);
  }, [data, loaded]);
  const doUndo = () => {
    const u = undo.current;
    if (!u.stack.length) return;
    clearTimeout(u.timer);
    const prev = u.stack.pop();
    undoingRef.current = true;
    setData(JSON.parse(prev));
    setSel(null);
    setCanUndo(u.stack.length > 0);
  };

  // make sure the latest edit is written if the tab is hidden or closed mid-debounce
  useEffect(() => {
    const flush = () => { if (latestRef.current) saveData(latestRef.current); };
    const onHide = () => { if (document.visibilityState === "hidden") flush(); };
    window.addEventListener("beforeunload", flush);
    document.addEventListener("visibilitychange", onHide);
    return () => { window.removeEventListener("beforeunload", flush); document.removeEventListener("visibilitychange", onHide); };
  }, []);

  // reconcile on sign-in and when the tab regains focus (e.g. opening the phone)
  useEffect(() => { if (loaded && cloud?.session) reconcile(); }, [loaded, cloud?.session]);
  useEffect(() => {
    if (!cloud?.session) return;
    const onVis = () => { if (document.visibilityState === "visible") reconcile(); };
    window.addEventListener("focus", onVis); document.addEventListener("visibilitychange", onVis);
    return () => { window.removeEventListener("focus", onVis); document.removeEventListener("visibilitychange", onVis); };
  }, [cloud?.session, reconcile]);
  useEffect(() => {
    const l = document.createElement("link"); l.rel = "stylesheet";
    l.href = "https://fonts.googleapis.com/css2?family=Fraunces:opsz,wght@9..144,400;9..144,600&family=Public+Sans:wght@400;500;600&display=swap";
    document.head.appendChild(l); return () => document.head.removeChild(l);
  }, []);
  useEffect(() => {
    const st = document.createElement("style");
    st.textContent = "@media print { .report-toggles { display: none !important; } } @keyframes gmPulse { 0% { transform: scale(1); opacity: .95; } 100% { transform: scale(2); opacity: 0; } } @keyframes gmGlow { 0% { box-shadow: 0 0 0 3px #fff, 0 0 0 6px rgba(194,119,46,.95); } 100% { box-shadow: 0 0 0 3px #fff, 0 0 0 20px rgba(194,119,46,0); } }";
    document.head.appendChild(st); return () => document.head.removeChild(st);
  }, []);
  useEffect(() => {
    let m = document.querySelector("meta[name=viewport]"); const prev = m ? m.getAttribute("content") : null;
    if (!m) { m = document.createElement("meta"); m.setAttribute("name", "viewport"); document.head.appendChild(m); }
    m.setAttribute("content", "width=device-width, initial-scale=1, maximum-scale=1, user-scalable=no, viewport-fit=cover");
    return () => { if (prev != null) m.setAttribute("content", prev); };
  }, []);

  const display = "'Fraunces', Georgia, serif";
  const body = "'Public Sans', system-ui, sans-serif";
  const update = (patch) => setData((d) => ({ ...d, ...patch }));
  const lib = useMemo(() => buildLibrary(data), [data.plantEdits, data.customPlants, data.place]);

  const hasStock = data.sections.some((s) => SECTION_KINDS[s.kind].uses === "stock");
  const TABS = [
    { id: "map", label: "Property", icon: Map },
    { id: "harvest", label: "Gather & care", icon: Cherry },
    { id: "season", label: "Do now", icon: CalendarDays },
    ...(hasStock ? [{ id: "stock", label: "Animals", icon: Fence }] : []),
    { id: "weather", label: "Weather", icon: CloudSun },
    { id: "rotation", label: "Rotation", icon: RefreshCw },
    { id: "plants", label: "Library", icon: Sprout },
    { id: "report", label: "Report", icon: FileText },
  ];
  useEffect(() => {
    if (!loaded) return;
    const ids = TABS.map((t) => t.id);
    if (!ids.includes(tab)) { setTab("map"); setSel(null); }
  }, [loaded, hasStock]);

  if (!loaded) return <div style={{ fontFamily: body, background: C.bg, color: C.muted, minHeight: 480, display: "flex", alignItems: "center", justifyContent: "center" }}>Opening your block…</div>;

  return (
    <LibCtx.Provider value={lib}>
    <div style={{ fontFamily: body, background: C.bg, color: C.ink, minHeight: 620, borderRadius: 14, overflow: "hidden", border: `1px solid ${C.line}` }}>
      <UpdateNotice notice={notice} onDismiss={() => setNotice(null)} onViewOnly={() => setNotice((n) => ({ ...n, viewOnly: true }))} />
      {switchPrompt && <AccountSwitchPrompt email={cloud?.session?.user?.email} onBlank={switchBlank} onKeep={switchKeep} onSignOut={switchSignOut} />}
      <header style={{ background: C.fernDk, color: "#F1EEE2", padding: `calc(${isPhone ? 10 : 16}px + ${notice && !(notice.level === "hard" && !notice.viewOnly) ? "0px" : "env(safe-area-inset-top, 0px)"}) ${isPhone ? 14 : 20}px ${isPhone ? 10 : 16}px` }}>
        <div style={{ display: "flex", alignItems: "center", gap: isPhone ? 8 : 10 }}>
          <Leaf size={isPhone ? 19 : 22} color={C.sageSoft} />
          <div style={{ flex: 1, minWidth: 0 }}>
            <input value={data.propertyName} onChange={(e) => update({ propertyName: e.target.value })}
              style={{ fontFamily: display, fontSize: isPhone ? 18 : 22, fontWeight: 600, background: "transparent", border: "none", color: "#F4F1E6", width: "100%", outline: "none" }} />
            <div style={{ fontSize: isPhone ? 11 : 12.5, color: C.sageSoft, letterSpacing: .3, display: "flex", alignItems: "center", gap: 5, overflow: "hidden", whiteSpace: "nowrap", textOverflow: "ellipsis" }}>
              <span style={{ overflow: "hidden", textOverflow: "ellipsis" }}>{place.name}{place.region ? ` · ${place.region}` : ""} · {seasonOf(month, hemi)} · {MONTHS[month-1]} {now.getFullYear()}</span>
              {cloud?.session && <span style={{ width: 6, height: 6, borderRadius: "50%", flexShrink: 0, background: sync.state === "error" ? C.harvest : sync.state === "syncing" ? "#E7C24B" : C.sageSoft }} title={sync.state === "syncing" ? "Syncing…" : sync.state === "error" ? "Sync error — will retry" : "Synced across your devices"} />}
            </div>
          </div>
          <button onClick={doUndo} disabled={!canUndo} title="Undo last change" style={{ background: "rgba(255,255,255,.12)", border: "none", borderRadius: 9, padding: isPhone ? 7 : 8, cursor: canUndo ? "pointer" : "default", color: "#F1EEE2", opacity: canUndo ? 1 : .4, display: "inline-flex", flexShrink: 0 }}><Undo2 size={isPhone ? 16 : 18} /></button>
          <button onClick={() => setShowPlace(true)} title="Location & settings" style={{ background: "rgba(255,255,255,.12)", border: "none", borderRadius: 9, padding: isPhone ? 7 : 8, cursor: "pointer", color: "#F1EEE2", display: "inline-flex", flexShrink: 0 }}><Settings size={isPhone ? 16 : 18} /></button>
        </div>
      </header>

      <nav style={{ display: "flex", gap: 2, background: C.fern, padding: "0 8px", overflowX: "auto", WebkitOverflowScrolling: "touch", scrollbarWidth: "none" }}>
        {TABS.map((t) => { const on = tab === t.id; const Icon = t.icon; return (
          <button key={t.id} onClick={() => { setTab(t.id); setSel(null); }}
            style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 6, border: "none", cursor: "pointer", padding: isPhone ? "9px 11px" : "11px 14px", fontSize: isPhone ? 12.5 : 13.5, fontWeight: 600, fontFamily: body, color: on ? C.fernDk : "#DfE6D8", background: on ? C.bg : "transparent", borderRadius: on ? "8px 8px 0 0" : 0, marginTop: on ? 4 : 0, whiteSpace: "nowrap", flex: "0 0 auto" }}>
            <Icon size={isPhone ? 14.5 : 16} /> {t.label}
          </button>); })}
      </nav>

      <main style={{ padding: "18px clamp(12px, 4vw, 18px)" }}>
        {tab === "harvest" && <HarvestCareView data={data} setData={setData} display={display} />}
        {tab === "map" && <PropertyTab {...{ data, setData, nav, setNav, sel, setSel, viewDate, setViewDate, display, month }} />}
        {tab === "stock" && hasStock && <StockPage data={data} setData={setData} display={display} focusId={stockFocus} />}
        {tab === "weather" && <WeatherView place={place} hemi={hemi} month={month} display={display} />}
        {tab === "season" && <DoNowView data={data} setData={setData} month={month} hemi={hemi} display={display} setTab={setTab} setNav={setNav} setSel={setSel} goStock={(id) => { setStockFocus(id); setTab("stock"); }} />}
        {tab === "rotation" && <RotationView data={data} setData={setData} month={month} display={display} setTab={setTab} setNav={setNav} />}
        {tab === "plants" && <PlantsView data={data} setData={setData} month={month} display={display} />}
        {tab === "report" && <ReportView data={data} setData={setData} month={month} hemi={hemi} display={display} />}
      </main>
      {showPlace && <PlaceSettings data={data} setData={setData} close={() => setShowPlace(false)} cloud={cloud} sync={sync} reconcile={reconcile} />}
    </div>
    </LibCtx.Provider>
  );
}

// ===================== drag hook ==================================
function useDrag(containerRef, applyPatch) {
  const ref = useRef(null);
  const movedRef = useRef(false);
  const applyRef = useRef(applyPatch);
  applyRef.current = applyPatch;
  useEffect(() => {
    const move = (e) => {
      const d = ref.current; if (!d) return;
      const pdx = e.clientX - d.sx, pdy = e.clientY - d.sy;
      if (!d.active && Math.hypot(pdx, pdy) < 5) return; // tap threshold
      d.active = true; movedRef.current = true;
      if (e.cancelable) e.preventDefault();
      const dx = (pdx / d.rect.width) * 100;
      const dy = (pdy / d.rect.height) * 100;
      applyRef.current(d.id, { x: clamp(d.x + dx, 0, 100 - d.w), y: clamp(d.y + dy, 0, 100 - d.h) });
    };
    const up = () => { if (!ref.current) return; ref.current = null; setTimeout(() => { movedRef.current = false; }, 0); };
    // preventDefault on a *pointer* move does not stop native scrolling — only touch-action or a non-passive touchmove does.
    // So while an item is being dragged, cancel touch scrolling so the map can't pan underneath it.
    const holdScroll = (e) => { if (ref.current && e.cancelable) e.preventDefault(); };
    window.addEventListener("pointermove", move, { passive: false });
    window.addEventListener("pointerup", up);
    window.addEventListener("pointercancel", up);
    window.addEventListener("touchmove", holdScroll, { passive: false });
    return () => { window.removeEventListener("pointermove", move); window.removeEventListener("pointerup", up); window.removeEventListener("pointercancel", up); window.removeEventListener("touchmove", holdScroll); };
  }, []);
  const onPointerDown = (e, item, mode) => {
    e.stopPropagation();
    const rect = containerRef.current.getBoundingClientRect();
    ref.current = { id: item.id, mode, rect, sx: e.clientX, sy: e.clientY, x: item.x, y: item.y, w: item.w ?? 0, h: item.h ?? 0, active: false };
    movedRef.current = false;
  };
  const noop = () => {};
  return { onPointerDown, onPointerMove: noop, onPointerUp: noop, moved: () => movedRef.current };
}

// live pixel size of an element — used to decide how much label an area box has room for
function useElSize(ref) {
  const [size, setSize] = useState({ w: 0, h: 0 });
  useEffect(() => {
    const el = ref.current; if (!el) return;
    const read = () => setSize((p) => { const w = el.clientWidth, h = el.clientHeight; return (p.w === w && p.h === h) ? p : { w, h }; });
    read();
    if (typeof ResizeObserver === "undefined") { window.addEventListener("resize", read); return () => window.removeEventListener("resize", read); }
    const ro = new ResizeObserver(read); ro.observe(el);
    return () => ro.disconnect();
  }, [ref]);
  return size;
}

// how much label an area box has room for at its current on-screen size
function areaDetail(pxW, pxH) {
  if (pxW < 20 || pxH < 16) return "dot";    // just the coloured box
  if (pxW < 56 || pxH < 30) return "icon";   // an icon only
  if (pxW < 100 || pxH < 50) return "name";  // icon + name
  return "full";                             // name, animals, size & counts
}

// two-finger pinch zoom on a scrollable container; keeps the point between the fingers roughly still as zoom changes
function usePinchZoom(scrollRef, zoom, setZoom, min = 1, max = 4) {
  const gesture = useRef(null);
  const zoomRef = useRef(zoom); zoomRef.current = zoom;
  useEffect(() => {
    const el = scrollRef.current; if (!el || typeof setZoom !== "function") return;
    const dist = (a, b) => Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY);
    const onStart = (e) => {
      if (e.touches.length !== 2) return;
      const [t0, t1] = e.touches; const rect = el.getBoundingClientRect();
      const midX = (t0.clientX + t1.clientX) / 2 - rect.left + el.scrollLeft;
      const midY = (t0.clientY + t1.clientY) / 2 - rect.top + el.scrollTop;
      const cw = el.scrollWidth || 1, ch = el.scrollHeight || 1;
      gesture.current = { startDist: dist(t0, t1), startZoom: zoomRef.current, fracX: midX / cw, fracY: midY / ch };
    };
    const onMove = (e) => {
      if (e.touches.length !== 2 || !gesture.current) return;
      e.preventDefault();
      const [t0, t1] = e.touches; const g = gesture.current;
      const nz = clamp(g.startZoom * (dist(t0, t1) / g.startDist), min, max);
      setZoom(nz);
      requestAnimationFrame(() => {
        if (!el) return;
        if (nz <= 1) { el.scrollLeft = 0; el.scrollTop = 0; return; } // at Fit there is nothing to pan, so two fingers must not shift the picture
        const rect = el.getBoundingClientRect();
        const midScreenX = (t0.clientX + t1.clientX) / 2 - rect.left, midScreenY = (t0.clientY + t1.clientY) / 2 - rect.top;
        el.scrollLeft = g.fracX * el.scrollWidth - midScreenX;
        el.scrollTop = g.fracY * el.scrollHeight - midScreenY;
      });
    };
    const onEnd = (e) => { if (e.touches.length < 2) gesture.current = null; };
    el.addEventListener("touchstart", onStart, { passive: true });
    el.addEventListener("touchmove", onMove, { passive: false });
    el.addEventListener("touchend", onEnd, { passive: true });
    el.addEventListener("touchcancel", onEnd, { passive: true });
    return () => { el.removeEventListener("touchstart", onStart); el.removeEventListener("touchmove", onMove); el.removeEventListener("touchend", onEnd); el.removeEventListener("touchcancel", onEnd); };
  }, [scrollRef, setZoom, min, max]);
}

// ===================== date slider ================================
function DateSlider({ data, viewDate, setViewDate, markers = [] }) {
  const days = [];
  data.sections.forEach((s) => {
    (s.beds || []).forEach((b) => bedPlantings(b).map(plantingAsCell).forEach((c) => { if (c.planted) days.push(dayKey(new Date(c.planted))); if (c.removed) days.push(dayKey(new Date(c.removed))); }));
    (s.plants || []).forEach((p) => p.planted && days.push(dayKey(new Date(p.planted))));
  });
  const today = dayKey(new Date());
  const all = days.concat(markers.map((m) => m.day));
  const earliest = all.length ? Math.min(...all) : today;
  const latest = all.length ? Math.max(...all) : today;
  const min = Math.max(today - 300, Math.min(today - 60, earliest));
  const max = Math.min(today + 730, Math.max(today + 200, latest));
  const cur = clamp(dayKey(viewDate), min, max);
  const isToday = dayKey(viewDate) === today;
  const pos = (d) => ((clamp(d, min, max) - min) / (max - min || 1)) * 100;
  return (
    <div style={{ background: C.panel, border: `1px solid ${C.line}`, borderRadius: 10, padding: "9px 12px", marginBottom: 12 }}>
      <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 6 }}>
        <Clock size={14} color={C.fern} />
        <span style={{ fontSize: 12.5, fontWeight: 600, color: C.fernDk, flex: 1 }}>Viewing: {fmtDate(isoOf(viewDate))}{isToday ? " (today)" : ""}</span>
        {!isToday && <button onClick={() => setViewDate(new Date())} style={{ ...btn(C.fern), padding: "5px 11px", fontSize: 12.5 }}><Clock size={13} /> Back to today</button>}
      </div>
      <div style={{ position: "relative", height: 10, marginBottom: 1 }}>
        <div style={{ position: "absolute", left: `${pos(today)}%`, top: 0, width: 1.5, height: 10, background: C.ink, opacity: .45 }} title="today" />
        {markers.map((m, i) => (
          <div key={i} style={{ position: "absolute", left: `${pos(m.day)}%`, top: 1, width: 3, height: 9, borderRadius: 2, background: m.color, transform: "translateX(-1px)" }} title={m.label || ""} />
        ))}
      </div>
      <input type="range" min={min} max={max} value={cur} onChange={(e) => setViewDate(new Date(Number(e.target.value) * 86400000))}
        style={{ width: "100%", accentColor: C.fern }} />
      <div style={{ display: "flex", justifyContent: "space-between", fontSize: 10.5, color: C.muted }}>
        <span>{fmtDate(isoOf(new Date(min * 86400000)))}</span>
        <span>{markers.length ? "ticks = this bed's plantings & planned changes" : "drag to scrub history & plans"}</span>
        <span>{fmtDate(isoOf(new Date(max * 86400000)))}</span>
      </div>
    </div>
  );
}

const visibleAt = (item, viewDate) => {
  if (item.planted && dayStr(item.planted) > dayStr(viewDate)) return false;
  if (item.removed && dayStr(item.removed) < dayStr(viewDate)) return false;
  return true;
};

// growth stage of a planted veg cell at a given date
const STAGE = {
  planned:  { label: "Planned",       color: "#B7C6AE" },
  seed:     { label: "Just sown",     color: "#B08C63" },
  seedling: { label: "Seedling",      color: "#9FC18C" },
  growing:  { label: "Growing",       color: "#5E8A5A" },
  ready:    { label: "Ready to pick", color: "#F2A23A" },
  done:     { label: "Past / spent",  color: "#9A9486" },
};
// ---- "not ready yet": the grower's word beats the calculated harvest date. A hold is { until, set, reason } on a planting or tree/bush.
const HOLD_REASONS = ["Still small", "Cold or dull weather", "Pests or disease", "Planted late", "Too dry"];
const ISO_RE = /^\d{4}-\d{2}-\d{2}$/;
const cleanHarvestHold = (h) => { if (!h || typeof h !== "object" || !ISO_RE.test(String(h.until || ""))) return undefined;
  return { until: h.until, set: ISO_RE.test(String(h.set || "")) ? h.set : undefined, reason: String(h.reason || "").trim().slice(0, 80) }; };
// the hold, if it is still in force on that day (it lapses by itself on its "until" day, and never counts before it was set)
const harvestHoldOn = (item, day) => { const h = item && item.harvestHold; if (!h || !h.until) return null; const d = dayStr(day); return (h.until > d && (!h.set || h.set <= d)) ? h : null; };
// a hold only ever pushes a harvest LATER than its calculated date, never earlier
const applyHold = (item, h, today, tk) => { const hold = harvestHoldOn(item, today); if (!hold) return h; const hd = dayKey(new Date(hold.until)); if (hd <= h.dk) return h; return { ...h, dk: hd, label: `not ready · ${fmtDate(hold.until)}`, hold }; };
const holdNote = (what) => ({ id: uid(), date: todayISO(), type: "note", what });
function cropStage(cell, meta, viewDate) { const st = cropStageCalc(cell, meta, viewDate); return (st === "ready" && harvestHoldOn(cell, viewDate)) ? "growing" : st; }
function cropStageCalc(cell, meta, viewDate) {
  if (!cell.planted) return "growing";
  const planted = new Date(cell.planted);
  if (dayStr(cell.planted) > dayStr(viewDate)) return "planned"; // by day, so something planted today isn't "planned" until the afternoon
  if (cell.removed && dayStr(cell.removed) <= dayStr(viewDate)) return "done";
  if (meta?.hmode === "months") {
    const vrt = (meta.varieties || []).find((v) => v.name === cell.variety);
    const hmon = (vrt?.hmon?.length ? vrt.hmon : meta.hmon) || [];
    return hmon.includes(viewDate.getMonth() + 1) ? "ready" : "growing";
  }
  const vrt = (meta?.varieties || []).find((v) => v.name === cell.variety);
  const d = (vrt?.d || meta?.d || 60);
  const frac = ((viewDate - planted) / 86400000) / d;
  if (frac < 0.12) return "seed";
  if (frac < 0.45) return "seedling";
  if (frac < 1) return "growing";
  return "ready";
}

// --- fine 0.25 m planting grid (the new bed model) ----------------
// derive the square grid for a bed from its real size and chosen square (default 0.25 m)
function bedFineGrid(bed, real) {
  const sq = bed.sq || 0.25;
  const cols = bed.cols || 4, rows = bed.rows || 3;
  let gw = cols, gh = rows, metres = false;
  if (real?.w && real?.l) { gw = clamp(Math.round(real.w / sq), 1, 80); gh = clamp(Math.round(real.l / sq), 1, 80); metres = true; }
  return { gw, gh, sq, cols, rows, metres };
}
// migrate the old one-crop-per-cell layout into grouped plantings on the fine grid.
// cells that share crop + variety + planted + cleared dates become a single planting that owns a set of squares.
function cellsToPlantings(bed, grid) {
  const { gw, gh, cols, rows } = grid;
  const groups = {};
  (bed.cells || []).forEach((c) => {
    if (!c.plant) return;
    const key = `${c.plant}|${c.variety || ""}|${c.planted || ""}|${c.removed || ""}`;
    if (!groups[key]) groups[key] = { id: c.id, plant: c.plant, fam: c.fam, variety: c.variety || null, planted: c.planted || null, removed: c.removed || null, ferts: [], notes: c.notes || "", prevId: c.prevId || null, sown: c.sown || null, cells: [] };
    const g = groups[key];
    if (c.ferts) g.ferts = g.ferts.concat(c.ferts);
    const x0 = Math.floor((c.c || 0) * gw / cols), x1 = Math.max(x0 + 1, Math.floor(((c.c || 0) + 1) * gw / cols));
    const y0 = Math.floor((c.r || 0) * gh / rows), y1 = Math.max(y0 + 1, Math.floor(((c.r || 0) + 1) * gh / rows));
    for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) g.cells.push({ x, y, removed: c.removed || null });
  });
  return Object.values(groups);
}
// for each square, which planting (if any) is live at viewDate — latest planted wins
function squareOwners(plantings, grid, viewDate) {
  const owner = {}; const plantedAt = {};
  plantings.forEach((p) => {
    const visible = (!p.planted || dayStr(p.planted) <= dayStr(viewDate));
    p.cells.forEach((sqc) => {
      if (p.planted && dayStr(p.planted) > dayStr(viewDate)) return;
      if (sqc.removed && dayStr(sqc.removed) < dayStr(viewDate)) return;
      const k = sqc.y * grid.gw + sqc.x; const pk = p.planted ? new Date(p.planted).getTime() : 0;
      if (owner[k] === undefined || pk >= plantedAt[k]) { owner[k] = p; plantedAt[k] = pk; }
    });
  });
  return owner;
}

// rescale a bed's plantings from one square grid to another (when the square size changes)
function regridBed(bed, oldGrid, newGW, newGH) {
  const ownerOf = {};
  (bed.plantings || []).forEach((p) => (p.cells || []).forEach((c) => { ownerOf[`${c.x},${c.y}`] = { pid: p.id, removed: c.removed || null }; }));
  const byId = {}; (bed.plantings || []).forEach((p) => { byId[p.id] = { ...p, cells: [] }; });
  for (let ny = 0; ny < newGH; ny++) for (let nx = 0; nx < newGW; nx++) {
    const ox = Math.min(oldGrid.w - 1, Math.floor((nx + 0.5) / newGW * oldGrid.w));
    const oy = Math.min(oldGrid.h - 1, Math.floor((ny + 0.5) / newGH * oldGrid.h));
    const o = ownerOf[`${ox},${oy}`];
    if (o && byId[o.pid]) byId[o.pid].cells.push({ x: nx, y: ny, removed: o.removed });
  }
  // safeguard: a planting that lost all squares (scaled right down) keeps one near its old centroid
  (bed.plantings || []).forEach((p) => { if (byId[p.id].cells.length === 0 && (p.cells || []).length) {
    const cx = p.cells.reduce((a, c) => a + c.x, 0) / p.cells.length, cy = p.cells.reduce((a, c) => a + c.y, 0) / p.cells.length;
    const nx = clamp(Math.round(cx / oldGrid.w * newGW), 0, newGW - 1), nyy = clamp(Math.round(cy / oldGrid.h * newGH), 0, newGH - 1);
    byId[p.id].cells.push({ x: nx, y: nyy, removed: p.cells.every((c) => c.removed) ? p.cells[0].removed : null });
  } });
  return Object.values(byId).filter((p) => p.cells.length > 0);
}

// ===================== property / sections ========================
function PropertyTab({ data, setData, nav, setNav, sel, setSel, viewDate, setViewDate, display, month }) {
  if (nav.level === "section") {
    const section = data.sections.find((s) => s.id === nav.sectionId);
    if (!section) { setNav({ level: "overview" }); return null; }
    if (section.kind === "zone") return <ZoneView {...{ data, setData, section, setNav, setSel, display }} />;
    if (nav.bedId) {
      const bed = (section.beds || []).find((b) => b.id === nav.bedId);
      if (!bed) { setNav({ level: "section", sectionId: section.id }); return null; }
      return <BedGrid {...{ data, setData, section, bed, nav, setNav, sel, setSel, viewDate, setViewDate, display, month }} />;
    }
    return <SectionView {...{ data, setData, section, nav, setNav, sel, setSel, viewDate, setViewDate, display, month }} />;
  }
  return <Overview {...{ data, setData, setNav, setSel, viewDate, setViewDate, display }} />;
}

function Overview({ data, setData, setNav, setSel, viewDate, setViewDate, display }) {
  const lib = useLib();
  const wrapRef = useRef(null);
  const mapSize = useElSize(wrapRef);
  const [uploading, setUploading] = useState(false);
  const zoom = data.zoom ?? 1;
  const setZoom = (v) => setData((d) => ({ ...d, zoom: typeof v === "function" ? v(d.zoom ?? 1) : v }));
  const [showSettings, setShowSettings] = useState(false);
  const [editMode, setEditMode] = useState(false);
  const [editSel, setEditSel] = useState(null);
  const [treeSel, setTreeSel] = useState(null);
  const [moveId, setMoveId] = useState(null); // the one selected area/tree that is currently unlocked for dragging
  const [showAreas, setShowAreas] = useState(true);
  const [groupOpen, setGroupOpen] = useState(false); // the "Group coops into a zone" picker
  const [groupSel, setGroupSel] = useState({});
  const [treePick, setTreePick] = useState(false);
  const [treeQ, setTreeQ] = useState("");
  const patchSection = (id, p) => setData((d) => ({ ...d, sections: d.sections.map((s) => s.id === id ? { ...s, ...p } : s) }));
  // deleting a zone keeps its coops (they go back on the map); deleting any other area archives the animals still in it
  const delSection = (id) => setData((d) => {
    const a = d.sections.find((x) => x.id === id); if (!a) return d;
    if (SECTION_KINDS[a.kind]?.uses === "zone") return releaseCoops(d, id);
    return { ...d, archive: [...(d.archive || []), ...mobsToArchive(a)], sections: d.sections.filter((x) => x.id !== id) };
  });
  const makeZone = () => {
    const picked = data.sections.filter((x) => groupSel[x.id] && x.kind === "coop" && !x.parentId); if (!picked.length) return;
    const n = data.sections.filter((x) => x.kind === "zone").length + 1;
    const zone = { id: uid(), name: `Chicken zone${n > 1 ? " " + n : ""}`, kind: "zone", ...zoneBoxAround(picked), bg: null, beds: [], plants: [], mobs: [] };
    setData((d) => adoptCoops({ ...d, sections: [...d.sections, zone] }, zone.id, picked.map((c) => c.id)));
    setGroupOpen(false); setGroupSel({}); setEditSel(zone.id); setTreeSel(null);
  };
  const drag = useDrag(wrapRef, patchSection);

  // Trees placed around the property itself (not inside a garden or orchard) live in a hidden "loose" area that covers the
  // whole property — so harvest logs, feeding/spray logs, jobs and reports treat them like any other tree.
  const loose = data.sections.find((s) => s.loose);
  const looseTrees = loose?.plants || [];
  const patchTree = (id, p) => setData((d) => ({ ...d, sections: d.sections.map((s) => s.loose ? { ...s, plants: (s.plants || []).map((t) => t.id === id ? { ...t, ...p } : t) } : s) }));
  const dragTrees = useDrag(wrapRef, patchTree);
  const addTree = (item) => {
    const isBush = item.icon === "bush" || item.icon === "cane";
    const dia = data.dimM?.w ? clamp((isBush ? 1.5 : 4) / data.dimM.w * 100, 0.2, 80) : (isBush ? 2.5 : 4);
    const spot = nextTreeSpot(loose?.plants, dia); const t = { id: uid(), x: spot.x, y: spot.y, plant: item.name, icon: item.icon || "tree", dia, planted: todayISO(), ferts: [], notes: "" };
    setData((d) => {
      if (d.sections.some((s) => s.loose)) return { ...d, sections: d.sections.map((s) => s.loose ? { ...s, plants: [...(s.plants || []), t] } : s) };
      const area = { id: uid(), name: "Trees around the property", kind: "orchard", loose: true, x: 0, y: 0, w: 100, h: 100, bg: null, beds: [], plants: [t], mobs: [] };
      return { ...d, sections: [...d.sections, area] };
    });
    setTreePick(false); setTreeQ(""); setEditSel(null); setTreeSel(t.id);
  };
  const removeTree = (id) => { setData((d) => ({ ...d, sections: d.sections.map((s) => s.loose ? { ...s, plants: (s.plants || []).filter((t) => t.id !== id) } : s) })); setTreeSel(null); };
  const selTree = looseTrees.find((t) => t.id === treeSel) || null;

  const onUpload = async (e) => { const f = e.target.files?.[0]; if (!f) return; setUploading(true);
    try { const { url, ar } = await resizeImage(f); setData((d) => ({ ...d, bg: url, bgAR: ar })); } catch { alert("Couldn't read that image."); } setUploading(false); };

  const addSection = (kind) => {
    const n = data.sections.filter((s) => s.kind === kind).length + 1;
    const s = { id: uid(), name: `${SECTION_KINDS[kind].label}${n > 1 ? " " + n : ""}`, kind, x: 35, y: 35, w: 26, h: 22, bg: null, beds: [], plants: [] };
    setData((d) => ({ ...d, sections: [...d.sections, s] }));
  };

  return (
    <div>
      <div style={{ display: "flex", gap: 8, marginBottom: 8, flexWrap: "wrap", alignItems: "center" }}>
        <button onClick={() => { setEditMode(!editMode); setMoveId(null); }} style={editMode ? btn(C.fern) : btnOutline(C.fern)}>{editMode ? <><Check size={14} /> Done editing</> : <><Pencil size={14} /> Edit layout</>}</button>
        <button onClick={() => setShowSettings(!showSettings)} style={btnOutline(C.muted)}><Settings size={14} /> Property settings</button>
        {editMode && Object.entries(SECTION_KINDS).map(([k, v]) => (
          <button key={k} onClick={() => addSection(k)} style={btn(v.color)}><Plus size={14} /> {v.label}</button>
        ))}
        {editMode && <button onClick={() => setTreePick(!treePick)} style={btn(C.soil)}><TreeDeciduous size={14} /> Tree</button>}
        {editMode && data.sections.some((x) => x.kind === "coop" && !x.parentId) && <button onClick={() => setGroupOpen(!groupOpen)} style={btnOutline(C.soil)}><Egg size={14} /> Group coops</button>}
      </div>
      {editMode && treePick && (
        <div style={{ ...card, padding: 12, marginBottom: 10 }}>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 8 }}>
            <strong style={{ fontSize: 13.5, color: C.fernDk }}>Add a tree anywhere on the property</strong>
            <button onClick={() => setTreePick(false)} style={iconBtn}><X size={16} /></button>
          </div>
          <span style={{ display: "flex", alignItems: "center", gap: 6, border: `1px solid ${C.line}`, borderRadius: 7, padding: "0 8px", background: "#fff", marginBottom: 8 }}>
            <Search size={13} color={C.muted} />
            <input value={treeQ} onChange={(e) => setTreeQ(e.target.value)} placeholder="Search trees…" style={{ border: "none", background: "transparent", outline: "none", padding: "7px 0", fontSize: 13, color: C.ink, fontFamily: "inherit", width: "100%" }} />
          </span>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 7, maxHeight: 180, overflowY: "auto" }}>
            {plantsForSection(lib, "orchard").filter((item) => nameMatches(item.name, treeQ)).map((item) => (
              <button key={item.name} onClick={() => addTree(item)} style={{ ...chip, cursor: "pointer", background: "#fff", border: `1px solid ${hexA(C.soil, .6)}`, color: C.ink, padding: "7px 12px" }}>
                <TreeDeciduous size={12} color={C.soil} style={{ marginRight: 4, verticalAlign: -1 }} />{item.name}
              </button>))}
          </div>
          <p style={{ fontSize: 11, color: C.muted, margin: "8px 0 0", lineHeight: 1.5 }}>It drops in the middle of the map — drag it into place. Tap it to set its canopy size.</p>
        </div>)}
      {editMode && groupOpen && (() => { const spare = data.sections.filter((x) => x.kind === "coop" && !x.parentId); const n = spare.filter((x) => groupSel[x.id]).length;
        return (
        <div style={{ ...card, padding: 12, marginBottom: 10 }}>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 4 }}>
            <strong style={{ fontSize: 13.5, color: C.fernDk }}>Group coops into a chicken zone</strong>
            <button onClick={() => setGroupOpen(false)} style={iconBtn}><X size={16} /></button>
          </div>
          <p style={{ fontSize: 11.5, color: C.muted, margin: "0 0 8px", lineHeight: 1.5 }}>Tick the coops that belong together. A zone is drawn around them and each coop stays exactly where it is, at the same size, with its animals — you just open the zone to see them all laid out.</p>
          {spare.map((c) => { const bd = stockBadges(c); return (
            <label key={c.id} style={{ display: "flex", alignItems: "center", gap: 8, padding: "6px 0", fontSize: 13, cursor: "pointer", borderTop: `1px solid ${C.line}` }}>
              <input type="checkbox" checked={!!groupSel[c.id]} onChange={(e) => setGroupSel((p) => ({ ...p, [c.id]: e.target.checked }))} style={{ accentColor: C.fern, width: 16, height: 16 }} />
              <span style={{ flex: 1, fontWeight: 600, color: C.ink }}>{c.name}</span>
              <span style={{ fontSize: 12, color: C.fern, fontWeight: 600 }}>{bd.length ? bd.map((b) => `${b.emoji} ${b.n}`).join("  ") : "empty"}</span>
            </label>); })}
          <button onClick={makeZone} disabled={!n} style={{ ...btn(C.fern), marginTop: 10, opacity: n ? 1 : .4 }}><Egg size={14} /> Create zone from {n || ""} coop{n === 1 ? "" : "s"}</button>
        </div>); })()}
      <div style={{ marginBottom: 8 }}>
        {showSettings && (
          <div style={{ ...card, padding: 12, marginTop: 4 }}>
            <label style={{ ...btn(C.soil), marginBottom: 10 }}><Upload size={15} /> {data.bg ? "Replace property image" : "Add property image"}
              <input type="file" accept="image/*" onChange={onUpload} style={{ display: "none" }} /></label>
            <SizeFields label="Whole property size" dim={data.dimM} onChange={(dimM) => setData((d) => {
              const old = d.dimM;
              if (!old || !old.w || !old.l || !dimM || !dimM.w || !dimM.l) return { ...d, dimM };
              // keep every area at its set real size: re-derive each %-box under the new property size
              const sections = (d.sections || []).map((s) => {
                if (s.parentId) return s; // a coop inside a zone is sized relative to its zone, and the zone keeps its own real size
                // the hidden "trees around the property" area always covers the whole property; just hold each tree at its real size
                if (s.loose) return { ...s, x: 0, y: 0, w: 100, h: 100, plants: (s.plants || []).map((p) => p.shape === "hedge" ? p : { ...p, dia: clamp((p.dia ?? 12) * old.w / dimM.w, 0.2, 80) }) };
                const real = realOf(s.w, s.h, old); if (!real) return s; const bx = boxFromReal(real, dimM); return { ...s, x: s.x, y: s.y, ...bx }; });
              return { ...d, dimM, sections };
            })} />
            <p style={{ fontSize: 11.5, color: C.muted, margin: "0 0 10px", lineHeight: 1.5 }}>Set the property size, then size each area with its size controls — areas draw to scale and carry their size inside. Changing the property size keeps every area, bed and plant at its set real size (they won't rescale) — just drag them back into place on the new photo.</p>
            <label style={{ display: "flex", alignItems: "center", gap: 8, fontSize: 13, color: C.ink, marginBottom: 10, cursor: "pointer" }}>
              <input type="checkbox" checked={data.grayBg !== false} onChange={(e) => setData((d) => ({ ...d, grayBg: e.target.checked }))} style={{ accentColor: C.fern, width: 16, height: 16 }} />
              Fade the photo to grey so the areas stand out
            </label>
            <ZoomBar zoom={zoom} setZoom={setZoom} />
            <NorthControl north={data.north ?? 0} setNorth={(v) => setData((d) => ({ ...d, north: v }))} hemi={(data.place || DEFAULT_PLACE).hemisphere} />
          </div>)}
      </div>


      {editMode && selTree && (() => { const t = selTree; const m = data.dimM?.w ? Math.round((t.dia ?? 12) / 100 * data.dimM.w * 100) / 100 : null;
        return (
        <div style={{ ...card, padding: 12, marginBottom: 10 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 8, flexWrap: "wrap" }}>
            <TreeDeciduous size={15} color={C.soil} />
            <strong style={{ fontSize: 13.5, color: C.fernDk, flex: "1 1 auto" }}>{t.plant}</strong>
            <MoveToggle on={moveId === t.id} onToggle={() => setMoveId(moveId === t.id ? null : t.id)} />
            <button onClick={() => { setNav({ level: "section", sectionId: loose.id, bedId: null }); setSel({ kind: "marker", sectionId: loose.id, id: t.id }); }} style={btnOutline(C.fern)}>Open details</button>
            <ConfirmButton onConfirm={() => removeTree(t.id)} style={btnOutline(C.beet)} armedLabel="Delete tree?"><Trash2 size={14} /></ConfirmButton>
          </div>
          {moveId === t.id && <p style={{ fontSize: 11.5, color: C.harvest, fontWeight: 600, margin: "0 0 8px" }}>{MOVE_HINT}</p>}
          <div style={{ display: "flex", alignItems: "center", gap: 10, flexWrap: "wrap", fontSize: 12.5, color: C.muted }}>
            <span>Canopy {m == null ? `${Math.round(t.dia ?? 12)}%` : ""}</span>
            {m != null
              ? <>
                  <NumApplyField title="canopy ⌀ (m)" unit="m ⌀" value={m} onApply={(v) => patchTree(t.id, { dia: clamp(v / data.dimM.w * 100, 0.2, 80) })} />
                  <input type="range" min={0.5} max={15} step={0.5} value={Math.min(15, Math.max(0.5, m))} onChange={(e) => patchTree(t.id, { dia: clamp(Number(e.target.value) / data.dimM.w * 100, 0.2, 80) })} style={{ flex: "1 1 100px", accentColor: C.fern }} />
                </>
              : <input type="range" min={2} max={40} value={t.dia ?? 12} onChange={(e) => patchTree(t.id, { dia: Number(e.target.value) })} style={{ flex: "1 1 120px", accentColor: C.fern }} />}
          </div>
          <div style={{ marginTop: 10 }}>
            <MoveAreaPicker targets={plantAreas(data.sections).filter((x) => !x.loose).map((x) => ({ id: x.id, name: x.name }))} onMove={(toId) => { setData((d) => transferPlants(d, loose.id, [t.id], toId)); setTreeSel(null); }} />
          </div>
        </div>); })()}

      {editMode && !selTree && data.sections.some((s) => !s.loose) && (() => { const s = data.sections.find((x) => x.id === editSel); const note = s ? sectionCountLabel(s, data.sections).text : "";
        return (
        <div style={{ ...card, padding: 12, marginBottom: 10 }}>
          <strong style={{ fontSize: 13.5, color: C.fernDk }}>Area size &amp; angle</strong>
          {!s ? <p style={{ fontSize: 12, color: C.muted, margin: "4px 0 0", lineHeight: 1.5 }}>Tap an area on the map to set its size and angle, or remove it.{!data.dimM?.w ? " (Set the whole-property size in Property settings first to size areas in metres.)" : ""}</p>
          : <div style={{ marginTop: 8 }}>
              <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 6, flexWrap: "wrap" }}>
                <span style={{ fontSize: 13, color: C.fernDk, fontWeight: 600, flex: "1 1 auto" }}>{s.name}</span>
                <span style={{ fontSize: 11.5, color: C.muted }}>{note}</span>
                <MoveToggle on={moveId === s.id} onToggle={() => setMoveId(moveId === s.id ? null : s.id)} />
                <ConfirmButton onConfirm={() => { delSection(s.id); setEditSel(null); setMoveId(null); }} style={btnOutline(C.beet)} armedLabel={s.kind === "zone" ? `Delete zone? (its ${note} stay on the map)` : note !== "empty" ? `Delete area + ${note}?` : "Delete area?"}><Trash2 size={14} /></ConfirmButton>
              </div>
              {moveId === s.id && <p style={{ fontSize: 11.5, color: C.harvest, fontWeight: 600, margin: "0 0 8px" }}>{MOVE_HINT}</p>}
              {data.dimM?.w ? <SizeFields label="" dim={realOf(s.w, s.h, data.dimM)} onChange={(real) => {
                  const oldSectionReal = realOf(s.w, s.h, data.dimM);
                  const b = boxFromReal(real, data.dimM);
                  const patch = { ...b };
                  if (oldSectionReal) {
                    // the area just resized — keep every bed & plant inside at its own real-world size rather than stretching with it
                    if (s.beds?.length) patch.beds = s.beds.map((bed) => { const r = realOf(bed.w, bed.h, oldSectionReal); return r ? { ...bed, ...boxFromReal(r, real) } : bed; });
                    if (s.plants?.length) patch.plants = s.plants.map((p) => {
                      if (p.shape === "hedge") { const r = realOf(p.w, p.h, oldSectionReal); return r ? { ...p, ...boxFromReal(r, real) } : p; }
                      const diaM = (p.dia ?? 12) / 100 * oldSectionReal.w; return { ...p, dia: clamp(diaM / real.w * 100, 0.2, 80) };
                    });
                  }
                  // coops inside a zone also keep their real size when the zone is resized
                  const kidPatch = {};
                  if (oldSectionReal) kidsOf(data.sections, s.id).forEach((c) => { const r = realOf(c.w, c.h, oldSectionReal); if (r) kidPatch[c.id] = boxFromReal(r, real); });
                  setData((d) => ({ ...d, sections: d.sections.map((x) => x.id === s.id ? { ...x, ...patch } : kidPatch[x.id] ? { ...x, ...kidPatch[x.id] } : x) }));
                }} />
                : <PctSizeFields w={s.w} h={s.h} onChange={({ w, h }) => patchSection(s.id, { w: clamp(w, 2, 100), h: clamp(h, 2, 100) })} />}
              <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
                {s.kind !== "zone" && <RotateField rot={s.rot} onChange={(rot) => patchSection(s.id, { rot })} />}
              </div>
            </div>}
        </div>); })()}

      <MapShell mapRef={wrapRef} drag={drag} bg={data.bg} bgAR={data.bgAR} defaultAR="16 / 10" zoom={zoom} setZoom={setZoom} north={data.north ?? 0} hemi={(data.place || DEFAULT_PLACE).hemisphere} uploading={uploading} gray={data.grayBg !== false} lockTouch={editMode && !!moveId}
        placeholder={!data.bg && (
          <div style={{ position: "absolute", inset: 0, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", textAlign: "center", padding: 24 }}>
            <div style={{ background: "rgba(245,243,234,.94)", border: `1px solid ${C.line}`, borderRadius: 12, padding: "18px 20px", maxWidth: 380, boxShadow: "0 4px 16px rgba(0,0,0,.18)", display: "flex", flexDirection: "column", alignItems: "center", color: C.ink }}>
              <Home size={30} color={C.sage} />
              <p style={{ fontSize: 13.5, marginTop: 10, marginBottom: 0, lineHeight: 1.5 }}>This is your whole property. Tap <strong>Edit layout</strong> to add a satellite screenshot and drop in your garden, orchard, greenhouse and berry areas — then tap any one to go inside.</p>
            </div>
          </div>)}>
        {data.sections.filter((s) => !s.loose && !s.parentId).map((s) => { const k = SECTION_KINDS[s.kind]; const Icon = k.icon;
          const count = sectionCountLabel(s, data.sections).text;
          const dim = dimLabel(realOf(s.w, s.h, data.dimM));
          const mw = mapSize.w || 380, mh = mapSize.h || 238; // sensible phone-size default until the map has been measured
          const pxW = s.w / 100 * mw, pxH = s.h / 100 * mh;
          const lvl = areaDetail(pxW, pxH);
          const bd = (k.uses === "stock" || k.uses === "zone") ? areaBadges(data.sections, s) : [];
          const showBd = bd.length > 0 && (lvl === "full" || (lvl === "name" && pxH >= 44 && pxW >= 64));
          const tiny = lvl === "dot" || lvl === "icon";
          return (
            <div key={s.id} onPointerDown={editMode && moveId === s.id ? (e) => drag.onPointerDown(e, s, "move") : undefined}
              onClick={editMode ? (e) => { e.stopPropagation(); if (drag.moved()) return; if (editSel !== s.id) setMoveId(null); setEditSel(s.id); setTreeSel(null); } : (e) => { e.stopPropagation(); setNav({ level: "section", sectionId: s.id, bedId: null }); }}
              style={{ position: "absolute", left: `${s.x}%`, top: `${s.y}%`, width: `${s.w}%`, height: `${s.h}%`, boxSizing: "border-box", minWidth: 6, minHeight: 6, transform: s.rot ? `rotate(${s.rot}deg)` : undefined, cursor: editMode && moveId === s.id ? "move" : "pointer", touchAction: editMode && moveId === s.id ? "none" : "auto", background: hexA(k.color, .42), border: `${tiny ? 1.5 : editMode ? 2.5 : 2}px ${editMode ? "dashed" : "solid"} ${k.color}`, borderRadius: tiny ? 5 : 9, padding: lvl === "dot" ? 0 : lvl === "icon" ? 2 : 6, color: "#fff", overflow: "hidden", display: "flex", flexDirection: "column", justifyContent: lvl === "icon" ? "center" : "space-between", alignItems: lvl === "icon" ? "center" : undefined, boxShadow: editMode && moveId === s.id ? `0 0 0 3px #fff, 0 0 0 6px ${C.harvest}` : editMode && editSel === s.id ? "0 0 0 3px #fff, 0 0 0 5px " + k.color : undefined }}>
              {lvl === "icon" && (bd.length ? <span style={{ fontSize: 14, lineHeight: 1 }}>{bd[0].emoji}</span> : <Icon size={14} />)}
              {(lvl === "name" || lvl === "full") && (
                <div style={{ display: "flex", alignItems: "center", gap: 4, fontSize: 12, fontWeight: 600, textShadow: "0 1px 3px rgba(0,0,0,.6)" }}>
                  <Icon size={13} style={{ flexShrink: 0 }} /> <span style={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{s.name}</span>
                </div>)}
              {showBd && (
                <div style={{ flex: 1, minHeight: 0, overflow: "hidden", display: "flex", flexWrap: "wrap", gap: 6, alignItems: "center", alignContent: "center", justifyContent: "center" }}>
                  {bd.map((b) => <span key={b.sp} style={{ display: "inline-flex", alignItems: "center", gap: 2, textShadow: "0 1px 3px rgba(0,0,0,.7)" }}><span style={{ fontSize: 17, lineHeight: 1 }}>{b.emoji}</span><span style={{ fontSize: 11.5, fontWeight: 700 }}>{b.n}</span></span>)}
                </div>)}
              {lvl === "full" && (
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end", gap: 4 }}>
                  <span style={{ fontSize: 10, textShadow: "0 1px 3px rgba(0,0,0,.6)" }}>{count}{dim ? ` · ${dim}` : ""}</span>
                </div>)}
            </div>
          ); })}
        {looseTrees.map((t) => { const isBush = t.icon === "bush" || t.icon === "cane"; const dia = t.dia ?? (isBush ? 2.5 : 4); const on = editMode && treeSel === t.id; const armed = editMode && moveId === t.id;
          const canopy = lib.color(t.plant, null) || "#557249"; const ring = "rgba(0,0,0,.35)";
          return (
            <div key={t.id} onPointerDown={armed ? (e) => dragTrees.onPointerDown(e, t, "move") : undefined}
              onClick={editMode ? (e) => { e.stopPropagation(); if (dragTrees.moved()) return; if (treeSel !== t.id) setMoveId(null); setTreeSel(t.id); setEditSel(null); } : (e) => { e.stopPropagation(); setNav({ level: "section", sectionId: loose.id, bedId: null }); setSel({ kind: "marker", sectionId: loose.id, id: t.id }); }}
              style={{ position: "absolute", left: `${t.x}%`, top: `${t.y}%`, width: `${dia}%`, minWidth: 18, transform: "translate(-50%,-50%)", cursor: armed ? "move" : "pointer", touchAction: armed ? "none" : "auto", zIndex: 3 }}>
              <div style={{ width: "100%", aspectRatio: 1, borderRadius: "50%", background: `radial-gradient(circle at 38% 35%, ${hexA("#FFFFFF", .28)}, ${canopy} 62%)`, border: `2px solid ${armed ? C.harvest : on ? "#fff" : ring}`, boxShadow: armed ? `0 0 0 3px ${hexA(C.harvest, .55)}` : on ? `0 0 0 2px ${ring}` : "0 1px 3px rgba(0,0,0,.3)" }} />
              {(zoom >= 1.8 || on) && <div style={{ position: "absolute", top: "100%", left: "50%", transform: "translateX(-50%)", marginTop: 2, fontSize: 9.5, fontWeight: 600, color: "#fff", background: hexA(C.fernDk, .8), borderRadius: 5, padding: "1px 5px", whiteSpace: "nowrap" }}>{t.plant}</div>}
            </div>); })}
      </MapShell>
      <p style={{ fontSize: 12, color: C.muted, marginTop: 8 }}>{editMode ? "Tap an area or tree to select it — then tap Move to drag it, or set its size above. Nothing moves unless you press Move. Tap “Done editing” when finished." : "Tap a section to go inside it, or tap a tree for its details. Tap “Edit layout” to move or add areas and trees."}</p>

      {data.sections.length > 0 && (
        <div style={{ ...card, padding: 12, marginTop: 10 }}>
          <button onClick={() => setShowAreas(!showAreas)} style={{ display: "flex", alignItems: "center", justifyContent: "space-between", width: "100%", border: "none", background: "transparent", padding: 0, cursor: "pointer", fontFamily: "inherit" }}>
            <strong style={{ fontSize: 13.5, color: C.fernDk }}>Areas at a glance</strong>
            <span style={{ fontSize: 12, color: C.muted }}>{showAreas ? "hide ▾" : "show ▸"}</span>
          </button>
          {showAreas && (
            <div style={{ marginTop: 6 }}>
              {sortedAreas(data.sections).map((s, i, arr) => { const k = SECTION_KINDS[s.kind]; const Icon = k.icon;
                const firstInGroup = i === 0 || areaGroup(arr[i - 1], data.sections) !== areaGroup(s, data.sections);
                const parent = s.parentId ? data.sections.find((x) => x.id === s.parentId) : null;
                const parentReal = parent ? realOf(parent.w, parent.h, data.dimM) : null;
                const secReal = s.loose ? data.dimM : parent ? (parentReal ? realOf(s.w, s.h, parentReal) : null) : realOf(s.w, s.h, data.dimM);
                const dim = s.loose ? null : dimLabel(secReal);
                const bd = (k.uses === "stock" || k.uses === "zone") ? areaBadges(data.sections, s) : [];
                const bm = k.uses === "beds" ? bedAreaM2(s, secReal) : null;
                const badgeText = bd.map((b) => `${b.emoji} ${b.n}`).join("   ");
                const detail = k.uses === "stock" ? ((bd.length ? badgeText : "empty") + (breakLabel(s) ? `   ·  ${breakLabel(s)}` : "")) : k.uses === "zone" ? `${sectionCountLabel(s, data.sections).text}${bd.length ? "   " + badgeText : ""}` : `${sectionCountLabel(s, data.sections).text}${bm ? ` · ${bm} m² of beds` : ""}`;
                const on = editMode && editSel === s.id;
                return (
                  <React.Fragment key={s.id}>
                  {firstInGroup && <div style={{ fontSize: 10.5, fontWeight: 700, color: C.muted, textTransform: "uppercase", letterSpacing: .5, margin: i === 0 ? "2px 0 2px 2px" : "12px 0 2px 2px" }}>{s.loose ? "Scattered trees" : (KIND_PLURAL[s.kind] || k.label)}</div>}
                  <div onClick={() => { if (editMode && !s.parentId) { if (!s.loose) { if (editSel !== s.id) setMoveId(null); setEditSel(s.id); setTreeSel(null); } } else setNav({ level: "section", sectionId: s.id, bedId: null }); }}
                    style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap", padding: s.parentId ? "5px 6px 5px 26px" : "7px 6px", borderTop: firstInGroup ? "none" : `1px solid ${C.line}`, cursor: "pointer", borderRadius: 6, background: on ? hexA(k.color, .12) : "transparent" }}>
                    <Icon size={s.parentId ? 13 : 15} color={k.color} style={{ flexShrink: 0 }} />
                    <span style={{ fontSize: 13, fontWeight: s.parentId ? 500 : 600, color: C.ink, flex: "1 1 120px", minWidth: 0, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{s.name}</span>
                    {dim && <span style={{ fontSize: 12, color: C.muted }}>{dim}</span>}
                    <span style={{ fontSize: 12, color: C.fern, fontWeight: 600 }}>{detail}</span>
                  </div>
                  </React.Fragment>); })}
            </div>)}
        </div>)}
    </div>
  );
}

// ===================== chicken zone (a group of coops) ============
function ZoneView({ data, setData, section, setNav, setSel, display }) {
  const wrapRef = useRef(null);
  const mapSize = useElSize(wrapRef);
  const [editMode, setEditMode] = useState(false);
  const [editSel, setEditSel] = useState(null);
  const [moveId, setMoveId] = useState(null); // the one selected coop currently unlocked for dragging
  const [adoptOpen, setAdoptOpen] = useState(false);
  const [adoptSel, setAdoptSel] = useState({});
  const zoom = section.zoom ?? 1;
  const setZoom = (v) => setData((d) => ({ ...d, sections: d.sections.map((x) => x.id === section.id ? { ...x, zoom: typeof v === "function" ? v(x.zoom ?? 1) : v } : x) }));
  const patchSelf = (p) => setData((d) => ({ ...d, sections: d.sections.map((x) => x.id === section.id ? { ...x, ...p } : x) }));
  const patchKid = (id, p) => setData((d) => ({ ...d, sections: d.sections.map((x) => x.id === id ? { ...x, ...p } : x) }));
  const drag = useDrag(wrapRef, patchKid);
  const kids = data.sections.filter((x) => x.parentId === section.id);
  const kc = SECTION_KINDS.coop; const KIcon = kc.icon;
  const zoneReal = realOf(section.w, section.h, data.dimM);
  const hemi = (data.place || DEFAULT_PLACE).hemisphere;
  const north = section.north ?? data.north ?? 0;
  const spare = data.sections.filter((x) => x.kind === "coop" && !x.parentId);
  const sel = kids.find((c) => c.id === editSel) || null;
  const total = areaBadges(data.sections, section);
  const zoneAR = (data.bg && data.bgAR) ? (section.w / section.h) * data.bgAR : 4 / 3;
  const picked = Object.keys(adoptSel).filter((id) => adoptSel[id]).length;
  const headOf = (c) => (c.mobs || []).reduce((n, m) => n + mobHead(m), 0);
  const addCoop = () => {
    const c = { id: uid(), name: `Coop ${kids.length + 1}`, kind: "coop", parentId: section.id, x: 35, y: 35, w: 30, h: 30, bg: null, beds: [], plants: [], mobs: [] };
    setData((d) => ({ ...d, sections: [...d.sections, c] })); setEditSel(c.id); setMoveId(null);
  };
  const bringIn = () => { const ids = Object.keys(adoptSel).filter((id) => adoptSel[id]); if (!ids.length) return; setData((d) => adoptCoops(d, section.id, ids)); setAdoptOpen(false); setAdoptSel({}); };
  const deleteKid = (id) => setData((d) => { const c = d.sections.find((x) => x.id === id); if (!c) return d; return { ...d, archive: [...(d.archive || []), ...mobsToArchive(c)], sections: d.sections.filter((x) => x.id !== id) }; });
  const hint = { fontSize: 11.5, color: C.harvest, fontWeight: 600, margin: "0 0 8px" };
  const nameInput = { fontFamily: "inherit", fontSize: 13, fontWeight: 600, color: C.fernDk, border: "none", borderBottom: `1px solid ${C.line}`, background: "transparent", outline: "none", flex: "1 1 110px", minWidth: 0 };

  return (
    <div>
      <button onClick={() => { setNav({ level: "overview" }); setSel && setSel(null); }} style={{ ...btnOutline(C.fern), marginBottom: 12 }}><ChevronLeft size={15} /> Property overview</button>
      <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 4, flexWrap: "wrap" }}>
        <input value={section.name} onChange={(e) => patchSelf({ name: e.target.value })}
          style={{ fontFamily: display, fontSize: 20, fontWeight: 600, border: "none", borderBottom: `1px solid ${C.line}`, background: "transparent", color: C.fernDk, outline: "none", flex: "1 1 160px" }} />
        <button onClick={() => { setEditMode(!editMode); setMoveId(null); setEditSel(null); }} style={editMode ? btn(C.fern) : btnOutline(C.fern)}>{editMode ? <><Check size={14} /> Done</> : <><Pencil size={14} /> Edit layout</>}</button>
        {editMode && <button onClick={addCoop} style={btn(kc.color)}><Plus size={14} /> Coop</button>}
        {editMode && spare.length > 0 && <button onClick={() => setAdoptOpen(!adoptOpen)} style={btnOutline(C.soil)}>Bring in coops</button>}
      </div>
      <p style={{ fontSize: 12.5, color: C.muted, margin: "0 0 10px" }}>
        {kids.length} coop{kids.length === 1 ? "" : "s"}{total.length ? ` · ${total.map((b) => `${b.emoji} ${b.n}`).join("  ")}` : ""}{zoneReal ? ` · ${dimLabel(zoneReal)}` : ""}
      </p>

      {editMode && adoptOpen && (
        <div style={{ ...card, padding: 12, marginBottom: 10 }}>
          <strong style={{ fontSize: 13.5, color: C.fernDk }}>Bring existing coops into this zone</strong>
          <p style={{ fontSize: 11.5, color: C.muted, margin: "4px 0 8px", lineHeight: 1.5 }}>Each coop keeps its animals and its real size, and is placed inside this zone.</p>
          {spare.map((c) => { const bd = stockBadges(c); return (
            <label key={c.id} style={{ display: "flex", alignItems: "center", gap: 8, padding: "6px 0", fontSize: 13, cursor: "pointer", borderTop: `1px solid ${C.line}` }}>
              <input type="checkbox" checked={!!adoptSel[c.id]} onChange={(e) => setAdoptSel((p) => ({ ...p, [c.id]: e.target.checked }))} style={{ accentColor: C.fern, width: 16, height: 16 }} />
              <span style={{ flex: 1, fontWeight: 600, color: C.ink }}>{c.name}</span>
              <span style={{ fontSize: 12, color: C.fern, fontWeight: 600 }}>{bd.length ? bd.map((b) => `${b.emoji} ${b.n}`).join("  ") : "empty"}</span>
            </label>); })}
          <button onClick={bringIn} disabled={!picked} style={{ ...btn(C.fern), marginTop: 10, opacity: picked ? 1 : .4 }}>Bring in {picked || ""} coop{picked === 1 ? "" : "s"}</button>
        </div>)}

      {editMode && (
        <div style={{ ...card, padding: 12, marginBottom: 10 }}>
          <strong style={{ fontSize: 13.5, color: C.fernDk }}>Coop size &amp; position</strong>
          {!sel ? <p style={{ fontSize: 12, color: C.muted, margin: "4px 0 0", lineHeight: 1.5 }}>Tap a coop on the map to select it, then set its size, move it, or open its animals. Use <strong>+ Coop</strong> to add another.</p>
          : (() => { const n = headOf(sel); return (
            <div style={{ marginTop: 8 }}>
              <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 6, flexWrap: "wrap" }}>
                <input value={sel.name} onChange={(e) => patchKid(sel.id, { name: e.target.value })} style={nameInput} />
                <MoveToggle on={moveId === sel.id} onToggle={() => setMoveId(moveId === sel.id ? null : sel.id)} />
                <button onClick={() => setNav({ level: "section", sectionId: sel.id, bedId: null })} style={btnOutline(C.fern)}>Open animals</button>
                <ConfirmButton onConfirm={() => { deleteKid(sel.id); setEditSel(null); setMoveId(null); }} style={btnOutline(C.beet)} armedLabel={n ? `Delete coop — ${n} animal${n === 1 ? "" : "s"} will be archived?` : "Delete coop?"}><Trash2 size={14} /></ConfirmButton>
              </div>
              {moveId === sel.id && <p style={hint}>{MOVE_HINT}</p>}
              {zoneReal ? <SizeFields label="" dim={realOf(sel.w, sel.h, zoneReal)} onChange={(real) => patchKid(sel.id, boxFromReal(real, zoneReal))} />
                : <PctSizeFields w={sel.w} h={sel.h} onChange={({ w, h }) => patchKid(sel.id, { w: clamp(w, 2, 100), h: clamp(h, 2, 100) })} />}
            </div>); })()}
        </div>)}

      <div style={{ maxWidth: `min(100%, calc(62vh * ${zoneAR}))`, margin: "0 auto" }}>
        <MapShell mapRef={wrapRef} drag={drag} bg={null} bgAR={null} defaultAR="4 / 3" zoom={zoom} setZoom={setZoom} north={north} hemi={hemi}
          onBg={() => { setEditSel(null); setMoveId(null); }} gray={data.grayBg !== false} lockTouch={editMode && !!moveId}
          crop={data.bg ? { bg: data.bg, ar: data.bgAR, region: { x: section.x, y: section.y, w: section.w, h: section.h } } : null}
          placeholder={kids.length === 0 && (
            <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center", padding: 20, textAlign: "center" }}>
              <div style={{ background: "rgba(245,243,234,.94)", border: `1px solid ${C.line}`, borderRadius: 12, padding: "14px 16px", maxWidth: 300, fontSize: 13, lineHeight: 1.5, color: C.ink }}>No coops here yet. Tap <strong>Edit layout</strong>, then <strong>+ Coop</strong> — or <strong>Bring in coops</strong> you already have.</div>
            </div>)}>
          {kids.map((c) => {
            const mw = mapSize.w || 380, mh = mapSize.h || 285;
            const pxW = c.w / 100 * mw, pxH = c.h / 100 * mh;
            const lvl = areaDetail(pxW, pxH); const tiny = lvl === "dot" || lvl === "icon";
            const bd = stockBadges(c);
            const showBd = bd.length > 0 && (lvl === "full" || (lvl === "name" && pxH >= 44 && pxW >= 64));
            const armed = editMode && moveId === c.id;
            const dim = zoneReal ? dimLabel(realOf(c.w, c.h, zoneReal)) : null;
            const foot = [bd.length ? null : "empty", dim].filter(Boolean).join(" · ");
            return (
              <div key={c.id} onPointerDown={armed ? (e) => drag.onPointerDown(e, c, "move") : undefined}
                onClick={editMode ? (e) => { e.stopPropagation(); if (drag.moved()) return; if (editSel !== c.id) setMoveId(null); setEditSel(c.id); } : (e) => { e.stopPropagation(); setNav({ level: "section", sectionId: c.id, bedId: null }); }}
                style={{ position: "absolute", left: `${c.x}%`, top: `${c.y}%`, width: `${c.w}%`, height: `${c.h}%`, boxSizing: "border-box", minWidth: 6, minHeight: 6, transform: c.rot ? `rotate(${c.rot}deg)` : undefined, cursor: armed ? "move" : "pointer", touchAction: armed ? "none" : "auto", background: hexA(kc.color, .42), border: `${tiny ? 1.5 : editMode ? 2.5 : 2}px ${editMode ? "dashed" : "solid"} ${kc.color}`, borderRadius: tiny ? 5 : 9, padding: lvl === "dot" ? 0 : lvl === "icon" ? 2 : 6, color: "#fff", overflow: "hidden", display: "flex", flexDirection: "column", justifyContent: lvl === "icon" ? "center" : "space-between", alignItems: lvl === "icon" ? "center" : undefined, boxShadow: armed ? `0 0 0 3px #fff, 0 0 0 6px ${C.harvest}` : editMode && editSel === c.id ? `0 0 0 3px #fff, 0 0 0 5px ${kc.color}` : undefined }}>
                {lvl === "icon" && (bd.length ? <span style={{ fontSize: 14, lineHeight: 1 }}>{bd[0].emoji}</span> : <KIcon size={14} />)}
                {(lvl === "name" || lvl === "full") && (
                  <div style={{ display: "flex", alignItems: "center", gap: 4, fontSize: 12, fontWeight: 600, textShadow: "0 1px 3px rgba(0,0,0,.6)" }}>
                    <KIcon size={13} style={{ flexShrink: 0 }} /> <span style={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{c.name}</span>
                  </div>)}
                {showBd && (
                  <div style={{ flex: 1, minHeight: 0, overflow: "hidden", display: "flex", flexWrap: "wrap", gap: 6, alignItems: "center", alignContent: "center", justifyContent: "center" }}>
                    {bd.map((b) => <span key={b.sp} style={{ display: "inline-flex", alignItems: "center", gap: 2, textShadow: "0 1px 3px rgba(0,0,0,.7)" }}><span style={{ fontSize: 17, lineHeight: 1 }}>{b.emoji}</span><span style={{ fontSize: 11.5, fontWeight: 700 }}>{b.n}</span></span>)}
                  </div>)}
                {lvl === "full" && foot && <div style={{ fontSize: 10, textShadow: "0 1px 3px rgba(0,0,0,.6)" }}>{foot}</div>}
              </div>);
          })}
        </MapShell>
      </div>
      <p style={{ fontSize: 12, color: C.muted, marginTop: 8 }}>{editMode ? "Tap a coop to select it — then tap Move to drag it, or set its size above. Nothing moves unless you press Move. Tap “Done” when finished." : "Tap a coop to see its animals. Tap “Edit layout” to move, resize or add coops."}</p>
    </div>
  );
}

// ===================== section (beds or plants) ===================
function SectionView({ data, setData, section, setNav, sel, setSel, viewDate, setViewDate, display, month }) {
  const lib = useLib();
  const isPhone = useIsPhone();
  const wrapRef = useRef(null);
  const [picker, setPicker] = useState(false);
  const [hover, setHover] = useState(null);
  const markerEls = useRef({}); // plant id -> its element on the map, so the list below can scroll to it
  const bedEls = useRef({});    // bed id -> its element on the map
  const [hlBed, setHlBed] = useState(null); // the bed just picked from the list (glows on the map for a few seconds)
  const hlTimer = useRef(null);
  useEffect(() => () => clearTimeout(hlTimer.current), []);
  const [pickQ, setPickQ] = useState("");
  const [editMode, setEditMode] = useState(false);
  const [logH, setLogH] = useState(false);
  const [hCrop, setHCrop] = useState("");
  const [hDate, setHDate] = useState(todayISO());
  const [hQty, setHQty] = useState("");
  const [hUnit, setHUnit] = useState("kg");
  const [hNote, setHNote] = useState("");
  const [hSel, setHSel] = useState({}); // planting key -> false means unticked
  const [editSel, setEditSel] = useState(null);
  const [moveId, setMoveId] = useState(null); // the one selected bed/plant currently unlocked for dragging
  const zoom = section.zoom ?? 1;
  const setZoom = (v) => setData((d) => ({ ...d, sections: d.sections.map((s) => s.id === section.id ? { ...s, zoom: typeof v === "function" ? v(s.zoom ?? 1) : v } : s) }));
  const k = SECTION_KINDS[section.kind];
  const usesBeds = k.uses === "beds";
  const north = data.north ?? 0;
  const hemi = (data.place || DEFAULT_PLACE).hemisphere;
  const shadeDir = dirLabel((hemi === "south" ? north : north + 180) + 180);
  const mapWPresets = isPhone ? MAP_W_PHONE : MAP_W;
  const mapW = mapWPresets[section.mapSize || data.mapSize] || mapWPresets.medium;
  const moveTargets = plantAreas(data.sections).filter((x) => x.id !== section.id).map((x) => ({ id: x.id, name: x.name }));
  // move plants to another area, then follow them there
  const sendPlants = (ids, toId, andSelect) => { setData((d) => transferPlants(d, section.id, ids, toId)); setNav({ level: "section", sectionId: toId, bedId: null }); setSel(andSelect ? { kind: "marker", sectionId: toId, id: andSelect } : null); };

  const patchSection = (p) => setData((d) => ({ ...d, sections: d.sections.map((s) => s.id === section.id ? { ...s, ...p } : s) }));

  if (k.uses === "stock") { const zone = section.parentId ? data.sections.find((z) => z.id === section.parentId) : null;
    return <StockPage data={data} setData={setData} display={display} focusId={section.id} backLabel={zone ? zone.name : undefined} onBack={() => { setNav(zone ? { level: "section", sectionId: zone.id, bedId: null } : { level: "overview" }); setSel(null); }} />; }

  const patchItem = (id, p) => {
    if (usesBeds) patchSection({ beds: (section.beds || []).map((b) => b.id === id ? { ...b, ...p } : b) });
    else patchSection({ plants: (section.plants || []).map((pl) => pl.id === id ? { ...pl, ...p } : pl) });
  };
  const drag = useDrag(wrapRef, patchItem);

  const addBed = () => { const spot = nextBedSpot(section.beds, 28, 24); const b = { id: uid(), name: `Bed ${(section.beds || []).length + 1}`, kind: "veg", x: spot.x, y: spot.y, w: 28, h: 24, cols: 4, rows: 3, cells: [], notes: "" };
    patchSection({ beds: [...(section.beds || []), b] }); };

  const addPlant = (item) => { const isBush = item.icon === "bush" || item.icon === "cane"; const dia0 = isBush ? 8 : 12; const spot = nextTreeSpot(section.plants, dia0); const p = { id: uid(), x: spot.x, y: spot.y, plant: item.name, icon: item.icon || "tree", dia: dia0, planted: todayISO(), ferts: [], notes: "" };
    patchSection({ plants: [...(section.plants || []), p] }); setPicker(false); setSel({ kind: "marker", sectionId: section.id, id: p.id }); };
  const removePlant = (id) => { patchSection({ plants: (section.plants || []).filter((p) => p.id !== id) }); setSel(null); };
  // pick a plant from the list: select it (so it's highlighted on the map and its details open) and scroll the map to it
  const focusPlant = (p) => {
    if (editMode) { if (editSel !== p.id) setMoveId(null); setEditSel(p.id); } else setSel({ kind: "marker", sectionId: section.id, id: p.id });
    setTimeout(() => { const el = markerEls.current[p.id]; if (el && el.scrollIntoView) el.scrollIntoView({ block: "center", inline: "center", behavior: "smooth" }); }, 80);
  };
  // pick a bed from the list: make it glow on the map and scroll to it (in edit mode it is also selected for editing)
  const focusBed = (b) => {
    if (editMode) { if (editSel !== b.id) setMoveId(null); setEditSel(b.id); }
    setHlBed(b.id); clearTimeout(hlTimer.current); hlTimer.current = setTimeout(() => setHlBed(null), 6000);
    setTimeout(() => { const el = bedEls.current[b.id]; if (el && el.scrollIntoView) el.scrollIntoView({ block: "center", inline: "center", behavior: "smooth" }); }, 80);
  };
  const bedToCentre = (b) => { patchSection({ beds: (section.beds || []).map((x) => x.id === b.id ? { ...x, x: clamp(50 - x.w / 2, 0, 100 - x.w), y: clamp(50 - x.h / 2, 0, 100 - x.h) } : x) }); focusBed(b); };
  // bring a plant to the middle of the map (a hedge is placed by its corner, so offset by half its size)
  const toCentre = (p) => { patchItem(p.id, p.shape === "hedge" ? { x: 50 - (p.w ?? 30) / 2, y: 50 - (p.h ?? 8) / 2 } : { x: 50, y: 50 }); focusPlant(p); };

  const pickList = plantsForSection(lib, section.kind);
  const selPlant = sel?.kind === "marker" && sel.sectionId === section.id ? (section.plants || []).find((p) => p.id === sel.id) : null;
  const sectionReal = realOf(section.w, section.h, data.dimM); // this area's real size, from its box on the property

  return (
    <div>
      <button onClick={() => { setNav({ level: "overview" }); setSel(null); }} style={{ ...btnOutline(C.fern), marginBottom: 12 }}><ChevronLeft size={15} /> Property overview</button>
      {usesBeds && <DateSlider data={data} viewDate={viewDate} setViewDate={setViewDate} />}

      <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 8 }}>
        <input value={section.name} onChange={(e) => patchSection({ name: e.target.value })}
          style={{ fontFamily: display, fontSize: 20, fontWeight: 600, border: "none", borderBottom: `1px solid ${C.line}`, background: "transparent", color: C.fernDk, outline: "none", flex: "1 1 auto" }} />
      </div>
      {sectionReal && <div style={{ fontSize: 12, color: C.muted, marginBottom: 8, display: "flex", alignItems: "center", gap: 5 }}><Ruler size={13} color={C.fern} /> This area is <strong style={{ color: C.fernDk }}>{sectionReal.w}×{sectionReal.l}m</strong> — set on the property overview. Beds and trees below size against it.</div>}
      <div style={{ display: "flex", gap: 8, marginBottom: 8, flexWrap: "wrap", alignItems: "center" }}>
        <button onClick={() => { setEditMode(!editMode); setPicker(false); setMoveId(null); }} style={editMode ? btn(C.fern) : btnOutline(C.fern)}>{editMode ? <><Check size={14} /> Done editing</> : <><Pencil size={14} /> Edit layout</>}</button>
        <button onClick={() => setLogH(!logH)} style={logH ? btn(C.harvest) : btnOutline(C.harvest)}><Cherry size={14} /> Log harvest</button>
        {editMode && <>
          {usesBeds ? <button onClick={addBed} style={btn(C.fern)}><Plus size={14} /> Add bed</button>
                    : <button onClick={() => setPicker(!picker)} style={btn(k.color)}><Plus size={14} /> Add {section.kind === "berry" ? "bush/cane" : "tree"}</button>}
        </>}
      </div>
      {editMode && (
        <div style={{ display: "flex", alignItems: "center", gap: 7, flexWrap: "wrap", marginBottom: 8 }}>
          <span style={{ fontSize: 12.5, color: C.muted }}>On-screen size:</span>
          {[["compact", "Compact"], ["medium", "Medium"], ["large", "Large"], ["xlarge", "Extra large"]].map(([v, lab]) => { const cur = (section.mapSize || data.mapSize || "medium") === v; return (
            <button key={v} onClick={() => patchSection({ mapSize: v })} style={{ ...chip, cursor: "pointer", padding: "5px 11px", background: cur ? C.fern : C.panel2, color: cur ? "#fff" : C.muted, border: `1px solid ${cur ? C.fern : C.line}` }}>{lab}</button>); })}
          <span style={{ fontSize: 11, color: C.muted }}>just for this area — handy for long, skinny beds (phones always fit width)</span>
        </div>)}
      {logH && (() => {
        const grown = [...new Set([
          ...(section.beds || []).flatMap((b) => bedPlantings(b).map((p) => p.plant)),
          ...(section.plants || []).map((p) => p.plant),
        ].filter(Boolean))].sort();
        const crop = hCrop || grown[0] || "";
        // plantings of this crop in this area (a bed group, or a single tree/bush)
        const groups = [];
        if (usesBeds) (section.beds || []).forEach((b) => { bedPlantings(b).forEach((p) => { if (p.plant === crop && !plantingRemoved(p)) {
          groups.push({ key: p.id, label: b.name + (p.variety ? ` · ${p.variety}` : ""), sub: `${(p.cells || []).length} sq`, planted: p.planted, bedId: b.id, plantingId: p.id }); } }); });
        else { const same = (section.plants || []).filter((p) => p.plant === crop); same.forEach((p, i) => groups.push({ key: p.id, label: same.length > 1 ? `${p.plant} #${i + 1}` : p.plant, sub: "", planted: p.planted, markerId: p.id })); }
        const isSel = (g) => hSel[g.key] !== false;
        const chosen = groups.filter(isSel);
        const plantCount = chosen.length;
        const total = hQty === "" ? null : Number(hQty);
        const share = total != null && plantCount ? Math.round((total / plantCount) * 100) / 100 : null;
        const doLog = () => { if (!crop) return; if (hQty === "" && !hNote.trim()) return;
          if (!chosen.length) { // no specific plantings → record one mixed entry against the crop
            setData((d) => ({ ...d, harvests: [...(d.harvests || []), { id: uid(), date: hDate, plant: crop, qty: total, unit: hUnit, what: hNote.trim() || undefined, section: section.id }] }));
          } else { const entry = () => ({ id: uid(), date: hDate, type: "harvest", qty: share, unit: hUnit, what: hNote.trim() || undefined });
            const plantingSet = new Set(chosen.filter((g) => g.plantingId).map((g) => g.plantingId));
            const markerSet = new Set(chosen.filter((g) => g.markerId).map((g) => g.markerId));
            setData((d) => ({ ...d, sections: d.sections.map((s) => { if (s.id !== section.id) return s;
              if (usesBeds) return { ...s, beds: (s.beds || []).map((b) => ({ ...b, plantings: (b.plantings || []).map((p) => plantingSet.has(p.id) ? { ...p, ferts: [...(p.ferts || []), entry()] } : p) })) };
              return { ...s, plants: (s.plants || []).map((p) => markerSet.has(p.id) ? { ...p, ferts: [...(p.ferts || []), entry()] } : p) }; }) }));
          }
          setHQty(""); setHNote(""); };
        return (
          <div style={{ ...card, padding: 12, marginBottom: 10 }}>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 8 }}>
              <strong style={{ fontSize: 13.5, color: C.fernDk }}><Cherry size={14} color={C.beet} style={{ verticalAlign: -2, marginRight: 4 }} />Log a harvest</strong>
              <button onClick={() => setLogH(false)} style={iconBtn}><X size={16} /></button>
            </div>
            {grown.length === 0 ? <p style={{ fontSize: 12.5, color: C.muted, margin: 0 }}>Plant something in this {usesBeds ? "garden" : "area"} first, then you can log what you pick.</p> : (<>
              <div style={{ display: "flex", gap: 6, flexWrap: "wrap", alignItems: "center", marginBottom: 8 }}>
                <select value={crop} onChange={(e) => { setHCrop(e.target.value); setHSel({}); }} style={{ border: `1px solid ${C.line}`, borderRadius: 7, padding: "6px 8px", fontSize: 13, color: C.ink, background: C.panel2, fontFamily: "inherit" }}>
                  {grown.map((c) => <option key={c} value={c}>{c}</option>)}
                </select>
                <input type="date" value={hDate} onChange={(e) => setHDate(e.target.value)} style={{ border: `1px solid ${C.line}`, borderRadius: 7, padding: "6px 7px", fontSize: 12.5, color: C.ink, background: C.panel2, fontFamily: "inherit" }} />
                <input type="number" min="0" step="0.1" value={hQty} onChange={(e) => setHQty(e.target.value)} placeholder="total qty" style={{ width: 76, border: `1px solid ${C.line}`, borderRadius: 7, padding: "6px 7px", fontSize: 13, color: C.ink, background: C.panel2, fontFamily: "inherit" }} />
                <select value={hUnit} onChange={(e) => setHUnit(e.target.value)} style={{ border: `1px solid ${C.line}`, borderRadius: 7, padding: "6px 6px", fontSize: 13, color: C.ink, background: C.panel2, fontFamily: "inherit" }}>
                  {["kg", "g", "count", "bunch", "punnet", "litre"].map((u) => <option key={u} value={u}>{u}</option>)}
                </select>
                <input value={hNote} onChange={(e) => setHNote(e.target.value)} placeholder="note (optional)" onKeyDown={(e) => e.key === "Enter" && doLog()} style={{ flex: "1 1 90px", minWidth: 80, border: `1px solid ${C.line}`, borderRadius: 7, padding: "6px 8px", fontSize: 13, color: C.ink, background: C.panel2, fontFamily: "inherit" }} />
              </div>
              {groups.length > 0 ? (<>
                <div style={{ fontSize: 11.5, color: C.muted, marginBottom: 5 }}>Picked from which {usesBeds ? "beds" : "plants"}? The total is shared evenly across the ones you tick.</div>
                <div style={{ display: "flex", flexWrap: "wrap", gap: 6, marginBottom: 8 }}>
                  {groups.map((g) => { const on = isSel(g); return (
                    <button key={g.key} onClick={() => setHSel((m) => ({ ...m, [g.key]: !on }))}
                      style={{ ...chip, cursor: "pointer", background: on ? hexA(C.harvest, .16) : C.panel2, color: C.ink, border: `1px solid ${on ? C.harvest : C.line}`, fontWeight: on ? 600 : 500 }}>
                      {on ? <Check size={11} style={{ verticalAlign: -1, marginRight: 3 }} /> : null}{g.label}{g.sub ? ` · ${g.sub}` : ""}{g.planted ? ` · in ${MONTHS[new Date(g.planted).getMonth()]}` : ""}
                    </button>); })}
                </div>
                <div style={{ fontSize: 11.5, color: C.muted, marginBottom: 8 }}>{chosen.length ? <>Splitting across <strong style={{ color: C.ink }}>{plantCount}</strong> plant{plantCount === 1 ? "" : "s"}{share != null ? <> — <strong style={{ color: C.harvest }}>≈{share} {hUnit}</strong> each</> : ""}.</> : <>None ticked — it'll be logged once against {crop} (not tied to a bed).</>}</div>
              </>) : <div style={{ fontSize: 11.5, color: C.muted, marginBottom: 8 }}>No specific plantings of {crop} here — it'll be logged once against the crop.</div>}
              <button onClick={doLog} style={btn(C.harvest)}><Plus size={14} /> Log harvest</button>
            </>)}
          </div>);
      })()}
      {editMode && usesBeds && (section.beds || []).length > 0 && (() => { const b = (section.beds || []).find((x) => x.id === editSel);
        return (
        <div style={{ ...card, padding: 12, marginBottom: 10 }}>
          <strong style={{ fontSize: 13.5, color: C.fernDk }}>Bed size &amp; angle</strong>
          {!b ? <p style={{ fontSize: 12, color: C.muted, margin: "4px 0 0", lineHeight: 1.5 }}>Tap a bed on the map to set its size, grid and angle, or remove it.{!sectionReal ? " (Set the property & area sizes first to size beds in metres.)" : ""}</p>
          : (() => { const cnt = bedPlantings(b).map(plantingAsCell).filter((c) => !c.removed).length; const note = cnt ? `${cnt} planting${cnt === 1 ? "" : "s"}` : "empty";
            return (
            <div style={{ marginTop: 8 }}>
              <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 6, flexWrap: "wrap" }}>
                <span style={{ fontSize: 13, color: C.fernDk, fontWeight: 600, flex: "1 1 auto" }}>{b.name}</span>
                <span style={{ fontSize: 11.5, color: C.muted }}>{note}</span>
                <MoveToggle on={moveId === b.id} onToggle={() => setMoveId(moveId === b.id ? null : b.id)} />
                <ConfirmButton onConfirm={() => { patchSection({ beds: (section.beds || []).filter((x) => x.id !== b.id) }); setEditSel(null); setMoveId(null); }} style={btnOutline(C.beet)} armedLabel={cnt ? `Delete bed + ${note}?` : "Delete bed?"}><Trash2 size={14} /></ConfirmButton>
              </div>
              {moveId === b.id && <p style={{ fontSize: 11.5, color: C.harvest, fontWeight: 600, margin: "0 0 8px" }}>{MOVE_HINT}</p>}
              {sectionReal ? <SizeFields label="" dim={realOf(b.w, b.h, sectionReal)} onChange={(real) => { const bx = boxFromReal(real, sectionReal); patchSection({ beds: (section.beds || []).map((x) => x.id === b.id ? { ...x, ...bx } : x) }); }} />
                : <PctSizeFields w={b.w} h={b.h} onChange={({ w, h }) => patchSection({ beds: (section.beds || []).map((x) => x.id === b.id ? { ...x, w: clamp(w, 2, 100), h: clamp(h, 2, 100) } : x) })} />}
              <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
                <RotateField rot={b.rot} onChange={(rot) => patchSection({ beds: (section.beds || []).map((x) => x.id === b.id ? { ...x, rot } : x) })} />
                {(() => { const br = realOf(b.w, b.h, sectionReal); if (!br) return null;
                  const curSq = b.sq || 0.25; const other = curSq === 0.25 ? 0.5 : 0.25; const ng = bedFineGrid({ ...b, sq: curSq }, br);
                  return (<span style={{ display: "inline-flex", alignItems: "center", gap: 5 }}>
                    <span style={{ fontSize: 11.5, color: C.muted }}>{curSq} m sq ({ng.gw}×{ng.gh})</span>
                    <ConfirmButton onConfirm={() => { const n = bedFineGrid({ ...b, sq: other }, br); const og = b.grid || { w: ng.gw, h: ng.gh };
                        patchSection({ beds: (section.beds || []).map((x) => x.id === b.id ? { ...x, plantings: regridBed({ ...x, plantings: bedPlantings(x) }, og, n.gw, n.gh), grid: { w: n.gw, h: n.gh }, sq: other } : x) }); }}
                      style={{ ...btnOutline(C.fern), padding: "5px 9px", fontSize: 12 }} armedLabel={`Re-grid to ${other} m? (regroups plantings)`}>→ {other} m</ConfirmButton>
                  </span>); })()}
              </div>
            </div>); })()}
        </div>); })()}

      {editMode && !usesBeds && (section.plants || []).length > 0 && (() => { const p = (section.plants || []).find((x) => x.id === editSel);
        return (
        <div style={{ ...card, padding: 12, marginBottom: 10 }}>
          <strong style={{ fontSize: 13.5, color: C.fernDk }}>{section.kind === "berry" ? "Bush, cane or hedge" : "Tree or hedge"}</strong>
          {!p ? <p style={{ fontSize: 12, color: C.muted, margin: "4px 0 0", lineHeight: 1.5 }}>Tap one on the map to set its shape and size, or remove it.</p>
          : (() => { const dup = (section.plants || []).filter((x) => x.plant === p.plant); const idx = dup.indexOf(p); const isHedge = p.shape === "hedge";
            return (
            <div style={{ marginTop: 8 }}>
              <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 6, flexWrap: "wrap" }}>
                <span style={{ fontSize: 13, color: C.fernDk, fontWeight: 600, flex: "1 1 auto" }}>{p.plant}{dup.length > 1 ? ` #${idx + 1}` : ""}</span>
                <ConfirmButton onConfirm={() => toCentre(p)} style={btnOutline(C.fern)} armedLabel="Move to centre?"><Crosshair size={14} /> To centre</ConfirmButton>
                <MoveToggle on={moveId === p.id} onToggle={() => setMoveId(moveId === p.id ? null : p.id)} />
                <ConfirmButton onConfirm={() => { removePlant(p.id); setEditSel(null); setMoveId(null); }} style={btnOutline(C.beet)} armedLabel={`Delete ${p.plant}?`}><Trash2 size={14} /></ConfirmButton>
              </div>
              {moveId === p.id && <p style={{ fontSize: 11.5, color: C.harvest, fontWeight: 600, margin: "0 0 8px" }}>{MOVE_HINT}</p>}
              <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
                <select value={isHedge ? "hedge" : (p.icon || "tree")} onChange={(e) => { const v = e.target.value; patchItem(p.id, v === "hedge" ? { shape: "hedge", w: p.w ?? 30, h: p.h ?? 8 } : { shape: null, icon: v }); }}
                  style={{ border: `1px solid ${C.line}`, borderRadius: 6, padding: "5px 7px", fontSize: 12.5, color: C.ink, background: C.panel2, fontFamily: "inherit" }}>
                  <option value="tree">Tree</option><option value="bush">Bush</option><option value="cane">Cane</option><option value="hedge">Hedge (row)</option>
                </select>
                {isHedge ? (sectionReal?.w ? (
                  <SizeFields label="" aName="length" bName="width" dim={{ w: Math.round((p.w ?? 30) / 100 * sectionReal.w * 100) / 100, l: Math.round((p.h ?? 8) / 100 * sectionReal.l * 100) / 100 }}
                    onChange={(real) => patchItem(p.id, { w: clamp(real.w / sectionReal.w * 100, 0.2, 100), h: clamp(real.l / sectionReal.l * 100, 0.2, 100) })} />
                ) : <PctSizeFields w={p.w ?? 30} h={p.h ?? 8} onChange={({ w, h }) => patchItem(p.id, { w: clamp(w, 2, 100), h: clamp(h, 2, 100) })} />) : (sectionReal?.w ? (
                  <NumApplyField title="canopy ⌀ (m)" unit="m ⌀" value={Math.round((p.dia ?? 12) / 100 * sectionReal.w * 100) / 100}
                    onApply={(m) => patchItem(p.id, { dia: clamp(m / sectionReal.w * 100, 0.2, 80) })} />
                ) : (
                  <span style={{ display: "inline-flex", alignItems: "center", gap: 5 }}>
                    <input type="range" min={3} max={40} value={p.dia ?? 12} onChange={(e) => patchItem(p.id, { dia: Number(e.target.value) })} style={{ width: 80, accentColor: C.fern }} />
                    <span style={{ fontSize: 11, color: C.muted }}>⌀</span>
                  </span>
                ))}
                {isHedge && <RotateField rot={p.rot} onChange={(rot) => patchItem(p.id, { rot })} />}
              </div>
            </div>); })()}
          {moveTargets.length > 0 && (section.plants || []).length > 0 && (
            <div style={{ marginTop: 10, paddingTop: 10, borderTop: `1px solid ${C.line}` }}>
              <MoveAreaPicker targets={moveTargets} label={`Merge: move all ${(section.plants || []).length} here to`} confirmLabel="Move all" onMove={(toId) => sendPlants((section.plants || []).map((p) => p.id), toId, null)} />
            </div>)}
        </div>); })()}

      {/* tree/berry chooser */}
      {!usesBeds && picker && (
        <div style={{ ...card, padding: 12, marginBottom: 10 }}>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 8 }}>
            <strong style={{ fontSize: 13.5, color: C.fernDk }}>Choose a {section.kind === "berry" ? "berry to plant" : "tree to plant"}</strong>
            <button onClick={() => setPicker(false)} style={iconBtn}><X size={16} /></button>
          </div>
          <span style={{ display: "flex", alignItems: "center", gap: 6, border: `1px solid ${C.line}`, borderRadius: 7, padding: "0 8px", background: C.panel2, marginBottom: 8 }}>
            <Search size={13} color={C.muted} />
            <input value={pickQ} onChange={(e) => setPickQ(e.target.value)} placeholder={section.kind === "berry" ? "Search berries…" : "Search trees…"} style={{ border: "none", background: "transparent", outline: "none", padding: "6px 0", fontSize: 12.5, color: C.ink, fontFamily: "inherit", width: "100%" }} />
            {pickQ && <button onClick={() => setPickQ("")} style={iconBtn}><X size={13} /></button>}
          </span>
          <div onMouseLeave={() => setHover(null)} style={{ display: "flex", flexWrap: "wrap", gap: 7, maxHeight: 220, overflowY: "auto" }}>
            {pickList.filter((item) => nameMatches(item.name, pickQ)).map((item) => (
              <button key={item.name} onClick={() => addPlant(item)} onMouseEnter={() => setHover(item)}
                style={{ ...chip, cursor: "pointer", background: "#fff", border: `1px solid ${hexA(k.color, .6)}`, color: C.ink, padding: "7px 12px" }}>
                {section.kind === "berry" ? <Cherry size={12} color={C.beet} style={{ marginRight: 4, verticalAlign: -1 }} /> : <TreeDeciduous size={12} color={C.soil} style={{ marginRight: 4, verticalAlign: -1 }} />}
                {item.name}
              </button>))}
          </div>
          <p style={{ fontSize: 11.5, color: C.muted, marginTop: 9, lineHeight: 1.5 }}>Tip: to plant a <strong>hedge</strong> (e.g. a feijoa hedge), add one plant, then in <strong>Edit layout</strong> set its shape to “Hedge” and stretch it into a row — no need to enter each tree.</p>
          {hover && <PlantQuickLook plant={hover} month={month} />}
        </div>)}

      <div style={{ display: "flex", gap: 16, flexWrap: "wrap" }}>
        <div style={{ flex: "1 1 320px", minWidth: 280, maxWidth: mapW }}>
          <div style={{ marginBottom: 8 }}><ZoomBar zoom={zoom} setZoom={setZoom} /></div>
          <MapShell mapRef={wrapRef} drag={drag} bg={section.bg} bgAR={section.bgAR} defaultAR="4 / 3" zoom={zoom} setZoom={setZoom} north={north} hemi={hemi} onBg={() => setSel(null)} gray={data.grayBg !== false} lockTouch={editMode && !!moveId}
            crop={(!section.bg && data.bg) ? { bg: data.bg, ar: data.bgAR, region: { x: section.x, y: section.y, w: section.w, h: section.h } } : null}
            placeholder={!section.bg && (usesBeds ? (section.beds || []).length === 0 : (section.plants || []).length === 0) && (
              <div style={{ position: "absolute", inset: 0, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", textAlign: "center", padding: 20 }}>
                <div style={{ background: "rgba(245,243,234,.94)", border: `1px solid ${C.line}`, borderRadius: 12, padding: "16px 18px", maxWidth: 320, boxShadow: "0 4px 16px rgba(0,0,0,.18)", display: "flex", flexDirection: "column", alignItems: "center", color: C.ink }}>
                  <k.icon size={28} color={k.color} />
                  <p style={{ fontSize: 13, marginTop: 8, marginBottom: 0, lineHeight: 1.5 }}>{usesBeds ? "Tap “Edit layout” to add beds and arrange them to match this part of the garden, then tap a bed to lay out crops." : `Tap “Edit layout” to add ${section.kind === "berry" ? "bushes, canes and hedges" : "trees and hedges"} and drag them into place. Tap one for its details, tasks and harvest.`}</p>
                </div>
              </div>)}>
            {usesBeds && (section.beds || []).map((b) => {
              const cells = bedPlantings(b).map(plantingAsCell).filter((c) => visibleAt(c, viewDate));
              const counts = {}; cells.forEach((c) => { counts[c.plant] = (counts[c.plant] || 0) + 1; });
              const names = Object.keys(counts);
              const fam = bedFamily(b, viewDate); const col = fam ? FAMILIES[fam].color : C.fern;
              const fg = bedFineGrid(b, realOf(b.w, b.h, sectionReal));
              const totalSq = Math.max(1, fg.gw * fg.gh);
              const occSq = Object.keys(squareOwners(bedPlantings(b), fg, viewDate)).length;
              const pct = Math.round((occSq / totalSq) * 100);
              const fillLabel = pct <= 0 ? "empty" : pct >= 100 ? "full" : `${pct}% full`;
              const anyPlanned = bedPlantings(b).map(plantingAsCell).some((c) => dayStr(c.planted) > dayStr(new Date()) && visibleAt(c, viewDate));
              const dim = dimLabel(realOf(b.w, b.h, sectionReal));
              const hl = hlBed === b.id;
              return (
                <div key={b.id} ref={(el) => { bedEls.current[b.id] = el; }} className={hl ? "gm-found-bed" : undefined}
                  onPointerDown={editMode && moveId === b.id ? (e) => drag.onPointerDown(e, b, "move") : undefined}
                  onClick={editMode ? (e) => { e.stopPropagation(); if (drag.moved()) return; if (editSel !== b.id) setMoveId(null); setEditSel(b.id); } : (e) => { e.stopPropagation(); setNav({ level: "section", sectionId: section.id, bedId: b.id }); }}
                  style={{ position: "absolute", left: `${b.x}%`, top: `${b.y}%`, width: `${b.w}%`, height: `${b.h}%`, boxSizing: "border-box", transform: b.rot ? `rotate(${b.rot}deg)` : undefined, cursor: editMode && moveId === b.id ? "move" : "pointer", touchAction: editMode && moveId === b.id ? "none" : "auto", background: hexA(col, .4), border: `2px ${editMode ? "dashed" : "solid"} ${col}`, borderRadius: 7, padding: 5, color: "#fff", overflow: "hidden", display: "flex", flexDirection: "column", gap: 2, boxShadow: editMode && moveId === b.id ? `0 0 0 3px #fff, 0 0 0 6px ${C.harvest}` : editMode && editSel === b.id ? "0 0 0 3px #fff, 0 0 0 5px " + col : hl ? `0 0 0 3px #fff, 0 0 0 6px ${C.harvest}` : undefined, animation: hl ? "gmGlow 1.3s ease-out 3" : undefined }}>
                  <div style={{ fontSize: 11.5, fontWeight: 600, textShadow: "0 1px 2px rgba(0,0,0,.6)", display: "flex", alignItems: "center", gap: 4, flexShrink: 0 }}><Grid3x3 size={11} /> <span style={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{b.name}</span>{anyPlanned ? <span style={{ fontSize: 10 }}>⏳</span> : null}</div>
                  {!isPhone && <div style={{ flex: 1, minHeight: 0, overflow: "hidden", display: "flex", flexDirection: "column", gap: 1 }}>
                    {names.length ? names.map((n) => { const pl = counts[n];
                      return (
                        <div key={n} style={{ fontSize: 10, fontWeight: 600, display: "flex", alignItems: "center", gap: 4, textShadow: "0 1px 2px rgba(0,0,0,.7)", lineHeight: 1.2 }}>
                          <span style={{ width: 7, height: 7, borderRadius: 2, background: lib.color(n, null), flexShrink: 0, boxShadow: "0 0 0 1px rgba(255,255,255,.5)" }} />
                          <span style={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{n}{pl > 1 ? ` ×${pl}` : ""}</span>
                        </div>); }) : <div style={{ fontSize: 10, opacity: .9, textShadow: "0 1px 2px rgba(0,0,0,.6)" }}>empty</div>}
                  </div>}
                  {isPhone && <div style={{ flex: 1 }} />}
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end", gap: 4, flexShrink: 0 }}>
                    <span style={{ fontSize: 10, fontWeight: 600, opacity: .97, textShadow: "0 1px 2px rgba(0,0,0,.7)", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
                      {fillLabel}{!isPhone && dim ? ` · ${dim}` : ""}
                    </span>
                  </div>
                </div>); })}

            {!usesBeds && (section.plants || []).filter((p) => visibleAt(p, viewDate)).map((p) => { const on = editMode ? editSel === p.id : selPlant?.id === p.id;
              const canopy = lib.color(p.plant, null) || "#557249"; const ring = "rgba(0,0,0,.35)";
              const armed = editMode && moveId === p.id;
              const select = editMode ? (e) => { e.stopPropagation(); if (drag.moved()) return; if (editSel !== p.id) setMoveId(null); setEditSel(p.id); } : (e) => { e.stopPropagation(); setSel({ kind: "marker", sectionId: section.id, id: p.id }); };
              const down = armed ? (e) => drag.onPointerDown(e, p, "move") : undefined;
              if (p.shape === "hedge") {
                const w = p.w ?? 30, h = p.h ?? 8;
                return (
                  <div key={p.id} ref={(el) => { markerEls.current[p.id] = el; }} onPointerDown={down} onClick={select}
                    style={{ position: "absolute", left: `${p.x}%`, top: `${p.y}%`, width: `${w}%`, height: `${h}%`, transform: p.rot ? `rotate(${p.rot}deg)` : undefined, cursor: armed ? "move" : "pointer", touchAction: armed ? "none" : "auto", background: hexA(canopy, .55), border: `2px ${editMode ? "dashed" : "solid"} ${canopy}`, borderRadius: 999, display: "flex", alignItems: "center", justifyContent: "center", color: "#fff", overflow: "hidden", boxShadow: armed ? `0 0 0 3px #fff, 0 0 0 6px ${C.harvest}` : on ? `0 0 0 3px #fff, 0 0 0 6px ${C.harvest}` : "0 1px 3px rgba(0,0,0,.3)" }}>
                    <span style={{ fontSize: 10.5, fontWeight: 600, textShadow: "0 1px 2px rgba(0,0,0,.6)", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis", padding: "0 8px" }}>{p.plant} hedge</span>
                  </div>);
              }
              const isBush = p.icon === "bush" || p.icon === "cane";
              const dia = p.dia ?? (isBush ? 8 : 12);
              return (
                <div key={p.id} ref={(el) => { markerEls.current[p.id] = el; }} onPointerDown={down} onClick={select}
                  style={{ position: "absolute", left: `${p.x}%`, top: `${p.y}%`, width: `${dia}%`, minWidth: 14, transform: "translate(-50%,-50%)", cursor: armed ? "move" : "pointer", touchAction: armed ? "none" : "auto" }}>
                  {on && <span className="gm-found" style={{ position: "absolute", left: 0, top: 0, width: "100%", aspectRatio: 1, boxSizing: "border-box", borderRadius: "50%", border: `3px solid ${C.harvest}`, animation: "gmPulse 1.3s ease-out 3", pointerEvents: "none" }} />}
                  <div style={{ width: "100%", aspectRatio: 1, borderRadius: "50%", background: `radial-gradient(circle at 38% 35%, ${hexA("#FFFFFF",.28)}, ${canopy} 62%)`, border: `2px solid ${armed ? C.harvest : on ? "#fff" : ring}`, boxShadow: armed ? `0 0 0 3px ${hexA(C.harvest, .55)}` : on ? `0 0 0 2px ${ring}` : "0 1px 3px rgba(0,0,0,.3)" }} />
                  <div style={{ position: "absolute", top: "100%", left: "50%", transform: "translateX(-50%)", marginTop: 2, fontSize: 10.5, fontWeight: 600, color: "#fff", background: hexA(C.fernDk, .8), borderRadius: 5, padding: "1px 5px", whiteSpace: "nowrap" }}>{p.plant}</div>
                </div>); })}
          </MapShell>
          <p style={{ fontSize: 12, color: C.muted, marginTop: 8 }}>{editMode ? (usesBeds ? "Tap a bed to select it — then tap Move to drag it, or set its size & grid above. Nothing moves unless you press Move. Tap “Done” to finish." : "Tap one to select it — then tap Move to drag it, or set its shape & size above. Nothing moves unless you press Move. Tap “Done” when finished.") : (usesBeds ? "Tap a bed to open its grid. Tap “Edit layout” to move or resize." : "Tap a plant for its details. Tap “Edit layout” to move things around.")}</p>

          {!usesBeds && (section.plants || []).length > 0 && (() => {
            const plants = section.plants || [];
            const numberOf = (p) => { const same = plants.filter((x) => x.plant === p.plant); return same.length > 1 ? ` #${same.indexOf(p) + 1}` : ""; };
            const sorted = plants.slice().sort((a, b) => String(a.plant).localeCompare(String(b.plant), undefined, { numeric: true, sensitivity: "base" }));
            return (
              <div style={{ ...card, padding: 12, marginTop: 10 }}>
                <strong style={{ fontSize: 13.5, color: C.fernDk }}>{section.kind === "berry" ? "Plants" : "Trees"} in this area · {plants.length}</strong>
                <p style={{ fontSize: 11.5, color: C.muted, margin: "3px 0 6px", lineHeight: 1.5 }}>Tap one to find it on the map. <strong>To centre</strong> (tap twice to confirm) brings it to the middle if it's hidden under another or out of sight.</p>
                <div style={{ maxHeight: 260, overflowY: "auto" }}>
                  {sorted.map((p) => {
                    const on = editMode ? editSel === p.id : selPlant?.id === p.id;
                    const shown = visibleAt(p, viewDate); const future = dayStr(p.planted) > todayISO();
                    const colour = lib.color(p.plant, null) || "#557249";
                    return (
                      <div key={p.id} onClick={() => focusPlant(p)}
                        style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap", padding: "7px 6px", borderTop: `1px solid ${C.line}`, cursor: "pointer", borderRadius: 6, background: on ? hexA(C.harvest, .14) : "transparent" }}>
                        <span style={{ width: 11, height: 11, borderRadius: "50%", background: colour, flexShrink: 0, boxShadow: "0 0 0 1px rgba(0,0,0,.25)" }} />
                        <span style={{ fontSize: 13, fontWeight: 600, color: C.ink, flex: "1 1 110px", minWidth: 0 }}>{p.plant}{numberOf(p)}{p.shape === "hedge" ? " (hedge)" : ""}</span>
                        <span style={{ fontSize: 11.5, color: shown ? C.muted : C.harvest }}>{!shown ? (future ? `not planted until ${fmtDate(p.planted)}` : "not on the map for this date") : p.planted ? `planted ${fmtDate(p.planted)}` : ""}</span>
                        <ConfirmButton onConfirm={() => toCentre(p)} style={{ ...btnOutline(C.fern), padding: "4px 9px", fontSize: 12 }} armedLabel="Move to centre?"><Crosshair size={12} /> To centre</ConfirmButton>
                      </div>);
                  })}
                </div>
              </div>);
          })()}

          {usesBeds && (section.beds || []).length > 0 && (() => {
            const beds = (section.beds || []).slice().sort((a, b) => String(a.name).localeCompare(String(b.name), undefined, { numeric: true, sensitivity: "base" }));
            const infoOf = (b) => {
              const real = realOf(b.w, b.h, sectionReal);
              const all = bedPlantings(b).map(plantingAsCell);
              const live = all.filter((c) => visibleAt(c, viewDate));
              const counts = {}; live.forEach((c) => { counts[c.plant] = (counts[c.plant] || 0) + 1; });
              const fg = bedFineGrid(b, real); const total = Math.max(1, fg.gw * fg.gh);
              const occ = Object.keys(squareOwners(bedPlantings(b), fg, viewDate)).length;
              const fam = bedFamily(b, viewDate);
              return { real, total, occ, pct: Math.round(occ / total * 100), names: Object.keys(counts), dot: fam ? FAMILIES[fam].color : C.fern,
                ready: live.filter((c) => cropStage(c, lib.vegByName(c.plant), viewDate) === "ready").length,
                planned: all.filter((c) => dayStr(c.planted) > todayISO() && !c.removed).length }; // everything lined up for a future date, whatever date is being viewed
            };
            const infos = beds.map((b) => [b, infoOf(b)]);
            const totOcc = infos.reduce((n, [, i]) => n + i.occ, 0), totSq = infos.reduce((n, [, i]) => n + i.total, 0);
            const totM2 = Math.round(infos.reduce((n, [, i]) => n + (i.real ? i.real.w * i.real.l : 0), 0));
            return (
              <div style={{ ...card, padding: 12, marginTop: 10 }}>
                <strong style={{ fontSize: 13.5, color: C.fernDk }}>Beds in this area · {beds.length}</strong>
                <div style={{ fontSize: 12, color: C.muted, marginTop: 2 }}>{totM2 > 0 ? `${totM2} m² of beds · ` : ""}{Math.round(totOcc / totSq * 100)}% planted overall</div>
                <p style={{ fontSize: 11.5, color: C.muted, margin: "4px 0 6px", lineHeight: 1.5 }}>Tap a bed to find it on the map. <strong>Open</strong> takes you inside it; <strong>To centre</strong> (tap twice to confirm) brings it to the middle if it's hidden under another.</p>
                <div style={{ maxHeight: 320, overflowY: "auto" }}>
                  {infos.map(([b, i]) => {
                    const on = hlBed === b.id || (editMode && editSel === b.id);
                    const fill = i.pct <= 0 ? "empty" : i.pct >= 100 ? "full" : `${i.pct}% full`;
                    const crops = i.names.length ? i.names.slice(0, 4).join(", ") + (i.names.length > 4 ? ` +${i.names.length - 4} more` : "") : "nothing planted";
                    return (
                      <div key={b.id} onClick={() => focusBed(b)} style={{ padding: "8px 6px", borderTop: `1px solid ${C.line}`, cursor: "pointer", borderRadius: 6, background: on ? hexA(C.harvest, .14) : "transparent" }}>
                        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                          <span style={{ width: 11, height: 11, borderRadius: 3, background: i.dot, flexShrink: 0, boxShadow: "0 0 0 1px rgba(0,0,0,.25)" }} />
                          <span style={{ fontSize: 13, fontWeight: 600, color: C.ink, flex: 1, minWidth: 0 }}>{b.name}</span>
                          <span style={{ fontSize: 12, fontWeight: 600, color: i.pct > 0 ? C.fern : C.muted }}>{fill}</span>
                        </div>
                        <div style={{ fontSize: 11.5, color: C.muted, margin: "2px 0 0 19px", lineHeight: 1.4 }}>{i.real ? `${dimLabel(i.real)} · ` : ""}{crops}</div>
                        <div style={{ display: "flex", gap: 6, flexWrap: "wrap", alignItems: "center", margin: "6px 0 0 19px" }}>
                          {i.ready > 0 && <span style={{ ...chip, fontSize: 11, padding: "2px 8px", background: hexA(C.harvest, .18), color: C.ink, border: `1px solid ${hexA(C.harvest, .55)}` }}>🧺 {i.ready} ready</span>}
                          {i.planned > 0 && <span style={{ ...chip, fontSize: 11, padding: "2px 8px", background: hexA(C.sage, .22), color: C.ink, border: "none" }}>⏳ {i.planned} planned</span>}
                          <button onClick={(e) => { e.stopPropagation(); setNav({ level: "section", sectionId: section.id, bedId: b.id }); }} style={{ ...btn(C.fern), padding: "4px 10px", fontSize: 12 }}><ArrowRight size={12} /> Open</button>
                          <ConfirmButton onConfirm={() => bedToCentre(b)} style={{ ...btnOutline(C.fern), padding: "4px 9px", fontSize: 12 }} armedLabel="Move to centre?"><Crosshair size={12} /> To centre</ConfirmButton>
                        </div>
                      </div>);
                  })}
                </div>
              </div>);
          })()}
        </div>

        {selPlant && <DetailPanel item={selPlant} kind={section.kind === "berry" ? "bush" : "tree"} marker secReal={sectionReal} shade={shadeDir} data={data} patch={(p) => patchItem(selPlant.id, p)} remove={() => removePlant(selPlant.id)} close={() => setSel(null)} display={display} moveTargets={moveTargets} onMove={(toId) => sendPlants([selPlant.id], toId, selPlant.id)} />}
      </div>
    </div>
  );
}

// edit mode only selects things; to reposition the selected item you press Move, and only that item can then be dragged
// ===================== paddock breaks (breakfence) =====================
const BREAK_STYLE = {
  planned: { fill: "rgba(124,154,120,.16)", stroke: "#26412F" },
  active:  { fill: "rgba(51,80,63,.42)",   stroke: "#33503F" },
  grazed:  { fill: "rgba(194,119,46,.30)", stroke: "#C2772E" },
};
const restText = (lastOut, today) => { if (!lastOut) return ""; const n = daysBetween(lastOut, today); return n <= 0 ? "grazed today" : `rested ${n} day${n === 1 ? "" : "s"}`; };

function PaddockBreaks({ data, setData, section }) {
  const wrapRef = useRef(null);
  const breaks = section.breaks || [];
  const [open, setOpen] = useState(() => breaks.length > 0);
  const [selId, setSelId] = useState(null);
  const [draft, setDraft] = useState(null);           // null | { pts: [[x,y]…], redoId: id | null } — corners being tapped in
  const [adjust, setAdjust] = useState(false);        // corner dots on the selected break are draggable
  const [rect, setRect] = useState({ open: false, w: "", l: "" });
  const [zoom, setZoom] = useState(1);
  const upd = (fn) => setData((d) => ({ ...d, sections: d.sections.map((s) => s.id === section.id ? { ...s, breaks: fn(s.breaks || []) } : s) }));
  const drag = useDrag(wrapRef, (id, p) => { const [bid, i] = String(id).split("|"); const k = Number(i);
    upd((bs) => bs.map((b) => b.id === bid ? { ...b, pts: b.pts.map((q, j) => j === k ? [Math.round(p.x * 10) / 10, Math.round(p.y * 10) / 10] : q) } : b)); });

  const today = todayISO();
  const pr = realOf(section.w, section.h, data.dimM);
  const head = (section.mobs || []).reduce((n, m) => n + mobHead(m), 0);
  const stock = stockBadges(section); // the animals in this paddock — drawn inside the break they are grazing
  const m2Of = (b) => pr ? Math.round(polyArea(b.pts) * pr.w * pr.l) : null;
  const pctOf = (b) => Math.round(polyArea(b.pts) * 1000) / 10;
  const act = activeBreak(section);
  const sel = breaks.find((b) => b.id === selId) || null;
  const nextPlanned = (fromId) => { const planned = breaks.filter((b) => breakState(b) === "planned"); const i = breaks.findIndex((b) => b.id === fromId);
    return breaks.slice(i + 1).find((b) => breakState(b) === "planned") || planned[0] || null; };
  const nextB = act ? nextPlanned(act.id) : null;
  const ar = (data.bg && data.bgAR) ? (section.w / section.h) * data.bgAR : (pr ? pr.w / pr.l : 4 / 3);
  const north = section.north ?? data.north ?? 0;
  const hemi = (data.place || DEFAULT_PLACE).hemisphere;
  const k = SECTION_KINDS[section.kind];

  // put the fence on a break: the break that had it is closed today, this one opens today
  const startOn = (id) => upd((bs) => bs.map((b) => { const l = lastPass(b); const isOpen = !!l && !l.out;
    if (b.id === id) return isOpen ? b : { ...b, passes: [...(b.passes || []), { in: today, out: null, head }] };
    return isOpen ? { ...b, passes: b.passes.map((p, i) => i === b.passes.length - 1 ? { ...p, out: today } : p) } : b; }));
  const endAll = () => upd((bs) => bs.map((b) => { const l = lastPass(b); return (l && !l.out) ? { ...b, passes: b.passes.map((p, i) => i === b.passes.length - 1 ? { ...p, out: today } : p) } : b; }));
  const patchB = (id, p) => upd((bs) => bs.map((b) => b.id === id ? { ...b, ...p } : b));
  const moveFence = () => { if (nextB) { startOn(nextB.id); setSelId(nextB.id); } else endAll(); setAdjust(false); };

  const begin = (redoId = null) => { setDraft({ pts: [], redoId }); setSelId(redoId); setAdjust(false); setRect((r) => ({ ...r, open: false })); setOpen(true); };
  const finishDraft = () => { if (!draft || draft.pts.length < 3) return; const pts = draft.pts;
    if (draft.redoId) { patchB(draft.redoId, { pts }); setSelId(draft.redoId); }
    else { const nb = { id: uid(), name: `Break ${breaks.length + 1}`, pts, planDays: null, passes: [] }; upd((bs) => [...bs, nb]); setSelId(nb.id); }
    setDraft(null); };
  const snap = (v) => (v <= 2 ? 0 : v >= 98 ? 100 : v); // corners tapped near the paddock edge land exactly on it
  const tapMap = (e) => {
    if (!draft) { setSelId(null); setAdjust(false); return; }
    const r = wrapRef.current.getBoundingClientRect(); if (!r.width || !r.height) return;
    const x = snap(clamp(((e.clientX - r.left) / r.width) * 100, 0, 100)), y = snap(clamp(((e.clientY - r.top) / r.height) * 100, 0, 100));
    setDraft((d) => d ? { ...d, pts: [...d.pts, [Math.round(x * 10) / 10, Math.round(y * 10) / 10]] } : d);
  };
  const addRect = () => { const w = Number(rect.w), l = Number(rect.l); if (!pr || !(w > 0) || !(l > 0)) return;
    const fw = Math.round(clamp(w / pr.w * 100, 1, 100) * 10) / 10, fh = Math.round(clamp(l / pr.l * 100, 1, 100) * 10) / 10;
    const bottoms = breaks.flatMap((b) => b.pts.map((p) => p[1])); const y0 = bottoms.length ? Math.max(...bottoms) : 0; const y = y0 + fh <= 100.05 ? y0 : 0;
    const nb = { id: uid(), name: `Break ${breaks.length + 1}`, pts: [[0, y], [fw, y], [fw, y + fh], [0, y + fh]], planDays: null, passes: [] };
    upd((bs) => [...bs, nb]); setSelId(nb.id); setRect({ open: false, w: "", l: "" }); };

  const dueTxt = (b) => { const n = breakDueIn(b, today); if (n === null) return null; return n > 0 ? `move due in ${n} day${n === 1 ? "" : "s"}` : n === 0 ? "move due today" : `overdue by ${-n} day${n === -1 ? "" : "s"}`; };
  const nameInput = { fontFamily: "inherit", fontSize: 13, fontWeight: 600, color: C.fernDk, border: "none", borderBottom: `1px solid ${C.line}`, background: "transparent", outline: "none", flex: "1 1 110px", minWidth: 0 };
  const hint = { fontSize: 11.5, color: C.harvest, fontWeight: 600, margin: "0 0 8px" };
  const actDue = act ? dueTxt(act) : null;

  return (
    <div style={{ ...card, padding: 0, marginBottom: 14, overflow: "hidden" }}>
      <button onClick={() => setOpen(!open)} style={{ width: "100%", textAlign: "left", cursor: "pointer", border: "none", display: "flex", alignItems: "center", gap: 8, padding: "11px 12px", background: open ? hexA(k.color, .12) : "transparent" }}>
        <Fence size={17} color={k.color} />
        <span style={{ flex: 1, fontSize: 14, fontWeight: 700, color: C.fernDk }}>Breakfence breaks{breaks.length ? ` · ${breaks.length}` : ""}</span>
        {act && <span style={{ ...chip, fontSize: 11, background: hexA(C.fern, .14), color: C.fernDk, border: "none" }}>{breakLabel(section, today)}</span>}
        <span style={{ color: C.fern, fontSize: 15 }}>{open ? "▾" : "▸"}</span>
      </button>
      {open && <div style={{ padding: "4px 12px 14px" }}>
        {/* what's happening right now */}
        <div style={{ background: C.panel2, border: `1px solid ${C.line}`, borderRadius: 10, padding: "9px 11px", marginBottom: 10 }}>
          {act ? (<>
            <div style={{ fontSize: 13.5, fontWeight: 700, color: C.fernDk, display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
              <span>Grazing {act.name} · day {breakDay(act, today)}{act.planDays ? ` of ${act.planDays}` : ""}</span>
              {stock.map((x) => <span key={x.sp} style={{ ...chip, fontSize: 12, padding: "2px 9px", background: hexA(C.fern, .12), color: C.fernDk, border: "none" }}>{x.emoji} {x.n}</span>)}
            </div>
            <div style={{ fontSize: 12, color: C.muted, marginTop: 2 }}>
              since {fmtDate(lastPass(act).in)}{m2Of(act) ? ` · ${m2Of(act)} m²` : ""}{(lastPass(act).head && m2Of(act)) ? ` · ${Math.round(m2Of(act) / lastPass(act).head * 10) / 10} m² per animal` : ""}
              {actDue && <> · <strong style={{ color: breakDueIn(act, today) < 0 ? C.beet : C.harvest }}>{actDue}</strong></>}
            </div>
            {head === 0 && <div style={{ fontSize: 12, color: C.beet, marginTop: 4 }}>No animals are in this paddock right now.</div>}
            <div style={{ display: "flex", gap: 8, marginTop: 8, flexWrap: "wrap" }}>
              <ConfirmButton onConfirm={moveFence} style={btn(C.fern)} armedLabel={nextB ? `Move fence to ${nextB.name}?` : "Finish grazing?"}>{nextB ? `Move the fence → ${nextB.name}` : "Finish grazing (no break left)"}</ConfirmButton>
              {nextB && <ConfirmButton onConfirm={() => { endAll(); setAdjust(false); }} style={btnOutline(C.soil)} armedLabel="End grazing?">End grazing</ConfirmButton>}
            </div>
          </>) : (
            <div style={{ fontSize: 12.5, color: C.muted, lineHeight: 1.5 }}>{breaks.length ? "No break is being grazed. Tap a break below and choose “Start grazing here”." : "No breaks yet. Draw the strips you plan to graze in turn, then move the fence from one to the next."}</div>
          )}
        </div>

        {/* add controls */}
        {draft ? (
          <div style={{ marginBottom: 8 }}>
            <p style={hint}>{draft.redoId ? "Redrawing — " : ""}Tap each corner of the break around its edge{draft.pts.length ? ` (${draft.pts.length} so far)` : ""}. Corners near the paddock edge snap to it.</p>
            <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
              <button onClick={finishDraft} disabled={draft.pts.length < 3} style={{ ...btn(C.fern), opacity: draft.pts.length < 3 ? .4 : 1 }}><Check size={14} /> Finish shape</button>
              <button onClick={() => setDraft((d) => ({ ...d, pts: d.pts.slice(0, -1) }))} disabled={!draft.pts.length} style={{ ...btnOutline(C.fern), opacity: draft.pts.length ? 1 : .4 }}>Undo corner</button>
              <button onClick={() => setDraft(null)} style={btnOutline(C.beet)}><X size={14} /> Cancel</button>
            </div>
          </div>
        ) : (
          <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginBottom: 8 }}>
            <button onClick={() => begin(null)} style={btn(k.color)}><Plus size={14} /> Draw break</button>
            {pr && <button onClick={() => setRect((r) => ({ ...r, open: !r.open }))} style={btnOutline(C.fern)}><Plus size={14} /> Rectangle</button>}
          </div>
        )}
        {!draft && rect.open && pr && (
          <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap", background: C.panel, border: `1px solid ${C.line}`, borderRadius: 10, padding: "8px 11px", marginBottom: 8 }}>
            <Ruler size={14} color={C.fern} />
            <input type="number" inputMode="decimal" min="0" value={rect.w} onChange={(e) => setRect((r) => ({ ...r, w: e.target.value }))} placeholder="width" style={{ ...inpS, width: 72 }} />
            <span style={{ color: C.muted }}>×</span>
            <input type="number" inputMode="decimal" min="0" value={rect.l} onChange={(e) => setRect((r) => ({ ...r, l: e.target.value }))} placeholder="depth" style={{ ...inpS, width: 72 }} />
            <span style={{ fontSize: 12, color: C.muted }}>m{(Number(rect.w) > 0 && Number(rect.l) > 0) ? ` · ${Math.round(Number(rect.w) * Number(rect.l))} m²` : ""}</span>
            <button onClick={addRect} disabled={!(Number(rect.w) > 0 && Number(rect.l) > 0)} style={{ ...btn(C.fern), padding: "6px 11px", fontSize: 12.5, opacity: (Number(rect.w) > 0 && Number(rect.l) > 0) ? 1 : .4 }}>Add</button>
          </div>)}
        {!pr && <p style={{ fontSize: 11.5, color: C.muted, margin: "0 0 8px", lineHeight: 1.5 }}>Set the property's real size in the property settings to see each break in m².</p>}

        {/* the paddock, with each break drawn on it */}
        <div style={{ maxWidth: `min(100%, calc(60vh * ${ar}))`, margin: "0 auto" }}>
          <MapShell mapRef={wrapRef} drag={drag} bg={null} bgAR={null} defaultAR={pr ? `${pr.w} / ${pr.l}` : "4 / 3"} zoom={zoom} setZoom={setZoom} north={north} hemi={hemi}
            onBg={tapMap} gray={data.grayBg !== false} lockTouch={adjust && !!sel}
            crop={data.bg ? { bg: data.bg, ar: data.bgAR, region: { x: section.x, y: section.y, w: section.w, h: section.h } } : null}
            placeholder={breaks.length === 0 && !draft && (
              <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center", padding: 20, textAlign: "center", pointerEvents: "none" }}>
                <div style={{ background: "rgba(245,243,234,.94)", border: `1px solid ${C.line}`, borderRadius: 12, padding: "12px 14px", maxWidth: 280, fontSize: 12.5, lineHeight: 1.5, color: C.ink }}>This is your paddock. Tap <strong>Draw break</strong> and tap the corners of the first strip.</div>
              </div>)}>
            <svg viewBox="0 0 100 100" preserveAspectRatio="none" style={{ position: "absolute", inset: 0, width: "100%", height: "100%", pointerEvents: "none" }}>
              {breaks.map((b) => { const st = breakState(b); const on = b.id === selId; const sty = BREAK_STYLE[st];
                return <polygon key={b.id} data-break={b.id} points={b.pts.map((p) => p.join(",")).join(" ")} vectorEffect="non-scaling-stroke" fill={sty.fill} stroke={sty.stroke}
                  strokeWidth={on ? 3.5 : 2} strokeDasharray={st === "planned" ? "6 4" : undefined} style={{ pointerEvents: draft ? "none" : "all", cursor: "pointer" }}
                  onClick={(e) => { e.stopPropagation(); if (drag.moved()) return; setSelId(on ? null : b.id); setAdjust(false); }} />; })}
              {draft && draft.pts.length > 1 && <polyline points={draft.pts.map((p) => p.join(",")).join(" ")} fill="none" stroke={C.harvest} strokeWidth={2.5} vectorEffect="non-scaling-stroke" strokeDasharray="5 3" />}
              {draft && draft.pts.length > 2 && <line x1={draft.pts[draft.pts.length - 1][0]} y1={draft.pts[draft.pts.length - 1][1]} x2={draft.pts[0][0]} y2={draft.pts[0][1]} stroke={C.harvest} strokeWidth={1.5} vectorEffect="non-scaling-stroke" strokeDasharray="2 4" opacity=".7" />}
            </svg>
            {breaks.map((b, i) => { const [cx, cy] = polyCentre(b.pts); const st = breakState(b); const on = b.id === selId; const showText = on || st === "active";
              return (
                <div key={b.id} style={{ position: "absolute", left: `${cx}%`, top: `${cy}%`, transform: "translate(-50%,-50%)", pointerEvents: "none", display: "flex", flexDirection: "column", alignItems: "center", gap: 2, maxWidth: "46%" }}>
                  <span style={{ minWidth: 20, height: 20, borderRadius: 10, padding: "0 5px", boxSizing: "border-box", background: st === "active" ? C.fern : "rgba(255,255,255,.92)", color: st === "active" ? "#fff" : C.fernDk, border: `1.5px solid ${BREAK_STYLE[st].stroke}`, fontSize: 11, fontWeight: 700, display: "flex", alignItems: "center", justifyContent: "center" }}>{i + 1}</span>
                  {st === "active" && stock.length > 0 && (
                    <span data-stock-in-break={b.id} style={{ display: "inline-flex", flexWrap: "wrap", justifyContent: "center", gap: 4, background: "rgba(255,255,255,.92)", border: `1.5px solid ${BREAK_STYLE.active.stroke}`, borderRadius: 12, padding: "2px 8px" }}>
                      {stock.map((x) => <span key={x.sp} style={{ display: "inline-flex", alignItems: "center", gap: 2, color: C.fernDk, fontSize: 12, fontWeight: 700 }}><span style={{ fontSize: 17, lineHeight: 1 }}>{x.emoji}</span>{x.n}</span>)}
                    </span>)}
                  {showText && <span style={{ fontSize: 10.5, fontWeight: 600, color: "#fff", textShadow: "0 1px 3px rgba(0,0,0,.8)", textAlign: "center", lineHeight: 1.2 }}>{b.name}{st === "active" ? ` · day ${breakDay(b, today)}` : st === "grazed" ? ` · ${restText(breakLastOut(b), today)}` : ""}</span>}
                </div>); })}
            {draft && draft.pts.map((p, i) => <span key={i} style={{ position: "absolute", left: `${p[0]}%`, top: `${p[1]}%`, width: i === draft.pts.length - 1 ? 14 : 10, height: i === draft.pts.length - 1 ? 14 : 10, borderRadius: "50%", background: C.harvest, border: "2px solid #fff", transform: "translate(-50%,-50%)", pointerEvents: "none", boxSizing: "border-box" }} />)}
            {adjust && sel && !draft && sel.pts.map((p, i) => (
              <div key={i} data-corner={i} onPointerDown={(e) => drag.onPointerDown(e, { id: `${sel.id}|${i}`, x: p[0], y: p[1], w: 0, h: 0 }, "move")}
                style={{ position: "absolute", left: `${p[0]}%`, top: `${p[1]}%`, width: 30, height: 30, transform: "translate(-50%,-50%)", display: "flex", alignItems: "center", justifyContent: "center", cursor: "move", touchAction: "none", zIndex: 4 }}>
                <span style={{ width: 16, height: 16, borderRadius: "50%", background: C.harvest, border: "2.5px solid #fff", boxShadow: "0 1px 4px rgba(0,0,0,.5)" }} />
              </div>))}
          </MapShell>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 10, flexWrap: "wrap", margin: "8px 0 8px" }}>
          <p style={{ fontSize: 12, color: C.muted, margin: 0, flex: "1 1 180px" }}>{draft ? "Drawing — tap on the paddock to place corners." : adjust ? "Drag a corner dot to reshape the break, then tap Done." : breaks.length ? "Tap a break on the map or in the list to select it." : ""}</p>
          {adjust && !draft && <button onClick={() => setAdjust(false)} style={{ ...btn(C.harvest), padding: "7px 13px" }}><Check size={14} /> Done</button>}
        </div>

        {/* list of breaks */}
        {breaks.length > 0 && (
          <div style={{ display: "flex", flexDirection: "column", gap: 6, marginBottom: 10 }}>
            {breaks.map((b, i) => { const st = breakState(b); const m2 = m2Of(b); const on = b.id === selId; const lo = breakLastOut(b); const sty = BREAK_STYLE[st];
              const status = st === "active" ? `grazing · day ${breakDay(b, today)}${b.planDays ? ` of ${b.planDays}` : ""}` : st === "grazed" ? `${restText(lo, today)}` : "planned";
              return (
                <button key={b.id} onClick={() => { setSelId(on ? null : b.id); setAdjust(false); }}
                  style={{ display: "flex", alignItems: "center", gap: 9, textAlign: "left", cursor: "pointer", border: `1px solid ${on ? hexA(C.fern, .55) : C.line}`, background: on ? hexA(C.fern, .08) : C.panel, borderRadius: 9, padding: "7px 10px" }}>
                  <span style={{ width: 22, height: 22, borderRadius: 11, flexShrink: 0, background: st === "active" ? C.fern : sty.fill, color: st === "active" ? "#fff" : C.fernDk, border: `1.5px solid ${sty.stroke}`, fontSize: 11.5, fontWeight: 700, display: "flex", alignItems: "center", justifyContent: "center" }}>{i + 1}</span>
                  <span style={{ flex: 1, fontSize: 13, fontWeight: 600, color: C.ink }}>{b.name}{st === "active" && stock.length > 0 ? <span style={{ marginLeft: 6, fontWeight: 600 }}>{stock.map((x) => `${x.emoji}${x.n}`).join(" ")}</span> : null}</span>
                  <span style={{ fontSize: 11.5, color: st === "active" ? C.fernDk : C.muted, fontWeight: st === "active" ? 700 : 400 }}>{status}{m2 ? ` · ${m2} m²` : ` · ${pctOf(b)}%`}</span>
                </button>); })}
          </div>)}

        {/* the selected break */}
        {sel && !draft && (() => { const st = breakState(sel); const m2 = m2Of(sel); const isAct = st === "active"; const sd = dueTxt(sel); const passes = sel.passes || []; return (
          <div style={{ background: C.panel2, border: `1px solid ${C.line}`, borderRadius: 10, padding: "10px 11px" }}>
            <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap", marginBottom: 6 }}>
              <input value={sel.name} onChange={(e) => patchB(sel.id, { name: e.target.value })} style={nameInput} />
              <span style={{ ...chip, fontSize: 11, border: "none", background: hexA(BREAK_STYLE[st].stroke, .15), color: BREAK_STYLE[st].stroke }}>{st === "active" ? "grazing now" : st === "grazed" ? restText(breakLastOut(sel), today) : "planned"}</span>
            </div>
            <div style={{ fontSize: 12, color: C.muted, marginBottom: 8 }}>
              {m2 ? `${m2} m² · ` : ""}{pctOf(sel)}% of the paddock{sd && isAct ? ` · ${sd}` : ""}
            </div>
            <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap", marginBottom: 8 }}>
              <span style={{ fontSize: 12.5, color: C.fernDk, fontWeight: 600 }}>Plan to graze for</span>
              <NumApplyField value={sel.planDays || ""} unit="days" title="How long you expect the stock to be on this break" onApply={(n) => patchB(sel.id, { planDays: Math.max(1, Math.round(n)) })} />
              {sel.planDays ? <button onClick={() => patchB(sel.id, { planDays: null })} style={linkBtn}>clear</button> : null}
            </div>
            <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginBottom: adjust ? 6 : 0 }}>
              {!isAct && (act
                ? <ConfirmButton onConfirm={() => startOn(sel.id)} style={btn(C.fern)} armedLabel={`Move fence to ${sel.name}?`}>Move the fence here</ConfirmButton>
                : <button onClick={() => startOn(sel.id)} style={btn(C.fern)}>Start grazing here</button>)}
              <button onClick={() => setAdjust(!adjust)} style={adjust ? btn(C.harvest) : btnOutline(C.fern)}><Move size={14} /> {adjust ? "Done" : "Adjust corners"}</button>
              <button onClick={() => begin(sel.id)} style={btnOutline(C.fern)}>Redraw</button>
              <ConfirmButton onConfirm={() => { upd((bs) => bs.filter((b) => b.id !== sel.id)); setSelId(null); setAdjust(false); }} style={btnOutline(C.beet)} armedLabel={passes.length ? "Delete break and its history?" : "Delete break?"}><Trash2 size={14} /> Delete</ConfirmButton>
            </div>
            {adjust && <p style={hint}>Drag a corner dot on the map. Nothing else moves.</p>}
            {passes.length > 0 && (
              <div style={{ marginTop: 10, borderTop: `1px solid ${C.line}`, paddingTop: 8 }}>
                <div style={{ fontSize: 11.5, fontWeight: 700, color: C.muted, textTransform: "uppercase", letterSpacing: .5, marginBottom: 4 }}>Grazing history</div>
                {passes.slice().reverse().map((p, i) => { const days = p.out ? daysBetween(p.in, p.out) : null;
                  return <div key={i} style={{ fontSize: 12.5, color: C.ink, padding: "2px 0" }}>
                    {fmtDate(p.in)} → {p.out ? fmtDate(p.out) : "now"} · {p.out ? (days <= 0 ? "same day" : `${days} day${days === 1 ? "" : "s"}`) : `day ${breakDay(sel, today)}`}{p.head ? ` · ${p.head} head` : ""}{(m2 && p.head) ? ` · ${Math.round(m2 / p.head * 10) / 10} m²/head` : ""}
                  </div>; })}
              </div>)}
          </div>); })()}
      </div>}
    </div>
  );
}

function MoveToggle({ on, onToggle }) {
  return <button onClick={onToggle} style={on ? btn(C.harvest) : btnOutline(C.fern)}><Move size={14} /> {on ? "Done moving" : "Move"}</button>;
}
const MOVE_HINT = "Drag it on the map to reposition, then tap Done moving.";

// choose another area, then confirm (two taps, so it can't happen by accident)
function MoveAreaPicker({ targets, onMove, label = "Move to another area", confirmLabel = "Move" }) {
  const [to, setTo] = useState("");
  if (!targets || !targets.length) return null;
  const name = (targets.find((t) => t.id === to) || {}).name;
  return (
    <div style={{ display: "flex", gap: 6, alignItems: "center", flexWrap: "wrap" }}>
      <span style={{ fontSize: 12, color: C.muted }}>{label}</span>
      <select value={to} onChange={(e) => setTo(e.target.value)} style={{ border: `1px solid ${C.line}`, borderRadius: 6, padding: "5px 7px", fontSize: 12.5, color: C.ink, background: C.panel2, fontFamily: "inherit", maxWidth: 190 }}>
        <option value="">Choose area…</option>
        {targets.map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}
      </select>
      {to && <ConfirmButton onConfirm={() => { const id = to; setTo(""); onMove(id); }} style={{ ...btn(C.fern), padding: "6px 11px", fontSize: 12.5 }} armedLabel={`Move to ${name}?`}>{confirmLabel}</ConfirmButton>}
    </div>);
}

function ConfirmButton({ onConfirm, style, children, armedLabel = "Tap to confirm" }) {
  const [armed, setArmed] = useState(false);
  useEffect(() => { if (!armed) return; const t = setTimeout(() => setArmed(false), 3000); return () => clearTimeout(t); }, [armed]);
  return (
    <button onClick={(e) => { e.stopPropagation(); if (armed) { setArmed(false); onConfirm(); } else setArmed(true); }}
      style={armed ? { ...style, background: C.beet, color: "#fff", border: (style && style.border && style.border !== "none") ? `1px solid ${C.beet}` : (style && style.border) } : style}>
      {armed ? armedLabel : children}
    </button>);
}

// "Not ready yet" for a harvest: why, and when to look again. onSave(untilISO, reason)
function NotReadySheet({ title, where, current, onSave, onClear, onStop, onClose, display }) {
  const known = !!(current && current.reason && HOLD_REASONS.includes(current.reason));
  const custom = !!(current && current.reason && !known);
  const [reason, setReason] = useState(known ? current.reason : "");
  const [other, setOther] = useState(custom ? current.reason : "");
  const [otherOpen, setOtherOpen] = useState(custom);
  const [pick, setPick] = useState(null);
  const why = (otherOpen ? other : reason).trim().slice(0, 80);
  const save = (iso) => { if (!iso || iso <= todayISO()) return; onSave(iso, why); };
  const pill = (on) => ({ ...chip, cursor: "pointer", padding: "6px 11px", background: on ? C.fern : "#fff", color: on ? "#fff" : C.fernDk, border: `1px solid ${on ? C.fern : hexA(C.fern, .3)}` });
  return (
    <div onClick={onClose} style={{ position: "fixed", inset: 0, background: "rgba(20,28,22,.5)", display: "flex", alignItems: "center", justifyContent: "center", padding: 16, zIndex: 60 }}>
      <div data-not-ready-sheet onClick={(e) => e.stopPropagation()} style={{ ...card, width: 360, maxWidth: "100%", maxHeight: "92vh", overflowY: "auto" }}>
        <div style={{ display: "flex", alignItems: "flex-start", gap: 8 }}>
          <Clock size={18} color={C.harvest} style={{ marginTop: 2, flexShrink: 0 }} />
          <div style={{ flex: 1 }}>
            <div style={{ fontFamily: display, fontSize: 16, fontWeight: 600, color: C.fernDk, lineHeight: 1.25 }}>{title} — not ready yet</div>
            <div style={{ fontSize: 12, color: C.muted, marginTop: 2 }}>{where}</div>
          </div>
          <button onClick={onClose} style={iconBtn}><X size={18} /></button>
        </div>
        {current && <div data-hold-current style={{ marginTop: 10, padding: "7px 10px", borderRadius: 8, background: hexA(C.harvest, .14), fontSize: 12.5, lineHeight: 1.45 }}>
          ⏳ Held until <strong>{fmtDate(current.until)}</strong>{current.reason ? ` — ${current.reason}` : ""}
          <div style={{ marginTop: 6 }}><button data-hold-clear onClick={onClear} style={{ ...btn(C.fern), padding: "6px 12px", fontSize: 12.5 }}><Check size={13} /> It's ready after all</button></div>
        </div>}
        <div style={{ marginTop: 12 }}>
          <div style={{ fontSize: 12, color: C.muted, marginBottom: 5 }}>What's holding it up? <span style={{ opacity: .8 }}>(optional — kept in its log)</span></div>
          <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
            {HOLD_REASONS.map((r) => <button key={r} data-hold-reason onClick={() => { setReason(reason === r ? "" : r); setOtherOpen(false); }} style={pill(!otherOpen && reason === r)}>{r}</button>)}
            <button data-hold-other onClick={() => { setOtherOpen(!otherOpen); setReason(""); }} style={pill(otherOpen)}>Other…</button>
          </div>
          {otherOpen && <input data-hold-other-text value={other} maxLength={80} onChange={(e) => setOther(e.target.value)} placeholder="e.g. heads not firm yet" style={{ ...inpS, marginTop: 6, width: "100%", boxSizing: "border-box" }} />}
        </div>
        <div style={{ marginTop: 12 }}>
          <div style={{ fontSize: 12, color: C.muted, marginBottom: 5 }}>Check it again in</div>
          <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
            {[["Tomorrow", 1], ["3 days", 3], ["1 week", 7], ["2 weeks", 14], ["1 month", 30]].map(([lbl, n]) => <button key={n} data-hold-delay={n} onClick={() => save(addDays(todayISO(), n))} style={{ ...chip, cursor: "pointer", padding: "6px 12px", background: hexA(C.fern, .12), color: C.fernDk, border: `1px solid ${hexA(C.fern, .3)}` }}>{lbl}</button>)}
            {pick == null
              ? <button data-hold-pick onClick={() => setPick(addDays(todayISO(), 7))} style={{ ...chip, cursor: "pointer", padding: "6px 12px", background: "#fff", color: C.fernDk, border: `1px solid ${hexA(C.fern, .3)}` }}>Pick a date…</button>
              : <span style={{ display: "flex", flexBasis: "100%", gap: 6, alignItems: "center", flexWrap: "wrap" }}>
                  <input type="date" value={pick} min={addDays(todayISO(), 1)} onChange={(e) => setPick(e.target.value)} style={{ ...inpS, flex: "1 1 140px", minWidth: 0, width: "auto", fontSize: 14 }} />
                  <button data-hold-pick-set onClick={() => save(pick)} style={{ ...btn(C.fern), padding: "6px 12px", fontSize: 12.5 }}>Set</button>
                  <button onClick={() => setPick(null)} style={iconBtn}><X size={14} /></button>
                </span>}
          </div>
          <div style={{ fontSize: 11, color: C.muted, marginTop: 6, lineHeight: 1.45 }}>It shows as "not ready" until then, and the bed shows it as still growing. After that day it's back as ready.</div>
        </div>
        <div style={{ marginTop: 12 }}>
          <ConfirmButton onConfirm={onStop} style={{ ...btnOutline(C.beet), justifyContent: "center", width: "100%", boxSizing: "border-box" }} armedLabel="Tap again to stop harvest reminders"><EyeOff size={14} /> Stop harvest reminders for this</ConfirmButton>
          <div style={{ fontSize: 11, color: C.muted, margin: "4px 0 0", lineHeight: 1.45, textAlign: "center" }}>For plants you pick all year. Turn it back on from the plant's own page.</div>
        </div>
      </div>
    </div>);
}

function RotateField({ rot, onChange }) {
  const r = rot || 0;
  return (
    <span style={{ display: "inline-flex", alignItems: "center", gap: 6, background: C.panel, border: `1px solid ${C.line}`, borderRadius: 10, padding: "6px 10px" }}>
      <RotateCw size={13} color={C.fern} />
      <input type="range" min={0} max={359} value={r} onChange={(e) => onChange(Number(e.target.value))} style={{ width: 90, accentColor: C.fern }} />
      <span style={{ fontSize: 11.5, color: C.muted, minWidth: 30 }}>{r}°</span>
      {r ? <button onClick={() => onChange(0)} style={linkBtn}>reset</button> : null}
    </span>
  );
}

function SizeFields({ label, dim, onChange, aName = "width", bName = "length" }) {
  const [draft, setDraft] = useState({ w: dim?.w ?? "", l: dim?.l ?? "" });
  useEffect(() => { setDraft({ w: dim?.w ?? "", l: dim?.l ?? "" }); }, [dim?.w, dim?.l]);
  const validDraft = Number(draft.w) > 0 && Number(draft.l) > 0;
  const dirty = validDraft && (Number(draft.w) !== Number(dim?.w || 0) || Number(draft.l) !== Number(dim?.l || 0));
  const apply = () => { if (validDraft) onChange({ w: Number(draft.w), l: Number(draft.l) }); };
  const area = validDraft ? (Number(draft.w) * Number(draft.l)).toFixed(1) : null;
  const inp = { width: 70, boxSizing: "border-box", border: `1px solid ${C.line}`, borderRadius: 7, padding: "6px 8px", fontSize: 13, background: C.panel2, fontFamily: "inherit", color: C.ink };
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap", background: C.panel, border: `1px solid ${C.line}`, borderRadius: 10, padding: "8px 11px", marginBottom: 10 }}>
      <Ruler size={14} color={C.fern} />
      <span style={{ fontSize: 12.5, color: C.fernDk, fontWeight: 600 }}>{label}</span>
      <input type="number" min="0" step="0.5" value={draft.w} onChange={(e) => setDraft((d) => ({ ...d, w: e.target.value }))} onKeyDown={(e) => e.key === "Enter" && apply()} placeholder={aName} style={inp} />
      <span style={{ color: C.muted }}>×</span>
      <input type="number" min="0" step="0.5" value={draft.l} onChange={(e) => setDraft((d) => ({ ...d, l: e.target.value }))} onKeyDown={(e) => e.key === "Enter" && apply()} placeholder={bName} style={inp} />
      <span style={{ fontSize: 12, color: C.muted }}>m{area ? ` · ${area} m²` : ""}</span>
      {dirty && <button onClick={apply} style={{ ...btn(C.fern), padding: "6px 11px", fontSize: 12.5 }}>Apply</button>}
    </div>
  );
}

// one number (e.g. a tree's canopy) with the same type-then-Apply behaviour as SizeFields: you can clear the box and
// retype freely — nothing is applied until you press Apply (or Enter) with a valid number
function NumApplyField({ value, onApply, unit = "m", title }) {
  const [draft, setDraft] = useState(value ?? "");
  useEffect(() => { setDraft(value ?? ""); }, [value]);
  const n = Number(draft); const valid = draft !== "" && n > 0;
  const dirty = valid && n !== Number(value || 0);
  const apply = () => { if (valid) onApply(n); };
  return (
    <span style={{ display: "inline-flex", alignItems: "center", gap: 5, flexWrap: "wrap" }}>
      <input type="number" inputMode="decimal" min="0" step="0.1" value={draft} title={title} onChange={(e) => setDraft(e.target.value)} onKeyDown={(e) => e.key === "Enter" && apply()}
        style={{ width: 70, boxSizing: "border-box", border: `1px solid ${C.line}`, borderRadius: 7, padding: "6px 8px", fontSize: 13, background: C.panel2, fontFamily: "inherit", color: C.ink }} />
      <span style={{ fontSize: 11, color: C.muted }}>{unit}</span>
      {dirty && <button onClick={apply} style={{ ...btn(C.fern), padding: "6px 11px", fontSize: 12.5 }}>Apply</button>}
    </span>
  );
}

// slider-based size entry for when real-world dimensions aren't set up yet — a percentage of the parent, applied immediately (no Apply needed, since dragging doesn't have the "clear to retype" problem)
function PctSizeFields({ w, h, onChange }) {
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 14, flexWrap: "wrap", background: C.panel, border: `1px solid ${C.line}`, borderRadius: 10, padding: "8px 11px", marginBottom: 10 }}>
      <Ruler size={14} color={C.fern} />
      <span style={{ display: "inline-flex", alignItems: "center", gap: 6, fontSize: 12.5, color: C.muted }}>W <input type="range" min={2} max={100} value={w} onChange={(e) => onChange({ w: Number(e.target.value), h })} style={{ width: 80, accentColor: C.fern }} /> <span style={{ minWidth: 30 }}>{Math.round(w)}%</span></span>
      <span style={{ display: "inline-flex", alignItems: "center", gap: 6, fontSize: 12.5, color: C.muted }}>H <input type="range" min={2} max={100} value={h} onChange={(e) => onChange({ w, h: Number(e.target.value) })} style={{ width: 80, accentColor: C.fern }} /> <span style={{ minWidth: 30 }}>{Math.round(h)}%</span></span>
    </div>
  );
}

function PlantQuickLook({ plant, reason, month }) {
  if (!plant) return null;
  const isVeg = plant.type === "veg";
  return (
    <div style={{ ...card, padding: 11, marginTop: 8, borderColor: hexA(plant.color, .5) }}>
      <div style={{ display: "flex", alignItems: "center", gap: 7 }}>
        <span style={{ width: 11, height: 11, borderRadius: isVeg ? 3 : "50%", background: plant.color }} />
        <strong style={{ fontSize: 13.5 }}>{plant.name}</strong>
        <span style={{ fontSize: 11, color: C.muted, marginLeft: "auto" }}>Quick look</span>
      </div>
      {isVeg ? (<>
        <div style={{ fontSize: 11.5, color: C.muted, margin: "4px 0 6px" }}>{FAMILIES[plant.fam]?.label || "—"} · {plant.sun} · {plant.spacing}cm · ~{plant.d}d to harvest</div>
        <div style={{ display: "flex", gap: 2, marginBottom: 6 }}>{MONTHS.map((m, i) => { const ok = (plant.sow || []).includes(i + 1); const cur = i + 1 === month; return <div key={m} title={m} style={{ flex: 1, height: 12, borderRadius: 2, background: ok ? plant.color : C.line, opacity: ok ? 1 : .5, outline: cur ? `2px solid ${C.ink}` : "none", outlineOffset: -1 }} />; })}</div>
      </>) : (
        <div style={{ fontSize: 11.5, color: C.muted, margin: "4px 0 6px" }}>{plant.group ? plant.group + " · " : ""}plant {plant.plant} · harvest {plant.harvest}{plant.prune ? ` · prune ${plant.prune.toLowerCase()}` : ""}</div>
      )}
      {plant.note && <div style={{ fontSize: 12.5, color: C.ink, lineHeight: 1.45 }}>{plant.note}</div>}
      {(plant.varieties || []).length > 0 && <div style={{ fontSize: 11.5, color: C.muted, marginTop: 4 }}><strong style={{ color: C.fern }}>Varieties:</strong> {plant.varieties.map((v) => v.name + (varietyTiming(v) ? ` (${varietyTiming(v)})` : "")).join(", ")}</div>}
      {isVeg && companionInfo(plant.name) && (companionInfo(plant.name).good.length > 0 || companionInfo(plant.name).avoid.length > 0) && (
        <div style={{ fontSize: 11, lineHeight: 1.45, marginTop: 4 }}>
          {companionInfo(plant.name).good.length > 0 && <span style={{ color: C.fern }}>♥ {companionInfo(plant.name).good.map(tokenWord).join(", ")}. </span>}
          {companionInfo(plant.name).avoid.length > 0 && <span style={{ color: C.beet }}>✕ {companionInfo(plant.name).avoid.map(tokenWord).join(", ")}.</span>}
        </div>)}
      {reason && <div style={{ fontSize: 12, color: C.fernDk, marginTop: 7, background: hexA(C.fern, .1), borderRadius: 6, padding: "6px 8px", display: "flex", gap: 6, alignItems: "flex-start" }}><RefreshCw size={12} color={C.fern} style={{ flexShrink: 0, marginTop: 1 }} /> {reason}</div>}
    </div>
  );
}

// ===================== bed grid (split crops) =====================
function StockPage({ data, setData, display, focusId, onBack, backLabel }) {
  const areas = data.sections.filter((s) => SECTION_KINDS[s.kind].uses === "stock");
  const [expanded, setExpanded] = useState(() => focusId ? { [focusId]: true } : {});
  useEffect(() => { if (focusId) setExpanded((e) => ({ ...e, [focusId]: true })); }, [focusId]);
  const patchSection = (id, p) => setData((d) => ({ ...d, sections: d.sections.map((s) => s.id === id ? { ...s, ...p } : s) }));
  const totalHead = areas.flatMap((s) => s.mobs || []).reduce((n, m) => n + mobHead(m), 0);
  const bySpecies = (() => { const o = {}; areas.flatMap((s) => s.mobs || []).forEach((m) => { o[m.species] = (o[m.species] || 0) + mobHead(m); }); return o; })();

  return (
    <div>
      {onBack && <button onClick={onBack} style={{ ...btnOutline(C.fern), marginBottom: 12 }}><ChevronLeft size={15} /> {backLabel || "Property overview"}</button>}
      <div style={{ display: "flex", alignItems: "center", gap: 10, flexWrap: "wrap", marginBottom: 4 }}>
        <h2 style={{ ...h2(display), margin: 0, flex: "1 1 auto" }}>Animals</h2>
        {areas.length > 0 && <span style={{ ...chip, background: hexA(C.fern, .14), color: C.fernDk, border: "none" }}>{totalHead} head</span>}
      </div>
      {Object.keys(bySpecies).length > 0 && <div style={{ display: "flex", flexWrap: "wrap", gap: 6, marginBottom: 8 }}>
        {Object.entries(bySpecies).sort((a, b) => b[1] - a[1]).map(([sp, n]) => <span key={sp} style={{ ...chip, background: hexA(C.sage, .18), color: C.fernDk, border: "none" }}>{SPECIES[sp]?.emoji || "•"} {n} {SPECIES[sp]?.label || sp}</span>)}
      </div>}
      <p style={{ color: C.muted, fontSize: 13, marginTop: 0, marginBottom: 14, lineHeight: 1.5 }}>Every paddock and coop in one place — open any to manage its mobs and animals, or several at once to move stock between them.</p>

      {areas.length === 0 ? (
        <div style={{ ...card, color: C.muted, fontSize: 13.5 }}>No paddocks or coops yet. Add one on the property map and it'll appear here.</div>
      ) : (
        <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
          {areas.map((s) => { const k = SECTION_KINDS[s.kind]; const KI = k.icon; const on = !!expanded[s.id]; const head = (s.mobs || []).reduce((n, m) => n + mobHead(m), 0);
            return (
            <div key={s.id} style={{ border: `1px solid ${on ? hexA(k.color, .5) : C.line}`, borderRadius: 12, background: C.panel, overflow: "hidden" }}>
              <button onClick={() => setExpanded((e) => ({ ...e, [s.id]: !e[s.id] }))}
                style={{ width: "100%", textAlign: "left", cursor: "pointer", border: "none", display: "flex", alignItems: "center", gap: 8, padding: "11px 12px", background: on ? hexA(k.color, .12) : "transparent" }}>
                <KI size={18} color={k.color} />
                <span style={{ flex: 1, fontFamily: display, fontSize: 16, fontWeight: 600, color: C.fernDk }}>{s.name}</span>
                <span style={{ fontSize: 12, color: C.muted }}>{head} head</span>
                {breakLabel(s) && <span style={{ ...chip, fontSize: 10.5, padding: "2px 8px", background: hexA(C.fern, .14), color: C.fernDk, border: "none" }}>{breakLabel(s)}</span>}
                <span style={{ color: C.fern, fontSize: 15 }}>{on ? "▾" : "▸"}</span>
              </button>
              {on && <div style={{ padding: "0 12px 14px" }}>
                <label style={{ fontSize: 11.5, color: C.muted, display: "block", margin: "2px 0 3px" }}>Area name</label>
                <input value={s.name} onChange={(e) => patchSection(s.id, { name: e.target.value })}
                  style={{ width: "100%", boxSizing: "border-box", border: `1px solid ${C.line}`, borderRadius: 7, padding: "6px 9px", fontSize: 14, fontFamily: display, fontWeight: 600, color: C.fernDk, background: C.panel2, marginBottom: 6 }} />
                <AreaStock data={data} setData={setData} section={s} display={display} />
              </div>}
            </div>); })}
        </div>
      )}
    </div>
  );
}

const SEX_CLASS = {
  chicken: { f: ["Hen", "Pullet"], m: ["Rooster", "Cockerel"] },
  sheep:   { f: ["Ewe"], m: ["Ram", "Wether"] },
  cattle:  { f: ["Cow", "Heifer"], m: ["Bull", "Steer"] },
  goat:    { f: ["Doe"], m: ["Buck", "Wether"] },
  pig:     { f: ["Sow", "Gilt"], m: ["Boar", "Barrow"] },
};
const PARENT_LABEL = {
  chicken: { dam: "Mother (hen)", sire: "Father (rooster)" },
  goat:    { dam: "Dam (doe)", sire: "Sire (buck)" },
  pig:     { dam: "Dam (sow)", sire: "Sire (boar)" },
  cattle:  { dam: "Dam (cow)", sire: "Sire (bull)" },
  sheep:   { dam: "Dam (ewe)", sire: "Sire (ram)" },
};
const parentLabel = (species, role) => (PARENT_LABEL[species] || { dam: "Dam (mother)", sire: "Sire (father)" })[role];
const canBeParent = (species, klass, sex) => { const m = SEX_CLASS[species]; if (!m) return true; return (m[sex] || []).includes(klass); };

// iOS-friendly breed picker: a real <select> (datalists barely work on iPhone) plus a "type new" path
function BreedSelect({ species, value, onChange, options, remember, placeholder = "— breed (optional) —" }) {
  const known = options(species);
  const inList = !value || known.includes(value);
  const [typing, setTyping] = useState(!inList && !!value);
  if (typing) {
    return (
      <span style={{ display: "flex", gap: 6 }}>
        <input value={value || ""} autoFocus onChange={(e) => onChange(e.target.value)} onBlur={(e) => remember(species, e.target.value)} placeholder="type a breed" style={{ ...inpS, flex: 1 }} />
        <button onClick={() => { remember(species, value); setTyping(false); }} style={{ ...chip, cursor: "pointer", padding: "0 12px", background: C.panel2, color: C.muted, border: `1px solid ${C.line}` }}>list</button>
      </span>);
  }
  return (
    <select value={value || ""} onChange={(e) => { const v = e.target.value; if (v === "__other__") { setTyping(true); onChange(""); } else onChange(v); }} style={inpS}>
      <option value="">{placeholder}</option>
      {known.map((b) => <option key={b} value={b}>{b}</option>)}
      <option value="__other__">➕ Type a new breed…</option>
    </select>);
}

// Whole-coop care for a chicken coop: when the flock last had grit, and treated feed that means "don't eat the eggs for a while"
function CoopCare({ data, setData, section }) {
  const log = coopLogOf(section);
  const today = todayISO();
  const write = (fn) => setData((d) => ({ ...d, sections: d.sections.map((x) => x.id !== section.id ? x : { ...x, coopLog: fn(coopLogOf(x)) }) }));
  const [gritPick, setGritPick] = useState(null);       // null | a date being chosen for "another day"
  const [showAllGrit, setShowAllGrit] = useState(false);
  const [form, setForm] = useState(null);               // null | the new treated-feed form
  const [showPast, setShowPast] = useState(false);
  const grits = log.filter((e) => e.type === "grit").sort((a, b) => b.date.localeCompare(a.date));
  const holds = log.filter((e) => e.type === "hold").sort((a, b) => b.start.localeCompare(a.start));
  const last = grits[0]?.date || null;
  const hold = holdSummary(section, today);
  const addGrit = (date) => { const d = date || today; write((L) => L.some((e) => e.type === "grit" && e.date === d) ? L : [...L, { id: uid(), type: "grit", date: d }]); setGritPick(null); };
  const removeLog = (id) => write((L) => L.filter((e) => e.id !== id));
  const patchHold = (id, patch) => write((L) => L.map((e) => e.id !== id ? e : { ...e, ...patch }));
  const formDays = form && form.days !== "" ? Math.round(Number(form.days)) : null;
  const formOk = form && formDays != null && formDays >= 0 && form.start && (form.still || (form.last && form.last >= form.start));
  const saveForm = () => { if (!formOk) return;
    write((L) => [...L, { id: uid(), type: "hold", what: form.what.trim(), start: form.start, last: form.still ? null : form.last, days: formDays }]); setForm(null); };
  const holdLine = (h) => { const end = holdEnd(h);
    return h.last ? `${fmtDate(h.start)} → fed to ${fmtDate(h.last)} · held ${h.days} day${h.days === 1 ? "" : "s"} after → eggs OK from ${fmtDate(addDays(end, 1))}` : `${fmtDate(h.start)} → still feeding · hold ${h.days} day${h.days === 1 ? "" : "s"} after the last feed`; };
  const pastHolds = holds.filter((h) => !holdCovers(h, today));
  if (!(section.mobs || []).some((m) => m.species === "chicken") && !log.length) return null;
  return (
    <div style={{ ...card, padding: 12, marginBottom: 14 }}>
      <strong style={{ fontSize: 14, color: C.fernDk }}>Coop care</strong>
      <p style={{ fontSize: 11.5, color: C.muted, margin: "2px 0 10px", lineHeight: 1.5 }}>Things you do for the whole coop, not one hen.</p>

      {/* egg hold */}
      <div data-coop-hold style={{ border: `1px solid ${hold ? hexA(C.beet, .55) : C.line}`, background: hold ? hexA(C.beet, .08) : C.panel2, borderRadius: 10, padding: "9px 10px" }}>
        <div style={{ fontSize: 12.5, fontWeight: 600, color: hold ? C.beet : C.fernDk }}>🚫 Treated feed — egg hold</div>
        {hold ? (<>
          <div style={{ fontSize: 13, color: C.ink, marginTop: 4, lineHeight: 1.5 }}>
            <strong>Don't eat or sell these eggs.</strong>{hold.what ? ` ${hold.what}.` : ""}{" "}
            {hold.ongoing ? "Still being fed — the hold only starts counting down once you finish." : `Hold lasts until ${fmtDate(hold.until)} (eggs OK from ${fmtDate(addDays(hold.until, 1))}).`}
          </div>
          {hold.ongoing && <button onClick={() => patchHold(hold.hold.id, { last: today < hold.hold.start ? hold.hold.start : today })} style={{ ...btn(C.fern), marginTop: 8, padding: "6px 12px", fontSize: 12.5 }}><Check size={13} /> Finished feeding it today</button>}
        </>) : <div style={{ fontSize: 12.5, color: C.muted, marginTop: 3 }}>No egg hold right now — eggs are fine to eat.</div>}
        {!form && <button onClick={() => setForm({ what: "", start: today, days: "", still: true, last: today })} style={{ ...btnOutline(hold ? C.beet : C.fern), marginTop: 8, padding: "6px 12px", fontSize: 12.5 }}><Plus size={13} /> Start treated feed…</button>}
        {form && (
          <div style={{ marginTop: 8, paddingTop: 8, borderTop: `1px solid ${C.line}` }}>
            <label style={lblS}>What is it? (optional)</label>
            <input value={form.what} onChange={(e) => setForm((f) => ({ ...f, what: e.target.value }))} placeholder="e.g. wormer feed" style={inpS} />
            <label style={{ ...lblS, marginTop: 8 }}>First fed</label>
            <input type="date" value={form.start} onChange={(e) => setForm((f) => ({ ...f, start: e.target.value }))} style={{ ...inpS, fontSize: 14, minWidth: 0, maxWidth: "100%", display: "block" }} />
            <label style={{ ...lblS, marginTop: 8 }}>Hold eggs for how many days after the last feed?</label>
            <input type="number" inputMode="numeric" min="0" step="1" value={form.days} onChange={(e) => setForm((f) => ({ ...f, days: e.target.value }))} placeholder="days" style={{ ...inpS, fontSize: 14, display: "block" }} />
            <p style={{ fontSize: 11, color: C.muted, margin: "4px 0 6px", lineHeight: 1.45 }}>Use the egg withholding period on the product's label — it isn't the same for every product.</p>
            <div style={{ display: "flex", gap: 6, flexWrap: "wrap", alignItems: "center" }}>
              {[[true, "Still feeding it"], [false, "Already finished"]].map(([v, l]) => <button key={l} onClick={() => setForm((f) => ({ ...f, still: v }))} style={{ ...chip, cursor: "pointer", padding: "5px 11px", background: form.still === v ? C.fern : "#fff", color: form.still === v ? "#fff" : C.muted, border: `1px solid ${form.still === v ? C.fern : C.line}` }}>{l}</button>)}
            </div>
            {!form.still && <><label style={{ ...lblS, marginTop: 8 }}>Last fed</label><input type="date" value={form.last} onChange={(e) => setForm((f) => ({ ...f, last: e.target.value }))} style={{ ...inpS, fontSize: 14, minWidth: 0, maxWidth: "100%", display: "block" }} /></>}
            <div style={{ display: "flex", gap: 6, marginTop: 8 }}>
              <button onClick={saveForm} disabled={!formOk} style={{ ...btn(formOk ? C.fern : C.muted), opacity: formOk ? 1 : .55, cursor: formOk ? "pointer" : "default" }}><Check size={13} /> Start egg hold</button>
              <button onClick={() => setForm(null)} style={btnOutline(C.muted)}>Cancel</button>
            </div>
          </div>)}
        {holds.length > 0 && <div style={{ marginTop: 8 }}>
          {holds.filter((h) => holdCovers(h, today)).map((h) => (
            <div key={h.id} style={{ display: "flex", gap: 6, alignItems: "flex-start", padding: "5px 0", borderTop: `1px solid ${C.line}`, fontSize: 12, color: C.ink }}>
              <span style={{ flex: 1, lineHeight: 1.45 }}>{h.what ? <strong>{h.what} · </strong> : null}{holdLine(h)}
                <span style={{ display: "block", marginTop: 3 }}><span style={{ fontSize: 11, color: C.muted }}>Hold days after last feed </span><NumApplyField value={h.days} unit="days" onApply={(n) => patchHold(h.id, { days: Math.min(365, Math.max(0, Math.round(n))) })} /></span></span>
              <ConfirmButton onConfirm={() => removeLog(h.id)} style={{ ...iconBtn, color: C.beet }} armedLabel="Delete?"><Trash2 size={13} /></ConfirmButton>
            </div>))}
          {pastHolds.length > 0 && <>
            <button onClick={() => setShowPast((v) => !v)} style={{ ...linkBtn, fontSize: 12, marginTop: 4 }}>{showPast ? "Hide" : "Show"} {pastHolds.length} earlier hold{pastHolds.length === 1 ? "" : "s"} {showPast ? "▾" : "▸"}</button>
            {showPast && pastHolds.map((h) => (
              <div key={h.id} style={{ display: "flex", gap: 6, alignItems: "flex-start", padding: "5px 0", borderTop: `1px solid ${C.line}`, fontSize: 12, color: C.muted }}>
                <span style={{ flex: 1, lineHeight: 1.45 }}>{h.what ? <strong>{h.what} · </strong> : null}{holdLine(h)}</span>
                <ConfirmButton onConfirm={() => removeLog(h.id)} style={{ ...iconBtn, color: C.beet }} armedLabel="Delete?"><Trash2 size={13} /></ConfirmButton>
              </div>))}
          </>}
        </div>}
      </div>

      {/* grit */}
      <div data-coop-grit style={{ border: `1px solid ${C.line}`, background: C.panel2, borderRadius: 10, padding: "9px 10px", marginTop: 10 }}>
        <div style={{ fontSize: 12.5, fontWeight: 600, color: C.fernDk }}>🪨 Grit</div>
        <div style={{ fontSize: 13, color: C.ink, marginTop: 3 }}>{last ? <>Last given <strong>{fmtDate(last)}</strong> · {agoLabel(last)}</> : <span style={{ color: C.muted }}>Not logged yet.</span>}</div>
        <div style={{ display: "flex", gap: 6, flexWrap: "wrap", alignItems: "center", marginTop: 8 }}>
          <button onClick={() => addGrit(today)} style={{ ...btn(C.fern), padding: "6px 12px", fontSize: 12.5 }}><Check size={13} /> Gave grit today</button>
          {gritPick == null
            ? <button onClick={() => setGritPick(today)} style={{ ...btnOutline(C.fern), padding: "6px 12px", fontSize: 12.5 }}>Another day…</button>
            : <><input type="date" value={gritPick} max={today} onChange={(e) => setGritPick(e.target.value)} style={{ ...inpS, flex: "1 1 140px", minWidth: 0, width: "auto", fontSize: 14 }} />
                <button onClick={() => gritPick && addGrit(gritPick)} style={{ ...btn(C.fern), padding: "6px 12px", fontSize: 12.5 }}>Save</button>
                <button onClick={() => setGritPick(null)} style={iconBtn}><X size={14} /></button></>}
        </div>
        {grits.length > 1 && <>
          <button onClick={() => setShowAllGrit((v) => !v)} style={{ ...linkBtn, fontSize: 12, marginTop: 6 }}>{showAllGrit ? "Hide" : "Show"} earlier times {showAllGrit ? "▾" : "▸"}</button>
          {showAllGrit && grits.slice(1).map((g) => (
            <div key={g.id} style={{ display: "flex", alignItems: "center", gap: 6, padding: "4px 0", borderTop: `1px solid ${C.line}`, fontSize: 12, color: C.muted }}>
              <span style={{ flex: 1 }}>{fmtDate(g.date)}</span>
              <ConfirmButton onConfirm={() => removeLog(g.id)} style={{ ...iconBtn, color: C.beet }} armedLabel="Delete?"><Trash2 size={13} /></ConfirmButton>
            </div>))}
        </>}
        {grits.length === 1 && <div style={{ marginTop: 4 }}><ConfirmButton onConfirm={() => removeLog(grits[0].id)} style={{ ...linkBtn, color: C.muted, fontSize: 11.5 }} armedLabel="Tap again to remove it">Remove this entry</ConfirmButton></div>}
      </div>
    </div>);
}

function AreaStock({ data, setData, section, display }) {
  const k = SECTION_KINDS[section.kind];
  const KindIcon = k.icon;
  const mobs = section.mobs || [];
  const [adding, setAdding] = useState(false);
  const [selMobId, setSelMobId] = useState(null);
  const [log, setLog] = useState({ type: "health", what: "", qty: "", date: todayISO() });
  const [openAnimal, setOpenAnimal] = useState(null);
  const [aLog, setALog] = useState({ type: "health", what: "", qty: "", date: todayISO() });
  const [bulkN, setBulkN] = useState("1");
  const [planOpen, setPlanOpen] = useState(false);
  const [clutch, setClutch] = useState({ open: false, n: "2", klass: "", damId: "", sireId: "", born: todayISO() });
  const [cull, setCull] = useState(null); // null | { qty, unit, date }
  const animalPanelRef = useRef(null);
  const choices = speciesFor(section.kind);
  const [f, setF] = useState(() => ({ species: choices[0]?.key || "sheep", klass: choices[0]?.classes[0] || "", count: "", name: "", breed: "" }));

  const patchSection = (p) => setData((d) => ({ ...d, sections: d.sections.map((s) => s.id === section.id ? { ...s, ...p } : s) }));
  const breedOptions = (species) => [...new Set([...(STOCK_BREEDS[species] || []), ...((data.customBreeds || {})[species] || [])])];
  const rememberBreed = (species, val) => { const v = (val || "").trim(); if (!v || breedOptions(species).includes(v)) return;
    setData((d) => ({ ...d, customBreeds: { ...(d.customBreeds || {}), [species]: [...(((d.customBreeds || {})[species]) || []), v] } })); };
  const patchMob = (id, p) => patchSection({ mobs: mobs.map((m) => m.id === id ? { ...m, ...p } : m) });
  const removeMob = (id) => {
    const mob = mobs.find((m) => m.id === id);
    const leftover = (mob?.individuals || []).map((a) => ({ ...a, species: mob.species, klass: a.klass || mob.klass, fromMob: mob.name || SPECIES[mob.species]?.label, fromArea: section.name, status: "removed", archived: todayISO() }));
    setData((d) => ({ ...d, archive: [...(d.archive || []), ...leftover], sections: d.sections.map((s) => s.id !== section.id ? s : { ...s, mobs: (s.mobs || []).filter((m) => m.id !== id) }) }));
    setSelMobId(null); setOpenAnimal(null); };
  const addMob = () => { const sp = SPECIES[f.species]; if (!sp) return; const klass = f.klass || sp.classes[0]; const n = f.count === "" ? 0 : Math.max(0, Number(f.count) || 0); const breed = f.breed.trim();
    const individuals = Array.from({ length: n }, (_, i) => ({ id: uid(), name: `${klass} ${i + 1}`, klass, breed, born: "", notes: "", ferts: [] }));
    const m = { id: uid(), species: f.species, klass, breed, name: f.name.trim(), placed: todayISO(), notes: "", ferts: [], history: [], individuals };
    patchSection({ mobs: [...mobs, m] }); setAdding(false); setF({ species: choices[0]?.key || "sheep", klass: choices[0]?.classes[0] || "", count: "", name: "", breed: "" });
    setSelMobId(m.id); };
  const addIndividuals = (mobId, n) => { const num = Math.max(1, Number(n) || 1); patchSection({ mobs: mobs.map((m) => { if (m.id !== mobId) return m; const list = m.individuals || []; const klass = m.klass;
      const extra = Array.from({ length: num }, (_, i) => ({ id: uid(), name: `${klass} ${list.length + i + 1}`, klass, breed: m.breed || "", born: "", notes: "", ferts: [] }));
      return { ...m, individuals: [...list, ...extra] }; }) }); };
  const applyMobTreatment = (mobId, type, what, reset, date) => { const batch = uid(); const w = (what || "").trim(); const dt = date || todayISO();
    setData((d) => ({ ...d, sections: d.sections.map((s) => s.id !== section.id ? s : { ...s, mobs: (s.mobs || []).map((m) => m.id !== mobId ? m : { ...m, individuals: (m.individuals || []).map((a) => ({ ...a, ferts: [...(a.ferts || []), { id: uid(), date: dt, type, what: w, batch }] })) }) }) }));
    reset && reset(); };
  const removeBatch = (mobId, batch) => setData((d) => ({ ...d, sections: d.sections.map((s) => s.id !== section.id ? s : { ...s, mobs: (s.mobs || []).map((m) => m.id !== mobId ? m : { ...m, individuals: (m.individuals || []).map((a) => ({ ...a, ferts: (a.ferts || []).filter((f) => f.batch !== batch) })) }) }) }));
  const toggleState = (mobId, aId, st) => setData((d) => ({ ...d, sections: d.sections.map((s) => s.id !== section.id ? s : { ...s, mobs: (s.mobs || []).map((m) => m.id !== mobId ? m : { ...m, individuals: (m.individuals || []).map((a) => { if (a.id !== aId) return a; const cur = a.states || []; return { ...a, states: cur.includes(st) ? cur.filter((x) => x !== st) : [...cur, st] }; }) }) }) }));
  const moveMob = (mob, toId) => { setData((d) => ({ ...d, sections: d.sections.map((s) => {
      if (s.id === section.id) return { ...s, mobs: (s.mobs || []).filter((m) => m.id !== mob.id) };
      if (s.id === toId) { const moved = { ...mob, placed: todayISO(), history: [...(mob.history || []), { sectionId: section.id, in: mob.placed, out: todayISO() }] }; return { ...s, mobs: [...(s.mobs || []), moved] }; }
      return s; }) })); setSelMobId(null); setOpenAnimal(null); };
  const pushEntry = (mobId, animalId, type, whatRaw, qtyRaw, reset, date) => { const spec = STOCK_LOG[type] || {};
    const e = { id: uid(), date: date || todayISO(), type, what: (whatRaw || "").trim(), qty: qtyRaw === "" ? null : Number(qtyRaw), unit: spec.unit };
    if (!e.what && e.qty == null) return;
    setData((d) => ({ ...d, sections: d.sections.map((s) => s.id !== section.id ? s : { ...s, mobs: (s.mobs || []).map((m) => {
      if (m.id !== mobId) return m;
      if (animalId) return { ...m, individuals: (m.individuals || []).map((a) => a.id !== animalId ? a : { ...a, ferts: [...(a.ferts || []), e] }) };
      return { ...m, ferts: [...(m.ferts || []), e] }; }) }) }));
    reset && reset(); };
  const performTask = (mob, t) => { const date = todayISO();
    setData((d) => ({ ...d, sections: d.sections.map((s) => s.id !== section.id ? s : { ...s, mobs: (s.mobs || []).map((m) => m.id !== mob.id ? m : { ...m, ferts: [...(m.ferts || []), { id: uid(), date, type: "task", task: t.name, what: t.name }] }) }),
      ...(t.mode === "calendar" ? { stockDone: { ...(d.stockDone || {}), [`${mob.species}|${t.name}|${todayISO().slice(0, 7)}`]: true } } : {}) }));
    setPlanOpen(false); };
  const removeEntry = (mobId, animalId, id) => setData((d) => ({ ...d, sections: d.sections.map((s) => s.id !== section.id ? s : { ...s, mobs: (s.mobs || []).map((m) => {
      if (m.id !== mobId) return m;
      if (animalId) return { ...m, individuals: (m.individuals || []).map((a) => a.id !== animalId ? a : { ...a, ferts: (a.ferts || []).filter((f) => f.id !== id) }) };
      return { ...m, ferts: (m.ferts || []).filter((f) => f.id !== id) }; }) }) }));
  const patchIndividual = (mobId, aId, patch) => setData((d) => ({ ...d, sections: d.sections.map((s) => s.id !== section.id ? s : { ...s, mobs: (s.mobs || []).map((m) => m.id !== mobId ? m : { ...m, individuals: (m.individuals || []).map((a) => a.id !== aId ? a : { ...a, ...patch }) }) }) }));
  const removeIndividual = (mobId, aId) => { setData((d) => ({ ...d, sections: pruneEmptyMobs(d.sections.map((s) => s.id !== section.id ? s : { ...s, mobs: (s.mobs || []).map((m) => m.id !== mobId ? m : { ...m, individuals: (m.individuals || []).filter((a) => a.id !== aId) }) })) })); setOpenAnimal(null); };
  const moveIndividual = (mobId, aId, toMobId) => { let moved = null;
    setData((d) => { const sections = d.sections.map((s) => ({ ...s, mobs: (s.mobs || []).map((m) => {
        if (m.id === mobId) { const a = (m.individuals || []).find((x) => x.id === aId); if (a) moved = a; return { ...m, individuals: (m.individuals || []).filter((x) => x.id !== aId) }; }
        return m; }) }));
      return { ...d, sections: pruneEmptyMobs(sections.map((s) => ({ ...s, mobs: (s.mobs || []).map((m) => m.id === toMobId && moved ? { ...m, individuals: [...(m.individuals || []), moved] } : m) }))) }; });
    setOpenAnimal(null); };
  const archiveIndividual = (mobId, aId, status, meat) => { const mob = mobs.find((m) => m.id === mobId); const a = (mob?.individuals || []).find((x) => x.id === aId); if (!a) return;
    const when = (meat && meat.date) || todayISO();
    const hasMeat = status === "culled" && meat && meat.qty !== "" && meat.qty != null && Number(meat.qty) > 0;
    const rec = { ...a, species: mob.species, klass: a.klass || mob.klass, fromMob: mob.name || SPECIES[mob.species]?.label, fromArea: section.name, status, archived: when, meat: hasMeat ? { qty: Number(meat.qty), unit: meat.unit || "kg" } : undefined };
    const meatEntry = hasMeat ? { id: uid(), date: when, species: mob.species, klass: a.klass || mob.klass, animal: a.name, qty: Number(meat.qty), unit: meat.unit || "kg" } : null;
    setData((d) => ({ ...d, archive: [...(d.archive || []), rec], meatLog: meatEntry ? [...(d.meatLog || []), meatEntry] : (d.meatLog || []), sections: pruneEmptyMobs(d.sections.map((s) => s.id !== section.id ? s : { ...s, mobs: (s.mobs || []).map((m) => m.id !== mobId ? m : { ...m, individuals: (m.individuals || []).filter((x) => x.id !== aId) }) })) }));
    setOpenAnimal(null); };
  const splitToNewMob = (mobId, aId) => { const newId = uid();
    setData((d) => ({ ...d, sections: pruneEmptyMobs(d.sections.map((s) => { if (s.id !== section.id) return s;
      const src = (s.mobs || []).find((m) => m.id === mobId); const a = (src?.individuals || []).find((x) => x.id === aId); if (!a) return s;
      const mobsList = (s.mobs || []).map((m) => m.id !== mobId ? m : { ...m, individuals: (m.individuals || []).filter((x) => x.id !== aId) });
      const nm = { id: newId, species: src.species, klass: a.klass || src.klass, breed: src.breed || a.breed || "", name: "", placed: todayISO(), notes: "", ferts: [], history: [], individuals: [a] };
      return { ...s, mobs: [...mobsList, nm] }; })) }));
    setOpenAnimal(null); setSelMobId(newId); };

  const daysHere = (m) => Math.max(0, daysBetween(m.placed, todayISO()));
  const selMob = mobs.find((m) => m.id === selMobId) || null;
  const sp = selMob ? SPECIES[selMob.species] : null;
  const allowed = selMob ? ((buildStock(data)[selMob.species]?.log) || Object.keys(STOCK_LOG)).filter((t) => !["birth", "death", "sold", "meat"].includes(t)) : [];
  const allowedIndiv = allowed.filter((t) => t !== "eggs");
  const allowedMob = [...allowed.filter((t) => ["health", "drench", "shear"].includes(t)), ...allowed.filter((t) => t === "eggs")];
  const logType = allowedMob.includes(log.type) ? log.type : allowedMob[0];
  const openA = selMob && openAnimal ? (selMob.individuals || []).find((x) => x.id === openAnimal) : null;
  const aType = allowedIndiv.includes(aLog.type) ? aLog.type : allowedIndiv[0];
  const moveTargets = selMob ? data.sections.filter((s) => s.id !== section.id && SECTION_KINDS[s.kind].uses === "stock" && (sp?.areas || []).includes(s.kind)) : [];
  const kin = []; if (selMob) { data.sections.forEach((s) => (s.mobs || []).forEach((mm) => { if (mm.species === selMob.species) (mm.individuals || []).forEach((x) => kin.push({ id: x.id, name: x.name, klass: x.klass, breed: x.breed })); }));
    (data.archive || []).forEach((r) => { if (r.species === selMob.species) kin.push({ id: r.id, name: r.name, klass: r.klass, breed: r.breed, archived: true }); }); }
  const kinBreed = (p) => p && p.id ? kin.find((x) => x.id === p.id)?.breed : null;
  const setParentById = (role, id) => { if (!openA) return; const other = role === "dam" ? openA.sire : openA.dam;
    const match = id ? kin.find((x) => x.id === id) : null; const parent = id ? { id, name: match?.name || "" } : null;
    const patch = { [role]: parent };
    if (!openA.breed) { const b1 = match?.breed, b2 = kinBreed(other); const bs = [b1, b2].filter(Boolean); if (bs.length === 2) patch.breed = bs[0] === bs[1] ? bs[0] : `${bs[0]} × ${bs[1]}`; else if (bs.length === 1) patch.breed = bs[0]; }
    patchIndividual(selMob.id, openA.id, patch); };
  const blendBreed = (b1, b2, fallback) => { const bs = [b1, b2].filter(Boolean); return bs.length === 2 ? (bs[0] === bs[1] ? bs[0] : `${bs[0]} × ${bs[1]}`) : (bs[0] || fallback || ""); };
  const youngLabel = (species) => species === "chicken" ? "chicks" : species === "sheep" ? "lambs" : species === "cattle" ? "calves" : species === "goat" ? "kids" : species === "pig" ? "piglets" : "young";
  const addClutch = (mob) => { const num = Math.max(1, Number(clutch.n) || 1);
    const klass = clutch.klass || (mob.species === "chicken" ? "Chick" : (SPECIES[mob.species]?.classes?.[0] || mob.klass));
    const dam = clutch.damId ? kin.find((x) => x.id === clutch.damId) : null;
    const sire = clutch.sireId ? kin.find((x) => x.id === clutch.sireId) : null;
    const breed = blendBreed(dam?.breed, sire?.breed, mob.breed);
    const born = clutch.born || todayISO();
    patchSection({ mobs: mobs.map((m) => { if (m.id !== mob.id) return m; const list = m.individuals || [];
      const extra = Array.from({ length: num }, (_, i) => { const a = { id: uid(), name: `${klass} ${list.length + i + 1}`, klass, breed, born, notes: "", ferts: [] };
        if (dam) a.dam = { id: dam.id, name: dam.name }; if (sire) a.sire = { id: sire.id, name: sire.name }; return a; });
      return { ...m, individuals: [...list, ...extra] }; }) });
    setClutch((c) => ({ ...c, open: false, n: "2", damId: "", sireId: "" })); };
  const offspring = []; if (openA) { data.sections.forEach((s) => (s.mobs || []).forEach((mm) => (mm.individuals || []).forEach((x) => { if (x.dam?.id === openA.id || x.sire?.id === openA.id) offspring.push(x.name); })));
    (data.archive || []).forEach((r) => { if (r.dam?.id === openA.id || r.sire?.id === openA.id) offspring.push(r.name); }); }
  useEffect(() => { if (openAnimal && animalPanelRef.current) animalPanelRef.current.scrollIntoView({ behavior: "smooth", block: "nearest" }); }, [openAnimal]);

  return (
    <div>
      {k.grazes && <PaddockBreaks data={data} setData={setData} section={section} />}
      {section.kind === "coop" && <CoopCare data={data} setData={setData} section={section} />}
      {section.kind === "coop" && mobs.some((m) => m.species === "chicken") && (
        <div data-coop-eggs style={{ ...card, padding: 12, marginBottom: 14 }}>
          <strong style={{ fontSize: 14, color: C.fernDk }}>🥚 Collect eggs</strong>
          <p style={{ fontSize: 11.5, color: C.muted, margin: "2px 0 6px", lineHeight: 1.5 }}>The same as on the Eggs tab — it all goes in the one egg log.</p>
          <EggCollect data={data} setData={setData} rows={mobs.filter((m) => m.species === "chicken").map((m) => ({ m, area: section.name, sectionId: section.id }))} />
        </div>)}
      <div style={{ display: "flex", gap: 16, flexWrap: "wrap", alignItems: "flex-start" }}>
        {/* LEFT — mobs, expanding inline */}
        <div style={{ flex: "1 1 340px", minWidth: 300 }}>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 8 }}>
            <strong style={{ fontSize: 14, color: C.fernDk }}>Animals here</strong>
            {!adding && <button onClick={() => setAdding(true)} style={btn(k.color)}><Plus size={14} /> Add mob</button>}
          </div>

          {adding && (
            <div style={{ ...card, padding: 12, marginBottom: 10 }}>
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 8 }}>
                <strong style={{ fontSize: 13, color: C.fernDk }}>New mob</strong>
                <button onClick={() => setAdding(false)} style={iconBtn}><X size={16} /></button>
              </div>
              <label style={lblS}>Animal</label>
              <div style={{ display: "flex", flexWrap: "wrap", gap: 6, marginBottom: 8 }}>
                {choices.map((c) => { const on = f.species === c.key; return (
                  <button key={c.key} onClick={() => setF((s) => ({ ...s, species: c.key, klass: c.classes[0] }))}
                    style={{ ...chip, cursor: "pointer", padding: "6px 11px", background: on ? C.fern : "#fff", color: on ? "#fff" : C.ink, border: `1px solid ${on ? C.fern : C.line}` }}>{c.emoji} {c.label}</button>); })}
              </div>
              <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                <div style={{ flex: "1 1 120px" }}><label style={lblS}>Start as</label>
                  <select value={f.klass} onChange={(e) => setF((s) => ({ ...s, klass: e.target.value }))} style={inpS}>
                    {(SPECIES[f.species]?.classes || []).map((c) => <option key={c} value={c}>{c}</option>)}
                  </select></div>
                <div style={{ width: 90 }}><label style={lblS}>How many?</label>
                  <input type="number" min="0" value={f.count} onChange={(e) => setF((s) => ({ ...s, count: e.target.value }))} style={inpS} placeholder="e.g. 12" /></div>
              </div>
              <p style={{ fontSize: 11, color: C.muted, margin: "2px 0 0" }}>Named automatically (e.g. {(f.klass || "Hen")} 1, {(f.klass || "Hen")} 2) — change each animal's class as they grow.</p>
              <label style={lblS}>Breed (optional)</label>
              <BreedSelect species={f.species} value={f.breed} onChange={(v) => setF((s) => ({ ...s, breed: v }))} options={breedOptions} remember={rememberBreed} />
              <label style={lblS}>Mob name / tag (optional)</label>
              <input value={f.name} onChange={(e) => setF((s) => ({ ...s, name: e.target.value }))} style={inpS} placeholder="e.g. The Romneys, Back paddock flock" />
              <button onClick={addMob} style={{ ...btn(C.fern), marginTop: 10, width: "100%", justifyContent: "center" }}><Check size={15} /> Add to {section.name}</button>
            </div>)}

          {mobs.length === 0 && !adding && <p style={{ fontSize: 13, color: C.muted, lineHeight: 1.5 }}>No animals here yet. Add a mob — a group of stock, like the chooks or the ewes.</p>}

          <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
            {mobs.map((m) => { const spm = SPECIES[m.species]; const on = selMob?.id === m.id;
              return (
              <div key={m.id} style={{ border: `1px solid ${on ? hexA(C.fern, .5) : C.line}`, borderRadius: 10, background: on ? hexA(C.fern, .08) : C.panel, overflow: "hidden" }}>
                <button onClick={() => { setOpenAnimal(null); setSelMobId(on ? null : m.id); }}
                  style={{ width: "100%", textAlign: "left", cursor: "pointer", background: "transparent", border: "none", padding: "9px 11px", display: "flex", alignItems: "center", gap: 10 }}>
                  <span style={{ fontSize: 22 }}>{spm?.emoji || "🐾"}</span>
                  <span style={{ flex: 1 }}>
                    <div style={{ fontSize: 13.5, color: C.ink, fontWeight: 600 }}>{m.name || spm?.label || "Mob"} · {mobHead(m)}</div>
                    {(() => { const cc = mobClassCounts(m); return cc.length ? (
                      <div style={{ display: "flex", flexWrap: "wrap", gap: 4, marginTop: 3 }}>
                        {cc.map((x) => <span key={x.klass} style={{ ...chip, fontSize: 10.5, padding: "1px 7px", background: hexA(C.fern, .12), color: C.fernDk, border: "none" }}>{x.n} {x.klass}</span>)}
                        {m.breed && <span style={{ ...chip, fontSize: 10.5, padding: "1px 7px", background: hexA(C.soil, .14), color: C.soil, border: "none" }}>{m.breed}</span>}
                      </div>) : <div style={{ fontSize: 11.5, color: C.muted, marginTop: 2 }}>no animals{m.breed ? ` · ${m.breed}` : ""}</div>; })()}
                  </span>
                  <span style={{ color: C.muted, fontSize: 13 }}>{on ? "▾" : "▸"}</span>
                </button>

                {on && (
                  <div style={{ padding: "0 11px 12px" }}>
                    <div style={{ fontSize: 11.5, color: C.muted, marginBottom: 8 }}>{spm?.label} · here {daysHere(m)} day{daysHere(m) === 1 ? "" : "s"} (since {fmtDate(m.placed)})</div>

                    <label style={lblS}>Mob name / tag</label>
                    <input value={m.name || ""} onChange={(e) => patchMob(m.id, { name: e.target.value })} style={inpS} placeholder="optional" />
                    <label style={lblS}>Breed (default for new animals)</label>
                    <BreedSelect species={m.species} value={m.breed || ""} onChange={(v) => patchMob(m.id, { breed: v })} options={breedOptions} remember={rememberBreed} />

                    <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", margin: "14px 0 6px" }}>
                      <span style={{ fontSize: 12.5, fontWeight: 600, color: C.muted }}>ANIMALS ({(m.individuals || []).length})</span>
                    </div>
                    {(m.individuals || []).length === 0 && <p style={{ fontSize: 11.5, color: C.muted, margin: "0 0 6px" }}>No animals yet — add some below.</p>}
                    <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
                      {(m.individuals || []).map((a) => { const sel2 = openAnimal === a.id; return (
                        <button key={a.id} onClick={() => setOpenAnimal(sel2 ? null : a.id)} style={{ textAlign: "left", cursor: "pointer", background: sel2 ? hexA(C.harvest, .12) : C.panel2, border: `1px solid ${sel2 ? hexA(C.harvest, .6) : C.line}`, borderRadius: 8, padding: "7px 10px", display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
                          <span style={{ fontSize: 13, color: C.ink }}>{a.name}</span>
                          <span style={{ fontSize: 11, color: C.muted }}>{a.klass}</span>
                          {(a.states || []).map((st) => <span key={st} style={{ ...chip, fontSize: 10, padding: "1px 6px", background: hexA(C.harvest, .16), color: C.harvest, border: "none" }}>{st}</span>)}
                          <span style={{ flex: 1 }} />
                          {(a.ferts || []).length > 0 && <span style={{ fontSize: 11, color: C.muted }}>{a.ferts.length} log{a.ferts.length === 1 ? "" : "s"}</span>}
                          <span style={{ color: sel2 ? C.harvest : C.muted, fontSize: 11 }}>{sel2 ? "open →" : "›"}</span>
                        </button>); })}
                    </div>
                    <div style={{ display: "flex", gap: 6, marginTop: 8, flexWrap: "wrap", alignItems: "center" }}>
                      <span style={{ fontSize: 11.5, color: C.muted }}>Add:</span>
                      <input type="number" min="1" value={bulkN} onChange={(e) => setBulkN(e.target.value)} style={{ ...inpS, width: 56 }} />
                      <button onClick={() => addIndividuals(m.id, bulkN)} style={{ ...chip, cursor: "pointer", padding: "5px 12px", background: C.fern, color: "#fff", border: "none" }}><Plus size={11} style={{ verticalAlign: -1 }} /> add</button>
                      <button onClick={() => setClutch((c) => ({ ...c, open: !c.open, klass: c.klass || (m.species === "chicken" ? "Chick" : (SPECIES[m.species]?.classes?.[0] || m.klass)), born: todayISO() }))} style={{ ...chip, cursor: "pointer", padding: "5px 12px", background: clutch.open ? C.fernDk : C.harvest, color: "#fff", border: "none" }}>{m.species === "chicken" ? "🐣" : "👶"} {clutch.open ? "close" : `add ${youngLabel(m.species)} (same parents)`}</button>
                    </div>
                    {clutch.open && (() => {
                      const damOpts = kin.filter((x) => !x.archived && canBeParent(m.species, x.klass, "f"));
                      const sireOpts = kin.filter((x) => !x.archived && canBeParent(m.species, x.klass, "m"));
                      const dam = clutch.damId ? kin.find((x) => x.id === clutch.damId) : null;
                      const sire = clutch.sireId ? kin.find((x) => x.id === clutch.sireId) : null;
                      const preview = blendBreed(dam?.breed, sire?.breed, m.breed);
                      return (
                      <div style={{ marginTop: 8, padding: 11, border: `1px solid ${hexA(C.harvest, .4)}`, borderRadius: 10, background: hexA(C.harvest, .06) }}>
                        <div style={{ fontSize: 12, fontWeight: 600, color: C.fernDk, marginBottom: 6 }}>New {youngLabel(m.species)} — all sharing the same parents</div>
                        <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                          <span style={{ flex: "1 1 90px" }}><label style={lblS}>How many</label><input type="number" min="1" value={clutch.n} onChange={(e) => setClutch((c) => ({ ...c, n: e.target.value }))} style={inpS} /></span>
                          <span style={{ flex: "1 1 110px" }}><label style={lblS}>Class</label>
                            <select value={clutch.klass} onChange={(e) => setClutch((c) => ({ ...c, klass: e.target.value }))} style={inpS}>{(SPECIES[m.species]?.classes || []).map((c) => <option key={c} value={c}>{c}</option>)}</select></span>
                          <span style={{ flex: "1 1 130px" }}><label style={lblS}>Born</label><input type="date" value={clutch.born} onChange={(e) => setClutch((c) => ({ ...c, born: e.target.value }))} style={{ ...inpS, fontSize: 12 }} /></span>
                        </div>
                        <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginTop: 6 }}>
                          <span style={{ flex: "1 1 130px" }}><label style={lblS}>{parentLabel(m.species, "dam")}</label>
                            <select value={clutch.damId} onChange={(e) => setClutch((c) => ({ ...c, damId: e.target.value }))} style={inpS}><option value="">— none —</option>{damOpts.map((x) => <option key={x.id} value={x.id}>{x.name}{x.breed ? ` (${x.breed})` : ""}</option>)}</select></span>
                          <span style={{ flex: "1 1 130px" }}><label style={lblS}>{parentLabel(m.species, "sire")}</label>
                            <select value={clutch.sireId} onChange={(e) => setClutch((c) => ({ ...c, sireId: e.target.value }))} style={inpS}><option value="">— none —</option>{sireOpts.map((x) => <option key={x.id} value={x.id}>{x.name}{x.breed ? ` (${x.breed})` : ""}</option>)}</select></span>
                        </div>
                        <div style={{ fontSize: 11.5, color: C.muted, marginTop: 6 }}>Breed: <strong style={{ color: C.fernDk }}>{preview || "—"}</strong>{dam?.breed && sire?.breed && dam.breed !== sire.breed ? " (blended from both parents)" : ""}</div>
                        <button onClick={() => addClutch(m)} style={{ ...btn(C.harvest), marginTop: 8, width: "100%", justifyContent: "center" }}><Plus size={14} /> Add {Math.max(1, Number(clutch.n) || 1)} {youngLabel(m.species)}</button>
                      </div>); })()}

                    {allowedMob.length > 0 && <>
                    <div style={{ marginTop: 14, fontSize: 12.5, fontWeight: 600, color: C.muted }}>WHOLE-MOB</div>
                    <p style={{ fontSize: 11, color: C.muted, margin: "2px 0 6px", lineHeight: 1.5 }}>Treatments apply to every animal in the mob now (each gets it in their own record). Eggs are logged for the whole mob.</p>
                    {(() => { const rows = [];
                      (m.ferts || []).forEach((fE) => rows.push({ ...fE, kind: "mob" }));
                      const batches = {}; (m.individuals || []).forEach((a) => (a.ferts || []).forEach((fE) => { if (fE.batch) { if (!batches[fE.batch]) batches[fE.batch] = { ...fE, kind: "batch", n: 0 }; batches[fE.batch].n++; } }));
                      Object.values(batches).forEach((b) => rows.push(b)); rows.sort((x, y) => (y.date || "").localeCompare(x.date || ""));
                      return rows.length ? rows.slice(0, 20).map((fE) => (
                        <div key={fE.kind === "batch" ? fE.batch : fE.id} style={{ display: "flex", alignItems: "center", gap: 8, padding: "5px 0", borderBottom: `1px solid ${C.line}` }}>
                          <span style={{ fontSize: 11.5, color: C.muted, minWidth: 78 }}>{fmtDate(fE.date)}</span>
                          <span style={{ flex: 1, fontSize: 13 }}>{STOCK_LOG[fE.type]?.icon} {STOCK_LOG[fE.type]?.label}{fE.what ? ` · ${fE.what}` : ""}{fE.qty != null ? ` — ${fE.qty}${fE.unit ? " " + fE.unit : ""}` : ""}{fE.kind === "batch" ? ` — applied to ${fE.n}` : ""}</span>
                          <ConfirmButton onConfirm={() => fE.kind === "batch" ? removeBatch(m.id, fE.batch) : removeEntry(m.id, null, fE.id)} style={{ ...iconBtn, color: C.beet }} armedLabel={fE.kind === "batch" ? `Delete from all ${fE.n}?` : "Delete?"}><Trash2 size={13} /></ConfirmButton>
                        </div>)) : <p style={{ fontSize: 12.5, color: C.muted, margin: "4px 0" }}>Nothing logged yet — bulk treatments and egg takings.</p>;
                    })()}
                    <div style={{ display: "flex", flexWrap: "wrap", gap: 5, marginTop: 8 }}>
                      {allowedMob.map((kk) => { const v = STOCK_LOG[kk]; if (!v) return null; const onk = logType === kk; return (
                        <button key={kk} onClick={() => setLog((s) => ({ ...s, type: kk }))} style={{ ...chip, cursor: "pointer", padding: "4px 8px", fontSize: 11.5, background: onk ? C.fern : "#fff", color: onk ? "#fff" : C.muted, border: `1px solid ${onk ? C.fern : C.line}` }}>{v.icon} {v.product ? v.label : v.label + " all"}</button>); })}
                    </div>
                    <div style={{ display: "flex", gap: 6, marginTop: 6, flexWrap: "wrap", alignItems: "center" }}>
                      <input type="date" value={log.date} onChange={(e) => setLog((s) => ({ ...s, date: e.target.value }))} style={{ ...inpS, width: "auto", flex: "0 0 auto", fontSize: 12 }} />
                      {STOCK_LOG[logType]?.product
                        ? <input type="number" min="0" step="any" value={log.qty} onChange={(e) => setLog((s) => ({ ...s, qty: e.target.value }))} onKeyDown={(e) => e.key === "Enter" && pushEntry(m.id, null, logType, "", log.qty, () => setLog((s) => ({ ...s, what: "", qty: "" })), log.date)} placeholder={STOCK_LOG[logType]?.unit || "#"} style={{ flex: "1 1 80px", ...inpS }} />
                        : <input value={log.what} onChange={(e) => setLog((s) => ({ ...s, what: e.target.value }))} onKeyDown={(e) => e.key === "Enter" && (m.individuals || []).length && applyMobTreatment(m.id, logType, log.what, () => setLog((s) => ({ ...s, what: "", qty: "" })), log.date)} placeholder={logType === "drench" ? "product (optional)" : "details (optional)"} style={{ flex: "1 1 80px", ...inpS }} />}
                      <button onClick={() => STOCK_LOG[logType]?.product ? pushEntry(m.id, null, logType, "", log.qty, () => setLog((s) => ({ ...s, what: "", qty: "" })), log.date) : (m.individuals || []).length && applyMobTreatment(m.id, logType, log.what, () => setLog((s) => ({ ...s, what: "", qty: "" })), log.date)} style={btn(C.fern)}><Plus size={14} /></button>
                    </div>
                    {!STOCK_LOG[logType]?.product && (m.individuals || []).length === 0 && <p style={{ fontSize: 11, color: C.muted, marginTop: 5 }}>Add animals first — treatments apply to the mob's animals.</p>}

                    {(() => { const tasks = (buildStock(data)[m.species]?.tasks) || []; if (!tasks.length) return null;
                      return (<div style={{ marginTop: 10 }}>
                        <button onClick={() => setPlanOpen((v) => !v)} style={{ ...btnOutline(C.fern), width: "100%", justifyContent: "center" }}><Check size={14} /> {planOpen ? "Hide planned jobs" : "Perform planned job"}</button>
                        {planOpen && <div style={{ marginTop: 8, display: "flex", flexDirection: "column", gap: 6 }}>
                          {tasks.map((t) => { const st = t.mode === "interval" ? intervalStatus(m, t) : null;
                            const status = t.mode === "interval"
                              ? (st?.never ? "never done" : st?.due ? (st.overdue > 0 ? `overdue ${st.overdue}d` : "due now") : `in ${st.dueIn}d`)
                              : ((t.months || []).includes(new Date().getMonth() + 1) ? "in season" : "scheduled");
                            const isDue = t.mode === "interval" ? (st?.due || st?.never) : (t.months || []).includes(new Date().getMonth() + 1);
                            const lastISO = t.mode === "interval" ? st?.last : null;
                            return (
                            <div key={t.name} style={{ display: "flex", alignItems: "center", gap: 8, padding: "6px 8px", border: `1px solid ${C.line}`, borderRadius: 8, background: C.panel2 }}>
                              <span style={{ flex: 1, minWidth: 0 }}>
                                <span style={{ fontSize: 12.5, fontWeight: 600, color: C.ink }}>{t.name}</span>
                                <span style={{ fontSize: 11, color: isDue ? C.harvest : C.muted, marginLeft: 6 }}>{status}</span>
                                {lastISO && <div style={{ fontSize: 10.5, color: C.muted }}>last {fmtDate(lastISO)}</div>}
                              </span>
                              <button onClick={() => performTask(m, t)} style={{ ...chip, cursor: "pointer", padding: "5px 11px", background: C.fern, color: "#fff", border: "none", flexShrink: 0 }}><Check size={11} style={{ verticalAlign: -1 }} /> Done today</button>
                            </div>); })}
                          <p style={{ fontSize: 10.5, color: C.muted, margin: 0, lineHeight: 1.5 }}>Logs the job against this mob with today's date. Interval jobs reset their countdown; the matching reminder in “Do now” clears.</p>
                        </div>}
                      </div>); })()}
                    </>}

                    <label style={lblS}>Move whole mob to</label>
                    {moveTargets.length ? (
                      <select value="" onChange={(e) => e.target.value && moveMob(m, e.target.value)} style={inpS}>
                        <option value="">— choose an area —</option>
                        {moveTargets.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
                      </select>
                    ) : <p style={{ fontSize: 12, color: C.muted, margin: "2px 0 0" }}>No other {section.kind === "coop" ? "coops" : "paddocks"} yet.</p>}

                    <label style={lblS}>Mob notes</label>
                    <textarea value={m.notes || ""} onChange={(e) => patchMob(m.id, { notes: e.target.value })}
                      style={{ width: "100%", minHeight: 40, resize: "vertical", boxSizing: "border-box", border: `1px solid ${C.line}`, borderRadius: 8, padding: 8, fontFamily: "inherit", fontSize: 13, color: C.ink, background: C.panel2 }} />

                    <div style={{ marginTop: 10 }}>
                      <ConfirmButton onConfirm={() => removeMob(m.id)} style={{ ...btnOutline(C.beet), width: "100%", justifyContent: "center" }} armedLabel={(m.individuals || []).length ? `Remove mob — ${m.individuals.length} animal${m.individuals.length === 1 ? "" : "s"} will be archived?` : "Remove this mob?"}><Trash2 size={14} /> Remove mob</ConfirmButton>
                      {(m.individuals || []).length > 0 && <p style={{ fontSize: 11, color: C.muted, margin: "5px 0 0", lineHeight: 1.4 }}>This mob still has {m.individuals.length} animal{m.individuals.length === 1 ? "" : "s"} in it. Move them to another mob first if you want to keep using them — otherwise they'll be archived (not lost) when the mob is removed.</p>}
                    </div>
                  </div>)}
              </div>); })}
          </div>

          <label style={{ fontSize: 12, color: C.muted, display: "block", margin: "16px 0 4px" }}>{section.kind === "coop" ? "Coop / run notes — feed, water, cleaning…" : "Paddock notes — pasture, water, shelter, hazards…"}</label>
          <textarea value={section.notes || ""} onChange={(e) => patchSection({ notes: e.target.value })}
            style={{ width: "100%", minHeight: 60, resize: "vertical", boxSizing: "border-box", border: `1px solid ${C.line}`, borderRadius: 8, padding: 8, fontFamily: "inherit", fontSize: 13, color: C.ink, background: C.panel2 }} />
        </div>

        {/* RIGHT — selected individual animal */}
        <div style={{ flex: "1 1 300px", minWidth: 280 }}>
          {openA ? (
            <div ref={animalPanelRef} style={{ ...card, position: "sticky", top: 12 }}>
              <div style={{ display: "flex", gap: 6, alignItems: "center", marginBottom: 8 }}>
                <input value={openA.name} onChange={(e) => patchIndividual(selMob.id, openA.id, { name: e.target.value })} style={{ ...inpS, fontFamily: display, fontSize: 16, fontWeight: 600, flex: 1 }} />
                <button onClick={() => setOpenAnimal(null)} style={iconBtn}><X size={16} /></button>
              </div>
              {selMob.species === "chicken" && (() => { const mine = (selMob.ferts || []).filter((f) => f.type === "eggs" && f.byHen && Number(f.byHen[openA.id]) > 0);
                const tot = mine.reduce((n, f) => n + Number(f.byHen[openA.id]), 0); const recent = mine.filter((f) => daysBetween(f.date, todayISO()) <= 30).reduce((n, f) => n + Number(f.byHen[openA.id]), 0);
                return <div data-hen-eggs style={{ fontSize: 12, color: tot ? C.fernDk : C.muted, margin: "-2px 0 8px" }}>🥚 {tot ? <><strong>{tot}</strong> egg{tot === 1 ? "" : "s"} credited to {openA.name} · {recent} in the last 30 days</> : "No eggs credited to this hen yet — when you log eggs, tap “Assign to hens”."}</div>; })()}
              <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
                <div style={{ flex: "1 1 110px" }}><label style={lblS}>Class</label>
                  <select value={openA.klass || ""} onChange={(e) => patchIndividual(selMob.id, openA.id, { klass: e.target.value })} style={inpS}>
                    {(sp?.classes || [openA.klass]).map((c) => <option key={c} value={c}>{c}</option>)}
                  </select></div>
                <div style={{ flex: "1 1 110px" }}><label style={lblS}>Born</label>
                  <input type="date" value={openA.born || ""} onChange={(e) => patchIndividual(selMob.id, openA.id, { born: e.target.value })} style={inpS} /></div>
              </div>
              <label style={lblS}>Breed</label>
              <BreedSelect species={selMob.species} value={openA.breed || ""} onChange={(v) => patchIndividual(selMob.id, openA.id, { breed: v })} options={breedOptions} remember={rememberBreed} />

              {(() => { const ensure = (opts, p) => p && p.id && !opts.some((o) => o.id === p.id) ? [{ id: p.id, name: p.name, archived: true }, ...opts] : opts;
                const damOpts = ensure(kin.filter((x) => x.id !== openA.id && canBeParent(selMob.species, x.klass, "f")), openA.dam);
                const sireOpts = ensure(kin.filter((x) => x.id !== openA.id && canBeParent(selMob.species, x.klass, "m")), openA.sire);
                return (
                <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
                  <div style={{ flex: "1 1 120px" }}><label style={lblS}>{parentLabel(selMob.species, "dam")}</label>
                    <select value={openA.dam?.id || ""} onChange={(e) => setParentById("dam", e.target.value)} style={inpS}>
                      <option value="">— none —</option>
                      {damOpts.map((x) => <option key={x.id} value={x.id}>{x.name}{x.archived ? " · past" : ""}</option>)}
                    </select></div>
                  <div style={{ flex: "1 1 120px" }}><label style={lblS}>{parentLabel(selMob.species, "sire")}</label>
                    <select value={openA.sire?.id || ""} onChange={(e) => setParentById("sire", e.target.value)} style={inpS}>
                      <option value="">— none —</option>
                      {sireOpts.map((x) => <option key={x.id} value={x.id}>{x.name}{x.archived ? " · past" : ""}</option>)}
                    </select></div>
                </div>); })()}
              {offspring.length > 0 && <div style={{ fontSize: 11.5, color: C.muted, marginTop: 4 }}><strong style={{ color: C.fern }}>Offspring:</strong> {offspring.join(", ")}</div>}
              <label style={lblS}>Notes</label>
              <input value={openA.notes || ""} onChange={(e) => patchIndividual(selMob.id, openA.id, { notes: e.target.value })} style={inpS} placeholder="markings, temperament, history…" />

              <label style={lblS}>State</label>
              <div style={{ display: "flex", flexWrap: "wrap", gap: 5 }}>
                {[...new Set([...(STOCK_STATES[selMob.species] || []), ...(openA.states || [])])].map((st) => { const onst = (openA.states || []).includes(st); return (
                  <button key={st} onClick={() => toggleState(selMob.id, openA.id, st)} style={{ ...chip, cursor: "pointer", padding: "3px 9px", fontSize: 11, background: onst ? C.harvest : "#fff", color: onst ? "#fff" : C.muted, border: `1px solid ${onst ? C.harvest : C.line}` }}>{st}</button>); })}
                <input placeholder="+ add" onKeyDown={(e) => { if (e.key === "Enter" && e.target.value.trim()) { toggleState(selMob.id, openA.id, e.target.value.trim()); e.target.value = ""; } }} style={{ ...inpS, width: 90, padding: "3px 8px", fontSize: 11.5 }} />
              </div>

              {(() => { const moveMobs = data.sections.flatMap((s) => (s.mobs || []).filter((mm) => mm.species === selMob.species && mm.id !== selMob.id).map((mm) => ({ mm, area: s.name })));
                return (<>
                  <label style={lblS}>Move to mob</label>
                  <select value="" onChange={(e) => { const v = e.target.value; if (v === "__new__") splitToNewMob(selMob.id, openA.id); else if (v) moveIndividual(selMob.id, openA.id, v); }} style={inpS}>
                    <option value="">— choose —</option>
                    <option value="__new__">➕ New mob (split out, here)</option>
                    {moveMobs.map(({ mm, area }) => <option key={mm.id} value={mm.id}>{mm.name || SPECIES[mm.species]?.label} · {area}</option>)}
                  </select>
                </>); })()}

              <div style={{ fontSize: 12, fontWeight: 600, color: C.muted, margin: "12px 0 5px" }}>{openA.name}'s journal</div>
              {(openA.ferts || []).length === 0 && <p style={{ fontSize: 12, color: C.muted, margin: "2px 0" }}>Nothing logged yet.</p>}
              {[...(openA.ferts || [])].reverse().map((fE) => (
                <div key={fE.id} style={{ display: "flex", alignItems: "center", gap: 8, padding: "4px 0", borderBottom: `1px solid ${C.line}` }}>
                  <span style={{ fontSize: 11, color: C.muted, minWidth: 74 }}>{fmtDate(fE.date)}</span>
                  <span style={{ flex: 1, fontSize: 12.5 }}>{STOCK_LOG[fE.type]?.icon} {STOCK_LOG[fE.type]?.product ? STOCK_LOG[fE.type].label : fE.what}{fE.qty != null ? ` — ${fE.qty}${fE.unit ? " " + fE.unit : ""}` : ""}{fE.batch ? " · mob" : ""}</span>
                  {!fE.batch && <ConfirmButton onConfirm={() => removeEntry(selMob.id, openA.id, fE.id)} style={{ ...iconBtn, color: C.beet }} armedLabel="Delete?"><Trash2 size={12} /></ConfirmButton>}
                </div>))}
              <div style={{ display: "flex", flexWrap: "wrap", gap: 5, marginTop: 7 }}>
                {allowedIndiv.map((kk) => { const v = STOCK_LOG[kk]; if (!v) return null; const onk = aType === kk; return (
                  <button key={kk} onClick={() => setALog((s) => ({ ...s, type: kk }))} style={{ ...chip, cursor: "pointer", padding: "3px 8px", fontSize: 11, background: onk ? C.fern : C.panel2, color: onk ? "#fff" : C.muted, border: `1px solid ${onk ? C.fern : C.line}` }}>{v.icon} {v.label}</button>); })}
              </div>
              <div style={{ display: "flex", gap: 6, marginTop: 6, flexWrap: "wrap", alignItems: "center" }}>
                <input type="date" value={aLog.date} onChange={(e) => setALog((s) => ({ ...s, date: e.target.value }))} style={{ ...inpS, width: "auto", flex: "0 0 auto", fontSize: 12 }} />
                {!STOCK_LOG[aType]?.product && <input value={aLog.what} onChange={(e) => setALog((s) => ({ ...s, what: e.target.value }))} onKeyDown={(e) => e.key === "Enter" && pushEntry(selMob.id, openA.id, aType, aLog.what, aLog.qty, () => setALog((s) => ({ ...s, what: "", qty: "" })), aLog.date)} placeholder={aType === "weight" ? "condition / note" : aType === "drench" ? "product" : "details"} style={{ flex: "1 1 80px", ...inpS }} />}
                {STOCK_LOG[aType]?.unit && <input type="number" min="0" step="any" value={aLog.qty} onChange={(e) => setALog((s) => ({ ...s, qty: e.target.value }))} placeholder={STOCK_LOG[aType]?.unit || "#"} style={{ flex: STOCK_LOG[aType]?.product ? "1 1 80px" : "0 0 56px", ...inpS }} />}
                <button onClick={() => pushEntry(selMob.id, openA.id, aType, aLog.what, aLog.qty, () => setALog((s) => ({ ...s, what: "", qty: "" })), aLog.date)} style={btn(C.fern)}><Plus size={14} /></button>
              </div>

              <div style={{ marginTop: 12, display: "flex", gap: 8, flexWrap: "wrap" }}>
                <ConfirmButton onConfirm={() => archiveIndividual(selMob.id, openA.id, "sold")} style={{ ...btnOutline(C.soil), flex: "1 1 90px", justifyContent: "center", padding: "7px 10px", fontSize: 12.5 }} armedLabel="Archive as sold?"><span style={{ fontSize: 13 }}>🏷️</span> Sold</ConfirmButton>
                <ConfirmButton onConfirm={() => archiveIndividual(selMob.id, openA.id, "died")} style={{ ...btnOutline(C.beet), flex: "1 1 90px", justifyContent: "center", padding: "7px 10px", fontSize: 12.5 }} armedLabel="Archive as died?"><X size={13} /> Died</ConfirmButton>
                <button onClick={() => setCull(cull ? null : { qty: "", unit: STOCK_LOG.meat?.unit || "kg", date: todayISO() })} style={{ ...btnOutline(C.harvest), flex: "1 1 90px", justifyContent: "center", padding: "7px 10px", fontSize: 12.5, ...(cull ? { background: hexA(C.harvest, .12) } : {}) }}><span style={{ fontSize: 13 }}>🥩</span> Cull for meat</button>
              </div>
              {cull && <div style={{ marginTop: 8, padding: 10, borderRadius: 9, background: hexA(C.harvest, .08), border: `1px solid ${hexA(C.harvest, .4)}` }}>
                <div style={{ fontSize: 12.5, color: C.fernDk, fontWeight: 600, marginBottom: 6 }}>Cull {openA.name} — record the meat (optional)</div>
                <div style={{ display: "flex", gap: 6, flexWrap: "wrap", alignItems: "center" }}>
                  <input type="number" min="0" step="any" value={cull.qty} onChange={(e) => setCull((s) => ({ ...s, qty: e.target.value }))} placeholder="weight" style={{ ...inpS, flex: "1 1 80px" }} />
                  <select value={cull.unit} onChange={(e) => setCull((s) => ({ ...s, unit: e.target.value }))} style={{ ...inpS, flex: "0 0 auto", width: "auto" }}>{["kg", "g", "lb"].map((u) => <option key={u} value={u}>{u}</option>)}</select>
                  <input type="date" value={cull.date} onChange={(e) => setCull((s) => ({ ...s, date: e.target.value }))} style={{ ...inpS, flex: "1 1 120px", fontSize: 12 }} />
                </div>
                <div style={{ display: "flex", gap: 6, marginTop: 8 }}>
                  <button onClick={() => { archiveIndividual(selMob.id, openA.id, "culled", cull); setCull(null); }} style={{ ...btn(C.harvest), flex: 1, justifyContent: "center" }}><Check size={14} /> Confirm cull</button>
                  <button onClick={() => setCull(null)} style={btnOutline(C.muted)}><X size={13} /></button>
                </div>
                <p style={{ fontSize: 11, color: C.muted, margin: "6px 0 0", lineHeight: 1.5 }}>This archives {openA.name} as culled and records the meat in the harvest log &amp; report. Leave the weight blank to cull without recording any.</p>
              </div>}
              <p style={{ fontSize: 11, color: C.muted, marginTop: 6, lineHeight: 1.5 }}>Archiving keeps {openA.name}'s history in the report and drops them from the count. <ConfirmButton onConfirm={() => removeIndividual(selMob.id, openA.id)} style={{ ...linkBtn, color: C.beet }} armedLabel="Delete permanently?">delete permanently</ConfirmButton> (mistakes only).</p>
            </div>
          ) : (
            <div style={{ ...card, color: C.muted, fontSize: 13, lineHeight: 1.5 }}>{selMob ? "Tap an animal in the list to see and edit its details, journal and state here." : "Tap a mob on the left to open it, then tap an animal to see its details here."}</div>
          )}
        </div>
      </div>
    </div>
  );
}
const lblS = { fontSize: 11.5, color: C.muted, display: "block", margin: "0 0 3px" };
const inpS = { width: "100%", boxSizing: "border-box", border: `1px solid ${C.line}`, borderRadius: 7, padding: "6px 8px", fontSize: 13, color: C.ink, background: C.panel2, fontFamily: "inherit" };

function BedGrid({ data, setData, section, bed, setNav, sel, setSel, viewDate, setViewDate, display, month }) {
  const lib = useLib();
  const isPhone = useIsPhone();
  const [selMode, setSelMode] = useState(false);
  const [selSet, setSelSet] = useState(() => new Set());
  const [picker, setPicker] = useState(null); // null | "plant" | "plannext"
  const [editSqId, setEditSqId] = useState(null); // planting id whose squares are being edited
  const [splitSqId, setSplitSqId] = useState(null); // planting id being split; selected squares peel off into their own planting
  const [palQ, setPalQ] = useState("");
  const [hover, setHover] = useState(null);
  const greenhouse = section.kind === "greenhouse";
  const now = new Date();
  const V = isoOf(viewDate);
  const gridRef = useRef(null);
  const paintRef = useRef(null);

  const patchBed = (p) => setData((d) => ({ ...d, sections: d.sections.map((s) => s.id !== section.id ? s : { ...s, beds: s.beds.map((b) => b.id === bed.id ? { ...b, ...p } : b) }) }));
  const sectionReal = realOf(section.w, section.h, data.dimM);
  const bedReal = realOf(bed.w, bed.h, sectionReal);
  const mapWPresets = isPhone ? MAP_W_PHONE : MAP_W;
  const mapW = mapWPresets[bed.mapSize || section.mapSize || data.mapSize] || mapWPresets.medium;
  const byStage = data.colourBy === "stage";

  // fine grid + plantings (migrate-on-open if a bed somehow still lacks them)
  const grid = bed.grid ? { gw: bed.grid.w, gh: bed.grid.h, sq: bed.sq || 0.25, metres: true } : bedFineGrid(bed, bedReal);
  const plantings = bed.plantings || cellsToPlantings(bed, grid);
  useEffect(() => { if (!bed.plantings) { const g = bedFineGrid(bed, bedReal); patchBed({ plantings: cellsToPlantings(bed, g), grid: { w: g.gw, h: g.gh }, sq: g.sq }); } }, [bed.id]);

  const commit = (next) => patchBed({ plantings: next });
  const setSquareSize = (newSq) => { if (newSq === (bed.sq || 0.25) || !bedReal) return;
    const ng = bedFineGrid({ ...bed, sq: newSq }, bedReal);
    const og = bed.grid || { w: grid.gw, h: grid.gh };
    patchBed({ plantings: regridBed({ ...bed, plantings }, og, ng.gw, ng.gh), grid: { w: ng.gw, h: ng.gh }, sq: newSq });
    setSel(null); setSelMode(false); };
  const owners = squareOwners(plantings, grid, viewDate);
  const keyOf = (x, y) => y * grid.gw + x;
  const xyOf = (k) => ({ x: k % grid.gw, y: Math.floor(k / grid.gw) });

  // --- selection painting (tap to toggle, drag to paint) ---
  const squareAt = (cx, cy) => { const el = gridRef.current; if (!el) return null; const r = el.getBoundingClientRect();
    const x = Math.floor((cx - r.left) / r.width * grid.gw), y = Math.floor((cy - r.top) / r.height * grid.gh);
    if (x < 0 || y < 0 || x >= grid.gw || y >= grid.gh) return null; return { x, y }; };
  const applyPaint = (k, mode) => setSelSet((s) => { const n = new Set(s); mode === "add" ? n.add(k) : n.delete(k); return n; });
  const onDown = (e) => { if (!selMode) return; const sq = squareAt(e.clientX, e.clientY); if (!sq) return; e.preventDefault();
    const k = keyOf(sq.x, sq.y); const mode = selSet.has(k) ? "remove" : "add"; paintRef.current = mode; applyPaint(k, mode); gridRef.current.setPointerCapture?.(e.pointerId); };
  const onMove = (e) => { if (!selMode || !paintRef.current) return; const sq = squareAt(e.clientX, e.clientY); if (sq) applyPaint(keyOf(sq.x, sq.y), paintRef.current); };
  const onUp = () => { paintRef.current = null; };
  const clearSel = () => setSelSet(new Set());
  const selCells = () => [...selSet].map(xyOf);

  // --- actions on the selection ---
  const plantThese = (crop) => { const cells = selCells(); if (!cells.length) return;
    const covers = [];
    const next = plantings.map((p) => ({ ...p, cells: p.cells.map((c) => {
      if (selSet.has(keyOf(c.x, c.y)) && !c.removed) { covers.push({ pid: p.id, x: c.x, y: c.y }); return { ...c, removed: V }; }
      return c; }) }));
    const np = { id: uid(), plant: crop.name, fam: crop.fam, variety: null, planted: V, sown: null, ferts: [], notes: "", planned: V > todayISO(), covers, cells: cells.map((c) => ({ x: c.x, y: c.y, removed: null })) };
    commit([...next, np]); clearSel(); setPicker(null); setSelMode(false); setSel({ kind: "cell", sectionId: section.id, bedId: bed.id, id: np.id }); };
  const clearThese = () => { const next = plantings.map((p) => ({ ...p, cells: p.cells.map((c) => (selSet.has(keyOf(c.x, c.y)) && !c.removed && (!p.planted || dayStr(p.planted) <= dayStr(viewDate))) ? { ...c, removed: V } : c) }));
    commit(next); clearSel(); };
  const planNextThese = (crop) => { const cells = selCells(); if (!cells.length) return;
    const firstK = selSet.values().next().value; const firstOwner = owners[firstK]; const meta = firstOwner && lib.vegByName(firstOwner.plant);
    const planted = (meta?.d && firstOwner?.planted) ? addDays(firstOwner.planted, meta.d) : addDays(todayISO(), 30);
    const np = { id: uid(), plant: crop.name, fam: crop.fam, variety: null, planted, sown: null, ferts: [], notes: "", planned: true, prevId: firstOwner?.id || null, cells: cells.map((c) => ({ x: c.x, y: c.y, removed: null })) };
    commit([...plantings, np]); clearSel(); setPicker(null); setSelMode(false); setSel({ kind: "cell", sectionId: section.id, bedId: bed.id, id: np.id }); };
  const choose = (crop) => { if (picker === "plannext") planNextThese(crop); else plantThese(crop); };
  const openSquare = (x, y) => { const p = owners[keyOf(x, y)];
    if (!p) { setSel(null); return; }
    setSel(selPlanting && selPlanting.id === p.id ? null : { kind: "cell", sectionId: section.id, bedId: bed.id, id: p.id }); };

  // --- planting patch / remove / plan-next ---
  const patchPlanting = (id, patch) => commit(plantings.map((p) => { if (p.id !== id) return p;
    if (Object.prototype.hasOwnProperty.call(patch, "removed")) return { ...p, ...patch, cells: p.cells.map((c) => ({ ...c, removed: patch.removed })) };
    return { ...p, ...patch }; }));
  const removePlanting = (id) => {
    const B = plantings.find((p) => p.id === id);
    let next = plantings.filter((p) => p.id !== id);
    if (B && B.covers && B.covers.length) {
      next = next.map((p) => { const cov = B.covers.filter((cv) => cv.pid === p.id); if (!cov.length) return p;
        return { ...p, cells: p.cells.map((c) => { const cv = cov.find((cv) => cv.x === c.x && cv.y === c.y); const at = cv ? (cv.at || B.planted) : null; return (cv && c.removed === at) ? { ...c, removed: null } : c; }) }; });
    }
    commit(next); setSel(null); };

  // --- edit a planting's squares (extend / shrink; new squares inherit its settings) ---
  const startEditSquares = (p) => { const live = new Set((p.cells || []).filter((c) => !c.removed).map((c) => keyOf(c.x, c.y)));
    setEditSqId(p.id); setSelMode(true); setPicker(null); setSel(null); setSelSet(live); };
  const cancelEditSquares = () => { setEditSqId(null); setSelMode(false); clearSel(); setPicker(null); };
  const applyEditSquares = () => { const me = plantings.find((p) => p.id === editSqId); if (!me) { cancelEditSquares(); return; }
    const target = selSet;
    const liveKeys = new Set((me.cells || []).filter((c) => !c.removed).map((c) => keyOf(c.x, c.y)));
    const addedKeys = [...target].filter((k) => !liveKeys.has(k));
    const removedXY = [...liveKeys].filter((k) => !target.has(k)).map(xyOf);
    let covers = [...(me.covers || [])];
    // take over newly-added squares owned by another active planting (record so deletion can restore)
    let next = plantings.map((p) => { if (p.id === editSqId) return p; let changed = false;
      const cells = p.cells.map((c) => { const k = keyOf(c.x, c.y); if (addedKeys.includes(k) && !c.removed) { changed = true; covers.push({ pid: p.id, x: c.x, y: c.y, at: V }); return { ...c, removed: V }; } return c; });
      return changed ? { ...p, cells } : p; });
    // squares removed from this planting: hand back any crop it had covered there
    if (covers.length && removedXY.length) {
      const back = covers.filter((cv) => removedXY.some((r) => r.x === cv.x && r.y === cv.y));
      if (back.length) { next = next.map((p) => { const cov = back.filter((cv) => cv.pid === p.id); if (!cov.length) return p;
          return { ...p, cells: p.cells.map((c) => { const cv = cov.find((cv) => cv.x === c.x && cv.y === c.y); const at = cv ? (cv.at || me.planted) : null; return (cv && c.removed === at) ? { ...c, removed: null } : c; }) }; });
        covers = covers.filter((cv) => !removedXY.some((r) => r.x === cv.x && r.y === cv.y)); }
    }
    const keptRemoved = (me.cells || []).filter((c) => c.removed && !target.has(keyOf(c.x, c.y)));
    const active = [...target].map((k) => { const { x, y } = xyOf(k); return { x, y, removed: null }; });
    next = next.map((p) => p.id === editSqId ? { ...p, cells: [...active, ...keptRemoved], covers } : p);
    commit(next); setEditSqId(null); setSelMode(false); clearSel(); setPicker(null);
    setSel({ kind: "cell", sectionId: section.id, bedId: bed.id, id: editSqId }); };

  // --- split some of a planting's squares into their own independent planting (e.g. to give them a different variety) ---
  const startSplit = (p) => { setSplitSqId(p.id); setSelMode(true); setPicker(null); setSel(null); setSelSet(new Set()); };
  const cancelSplit = () => { setSplitSqId(null); setSelMode(false); clearSel(); setPicker(null); };
  const applySplit = () => { const me = plantings.find((p) => p.id === splitSqId); if (!me) { cancelSplit(); return; }
    const liveCells = (me.cells || []).filter((c) => !c.removed);
    const takenXY = liveCells.filter((c) => selSet.has(keyOf(c.x, c.y)));
    if (!takenXY.length || takenXY.length === liveCells.length) { cancelSplit(); return; } // nothing picked, or picked the whole thing — not a split
    const takenSet = new Set(takenXY.map((c) => keyOf(c.x, c.y)));
    const remainingCells = (me.cells || []).filter((c) => !takenSet.has(keyOf(c.x, c.y)));
    const movedCells = takenXY.map((c) => ({ x: c.x, y: c.y, removed: null }));
    const myCovers = me.covers || [];
    const newP = { id: uid(), plant: me.plant, fam: me.fam, variety: me.variety, planted: me.planted, sown: me.sown, ferts: [], notes: "", cells: movedCells, covers: myCovers.filter((cv) => takenSet.has(keyOf(cv.x, cv.y))) };
    const updatedMe = { ...me, cells: remainingCells, covers: myCovers.filter((cv) => !takenSet.has(keyOf(cv.x, cv.y))) };
    commit([...plantings.filter((p) => p.id !== me.id), updatedMe, newP]);
    setSplitSqId(null); setSelMode(false); clearSel(); setPicker(null);
    setSel({ kind: "cell", sectionId: section.id, bedId: bed.id, id: newP.id }); };
  const nextGroupAfter = (famKey) => { const g = famKey ? FAMILIES[famKey]?.group : null; return (!g || g === "flexible") ? "legume" : ROTATION_SEQUENCE[(ROTATION_SEQUENCE.indexOf(g) + 1) % ROTATION_SEQUENCE.length]; };
  const planFor = (p) => { const g = nextGroupAfter(p.fam); const meta = lib.vegByName(p.plant);
    const hm = (meta?.d && p.planted) ? (new Date(addDays(p.planted, meta.d)).getMonth() + 1) : month;
    let picks = lib.veg.filter((v) => FAMILIES[v.fam]?.group === g && (v.sow || []).includes(hm)); if (!picks.length) picks = lib.veg.filter((v) => FAMILIES[v.fam]?.group === g);
    const succ = plantings.find((x) => x.prevId === p.id);
    return { group: g, picks: picks.slice(0, 8), all: lib.veg,
      onChoose: (crop) => { const harvest = (meta?.d && p.planted) ? addDays(p.planted, meta.d) : todayISO();
        const np = { id: uid(), plant: crop.name, fam: crop.fam, variety: null, planted: harvest, sown: null, ferts: [], notes: "", planned: harvest > todayISO(), prevId: p.id, cells: p.cells.map((c) => ({ x: c.x, y: c.y, removed: null })) };
        commit([...plantings, np]); setSel({ kind: "cell", sectionId: section.id, bedId: bed.id, id: p.id }); },
      successor: succ ? { id: succ.id, plant: succ.plant, planted: succ.planted } : null,
      setSuccessorDate: (date) => succ && commit(plantings.map((x) => x.id === succ.id ? { ...x, planted: date } : x)),
      removeSuccessor: () => succ && commit(plantings.filter((x) => x.id !== succ.id)) };
  };

  const suggestGroup = nextGroupAfter(bedFamily(bed, viewDate));
  const selPlanting = sel?.kind === "cell" && sel.bedId === bed.id ? plantings.find((p) => p.id === sel.id) : null;
  const markers = plantings.flatMap((p) => { const a = []; if (p.planted) a.push({ day: dayKey(new Date(p.planted)), color: dayStr(p.planted) > dayStr(now) ? C.harvest : C.fern });
    const rem = plantingRemoved(p); if (rem) a.push({ day: dayKey(new Date(rem)), color: C.muted }); return a; });
  const liveList = plantings.filter((p) => { const k = `${p.plant}`; return (!p.planted || dayStr(p.planted) <= dayStr(viewDate)) && (p.cells || []).some((c) => !c.removed || dayStr(c.removed) >= dayStr(viewDate)); });
  const liveHere = [...new Set(liveList.map((p) => p.plant))];
  const liveSquares = (p) => (p.cells || []).filter((c) => (!p.planted || dayStr(p.planted) <= dayStr(viewDate)) && (!c.removed || dayStr(c.removed) >= dayStr(viewDate))).length;

  return (
    <div>
      <button onClick={() => { setNav({ level: "section", sectionId: section.id, bedId: null }); setSel(null); }} style={{ ...btnOutline(C.fern), marginBottom: 12 }}><ChevronLeft size={15} /> {section.name}</button>
      <DateSlider data={data} viewDate={viewDate} setViewDate={setViewDate} markers={markers} />
      {dayKey(viewDate) !== dayKey(now) && (
        <div style={{ background: hexA(C.harvest, .12), border: `1px solid ${hexA(C.harvest, .45)}`, borderRadius: 8, padding: "7px 11px", marginBottom: 10, fontSize: 12.5, color: C.ink, display: "flex", alignItems: "center", gap: 6 }}>
          <Clock size={14} color={C.harvest} /> Working in the bed as of <strong>{fmtDate(V)}</strong> — anything you plant or clear is recorded on that date.
        </div>)}

      <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 10, flexWrap: "wrap" }}>
        <input value={bed.name} onChange={(e) => patchBed({ name: e.target.value })}
          style={{ fontFamily: display, fontSize: 20, fontWeight: 600, border: "none", borderBottom: `1px solid ${C.line}`, background: "transparent", color: C.fernDk, outline: "none", flex: "1 1 140px" }} />
        {greenhouse && <span style={{ ...chip, background: hexA(C.sage, .25), color: C.fernDk, border: "none" }}>Greenhouse — start tender crops ~4–6 wks early</span>}
      </div>

      <div style={{ display: "flex", gap: 16, flexWrap: "wrap" }}>
        <div style={{ flex: "1 1 320px", minWidth: 280, maxWidth: mapW }}>
          {/* on-screen size + colour-by */}
          <div style={{ display: "flex", alignItems: "center", gap: 6, flexWrap: "wrap", marginBottom: 8 }}>
            <span style={{ fontSize: 12, color: C.muted }}>On-screen size:</span>
            {[["compact", "S"], ["medium", "M"], ["large", "L"], ["xlarge", "XL"]].map(([v, lab]) => { const cur = (bed.mapSize || section.mapSize || data.mapSize || "medium") === v; return (
              <button key={v} onClick={() => patchBed({ mapSize: v })} title={v} style={{ ...chip, cursor: "pointer", padding: "4px 10px", background: cur ? C.fern : C.panel2, color: cur ? "#fff" : C.muted, border: `1px solid ${cur ? C.fern : C.line}` }}>{lab}</button>); })}
            {bed.mapSize && <button onClick={() => patchBed({ mapSize: null })} style={linkBtn}>match area</button>}
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 6, flexWrap: "wrap", marginBottom: 8 }}>
            <span style={{ fontSize: 12, color: C.muted }}>Colour by:</span>
            {[["crop", "Crop"], ["stage", "Growth stage"]].map(([v, lab]) => { const cur = (data.colourBy || "crop") === v; return (
              <button key={v} onClick={() => setData((d) => ({ ...d, colourBy: v }))} style={{ ...chip, cursor: "pointer", padding: "4px 10px", background: cur ? C.fern : C.panel2, color: cur ? "#fff" : C.muted, border: `1px solid ${cur ? C.fern : C.line}` }}>{lab}</button>); })}
          </div>
          {byStage && <div style={{ display: "flex", flexWrap: "wrap", gap: 8, marginBottom: 8 }}>
            {["seed", "seedling", "growing", "ready"].map((k) => <span key={k} style={{ display: "inline-flex", alignItems: "center", gap: 4, fontSize: 11, color: C.muted }}><span style={{ width: 11, height: 11, borderRadius: 3, background: STAGE[k].color }} />{STAGE[k].label}</span>)}
          </div>}

          {/* select toggle + action bar */}
          <div style={{ marginBottom: 8 }}>
            {!selMode ? (
              <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
                <button onClick={() => { setSelMode(true); setSel(null); }} style={btn(C.fern)}><Grid3x3 size={14} /> Select squares</button>
                {selPlanting && <button onClick={() => startEditSquares(selPlanting)} style={btnOutline(C.fern)}><Grid3x3 size={14} /> Edit {selPlanting.plant} squares</button>}
                {selPlanting && liveSquares(selPlanting) > 1 && <button onClick={() => startSplit(selPlanting)} style={btnOutline(C.soil)}><Scissors size={14} /> Split off a square</button>}
              </div>
            ) : (
              <div style={{ ...card, padding: 10, background: C.panel2 }}>
                {splitSqId ? (() => { const me = plantings.find((p) => p.id === splitSqId); const n = (me?.cells || []).filter((c) => !c.removed).length; return (
                  <div>
                    <div style={{ fontSize: 12.5, color: C.fernDk, fontWeight: 600, marginBottom: 6 }}>Splitting off <span style={{ color: C.fern }}>{me?.plant}</span> — tap the square{n === 1 ? "" : "s"} you want to give their own variety (not all {n}).</div>
                    <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
                      <button onClick={applySplit} disabled={!selSet.size || selSet.size === n} style={{ ...btn(C.soil), opacity: (selSet.size && selSet.size !== n) ? 1 : .4 }}><Scissors size={14} /> Split off {selSet.size || ""}</button>
                      <button onClick={cancelSplit} style={btnOutline(C.muted)}><X size={13} /> Cancel</button>
                    </div>
                    <p style={{ fontSize: 11, color: C.muted, margin: "6px 0 0", lineHeight: 1.5 }}>The squares you pick become a brand new planting of the same crop — same date, but its own variety and notes from here on. The rest stay as they are.</p>
                  </div>); })() : editSqId ? (() => { const me = plantings.find((p) => p.id === editSqId); return (
                  <div>
                    <div style={{ fontSize: 12.5, color: C.fernDk, fontWeight: 600, marginBottom: 6 }}>Editing squares for <span style={{ color: C.fern }}>{me?.plant}</span> — {selSet.size} square{selSet.size === 1 ? "" : "s"}. Tap to add or remove.</div>
                    <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
                      <button onClick={applyEditSquares} disabled={!selSet.size} style={{ ...btn(C.fern), opacity: selSet.size ? 1 : .4 }}><Check size={14} /> Apply</button>
                      <button onClick={cancelEditSquares} style={btnOutline(C.muted)}><X size={13} /> Cancel</button>
                    </div>
                    <p style={{ fontSize: 11, color: C.muted, margin: "6px 0 0", lineHeight: 1.5 }}>Added squares inherit {me?.plant}'s variety, planting date and notes. Removed squares are freed up.</p>
                  </div>); })() : (<>
                <div style={{ fontSize: 12.5, color: C.fernDk, fontWeight: 600, marginBottom: 6 }}>{selSet.size ? `${selSet.size} square${selSet.size === 1 ? "" : "s"} selected` : "Tap squares, or drag to paint an area"}</div>
                {picker ? (
                  <div>
                    <div style={{ fontSize: 11.5, color: C.muted, marginBottom: 6 }}>{picker === "plannext" ? "Choose the crop to follow here:" : "Choose a crop for the selected squares:"} <button onClick={() => setPicker(null)} style={linkBtn}>back</button></div>
                    <span style={{ display: "flex", alignItems: "center", gap: 6, border: `1px solid ${C.line}`, borderRadius: 7, padding: "0 8px", background: "#fff", marginBottom: 8 }}>
                      <Search size={13} color={C.muted} />
                      <input value={palQ} onChange={(e) => setPalQ(e.target.value)} placeholder="Search crops…" style={{ border: "none", background: "transparent", outline: "none", padding: "6px 0", fontSize: 12.5, color: C.ink, fontFamily: "inherit", width: "100%" }} />
                      {palQ && <button onClick={() => setPalQ("")} style={iconBtn}><X size={13} /></button>}
                    </span>
                    <div onMouseLeave={() => setHover(null)} style={{ display: "flex", flexWrap: "wrap", gap: 6, maxHeight: 150, overflowY: "auto" }}>
                      {plantsForSection(lib, section.kind).filter((p) => nameMatches(p.name, palQ)).map((p) => { const sug = FAMILIES[p.fam]?.group === suggestGroup;
                        return (<button key={p.name} onClick={() => choose(p)} onMouseEnter={() => setHover(p)}
                          style={{ ...chip, cursor: "pointer", background: sug ? hexA(C.fern, .12) : "#fff", color: C.ink, border: `${sug ? 2 : 1}px solid ${sug ? C.fern : hexA(p.color, .6)}`, fontWeight: sug ? 600 : 500 }}>
                          {sug && <Sprout size={10} color={C.fern} style={{ marginRight: 3, verticalAlign: -1 }} />}{p.name}</button>); })}
                    </div>
                    {hover && <PlantQuickLook plant={hover} reason={FAMILIES[hover.fam]?.group === suggestGroup ? `Rotation pick: this bed last grew ${FAMILIES[bedFamily(bed, viewDate)]?.label || "nothing"}, so ${GROUP_LABEL[suggestGroup].toLowerCase()} come next.` : null} month={month} />}
                  </div>
                ) : (
                  <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
                    <button onClick={() => { if (selSet.size) setPicker("plant"); }} disabled={!selSet.size} style={{ ...btn(C.fern), opacity: selSet.size ? 1 : .4 }}><Sprout size={14} /> Plant these</button>
                    <button onClick={clearThese} disabled={!selSet.size} style={{ ...btn(C.harvest), opacity: selSet.size ? 1 : .4 }}><Check size={14} /> Clear these</button>
                    <button onClick={() => { if (selSet.size) setPicker("plannext"); }} disabled={!selSet.size} style={{ ...btnOutline(C.fern), opacity: selSet.size ? 1 : .4 }}><RefreshCw size={13} /> Plan next here</button>
                    {selSet.size > 0 && <button onClick={clearSel} style={btnOutline(C.muted)}>Deselect</button>}
                    <button onClick={() => { setSelMode(false); clearSel(); setPicker(null); }} style={btnOutline(C.muted)}><X size={13} /> Done</button>
                  </div>)}
                </>)}
              </div>)}
          </div>

          {/* companion clash among what's growing here */}
          {(() => { const here = liveHere; const pairs = [];
            for (let i = 0; i < here.length; i++) for (let j = i + 1; j < here.length; j++) if (badNeighbours(here[i], here[j])) pairs.push(`${here[i]} + ${here[j]}`);
            if (!pairs.length) return null;
            return (<div style={{ display: "flex", gap: 8, alignItems: "flex-start", background: hexA(C.beet, .1), border: `1px solid ${hexA(C.beet, .4)}`, borderRadius: 8, padding: "8px 10px", marginBottom: 10 }}>
              <AlertTriangle size={15} color={C.beet} style={{ flexShrink: 0, marginTop: 1 }} />
              <span style={{ fontSize: 12, color: C.ink, lineHeight: 1.45 }}>Companion clash here: <strong>{pairs.join("; ")}</strong> — they tend not to thrive side by side.</span>
            </div>); })()}

          {/* the fine grid — capped height so a long, narrow bed scrolls inside this box rather than stretching the whole page.
              Not capped while actively painting a selection: that drag disables scrolling (so it doesn't fight the paint
              gesture), which would otherwise trap you unable to reach squares below the fold mid-drag. */}
          <div style={{ maxHeight: selMode ? "none" : "60vh", overflow: selMode ? "visible" : "auto", borderRadius: 10 }}>
          <div ref={gridRef} onPointerDown={onDown} onPointerMove={onMove} onPointerUp={onUp} onPointerCancel={onUp}
            style={{ position: "relative", display: "grid", gridTemplateColumns: `repeat(${grid.gw},1fr)`, gridTemplateRows: `repeat(${grid.gh},1fr)`, gap: grid.gw > 18 ? 1 : 2, background: C.soil, padding: 5, borderRadius: 10, aspectRatio: `${grid.gw} / ${grid.gh}`, touchAction: selMode ? "none" : "auto", userSelect: "none" }}>
            {Array.from({ length: grid.gw * grid.gh }).map((_, i) => {
              const x = i % grid.gw, y = Math.floor(i / grid.gw); const k = keyOf(x, y); const p = owners[k]; const isSel = selSet.has(k);
              const stage = p && byStage ? cropStage(p, lib.vegByName(p.plant), viewDate) : null;
              const col = p ? (stage ? STAGE[stage].color : lib.color(p.plant, p.fam)) : null;
              const planned = p && dayStr(p.planted) > dayStr(now);
              const isSelPlant = !selMode && selPlanting && p && p.id === selPlanting.id;
              const dim = !selMode && selPlanting && !isSelPlant;
              return (
                <div key={i} onClick={selMode ? undefined : () => openSquare(x, y)} title={p ? `${p.plant}${stage ? " · " + STAGE[stage].label : ""}` : ""}
                  style={{ background: p ? hexA(col, planned ? .5 : .9) : hexA("#FBFAF4", .14), borderRadius: 2, cursor: "pointer", opacity: dim ? .28 : 1, transition: "opacity .15s",
                    border: planned ? `1px dashed ${C.harvest}` : "none",
                    boxShadow: isSel ? `inset 0 0 0 2px #fff, 0 0 0 1px ${C.fernDk}` : isSelPlant ? `inset 0 0 0 2px #fff, 0 0 0 2px ${C.fernDk}` : "none" }} />);
            })}
            {/* crop name labels, centred on each planting's visible area */}
            {!selMode && (() => {
              const own = {}; Object.entries(owners).forEach(([k, p]) => { (own[p.id] = own[p.id] || []).push(Number(k)); });
              return Object.entries(own).map(([id, ks]) => { const p = plantings.find((pp) => pp.id === id); if (!p) return null;
                const xs = ks.map((k) => k % grid.gw), ys = ks.map((k) => Math.floor(k / grid.gw));
                const cx = (xs.reduce((a, b) => a + b, 0) / xs.length + 0.5) / grid.gw * 100;
                const cy = (ys.reduce((a, b) => a + b, 0) / ys.length + 0.5) / grid.gh * 100;
                const dim = selPlanting && selPlanting.id !== id;
                return <span key={id} style={{ position: "absolute", left: `${cx}%`, top: `${cy}%`, transform: "translate(-50%,-50%)", pointerEvents: "none", fontSize: 9.5, fontWeight: 600, lineHeight: 1.1, color: "#fff", background: hexA(C.fernDk, .74), borderRadius: 5, padding: "1px 5px", whiteSpace: "nowrap", maxWidth: "92%", overflow: "hidden", textOverflow: "ellipsis", textShadow: "0 1px 2px rgba(0,0,0,.5)", opacity: dim ? .25 : 1, boxShadow: selPlanting && selPlanting.id === id ? "0 0 0 1.5px #fff" : "none" }}>{p.plant}</span>;
              });
            })()}
          </div>
          </div>
          <p style={{ fontSize: 12, color: C.muted, marginTop: 8 }}>
            {selMode ? "Tap squares or drag to paint a selection, then choose an action above." : `Each square ≈ ${grid.sq} m. Tap a planting to open it, or “Select squares” to plant/clear an area.`}
            {!grid.metres && <> <span style={{ color: C.beet }}>Set this bed's size in the area's Edit layout for true {grid.sq} m squares.</span></>}
          </p>

          {/* what's growing here now */}
          {liveList.length > 0 && <div style={{ marginTop: 10, display: "flex", flexDirection: "column", gap: 2 }}>
            <div style={{ fontSize: 11, color: C.muted, marginBottom: 2 }}>Growing here — tap one to highlight its squares:</div>
            {liveList.map((p) => { const n = liveSquares(p); const m2 = (n * grid.sq * grid.sq).toFixed(2); const planned = dayStr(p.planted) > dayStr(now); const on = selPlanting?.id === p.id;
              return (<button key={p.id} onClick={() => setSel(on ? null : { kind: "cell", sectionId: section.id, bedId: bed.id, id: p.id })}
                style={{ background: on ? hexA(C.fern, .14) : "transparent", border: on ? `1px solid ${hexA(C.fern, .5)}` : "1px solid transparent", borderRadius: 7, textAlign: "left", cursor: "pointer", fontSize: 12, color: C.ink, display: "flex", alignItems: "center", gap: 7, padding: "4px 6px" }}>
                <span style={{ width: 11, height: 11, borderRadius: 3, background: lib.color(p.plant, p.fam), flexShrink: 0 }} />
                <strong>{p.plant}</strong>{p.variety ? ` (${p.variety})` : ""}
                <span style={{ color: C.muted }}>· {n} sq ≈ {m2} m²{planned ? ` · planned ${fmtDate(p.planted)}` : ""}</span>
              </button>); })}
          </div>}

          <textarea value={bed.notes} placeholder="Bed notes — soil, sun, what did well…" onChange={(e) => patchBed({ notes: e.target.value })}
            style={{ width: "100%", marginTop: 10, minHeight: 48, resize: "vertical", boxSizing: "border-box", border: `1px solid ${C.line}`, borderRadius: 8, padding: 8, fontFamily: "inherit", fontSize: 13, color: C.ink, background: C.panel2 }} />
        </div>

        {selPlanting && <DetailPanel item={selPlanting} kind="veg" data={data} shade={dirLabel((((data.place || DEFAULT_PLACE).hemisphere === "south" ? (data.north ?? 0) : (data.north ?? 0) + 180)) + 180)} patch={(p) => patchPlanting(selPlanting.id, p)} remove={() => removePlanting(selPlanting.id)} close={() => setSel(null)} display={display} extra={greenhouse} planContext={planFor(selPlanting)} />}
      </div>
    </div>
  );
}



// ===================== detail panel ==============================
function DetailPanel({ item, kind, patch, remove, close, display, extra, marker, planContext, secReal, shade, data, moveTargets, onMove }) {
  const lib = useLib();
  const [nrOpen, setNrOpen] = useState(false);
  const [showAll, setShowAll] = useState(false);
  const [showSwap, setShowSwap] = useState(false);
  const meta = kind === "veg" ? lib.vegByName(item.plant) : kind === "tree" ? lib.fruitByName(item.plant) : (lib.berryByName(item.plant) || lib.fruitByName(item.plant));
  const fam = item.fam ? FAMILIES[item.fam] : null;
  const [logType, setLogType] = useState("feed"); // feed | harvest | note
  const [newFert, setNewFert] = useState("");
  const [qty, setQty] = useState("");
  const [unit, setUnit] = useState("kg");
  const isPlanned = item.planted && dayStr(item.planted) > dayStr(new Date());

  const varieties = meta?.varieties || [];
  const selVar = varieties.find((v) => v.name === item.variety);
  const monthMode = kind === "veg" && meta?.hmode === "months";
  const effD = (kind === "veg" && !monthMode) ? (selVar?.d || meta?.d) : null;
  const effHmon = monthMode ? ((selVar?.hmon?.length ? selVar.hmon : meta?.hmon) || []) : null;
  const effHmonLabel = (kind !== "veg" && selVar?.hmon?.length) ? selVar.hmon.map((m) => MONTHS[m - 1]).join("–") : null;
  const curMonth = new Date().getMonth() + 1;

  const harvest = (() => {
    if (monthMode && effHmon.length) return `Pick ${effHmon.map((m) => MONTHS[m - 1]).join(", ")}${effHmon.includes(curMonth) ? " — in season now" : ""}`;
    if (kind === "veg" && effD && item.planted) return `~${fmtDate(addDays(item.planted, effD))} (≈${effD} days${selVar ? `, ${selVar.name}` : ""})`;
    if (effHmonLabel) return `${effHmonLabel}${selVar ? ` (${selVar.name})` : ""}`;
    if (meta?.harvest) return meta.harvest;
    return "—";
  })();
  const feed = kind === "veg" ? (fam ? FEED_BY_GROUP[fam.group] : "") : (meta?.feed || "");
  const prune = kind !== "veg" ? (meta?.prune || "") : "";

  const addFert = () => {
    const text = newFert.trim();
    if (logType === "harvest") { if (qty === "" && !text) return; patch({ ferts: [...(item.ferts || []), { id: uid(), date: todayISO(), type: "harvest", qty: qty === "" ? null : Number(qty), unit, what: text }] }); }
    else if (logType === "note") { if (!text) return; patch({ ferts: [...(item.ferts || []), { id: uid(), date: todayISO(), type: "note", what: text }] }); }
    else { if (!text) return; patch({ ferts: [...(item.ferts || []), { id: uid(), date: todayISO(), type: "feed", what: text }] }); }
    setNewFert(""); setQty("");
  };
  const removeFert = (id) => patch({ ferts: (item.ferts || []).filter((f) => f.id !== id) });
  const stats = data ? cropHarvestStats(data, item.plant) : null;
  const myHarv = (item.ferts || []).filter((f) => f.type === "harvest");
  const harvTotals = {}; myHarv.forEach((h) => { if (h.qty != null) { const u = h.unit || "picks"; harvTotals[u] = Math.round(((harvTotals[u] || 0) + h.qty) * 100) / 100; } });
  const harvLabel = Object.entries(harvTotals).map(([u, q]) => `${q} ${u}`).join(", ");
  const SOWN_UNITS = ["seeds", "seedlings", "plants", "punnets", "bulbs", "cloves", "tubers", "sets", "bags", "runners", "g", "kg"];

  return (
    <div style={{ flex: "1 1 280px", minWidth: 260, ...card }}>
      <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
        {kind === "veg" ? <span style={{ width: 11, height: 11, borderRadius: 3, background: lib.color(item.plant, item.fam) }} /> : <TreeDeciduous size={16} color={C.soil} />}
        <strong style={{ fontFamily: display, fontSize: 17, flex: 1 }}>{item.plant}</strong>
        {isPlanned && <span style={{ ...chip, fontSize: 10.5, padding: "2px 7px", background: hexA(C.harvest, .18), color: C.harvest, border: "none" }}>planned</span>}
        <button onClick={close} style={iconBtn}><X size={16} /></button>
      </div>
      {fam && <div style={{ fontSize: 12, color: C.muted, marginTop: 2 }}>{fam.label}</div>}
      {meta?.group && <div style={{ fontSize: 12, color: C.muted, marginTop: 2 }}>{meta.group}</div>}

      {kind === "veg" && planContext && (
        <div style={{ marginTop: 6 }}>
          <button onClick={() => setShowSwap(!showSwap)} style={linkBtn}>{showSwap ? "cancel" : "change crop in this cell →"}</button>
          {showSwap && (
            <div style={{ display: "flex", flexWrap: "wrap", gap: 6, marginTop: 6, maxHeight: 140, overflowY: "auto", border: `1px solid ${C.line}`, borderRadius: 8, padding: 8, background: C.panel2 }}>
              {planContext.all.map((p) => (
                <button key={p.name} onClick={() => { patch({ plant: p.name, fam: p.fam }); setShowSwap(false); }}
                  style={{ ...chip, cursor: "pointer", background: p.name === item.plant ? p.color : "#fff", color: p.name === item.plant ? "#fff" : C.ink, border: `1px solid ${hexA(p.color, .6)}` }}>{p.name}</button>))}
            </div>)}
        </div>)}

      {/* planted date */}
      <Field icon={CalendarDays} label="Planted">
        <input type="date" value={item.planted || ""} onChange={(e) => patch({ planted: e.target.value })}
          style={{ border: `1px solid ${C.line}`, borderRadius: 6, padding: "4px 7px", fontSize: 13, color: C.ink, background: C.panel2, fontFamily: "inherit" }} />
      </Field>

      <Field icon={Apple} label="Est. harvest"><span style={{ fontSize: 13, color: C.ink }}>{harvest}</span></Field>
      {(() => { const h = harvestHoldOn(item, new Date()); if (isPlanned || item.noHarvest || !item.planted) return null;
        return (<div data-detail-hold style={{ margin: "4px 0 0 0", fontSize: 12.5, color: C.ink, display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
          {h ? <span style={{ color: C.harvest }}>⏳ Not ready until <strong>{fmtDate(h.until)}</strong>{h.reason ? ` — ${h.reason}` : ""}</span> : null}
          <button data-detail-hold-btn onClick={() => setNrOpen(true)} style={{ ...linkBtn, color: C.harvest, fontSize: 12.5 }}>{h ? "Change" : "Not ready yet…"}</button>
        </div>); })()}
      {nrOpen && <NotReadySheet display="serif" title={item.plant} where="" current={harvestHoldOn(item, new Date())} onClose={() => setNrOpen(false)}
        onSave={(iso, why) => { patch({ harvestHold: { until: iso, set: todayISO(), reason: why }, ferts: [...(item.ferts || []), holdNote(`Not ready yet — ${why || "no reason given"} (checking again ${fmtDate(iso)})`)] }); setNrOpen(false); }}
        onClear={() => { patch({ harvestHold: undefined, ferts: [...(item.ferts || []), holdNote("Ready after all — hold cleared")] }); setNrOpen(false); }}
        onStop={() => { patch({ harvestHold: undefined, noHarvest: true, ferts: [...(item.ferts || []), holdNote("Harvest reminders turned off")] }); setNrOpen(false); }} />}
      <label style={{ display: "flex", alignItems: "center", gap: 8, marginTop: 8, cursor: "pointer", fontSize: 12.5, color: C.ink }}>
        <input type="checkbox" checked={!item.noHarvest} onChange={(e) => patch({ noHarvest: e.target.checked ? undefined : true })} style={{ accentColor: C.fern, width: 16, height: 16, flexShrink: 0 }} />
        <span>Remind me about harvests<div style={{ fontSize: 11, color: C.muted }}>Turn off for things you pick year-round (perennial herbs, silverbeet…).</div></span>
      </label>

      {kind === "veg" && (
        <Field icon={Sprout} label="Planted in">
          <span style={{ display: "flex", gap: 5, flexWrap: "wrap", alignItems: "center", flex: 1 }}>
            <input type="number" min="0" step="any" value={item.sown?.qty ?? ""} placeholder="qty"
              onChange={(e) => patch({ sown: { ...(item.sown || {}), qty: e.target.value === "" ? null : Number(e.target.value) } })}
              style={{ width: 58, border: `1px solid ${C.line}`, borderRadius: 6, padding: "4px 7px", fontSize: 13, color: C.ink, background: C.panel2, fontFamily: "inherit" }} />
            <select value={item.sown?.unit || "plants"} onChange={(e) => patch({ sown: { ...(item.sown || {}), unit: e.target.value } })}
              style={{ border: `1px solid ${C.line}`, borderRadius: 6, padding: "4px 6px", fontSize: 13, color: C.ink, background: C.panel2, fontFamily: "inherit" }}>
              {SOWN_UNITS.map((u) => <option key={u} value={u}>{u}</option>)}
            </select>
            <input value={item.sown?.what || ""} placeholder="e.g. seed potatoes" onChange={(e) => patch({ sown: { ...(item.sown || {}), what: e.target.value } })}
              style={{ flex: "1 1 80px", minWidth: 70, border: `1px solid ${C.line}`, borderRadius: 6, padding: "4px 7px", fontSize: 13, color: C.ink, background: C.panel2, fontFamily: "inherit" }} />
          </span>
        </Field>)}

      {kind === "veg" && (item.sown?.qty != null || myHarv.length > 0) && (
        <div style={{ fontSize: 12, color: C.muted, margin: "8px 0 0", background: hexA(C.sage, .12), borderRadius: 7, padding: "7px 9px", lineHeight: 1.5 }}>
          {item.sown?.qty != null && <div>🌱 In: <strong style={{ color: C.ink }}>{item.sown.qty} {item.sown.unit || ""}{item.sown.what ? ` ${item.sown.what}` : ""}</strong></div>}
          {myHarv.length > 0 && <div>🧺 Out: <strong style={{ color: C.harvest }}>{harvLabel || `${myHarv.length} picks`}</strong> over {myHarv.length} pick{myHarv.length === 1 ? "" : "s"}</div>}
        </div>)}

      <Field icon={Sprout} label="Variety">
        <span style={{ display: "flex", gap: 6, flexWrap: "wrap", flex: 1 }}>
          {varieties.length > 0 && (
            <select value={varieties.some((v) => v.name === item.variety) ? item.variety : ""} onChange={(e) => patch({ variety: e.target.value || undefined })}
              style={{ border: `1px solid ${C.line}`, borderRadius: 6, padding: "4px 7px", fontSize: 13, color: C.ink, background: C.panel2, fontFamily: "inherit", maxWidth: 150 }}>
              <option value="">— choose —</option>
              {varieties.map((v) => <option key={v.name} value={v.name}>{v.name}{varietyTiming(v) ? ` (${varietyTiming(v)})` : ""}</option>)}
            </select>)}
          <input value={item.variety || ""} onChange={(e) => patch({ variety: e.target.value || undefined })} placeholder={varieties.length ? "or type…" : "variety (optional)"}
            style={{ flex: "1 1 90px", minWidth: 80, border: `1px solid ${C.line}`, borderRadius: 6, padding: "5px 8px", fontSize: 13, color: C.ink, background: C.panel2, fontFamily: "inherit" }} />
        </span>
      </Field>
      {selVar?.note && <div style={{ fontSize: 11.5, color: C.muted, lineHeight: 1.45, marginTop: 2, paddingLeft: 23 }}>{selVar.note}</div>}

      {prune && <Field icon={Scissors} label="Pruning"><span style={{ fontSize: 13, color: C.ink, lineHeight: 1.4 }}>{prune}</span></Field>}
      {feed && <Field icon={Droplets} label="Feeding"><span style={{ fontSize: 13, color: C.ink, lineHeight: 1.4 }}>{feed}</span></Field>}
      {meta?.note && <p style={{ fontSize: 12.5, color: C.muted, lineHeight: 1.45, margin: "8px 0 0", background: hexA(C.sage, .12), padding: "7px 9px", borderRadius: 7 }}><Info size={12} /> {meta.note}{extra ? " Under glass you can run this several weeks ahead of the open ground." : ""}</p>}
      {shade && (marker || TALL_VEG.has(item.plant)) && (
        <p style={{ fontSize: 11.5, color: C.muted, lineHeight: 1.45, margin: "6px 0 0", display: "flex", gap: 6, alignItems: "flex-start" }}>
          <Sun size={13} color={C.harvest} style={{ flexShrink: 0, marginTop: 1 }} />
          {marker ? `Tall — its shadow falls to the ${shade}. Keep sun-loving plants clear of that side.` : `Grows tall — put it on the ${shade} edge of the bed so it won't shade shorter crops.`}
        </p>)}
      {kind === "veg" && companionInfo(item.plant) && (companionInfo(item.plant).good.length > 0 || companionInfo(item.plant).avoid.length > 0) && (
        <div style={{ fontSize: 11.5, lineHeight: 1.5, marginTop: 6 }}>
          {companionInfo(item.plant).good.length > 0 && <div><Leaf size={11} color={C.fern} style={{ verticalAlign: -1 }} /> <strong style={{ color: C.fern }}>Good with:</strong> <span style={{ color: C.ink }}>{companionInfo(item.plant).good.map(tokenWord).join(", ")}</span></div>}
          {companionInfo(item.plant).avoid.length > 0 && <div><AlertTriangle size={11} color={C.beet} style={{ verticalAlign: -1 }} /> <strong style={{ color: C.beet }}>Keep away from:</strong> <span style={{ color: C.ink }}>{companionInfo(item.plant).avoid.map(tokenWord).join(", ")}</span></div>}
        </div>)}

      {planContext && !item.removed && planContext.successor && (
        <div style={{ marginTop: 12, background: hexA(C.fern, .08), borderRadius: 8, padding: "10px 11px" }}>
          <div style={{ fontSize: 11.5, color: C.muted, fontWeight: 600 }}>NEXT CROP QUEUED</div>
          <div style={{ fontSize: 12.5, color: C.ink, lineHeight: 1.45, margin: "3px 0 7px" }}><strong style={{ color: C.fern }}>{planContext.successor.plant}</strong> — planted once this crop comes out. This crop stays put until you clear it.</div>
          <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
            <span style={{ fontSize: 12, color: C.muted }}>Planned date</span>
            <input type="date" value={planContext.successor.planted || ""} onChange={(e) => planContext.setSuccessorDate(e.target.value)} style={{ border: `1px solid ${C.line}`, borderRadius: 6, padding: "4px 7px", fontSize: 13, color: C.ink, background: C.panel2, fontFamily: "inherit" }} />
            <button onClick={planContext.removeSuccessor} style={linkBtn}>remove plan</button>
          </div>
        </div>)}

      {planContext && !item.removed && !planContext.successor && (
        <div style={{ marginTop: 12, background: hexA(C.fern, .08), borderRadius: 8, padding: "10px 11px" }}>
          <div style={{ fontSize: 11.5, color: C.muted, fontWeight: 600 }}>PLAN WHAT'S NEXT — from the harvest date</div>
          <div style={{ fontSize: 12.5, color: C.ink, lineHeight: 1.45, margin: "3px 0 7px" }}>Rotation suggests <strong style={{ color: C.fern }}>{GROUP_LABEL[planContext.group]}</strong> in this cell next. Pick a suggestion — or choose anything (this won't clear the current crop):</div>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
            {planContext.picks.map((p) => (
              <button key={p.name} onClick={() => planContext.onChoose(p)} style={{ ...chip, cursor: "pointer", background: "#fff", border: `1px solid ${hexA(p.color, .6)}`, color: C.ink }}>+ {p.name}</button>))}
            {planContext.picks.length === 0 && <span style={{ fontSize: 12, color: C.muted }}>Nothing from that group sows near the harvest month.</span>}
          </div>
          <button onClick={() => setShowAll(!showAll)} style={{ ...linkBtn, marginTop: 8 }}>{showAll ? "hide full list" : "choose any crop instead →"}</button>
          {showAll && (
            <div style={{ display: "flex", flexWrap: "wrap", gap: 6, marginTop: 6, maxHeight: 150, overflowY: "auto", borderTop: `1px solid ${C.line}`, paddingTop: 8 }}>
              {planContext.all.map((p) => (
                <button key={p.name} onClick={() => planContext.onChoose(p)} style={{ ...chip, cursor: "pointer", background: "#fff", border: `1px solid ${hexA(p.color, .5)}`, color: C.ink }}>+ {p.name}</button>))}
            </div>)}
        </div>)}

      {planContext && item.removed && planContext.successor && (
        <div style={{ marginTop: 12, background: hexA(C.harvest, .1), border: `1px solid ${hexA(C.harvest, .35)}`, borderRadius: 8, padding: "10px 11px" }}>
          <div style={{ fontSize: 12.5, color: C.ink, lineHeight: 1.45 }}>Bed's free now — <strong style={{ color: C.fern }}>{planContext.successor.plant}</strong> is queued next. When do you want it in?</div>
          <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap", marginTop: 7 }}>
            <input type="date" value={planContext.successor.planted || ""} onChange={(e) => planContext.setSuccessorDate(e.target.value)} style={{ border: `1px solid ${C.line}`, borderRadius: 6, padding: "4px 7px", fontSize: 13, color: C.ink, background: C.panel2, fontFamily: "inherit" }} />
            <button onClick={() => planContext.setSuccessorDate(item.removed)} style={btn(C.fern)}>Plant on the clear date</button>
          </div>
        </div>)}

      {/* scheduled tasks for this plant */}
      {(meta?.tasks || []).length > 0 && (() => {
        const curMonth = new Date().getMonth() + 1; const curYM = todayISO().slice(0, 7);
        const tasks = [...meta.tasks].sort((a, b) => (b.months?.includes(curMonth) ? 1 : 0) - (a.months?.includes(curMonth) ? 1 : 0));
        const isDone = (t) => (item.doneTasks || []).includes(`${t.name}|${curYM}`);
        const markDone = (t) => patch({ ferts: [...(item.ferts || []), { id: uid(), date: todayISO(), what: t.name }], doneTasks: [...(item.doneTasks || []), `${t.name}|${curYM}`] });
        const undoDone = (t) => patch({ doneTasks: (item.doneTasks || []).filter((k) => k !== `${t.name}|${curYM}`), ferts: (item.ferts || []).filter((f) => !(f.what === t.name && (f.date || "").slice(0, 7) === curYM)) });
        return (
          <div style={{ marginTop: 12 }}>
            <div style={{ fontSize: 12.5, fontWeight: 600, color: C.muted }}>SEASONAL TASKS</div>
            {tasks.map((t, i) => { const due = t.months?.includes(curMonth); const done = isDone(t);
              return (
                <div key={i} style={{ display: "flex", alignItems: "center", gap: 8, padding: "6px 0", borderBottom: `1px solid ${C.line}` }}>
                  <span style={{ flex: 1, fontSize: 13 }}>
                    <span style={{ color: done ? C.muted : C.ink, textDecoration: done ? "line-through" : "none" }}>{t.name}</span>
                    <span style={{ fontSize: 11, color: due ? C.harvest : C.muted, marginLeft: 6 }}>{due ? "due now" : (t.months || []).map((m) => MONTHS[m-1]).join(", ")}</span>
                  </span>
                  {done ? <button onClick={() => undoDone(t)} style={{ ...chip, cursor: "pointer", background: hexA(C.sage, .25), color: C.fernDk, border: "none" }}><Check size={11} style={{ verticalAlign: -1 }} /> logged · undo</button>
                        : <button onClick={() => markDone(t)} style={{ ...chip, cursor: "pointer", background: C.fern, color: "#fff", border: "none" }}>Log done</button>}
                </div>); })}
          </div>);
      })()}

      {/* learned history */}
      {stats && stats.picks > 0 && (
        <div style={{ marginTop: 12, background: hexA(C.harvest, .08), border: `1px solid ${hexA(C.harvest, .3)}`, borderRadius: 8, padding: "9px 11px" }}>
          <div style={{ fontSize: 11.5, color: C.harvest, fontWeight: 700, letterSpacing: .3 }}>FROM YOUR HISTORY</div>
          <div style={{ fontSize: 12.5, color: C.ink, lineHeight: 1.5, marginTop: 3 }}>
            {stats.avgFirst != null && <>You've first picked <strong>{item.plant}</strong> about <strong>{stats.avgFirst} days</strong> after planting{stats.n > 1 ? ` (averaged over ${stats.n} plantings)` : ""}{kind === "veg" && effD ? ` — the guide says ${effD}.` : "."}<br /></>}
            {stats.totalLabel && <>Logged harvest so far: <strong>{stats.totalLabel}</strong> across {stats.picks} pick{stats.picks === 1 ? "" : "s"}. </>}
            {stats.last && <>Most recent: {fmtDate(stats.last)}.</>}
          </div>
        </div>)}

      {/* journal: feed/spray, harvests, observations */}
      <div style={{ marginTop: 12, fontSize: 12.5, fontWeight: 600, color: C.muted }}>JOURNAL</div>
      {(item.ferts || []).length === 0 && <p style={{ fontSize: 12.5, color: C.muted, margin: "4px 0" }}>Nothing logged yet — record a feed/spray, a harvest, or an observation below.</p>}
      {[...(item.ferts || [])].sort((a, b) => (b.date || "").localeCompare(a.date || "")).map((f) => { const ty = f.type || "feed";
        const tag = ty === "harvest" ? { ic: "🧺", col: C.harvest } : ty === "note" ? { ic: "📝", col: C.fern } : { ic: "💧", col: "#3a6ea8" };
        return (
          <div key={f.id} style={{ display: "flex", alignItems: "center", gap: 8, padding: "5px 0", borderBottom: `1px solid ${C.line}` }}>
            <span style={{ fontSize: 11.5, color: C.muted, minWidth: 80 }}>{fmtDate(f.date)}</span>
            <span style={{ fontSize: 13, flexShrink: 0 }}>{tag.ic}</span>
            <span style={{ flex: 1, fontSize: 13 }}>{ty === "harvest" ? <>{f.qty != null ? <strong>{f.qty} {f.unit}</strong> : "picked"}{f.what ? ` — ${f.what}` : ""}</> : f.what}</span>
            <ConfirmButton onConfirm={() => removeFert(f.id)} style={{ ...iconBtn, color: C.beet }} armedLabel="Delete?"><Trash2 size={13} /></ConfirmButton>
          </div>); })}

      <div style={{ display: "flex", gap: 5, marginTop: 8, marginBottom: 6 }}>
        {[["feed", "Feed / spray"], ["harvest", "Harvest"], ["note", "Observation"]].map(([k, lab]) => (
          <button key={k} onClick={() => setLogType(k)} style={{ ...chip, cursor: "pointer", flex: 1, textAlign: "center", padding: "5px 6px", background: logType === k ? C.fern : C.panel2, color: logType === k ? "#fff" : C.muted, border: `1px solid ${logType === k ? C.fern : C.line}` }}>{lab}</button>))}
      </div>
      {logType === "harvest" ? (
        <div style={{ display: "flex", gap: 6 }}>
          <input type="number" min="0" step="0.1" value={qty} onChange={(e) => setQty(e.target.value)} placeholder="qty" style={{ width: 64, border: `1px solid ${C.line}`, borderRadius: 7, padding: "7px 8px", fontSize: 13, background: C.panel2, fontFamily: "inherit", color: C.ink }} />
          <select value={unit} onChange={(e) => setUnit(e.target.value)} style={{ border: `1px solid ${C.line}`, borderRadius: 7, padding: "7px 6px", fontSize: 13, background: C.panel2, fontFamily: "inherit", color: C.ink }}>
            {["kg", "g", "count", "bunch", "punnet", "litre"].map((u) => <option key={u} value={u}>{u}</option>)}
          </select>
          <input value={newFert} onChange={(e) => setNewFert(e.target.value)} placeholder="note (optional)" onKeyDown={(e) => e.key === "Enter" && addFert()} style={{ flex: 1, minWidth: 60, border: `1px solid ${C.line}`, borderRadius: 7, padding: "7px 9px", fontSize: 13, background: C.panel2, fontFamily: "inherit", color: C.ink }} />
          <button onClick={addFert} style={btn(C.harvest)}><Plus size={14} /></button>
        </div>
      ) : (
        <div style={{ display: "flex", gap: 6 }}>
          <input value={newFert} onChange={(e) => setNewFert(e.target.value)} placeholder={logType === "note" ? "what you noticed — pests, weather, how it's doing…" : "e.g. blood & bone, copper spray…"} onKeyDown={(e) => e.key === "Enter" && addFert()}
            style={{ flex: 1, border: `1px solid ${C.line}`, borderRadius: 7, padding: "7px 9px", fontSize: 13, background: C.panel2, fontFamily: "inherit", color: C.ink }} />
          <button onClick={addFert} style={btn(C.fern)}><Plus size={14} /></button>
        </div>
      )}

      <textarea value={item.notes || ""} placeholder="Notes…" onChange={(e) => patch({ notes: e.target.value })}
        style={{ width: "100%", marginTop: 10, minHeight: 44, resize: "vertical", boxSizing: "border-box", border: `1px solid ${C.line}`, borderRadius: 8, padding: 8, fontFamily: "inherit", fontSize: 13, color: C.ink, background: C.panel2 }} />

      {marker && moveTargets && moveTargets.length > 0 && <div style={{ marginTop: 12 }}><MoveAreaPicker targets={moveTargets} onMove={onMove} /></div>}

      <div style={{ display: "flex", gap: 8, marginTop: 12 }}>
        {isPlanned ? (
          <ConfirmButton onConfirm={remove} style={{ ...btn(C.beet), flex: 1, justifyContent: "center" }} armedLabel="Tap again to remove it"><Trash2 size={14} /> Remove planned crop</ConfirmButton>
        ) : (<>
          {kind === "veg" && !item.removed && (
            <button onClick={() => patch({ removed: todayISO() })} style={{ ...btn(C.harvest), flex: 1, justifyContent: "center" }}><Check size={14} /> Mark cleared</button>
          )}
          {item.removed && <button onClick={() => patch({ removed: null })} style={{ ...btnOutline(C.fern), flex: 1, justifyContent: "center" }}>Un-clear</button>}
          {kind === "veg" && <ConfirmButton onConfirm={remove} style={btnOutline(C.beet)} armedLabel={(item.ferts || []).length ? "Delete planting + its log?" : "Delete planting?"}><Trash2 size={14} /></ConfirmButton>}
        </>)}
      </div>
      {isPlanned && item.prevId && <p style={{ fontSize: 11.5, color: C.muted, marginTop: 6 }}>Removing this hands the cell back to the crop before it, so it runs through this period again and you can re-plan its successor.</p>}
      {item.removed && <p style={{ fontSize: 11.5, color: C.muted, marginTop: 6 }}>Cleared {fmtDate(item.removed)} — still in history; scrub the date slider back to see it.</p>}
    </div>
  );
}
function Field({ icon: Icon, label, children }) {
  return (<div style={{ display: "flex", alignItems: "center", gap: 8, marginTop: 10 }}>
    <Icon size={15} color={C.fern} style={{ flexShrink: 0 }} />
    <span style={{ fontSize: 12, color: C.muted, minWidth: 78 }}>{label}</span>
    <span style={{ flex: 1 }}>{children}</span>
  </div>);
}

// ===================== bed family (for rotation/colour) ===========
// a bed's plantings — stored, or derived on the fly from the legacy cell layout
const bedPlantings = (bed) => bed.plantings || cellsToPlantings(bed, bedFineGrid(bed, null));
// when EVERY square of a planting is cleared, the planting's effective "removed" date is the last clear
const plantingRemoved = (p) => { const cs = p.cells || []; if (!cs.length) return p.removed || null;
  return cs.every((c) => c.removed) ? cs.map((c) => c.removed).sort().slice(-1)[0] : (p.removed || null); };
// view a planting as a single crop record (so the old per-cell readers keep working)
const plantingAsCell = (p) => ({ id: p.id, plant: p.plant, fam: p.fam, variety: p.variety, planted: p.planted, removed: plantingRemoved(p), ferts: p.ferts || [], notes: p.notes || "", sown: p.sown || null, doneTasks: p.doneTasks || [], noHarvest: p.noHarvest, harvestHold: p.harvestHold });

// how much of a bed's currently-live squares belong to each plant family (weighted by squares, not by planting count)
function bedFamilyWeights(bed, viewDate) {
  const cellsLiveN = (p) => (p.cells || []).filter((c) => !c.removed || (viewDate && dayStr(c.removed) >= dayStr(viewDate))).length || 1;
  const live = bedPlantings(bed).filter((p) => !viewDate || visibleAt(plantingAsCell(p), viewDate));
  const counts = {}; let total = 0;
  live.forEach((p) => { if (!p.fam) return; const w = cellsLiveN(p); counts[p.fam] = (counts[p.fam] || 0) + w; total += w; });
  return { counts, total, live };
}
function bedFamily(bed, viewDate) {
  const { counts } = bedFamilyWeights(bed, viewDate);
  const entries = Object.entries(counts);
  const nonFlexLive = entries.filter(([fam]) => FAMILIES[fam] && FAMILIES[fam].group !== "flexible");
  if (nonFlexLive.length) return nonFlexLive.sort((a, b) => b[1] - a[1])[0][0]; // currently growing — dominant by area
  if (entries.length) return entries.sort((a, b) => b[1] - a[1])[0][0]; // only flexible things growing right now
  // bed is currently empty: react to whatever was grown MOST RECENTLY, not whatever was most common historically —
  // rotation should reflect what you'd be rotating away from, not a popularity contest across the bed's whole past
  const all = bedPlantings(bed).filter((p) => p.fam && FAMILIES[p.fam]);
  if (!all.length) return null;
  const nonFlexAll = all.filter((p) => FAMILIES[p.fam].group !== "flexible");
  const pool = nonFlexAll.length ? nonFlexAll : all;
  return pool.slice().sort((a, b) => (b.planted || "").localeCompare(a.planted || ""))[0]?.fam || null;
}

// =========================== DO NOW ===============================
function DoNowView({ data, setData, month, hemi = "south", display, setTab, setNav, setSel, goStock }) {
  const lib = useLib();
  const [showSkipped, setShowSkipped] = useState(false);
  const [jobModal, setJobModal] = useState(null);
  const [jobDate, setJobDate] = useState(null); // { mode: "later" | "done", value } — a date being picked in the job sheet
  const [plantNow, setPlantNow] = useState(null); // { pid, date } inline "mark planted" chooser
  const [holdRow, setHoldRow] = useState(null); // the harvest row whose "not ready yet" sheet is open
  const sowable = lib.veg.filter((v) => (v.sow || []).includes(month));
  const seasonName = seasonOf(month, hemi).toLowerCase();
  const winter = seasonOf(month, hemi) === "Winter";
  const today = new Date(); const tk = dayKey(today);
  const nextMonth = (month % 12) + 1;
  const soon = (months) => Array.isArray(months) && (months.includes(month) || months.includes(nextMonth));
  const curYM = todayISO().slice(0, 7);
  const taskDone = (it, t) => (it.doneTasks || []).includes(`${t.name}|${curYM}`);
  const monthsLabel = (arr) => (arr || []).map((m) => MONTHS[m - 1]).join(", ");
  const taskIcon = (name) => { const n = name.toLowerCase(); return n.includes("feed") ? Droplets : n.includes("prune") ? Scissors : n.includes("harvest") ? Cherry : n.includes("spray") || n.includes("net") || n.includes("frost") ? AlertTriangle : Check; };
  const goTo = (go) => { if (!go) return;
    if (go.kind === "stock") { setSel && setSel(null); goStock && goStock(go.sectionId); return; }
    if (!setNav) return; setSel(null); setTab("map");
    if (go.kind === "cell") { setNav({ level: "section", sectionId: go.sectionId, bedId: go.bedId }); setTimeout(() => setSel({ kind: "cell", sectionId: go.sectionId, bedId: go.bedId, id: go.cellId }), 0); }
    else { setNav({ level: "section", sectionId: go.sectionId, bedId: null }); setTimeout(() => setSel({ kind: "marker", sectionId: go.sectionId, id: go.plantId }), 0); } };

  const harvests = [], planned = [], care = [];
  const careSeen = new Set();
  const addCare = (o) => { const key = o.key || `${o.what}|${o.where}`; if (careSeen.has(key)) return; careSeen.add(key); care.push({ ...o, key }); };
  const skips = data.skips || {};
  const snoozes = data.snoozes || {};
  const firstNextMonthDk = dayKey(new Date(today.getFullYear() + (month === 12 ? 1 : 0), month % 12, 1));
  const skip = (key) => setData((d) => ({ ...d, skips: { ...(d.skips || {}), [key]: curYM } }));
  const unskip = (key) => setData((d) => { const s = { ...(d.skips || {}) }; delete s[key]; return { ...d, skips: s }; });
  const ignored = data.ignored || {};
  const ignore = (key) => setData((d) => ({ ...d, ignored: { ...(d.ignored || {}), [key]: true } }));
  const unignore = (key) => setData((d) => { const s = { ...(d.ignored || {}) }; delete s[key]; return { ...d, ignored: s }; });
  const unsnooze = (key) => setData((d) => { const s = { ...(d.snoozes || {}) }; delete s[key]; return { ...d, snoozes: s }; });
  // "not ready yet" until a chosen day. A job that isn't due yet never hides past its due date; one that is due can wait as long as you like.
  const snoozeUntil = (item, iso) => { if (!iso) return; const want = dayKey(new Date(iso)); const cap = (item.dueDk != null && item.dueDk > tk) ? item.dueDk : Infinity;
    const untilDk = Math.max(tk + 1, Math.min(want, cap)); setData((d) => ({ ...d, snoozes: { ...(d.snoozes || {}), [item.key]: isoOf(new Date(untilDk * 86400000)) } })); };
  // "skip this time": a repeating job skips this round (back after one more interval); a seasonal one skips for the rest of the month
  const skipRound = (item) => { if (!item.span) { skip(item.key); return; }
    const base = (item.dueDk != null && item.dueDk > tk) ? item.dueDk : tk; setData((d) => ({ ...d, snoozes: { ...(d.snoozes || {}), [item.key]: isoOf(new Date((base + item.span) * 86400000)) } })); };
  // put a "not ready yet" on every planting / tree behind a harvest row (and leave a note in each one's own log)
  const patchHarvestMembers = (row, make) => setData((d) => ({ ...d, sections: d.sections.map((s) => { const mine = (row.members || []).filter((m) => m.sectionId === s.id); if (!mine.length) return s;
    const apply = (q) => ({ ...q, ...make(q) });
    return { ...s, ...(s.beds ? { beds: s.beds.map((b) => { const ids = new Set(mine.filter((m) => m.bedId === b.id).map((m) => m.cellId)); return (ids.size && b.plantings) ? { ...b, plantings: b.plantings.map((q) => ids.has(q.id) ? apply(q) : q) } : b; }) } : {}),
      ...(s.plants ? { plants: s.plants.map((q) => mine.some((m) => m.plantId === q.id) ? apply(q) : q) } : {}) }; }) }));
  const holdHarvest = (row, untilISO, why) => patchHarvestMembers(row, (q) => ({ harvestHold: { until: untilISO, set: todayISO(), reason: why }, ferts: [...(q.ferts || []), holdNote(`Not ready yet — ${why || "no reason given"} (checking again ${fmtDate(untilISO)})`)] }));
  const clearHold = (row) => patchHarvestMembers(row, (q) => ({ harvestHold: undefined, ferts: [...(q.ferts || []), holdNote("Ready after all — hold cleared")] }));
  const stopHarvest = (row) => patchHarvestMembers(row, (q) => ({ harvestHold: undefined, noHarvest: true, ferts: [...(q.ferts || []), holdNote("Harvest reminders turned off")] }));
  const patchBedPlantings = (sid, bid, fn) => setData((d) => ({ ...d, sections: d.sections.map((s) => s.id !== sid ? s : { ...s, beds: (s.beds || []).map((b) => b.id !== bid ? b : { ...b, plantings: fn(b.plantings || []) }) }) }));
  const plantedOn = (sid, bid, pid, date) => patchBedPlantings(sid, bid, (pl) => pl.map((p) => p.id === pid ? { ...p, planted: date || todayISO(), planned: false, confirmed: true } : p));
  const cancelPlanting = (sid, bid, pid) => patchBedPlantings(sid, bid, (pl) => { const B = pl.find((p) => p.id === pid); let next = pl.filter((p) => p.id !== pid);
    if (B && B.covers && B.covers.length) next = next.map((p) => { const cov = B.covers.filter((cv) => cv.pid === p.id); if (!cov.length) return p;
      return { ...p, cells: p.cells.map((c) => { const cv = cov.find((cv) => cv.x === c.x && cv.y === c.y); const at = cv ? (cv.at || B.planted) : null; return (cv && c.removed === at) ? { ...c, removed: null } : c; }) }; });
    return next; });
  data.sections.forEach((s) => {
    (s.beds || []).forEach((b) => bedPlantings(b).map(plantingAsCell).forEach((c) => {
      const go = { kind: "cell", sectionId: s.id, bedId: b.id, cellId: c.id };
      if (c.planted && dayStr(c.planted) > dayStr(today)) planned.push({ plant: c.plant, where: `${b.name} · ${s.name}`, date: c.planted, dk: dayKey(new Date(c.planted)), go });
      const meta = lib.vegByName(c.plant);
      const active = c.planted && dayStr(c.planted) <= dayStr(today) && (!c.removed || dayStr(c.removed) >= dayStr(today));
      const vrt = (meta?.varieties || []).find((v) => v.name === c.variety);
      if (meta?.hmode === "months") {
        const hmon = (vrt?.hmon?.length ? vrt.hmon : meta.hmon) || [];
        if (active && !c.noHarvest && (hmon.includes(month) || hmon.includes(nextMonth))) { const ready = hmon.includes(month);
          harvests.push(applyHold(c, { plant: c.plant + (c.variety ? ` (${c.variety})` : ""), where: `${b.name} · ${s.name}`, dk: ready ? tk : tk + 30, label: ready ? "ready now" : `from ${MONTHS[nextMonth - 1]}`, go }, today, tk)); }
      } else { const dd = vrt?.d || meta?.d;
        if (dd && c.planted) {
          const hISO = addDays(c.planted, dd), hk = dayKey(new Date(hISO));
          if (active && !c.noHarvest && hk <= tk + 45) harvests.push(applyHold(c, { plant: c.plant + (c.variety ? ` (${c.variety})` : ""), where: `${b.name} · ${s.name}`, dk: hk, label: hk <= tk ? "ready now" : `~${hk - tk} days`, go }, today, tk));
        }
      }
      if (active) (meta?.tasks || []).forEach((t) => { if (soon(t.months) && !taskDone(c, t)) addCare({ icon: taskIcon(t.name), what: `${t.name} — ${c.plant}`, detail: monthsLabel(t.months), where: `${b.name} · ${s.name}`, due: t.months.includes(month), dueDk: t.months.includes(month) ? tk : firstNextMonthDk, go,
        done: () => setData((d) => ({ ...d, sections: d.sections.map((x) => x.id !== s.id ? x : { ...x, beds: (x.beds || []).map((bb) => bb.id !== b.id ? bb : { ...bb, cells: (bb.cells || []).map((cc) => cc.id !== c.id ? cc : { ...cc, doneTasks: [...(cc.doneTasks || []), `${t.name}|${curYM}`] }) }) }) })) }); });
    }));
    (s.plants || []).forEach((p) => { const meta = lib.fruitByName(p.plant) || lib.berryByName(p.plant); if (!meta) return;
      const go = { kind: "marker", sectionId: s.id, plantId: p.id };
      (meta.tasks || []).forEach((t) => { if (soon(t.months) && !taskDone(p, t)) addCare({ icon: taskIcon(t.name), what: `${t.name} — ${p.plant}`, detail: monthsLabel(t.months), where: s.name, due: t.months.includes(month), dueDk: t.months.includes(month) ? tk : firstNextMonthDk, go,
        done: () => setData((d) => ({ ...d, sections: d.sections.map((x) => x.id !== s.id ? x : { ...x, plants: (x.plants || []).map((pp) => pp.id !== p.id ? pp : { ...pp, doneTasks: [...(pp.doneTasks || []), `${t.name}|${curYM}`] }) }) })) }); });
      const vrt = (meta.varieties || []).find((v) => v.name === p.variety);
      const hmon = (vrt?.hmon?.length ? vrt.hmon : meta.hmon) || [];
      if (!p.noHarvest && (hmon.includes(month) || hmon.includes(nextMonth))) {
        const ready = hmon.includes(month);
        harvests.push(applyHold(p, { plant: p.plant + (p.variety ? ` (${p.variety})` : ""), where: s.name, dk: ready ? tk : tk + 30, label: ready ? "ready now" : `from ${MONTHS[nextMonth - 1]}`, go }, today, tk));
      }
    });
  });
  // livestock seasonal & interval jobs
  (() => {
    const stockLib = buildStock(data);
    const sMonth = hemi === "north" ? ((month + 5) % 12) + 1 : month;
    const sNext = hemi === "north" ? ((nextMonth + 5) % 12) + 1 : nextMonth;
    const tIcon = (name) => { const n = name.toLowerCase(); return n.includes("facial") || n.includes("fly") ? AlertTriangle : n.includes("shear") || n.includes("crutch") || n.includes("hoof") ? Scissors : n.includes("drench") || n.includes("worm") || n.includes("clean") ? Droplets : Check; };
    const presentSpecies = {}; data.sections.forEach((s) => (s.mobs || []).forEach((m) => { if (presentSpecies[m.species] == null) presentSpecies[m.species] = s.id; }));
    // calendar tasks: one card per species present
    Object.keys(presentSpecies).forEach((sp) => { const def = stockLib[sp]; if (!def) return;
      (def.tasks || []).filter((t) => t.mode === "calendar").forEach((t) => { const due = (t.months || []).includes(sMonth); const near = due || (t.months || []).includes(sNext);
        const dKey = `${sp}|${t.name}|${curYM}`; if (near && !(data.stockDone || {})[dKey]) addCare({ icon: tIcon(t.name), what: `${t.name} — ${def.label}`, detail: t.detail, where: "Animals", due, dueDk: due ? tk : firstNextMonthDk, go: { kind: "stock", sectionId: presentSpecies[sp] },
          done: () => setData((d) => ({ ...d, stockDone: { ...(d.stockDone || {}), [dKey]: true } })) }); });
    });
    // interval tasks: per mob, due/overdue from its journal
    data.sections.forEach((s) => (s.mobs || []).forEach((m) => { const def = stockLib[m.species]; if (!def) return;
      (def.tasks || []).filter((t) => t.mode === "interval").forEach((t) => { const st = intervalStatus(m, t); if (!st) return;
        const soonDue = st.due || (st.dueIn != null && st.dueIn <= 10);
        if (!soonDue) return;
        const who = `${mobHead(m)} ${m.klass}${m.name ? ` · ${m.name}` : ""}`;
        const label = st.never ? "not done yet" : st.due ? (st.overdue > 0 ? `overdue ${st.overdue}d` : "due now") : `in ${st.dueIn}d`;
        const logDone = (date) => setData((d) => ({ ...d, sections: d.sections.map((x) => x.id !== s.id ? x : { ...x, mobs: (x.mobs || []).map((mm) => mm.id !== m.id ? mm : { ...mm, ferts: [...(mm.ferts || []), { id: uid(), date: date || todayISO(), type: "task", task: t.name, what: t.name }] }) }) }));
        addCare({ key: `stock|${m.id}|${t.name}`, span: (t.every || 1) * (TASK_UNIT_DAYS[t.unit] || 1), icon: tIcon(t.name), what: `${t.name} — ${who}`, detail: `${t.detail}${st.last ? ` · last done ${fmtDate(st.last)}` : ""}`, where: s.name, due: st.due, dueDk: st.due ? tk : (st.dueIn != null ? tk + st.dueIn : tk), go: { kind: "stock", sectionId: s.id },
          tag: label, done: () => logDone(todayISO()), doneOn: logDone });
      });
    }));
  })();
  harvests.sort((a, b) => a.dk - b.dk); planned.sort((a, b) => a.dk - b.dk);
  // collapse a bed full of the same crop into a single row with a count
  const harvestRows = (() => { const m = {};
    harvests.forEach((h) => { const key = `${h.plant}|${h.where}|${h.label}|${h.hold ? h.hold.reason || "" : ""}`; const ex = m[key];
      if (ex) { ex.count++; ex.members.push(h.go); } else m[key] = { ...h, count: 1, members: [h.go], go: h.go && h.go.kind === "cell" ? { kind: "cell", sectionId: h.go.sectionId, bedId: h.go.bedId } : h.go }; });
    return Object.values(m).sort((a, b) => a.dk - b.dk); })();

  // beds with free cells right now → what (rotation-fit) you could sow there this month
  const openBeds = [];
  data.sections.forEach((s) => { if (SECTION_KINDS[s.kind].uses !== "beds") return;
    (s.beds || []).forEach((b) => {
      const ps = bedPlantings(b);
      const occ = ps.filter((p) => !plantingRemoved(p) && (!p.planted || dayStr(p.planted) <= dayStr(today))).reduce((n, p) => n + ((p.cells || []).length || 1), 0);
      const totalSq = b.grid ? b.grid.w * b.grid.h : (b.cols || 4) * (b.rows || 3);
      const free = totalSq - occ;
      if (free <= 0) return;
      const g = rotationNextGroup(bedFamily(b, today));
      let fits = sowable.filter((v) => FAMILIES[v.fam]?.group === g);
      const inGroup = fits.length > 0;
      if (!fits.length) fits = sowable.slice(0, 6);
      openBeds.push({ name: b.name, where: s.name, free, group: g, fits: fits.slice(0, 6), inGroup });
    });
  });

  const isSnoozed = (t) => snoozes[t.key] && tk < dayKey(new Date(snoozes[t.key]));
  const ignoredCare = care.filter((t) => ignored[t.key]);
  const liveCare = care.filter((t) => !ignored[t.key] && skips[t.key] !== curYM && !isSnoozed(t));
  const skippedCare = care.filter((t) => !ignored[t.key] && skips[t.key] === curYM);
  const snoozedCare = care.filter((t) => !ignored[t.key] && skips[t.key] !== curYM && isSnoozed(t));
  const hiddenCount = skippedCare.length + snoozedCare.length + ignoredCare.length;

  return (
    <div>
      <h2 style={h2(display)}>Do now — {MONTHS[month-1]}</h2>
      <p style={{ color: C.muted, fontSize: 13.5, marginTop: -4, marginBottom: 16, lineHeight: 1.5 }}>Everything coming up across your patch: harvests, anything you've queued for the future, tree & berry care this {seasonName}, plus what to sow and the seasonal jobs.</p>

      {(() => { const holds = data.sections.map((x) => ({ x, h: holdSummary(x) })).filter((z) => z.h); if (!holds.length) return null;
        return (
        <div data-donow-hold style={{ marginBottom: 14, padding: "10px 12px", borderRadius: 12, background: hexA(C.beet, .09), border: `1px solid ${hexA(C.beet, .5)}` }}>
          <strong style={{ fontSize: 14, color: C.beet }}>🚫 Eggs on hold — don't eat or sell</strong>
          {holds.map(({ x, h }) => (
            <div key={x.id} style={{ display: "flex", alignItems: "center", gap: 8, marginTop: 6, fontSize: 13, color: C.ink }}>
              <span style={{ flex: 1, lineHeight: 1.45 }}><strong>{x.name}</strong>{h.what ? ` · ${h.what}` : ""} — {h.ongoing ? "still feeding it" : `until ${fmtDate(h.until)}`}</span>
              <button onClick={() => goTo({ kind: "stock", sectionId: x.id })} style={{ ...btnOutline(C.beet), padding: "4px 10px", fontSize: 12 }}>Open</button>
            </div>))}
        </div>); })()}

      <div style={{ display: "grid", gap: 14, gridTemplateColumns: "repeat(auto-fit,minmax(260px,1fr))" }}>
        <Panel title="Coming harvests" icon={Apple}>
          {harvestRows.length ? harvestRows.map((h, i) => (
            <div key={i} onClick={() => goTo(h.go)} title="Open this plant" style={{ display: "flex", alignItems: "center", gap: 8, padding: "5px 0", borderBottom: i < harvestRows.length - 1 ? `1px solid ${C.line}` : "none", cursor: "pointer" }}>
              <div style={{ flex: 1, minWidth: 0 }}>
                <strong style={{ fontSize: 13.5, color: C.fern, textDecoration: "underline", textDecorationColor: hexA(C.fern, .35) }}>{h.plant}{h.count > 1 ? ` ×${h.count}` : ""}</strong>
                <div style={{ fontSize: 11, color: C.muted, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{h.where}</div>
                {h.hold && <div data-harvest-reason style={{ fontSize: 11, color: C.harvest, fontStyle: "italic", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{h.hold.reason || "no reason given"}</div>}
              </div>
              {(h.dk <= tk || h.hold) && h.members && <button data-not-ready-btn onClick={(e) => { e.stopPropagation(); setHoldRow(h); }} style={{ ...btnOutline(C.harvest), padding: "3px 8px", fontSize: 11 }}>{h.hold ? "Change" : "Not ready?"}</button>}
              <span style={{ fontSize: 11.5, color: h.dk <= tk ? C.harvest : C.muted, fontWeight: h.dk <= tk ? 600 : 400 }}>{h.label}</span>
              <ArrowRight size={13} color={C.muted} />
            </div>
          )) : <p style={pMuted}>Nothing within six weeks. Plant something and its harvest date will show up here.</p>}
        </Panel>

        <Panel title="Planned plantings" icon={CalendarDays}>
          {planned.length ? planned.map((p, i) => (
            <div key={i} style={{ padding: "6px 0", borderBottom: i < planned.length - 1 ? `1px solid ${C.line}` : "none" }}>
              <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                <span style={{ width: 8, height: 8, borderRadius: 2, background: C.harvest, flexShrink: 0 }} />
                <strong onClick={() => goTo(p.go)} title="Open this bed" style={{ fontSize: 13.5, flex: 1, color: C.fern, textDecoration: "underline", textDecorationColor: hexA(C.fern, .35), cursor: "pointer" }}>{p.plant}</strong>
                <span style={{ fontSize: 11.5, color: C.muted }}>{fmtDate(p.date)}</span>
              </div>
              {plantNow?.pid === p.go.cellId ? (
                <div style={{ display: "flex", gap: 6, alignItems: "center", flexWrap: "wrap", marginTop: 6 }}>
                  <span style={{ fontSize: 11.5, color: C.muted }}>Planted on:</span>
                  <input type="date" value={plantNow.date} onChange={(e) => setPlantNow((s) => ({ ...s, date: e.target.value }))} style={{ ...inpS, flex: "0 0 auto", width: "auto", fontSize: 12 }} />
                  <button onClick={() => { plantedOn(p.go.sectionId, p.go.bedId, p.go.cellId, plantNow.date); setPlantNow(null); }} style={{ ...btn(C.fern), padding: "5px 11px", fontSize: 12 }}><Check size={12} /> Save</button>
                  <button onClick={() => setPlantNow(null)} style={iconBtn}><X size={14} /></button>
                </div>
              ) : (
                <div style={{ display: "flex", gap: 6, flexWrap: "wrap", marginTop: 6 }}>
                  <button onClick={() => setPlantNow({ pid: p.go.cellId, date: todayISO() })} style={{ ...btn(C.fern), padding: "5px 11px", fontSize: 12 }}><Check size={12} /> Planted…</button>
                  <ConfirmButton onConfirm={() => cancelPlanting(p.go.sectionId, p.go.bedId, p.go.cellId)} style={{ ...btnOutline(C.beet), padding: "5px 10px", fontSize: 12 }} armedLabel="Cancel this planting?"><X size={12} /> Cancel</ConfirmButton>
                </div>
              )}
            </div>
          )) : <p style={pMuted}>None queued. Open a crop and use “Plan what's next” to line up its successor.</p>}
          <p style={{ fontSize: 11, color: C.muted, margin: "8px 0 0", lineHeight: 1.5 }}>A plan stays here, rolling forward day by day, until you mark it planted (with the real date) or cancel it.</p>
        </Panel>

        <Panel title="Jobs due soon" icon={Scissors}>
          {liveCare.length ? liveCare.map((t, i) => { const Ic = t.icon; return (
            <button key={t.key} onClick={() => setJobModal(t)} style={{ width: "100%", textAlign: "left", cursor: "pointer", background: "transparent", border: "none", borderBottom: `1px solid ${C.line}`, padding: "9px 2px", display: "block" }}>
              <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                <Ic size={14} color={t.due ? C.harvest : C.fern} style={{ flexShrink: 0 }} />
                <span style={{ flex: 1, fontSize: 13.5, fontWeight: 600, color: C.fernDk, overflow: "hidden", textOverflow: "ellipsis" }}>{t.what}</span>
                {t.tag ? <span style={{ ...chip, fontSize: 10, padding: "1px 6px", background: hexA(t.due ? C.harvest : C.sage, .18), color: t.due ? C.harvest : C.fernDk, border: "none" }}>{t.tag}</span> : t.due ? <span style={{ ...chip, fontSize: 10, padding: "1px 6px", background: hexA(C.harvest, .18), color: C.harvest, border: "none" }}>now</span> : <span style={{ fontSize: 10.5, color: C.muted }}>soon</span>}
                <ChevronLeft size={14} color={C.muted} style={{ transform: "rotate(180deg)", flexShrink: 0 }} />
              </div>
              <div style={{ fontSize: 12, color: C.muted, lineHeight: 1.4, marginTop: 2 }}>{t.detail} · {t.where}</div>
            </button>); }) : <p style={pMuted}>{hiddenCount ? "Everything's either done, put off, skipped or ignored for now." : "Nothing due this month or next for the plants and stock you've placed. Tasks come from each plant's settings and the Stock guide."}</p>}
          {hiddenCount > 0 && (
            <div style={{ marginTop: 10, paddingTop: 8, borderTop: `1px solid ${C.line}` }}>
              <button onClick={() => setShowSkipped((v) => !v)} style={{ ...linkBtn, fontSize: 12 }}>{showSkipped ? "Hide" : "Show"} {hiddenCount} put off / skipped / ignored {showSkipped ? "▾" : "▸"}</button>
              {showSkipped && <>
                {snoozedCare.map((t) => (
                  <div key={t.key} style={{ display: "flex", alignItems: "center", gap: 6, padding: "4px 0", fontSize: 12.5, color: C.muted }}>
                    <Clock size={11} style={{ flexShrink: 0 }} />
                    <span style={{ flex: 1, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{t.what} <span style={{ fontSize: 11 }}>· back {fmtDate(snoozes[t.key])}</span></span>
                    <button onClick={() => unsnooze(t.key)} style={{ ...chip, cursor: "pointer", padding: "2px 9px", background: hexA(C.fern, .12), color: C.fernDk, border: "none" }}><RotateCw size={10} style={{ verticalAlign: -1 }} /> now</button>
                  </div>))}
                {skippedCare.map((t) => (
                  <div key={t.key} style={{ display: "flex", alignItems: "center", gap: 6, padding: "4px 0", fontSize: 12.5, color: C.muted }}>
                    <span style={{ flex: 1, textDecoration: "line-through", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{t.what}</span>
                    <button onClick={() => unskip(t.key)} style={{ ...chip, cursor: "pointer", padding: "2px 9px", background: hexA(C.fern, .12), color: C.fernDk, border: "none" }}><RotateCw size={10} style={{ verticalAlign: -1 }} /> restore</button>
                  </div>))}
                {ignoredCare.map((t) => (
                  <div key={t.key} data-ignored-row style={{ display: "flex", alignItems: "center", gap: 6, padding: "4px 0", fontSize: 12.5, color: C.muted }}>
                    <span style={{ flex: 1, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{t.what} <span style={{ fontSize: 11 }}>· ignored</span></span>
                    <button onClick={() => unignore(t.key)} style={{ ...chip, cursor: "pointer", padding: "2px 9px", background: hexA(C.fern, .12), color: C.fernDk, border: "none" }}><RotateCw size={10} style={{ verticalAlign: -1 }} /> bring back</button>
                  </div>))}
              </>}
            </div>)}
        </Panel>

        <Panel title="Sow & plant now" icon={Sprout}>
          {sowable.length ? <div style={{ display: "flex", flexWrap: "wrap", gap: 7 }}>{sowable.map((v) => <span key={v.name} style={{ ...chip, background: hexA(v.color, .16), color: C.ink, border: `1px solid ${hexA(v.color, .5)}` }}>{v.name}</span>)}</div> : <p style={pMuted}>A quiet sowing month — plan and prep beds.</p>}
        </Panel>

        <Panel title="Beds with room now" icon={Grid3x3}>
          {openBeds.length ? openBeds.map((b, i) => (
            <div key={i} style={{ marginBottom: 9, paddingBottom: 9, borderBottom: i < openBeds.length - 1 ? `1px solid ${C.line}` : "none" }}>
              <div style={{ display: "flex", alignItems: "baseline", gap: 6 }}>
                <strong style={{ fontSize: 13.5 }}>{b.name}</strong>
                <span style={{ fontSize: 11, color: C.muted }}>{b.where} · {b.free} free</span>
              </div>
              {b.fits.length ? <>
                <div style={{ fontSize: 11.5, color: C.muted, margin: "3px 0 4px" }}>{b.inGroup ? <>Rotation here wants <strong style={{ color: C.fern }}>{GROUP_LABEL[b.group]}</strong> — you could sow:</> : <>Off-rotation, but with room for:</>}</div>
                <div style={{ display: "flex", flexWrap: "wrap", gap: 5 }}>{b.fits.map((p) => <span key={p.name} style={{ ...chip, fontSize: 11, padding: "3px 8px", background: b.inGroup ? hexA(p.color, .16) : "#fff", color: C.ink, border: `1px solid ${hexA(p.color, .5)}` }}>{p.name}</span>)}</div>
              </> : <div style={{ fontSize: 11.5, color: C.muted }}>Room to spare — nothing sows this month though.</div>}
            </div>
          )) : <p style={pMuted}>{sowable.length ? "No free cells right now — clear a finished crop to open one up." : "Add some beds and crops and this will point you to the open ones."}</p>}
        </Panel>

        <Panel title="Seasonal jobs" icon={Sun}>
          <ul style={{ margin: 0, paddingLeft: 18, fontSize: 13, lineHeight: 1.6, color: C.ink }}>
            {winter ? <><li>Garlic & shallots in by the shortest day.</li><li>Plant bare-root fruit trees, berries & canes.</li><li>Winter-prune apples & pears (leave stone fruit for summer).</li><li>Spread compost & mulch on resting beds.</li><li>Plan the year's layout; order seed.</li></>
            : seasonName === "spring" ? <><li>Warm soil with cloches before tender crops.</li><li>Feed citrus; mulch fruit trees.</li><li>Start slug & snail patrol.</li><li>Begin succession-sowing salads.</li></>
            : seasonName === "summer" ? <><li>Water deeply & early; mulch well.</li><li>Watch fungal disease in humidity — airflow helps.</li><li>Pick courgettes, beans & berries often.</li><li>Net ripening fruit against birds.</li></>
            : <><li>Sow broad beans, peas & winter greens.</li><li>Cure pumpkins; lift kūmara before cold.</li><li>Plant garlic from late autumn.</li><li>Sow a cover crop where beds fall bare.</li></>}
          </ul>
        </Panel>
      </div>

      {holdRow && <NotReadySheet display={display} title={`${holdRow.plant}${holdRow.count > 1 ? ` ×${holdRow.count}` : ""}`} where={holdRow.where} current={holdRow.hold || null} onClose={() => setHoldRow(null)}
        onSave={(iso, why) => { holdHarvest(holdRow, iso, why); setHoldRow(null); }} onClear={() => { clearHold(holdRow); setHoldRow(null); }} onStop={() => { stopHarvest(holdRow); setHoldRow(null); }} />}

      {jobModal && (() => { const t = jobModal; const Ic = t.icon; const close = () => { setJobModal(null); setJobDate(null); };
        return (
        <div onClick={close} style={{ position: "fixed", inset: 0, background: "rgba(20,28,22,.5)", display: "flex", alignItems: "center", justifyContent: "center", padding: 16, zIndex: 60 }}>
          <div onClick={(e) => e.stopPropagation()} style={{ ...card, width: 360, maxWidth: "100%", maxHeight: "92vh", overflowY: "auto" }}>
            <div style={{ display: "flex", alignItems: "flex-start", gap: 8 }}>
              <Ic size={18} color={t.due ? C.harvest : C.fern} style={{ marginTop: 2, flexShrink: 0 }} />
              <div style={{ flex: 1 }}>
                <div style={{ fontFamily: display, fontSize: 16, fontWeight: 600, color: C.fernDk, lineHeight: 1.25 }}>{t.what}</div>
                <div style={{ fontSize: 12, color: C.muted, marginTop: 2 }}>{t.detail} · {t.where}</div>
              </div>
              <button onClick={close} style={iconBtn}><X size={18} /></button>
            </div>

            <div data-job-sheet style={{ display: "flex", flexDirection: "column", gap: 8, marginTop: 14 }}>
              {t.done && <button onClick={() => { t.done(); close(); }} style={{ ...btn(C.fern), justifyContent: "center" }}><Check size={15} /> Mark done</button>}
              {t.doneOn && (jobDate && jobDate.mode === "done"
                ? <div style={{ display: "flex", gap: 6, alignItems: "center", flexWrap: "wrap" }}>
                    <span style={{ fontSize: 12, color: C.muted }}>Done on</span>
                    <input type="date" value={jobDate.value} max={todayISO()} onChange={(e) => setJobDate({ mode: "done", value: e.target.value })} style={{ ...inpS, flex: "1 1 140px", minWidth: 0, width: "auto", fontSize: 14 }} />
                    <button onClick={() => { if (jobDate.value) { t.doneOn(jobDate.value); setJobDate(null); close(); } }} style={{ ...btn(C.fern), padding: "6px 12px", fontSize: 12.5 }}>Save</button>
                    <button onClick={() => setJobDate(null)} style={iconBtn}><X size={14} /></button>
                  </div>
                : <button onClick={() => setJobDate({ mode: "done", value: todayISO() })} style={{ ...btnOutline(C.fern), justifyContent: "center" }}><Check size={14} /> Done on another day…</button>)}
              {t.go && <button onClick={() => { goTo(t.go); close(); }} style={{ ...btnOutline(C.fern), justifyContent: "center" }}><ArrowRight size={15} /> Go to it</button>}
              <div>
                <div style={{ fontSize: 12, color: C.muted, marginBottom: 5, display: "flex", alignItems: "center", gap: 5 }}><Clock size={13} /> Not ready yet — remind me in{t.dueDk != null && t.dueDk > tk ? " (won't hide past its due date)" : ""}</div>
                <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
                  {[["Tomorrow", 1], ["3 days", 3], ["1 week", 7], ["2 weeks", 14], ["1 month", 30]].map(([lbl, dys]) => <button key={dys} onClick={() => { snoozeUntil(t, addDays(todayISO(), dys)); close(); }} style={{ ...chip, cursor: "pointer", padding: "6px 12px", background: hexA(C.fern, .12), color: C.fernDk, border: `1px solid ${hexA(C.fern, .3)}` }}>{lbl}</button>)}
                  {jobDate && jobDate.mode === "later"
                    ? <span style={{ display: "flex", flexBasis: "100%", gap: 6, alignItems: "center", flexWrap: "wrap" }}>
                        <input type="date" value={jobDate.value} min={addDays(todayISO(), 1)} onChange={(e) => setJobDate({ mode: "later", value: e.target.value })} style={{ ...inpS, flex: "1 1 140px", minWidth: 0, width: "auto", fontSize: 14 }} />
                        <button onClick={() => { if (jobDate.value) { snoozeUntil(t, jobDate.value); setJobDate(null); close(); } }} style={{ ...btn(C.fern), padding: "6px 12px", fontSize: 12.5 }}>Set</button>
                        <button onClick={() => setJobDate(null)} style={iconBtn}><X size={14} /></button>
                      </span>
                    : <button onClick={() => setJobDate({ mode: "later", value: addDays(todayISO(), 7) })} style={{ ...chip, cursor: "pointer", padding: "6px 12px", background: "#fff", color: C.fernDk, border: `1px solid ${hexA(C.fern, .3)}` }}>Pick a date…</button>}
                </div>
              </div>
              <button onClick={() => { skipRound(t); close(); }} style={{ ...btnOutline(C.muted), justifyContent: "center" }}><X size={14} /> Skip this time</button>
              <div style={{ fontSize: 11, color: C.muted, margin: "-4px 0 0", lineHeight: 1.45, textAlign: "center" }}>{t.span ? `It comes back after another ${t.span >= 14 && t.span % 7 === 0 ? t.span / 7 + " weeks" : t.span + " days"}.` : "It comes back next month."}</div>
              <ConfirmButton onConfirm={() => { ignore(t.key); close(); }} style={{ ...btnOutline(C.beet), justifyContent: "center", width: "100%", boxSizing: "border-box" }} armedLabel="Tap again to ignore it for good"><EyeOff size={14} /> Ignore this job</ConfirmButton>
              <div style={{ fontSize: 11, color: C.muted, margin: "-4px 0 0", lineHeight: 1.45, textAlign: "center" }}>Stops it showing up. You can bring it back from “put off / skipped / ignored” in the list.</div>
            </div>
          </div>
        </div>); })()}
    </div>
  );
}
function RotationView({ data, month, display, setTab, setNav }) {
  const lib = useLib();
  const today = new Date();
  const [gmode, setGmode] = useState("crops");
  const paddocks = data.sections.filter((s) => SECTION_KINDS[s.kind].grazes);
  const bedRefs = [];
  data.sections.forEach((s) => { if (SECTION_KINDS[s.kind].uses === "beds") (s.beds || []).forEach((b) => { if (b.kind !== "tree") bedRefs.push({ section: s, bed: b }); }); });

  return (
    <div>
      {paddocks.length > 0 && (
        <div style={{ display: "flex", gap: 7, marginBottom: 14 }}>
          {[["crops", "Crop rotation"], ["grazing", "Grazing"]].map(([m, l]) => { const cur = gmode === m; return (
            <button key={m} onClick={() => setGmode(m)} style={{ ...chip, cursor: "pointer", padding: "7px 14px", fontSize: 13, background: cur ? C.fernDk : C.panel2, color: cur ? "#fff" : C.muted, border: `1px solid ${cur ? C.fernDk : C.line}` }}>{l}</button>); })}
        </div>)}
      {gmode === "grazing" ? <GrazingView data={data} display={display} setTab={setTab} setNav={setNav} /> : <>
      <h2 style={h2(display)}>Crop rotation</h2>
      <p style={{ color: C.muted, fontSize: 13.5, marginTop: -4, marginBottom: 14, lineHeight: 1.5 }}>Moving plant families around each year stops soil pests & diseases settling in and balances what each crop draws from the soil. The cycle:</p>
      <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginBottom: 18 }}>
        {ROTATION_SEQUENCE.map((g, i) => (
          <div key={g} style={{ flex: "1 1 150px", minWidth: 140, background: C.panel, borderRadius: 10, padding: "10px 12px", border: `1px solid ${C.line}` }}>
            <div style={{ fontSize: 11, color: C.muted, fontWeight: 600 }}>{i + 1} →</div>
            <div style={{ fontFamily: display, fontSize: 15.5, fontWeight: 600, color: C.fern }}>{GROUP_LABEL[g]}</div>
            <div style={{ fontSize: 11.5, color: C.muted, lineHeight: 1.4, marginTop: 2 }}>{GROUP_WHY[g]}</div>
          </div>))}
      </div>
      {bedRefs.length === 0 ? (
        <div style={{ ...card, color: C.muted, fontSize: 13.5 }}>No vegetable beds yet. Add a garden section and some beds on the <button onClick={() => { setTab("map"); setNav({ level: "overview" }); }} style={linkBtn}>property map</button>, then this planner advises each bed.</div>
      ) : (
        <div style={{ display: "grid", gap: 12, gridTemplateColumns: "repeat(auto-fit,minmax(260px,1fr))" }}>
          {bedRefs.map(({ section, bed }) => { const sug = suggestRotation(bed, month, today, lib.veg); return (
            <div key={bed.id} style={card}>
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                <div><strong style={{ fontFamily: display, fontSize: 16 }}>{bed.name}</strong><div style={{ fontSize: 11, color: C.muted }}>{section.name}</div></div>
                <button onClick={() => { setTab("map"); setNav({ level: "section", sectionId: section.id, bedId: bed.id }); }} style={linkBtn}>open</button>
              </div>
              <div style={{ fontSize: 12, color: C.muted, marginTop: 6 }}>Last grown: {sug.lastLabel}</div>
              {sug.warn && <div style={{ display: "flex", gap: 6, alignItems: "flex-start", background: hexA(C.beet, .1), border: `1px solid ${hexA(C.beet, .4)}`, borderRadius: 8, padding: "7px 9px", marginTop: 8 }}><AlertTriangle size={15} color={C.beet} style={{ flexShrink: 0, marginTop: 1 }} /><span style={{ fontSize: 12.5 }}>{sug.warn}</span></div>}
              <div style={{ marginTop: 10, background: hexA(C.fern, .08), borderRadius: 8, padding: "9px 11px" }}>
                <div style={{ fontSize: 11.5, color: C.muted, fontWeight: 600 }}>PLANT NEXT</div>
                <div style={{ fontFamily: display, fontSize: 15.5, color: C.fern, fontWeight: 600 }}>{GROUP_LABEL[sug.nextGroup]}</div>
                {sug.picks.length ? <><div style={{ fontSize: 11.5, color: C.muted, marginTop: 6 }}>Good to sow this month:</div><div style={{ display: "flex", flexWrap: "wrap", gap: 6, marginTop: 4 }}>{sug.picks.map((p) => <span key={p.name} style={{ ...chip, background: "#fff", border: `1px solid ${hexA(p.color || C.fern, .6)}`, color: C.ink }}>{p.name}</span>)}</div></> : <div style={{ fontSize: 12, color: C.muted, marginTop: 4 }}>Nothing from this group sows in {MONTHS[month-1]} — prep now, sow in season.</div>}
              </div>
            </div>); })}
        </div>)}
      </>}
    </div>
  );
}

function GrazingView({ data, display, setTab, setNav }) {
  const now = Date.now();
  const paddocks = data.sections.filter((s) => SECTION_KINDS[s.kind].grazes);
  const anyMobs = data.sections.some((s) => (s.mobs || []).length);
  const REST_TARGET = 25; // rough rotational-grazing rest, days (longer in winter)
  const lastDepart = (pid) => { let last = null;
    data.sections.forEach((s) => (s.mobs || []).forEach((m) => (m.history || []).forEach((h) => { if (h.sectionId === pid && h.out && (!last || h.out > last)) last = h.out; }))); return last; };
  const info = paddocks.map((s) => { const mobs = s.mobs || []; const occupied = mobs.length > 0;
    const head = mobs.reduce((n, m) => n + mobHead(m), 0);
    let grazeStart = null; mobs.forEach((m) => { if (m.placed && (!grazeStart || m.placed < grazeStart)) grazeStart = m.placed; });
    const grazeDays = grazeStart ? Math.round((now - new Date(grazeStart).getTime()) / 86400000) : 0;
    const dep = lastDepart(s.id); const restDays = occupied ? 0 : (dep ? Math.round((now - new Date(dep).getTime()) / 86400000) : null);
    return { s, occupied, head, mobs, grazeDays, restDays, neverGrazed: !occupied && !dep };
  });
  const empties = info.filter((i) => !i.occupied);
  const ranked = [...empties].sort((a, b) => ((b.restDays ?? 9999) - (a.restDays ?? 9999)));
  const next = ranked[0];

  return (
    <div>
      <h2 style={h2(display)}>Grazing</h2>
      <p style={{ color: C.muted, fontSize: 13.5, marginTop: -4, marginBottom: 14, lineHeight: 1.5 }}>Rotational grazing — short bursts on each paddock, then a long rest — keeps pasture growing fast and helps break worm and facial-eczema cycles. Move stock on before they graze it into the ground, and rest each paddock around {REST_TARGET} days (longer over winter) before bringing them back.</p>

      {!anyMobs ? (
        <div style={{ ...card, color: C.muted, fontSize: 13.5 }}>No stock yet. Add a paddock and some mobs on the <button onClick={() => { setTab("map"); setNav({ level: "overview" }); }} style={linkBtn}>property map</button>, then move them between paddocks — this planner tracks each paddock's rest and suggests where to graze next.</div>
      ) : (<>
        {next && (
          <div style={{ ...card, background: hexA(C.fern, .1), border: `1px solid ${hexA(C.fern, .4)}`, marginBottom: 14 }}>
            <div style={{ fontSize: 11.5, color: C.muted, fontWeight: 600 }}>BEST TO GRAZE NEXT</div>
            <div style={{ fontFamily: display, fontSize: 18, color: C.fernDk, fontWeight: 600 }}>{next.s.name}</div>
            <div style={{ fontSize: 12.5, color: C.ink, marginTop: 2 }}>{next.neverGrazed ? "Not grazed yet — fully rested." : `Rested ${next.restDays} day${next.restDays === 1 ? "" : "s"}${next.restDays >= REST_TARGET ? " — well recovered." : ` (target ~${REST_TARGET}).`}`}</div>
          </div>)}

        <div style={{ display: "grid", gap: 12, gridTemplateColumns: "repeat(auto-fit,minmax(260px,1fr))" }}>
          {info.map(({ s, occupied, head, mobs, grazeDays, restDays, neverGrazed }) => {
            const recovered = !occupied && (neverGrazed || restDays >= REST_TARGET);
            const tone = occupied ? C.harvest : recovered ? C.fern : C.muted;
            return (
              <div key={s.id} style={card}>
                <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                  <strong style={{ fontFamily: display, fontSize: 16 }}>{s.name}</strong>
                  <button onClick={() => { setTab("map"); setNav({ level: "section", sectionId: s.id, bedId: null }); }} style={linkBtn}>open</button>
                </div>
                {occupied ? (
                  <div style={{ marginTop: 8 }}>
                    <div style={{ display: "inline-flex", alignItems: "center", gap: 6, background: hexA(C.harvest, .14), color: C.ink, borderRadius: 999, padding: "3px 10px", fontSize: 12.5, fontWeight: 600 }}><span style={{ width: 8, height: 8, borderRadius: "50%", background: C.harvest }} /> Grazing now · {head} head</div>
                    {(() => { const counts = {}; mobs.forEach((m) => (m.individuals || []).forEach((a) => { const c = a.klass || "—"; counts[c] = (counts[c] || 0) + 1; }));
                      const order = SPECIES[mobs[0]?.species]?.classes || []; const keys = Object.keys(counts).sort((a, b) => ((order.indexOf(a) + 1) || 99) - ((order.indexOf(b) + 1) || 99));
                      return keys.length ? <div style={{ display: "flex", flexWrap: "wrap", gap: 4, marginTop: 6 }}>{keys.map((c) => <span key={c} style={{ ...chip, fontSize: 10.5, padding: "1px 7px", background: hexA(C.fern, .12), color: C.fernDk, border: "none" }}>{counts[c]} {c}</span>)}</div> : null; })()}
                    <div style={{ fontSize: 12.5, color: grazeDays >= 5 ? C.beet : C.muted, marginTop: 4 }}>On here {grazeDays} day{grazeDays === 1 ? "" : "s"}{grazeDays >= 5 ? " — consider shifting them on soon." : "."}</div>
                  </div>
                ) : (
                  <div style={{ marginTop: 8 }}>
                    <div style={{ display: "inline-flex", alignItems: "center", gap: 6, background: hexA(tone, .14), color: C.ink, borderRadius: 999, padding: "3px 10px", fontSize: 12.5, fontWeight: 600 }}><span style={{ width: 8, height: 8, borderRadius: "50%", background: tone }} /> {neverGrazed ? "Not grazed yet" : recovered ? "Rested & ready" : "Resting"}</div>
                    {!neverGrazed && <>
                      <div style={{ fontSize: 12.5, color: C.muted, marginTop: 6 }}>Rested {restDays} day{restDays === 1 ? "" : "s"}{recovered ? "" : ` of ~${REST_TARGET}`}</div>
                      <div style={{ height: 6, borderRadius: 4, background: C.line, marginTop: 6, overflow: "hidden" }}><div style={{ width: `${Math.min(100, Math.round((restDays / REST_TARGET) * 100))}%`, height: "100%", background: recovered ? C.fern : C.sage }} /></div>
                    </>}
                  </div>)}
              </div>); })}
        </div>
      </>)}
    </div>
  );
}
function rotationNextGroup(famKey) { const g = famKey ? FAMILIES[famKey]?.group : null;
  return (!g || g === "flexible") ? "legume" : ROTATION_SEQUENCE[(ROTATION_SEQUENCE.indexOf(g) + 1) % ROTATION_SEQUENCE.length]; }

function suggestRotation(bed, month, today, vegList = VEG) {
  const fam = bedFamily(bed, today);
  const lastGroup = fam ? FAMILIES[fam].group : null;
  const lastLabel = fam ? FAMILIES[fam].label : "nothing yet";
  let nextGroup;
  if (!lastGroup || lastGroup === "flexible") nextGroup = "legume";
  else nextGroup = ROTATION_SEQUENCE[(ROTATION_SEQUENCE.indexOf(lastGroup) + 1) % ROTATION_SEQUENCE.length];
  let warn = null;
  if (fam && lastGroup !== "flexible") {
    const { counts, total } = bedFamilyWeights(bed, today);
    const share = total > 0 ? (counts[fam] || 0) / total : 0;
    if (share >= 0.6) warn = `${FAMILIES[fam].label} fill most of this bed — make sure they move on next round to break the disease cycle.`;
  }
  const picks = vegList.filter((v) => FAMILIES[v.fam]?.group === nextGroup && (v.sow || []).includes(month)).slice(0, 6);
  return { lastLabel, nextGroup, picks, warn };
}

// ========================= PLANT GUIDE ============================
function StockGuide({ data, setData, display, month }) {
  const stock = buildStock(data);
  const [open, setOpen] = useState(null);
  const [newKlass, setNewKlass] = useState("");
  const edits = data.stockEdits || {};

  const writeEdit = (key, changes) => setData((d) => { const cur = (d.stockEdits || {})[key] || {}; const base = stock[key];
    return { ...d, stockEdits: { ...(d.stockEdits || {}), [key]: { classes: cur.classes || base.classes, log: cur.log || base.log, tasks: cur.tasks || base.tasks, ...changes } } }; });
  const tasksOf = (key) => stock[key].tasks;
  const addTask = (key) => writeEdit(key, { tasks: [...tasksOf(key), { name: "New job", mode: "calendar", months: [month], detail: "" }] });
  const updateTask = (key, i, patch) => writeEdit(key, { tasks: tasksOf(key).map((t, idx) => idx === i ? { ...t, ...patch } : t) });
  const removeTask = (key, i) => writeEdit(key, { tasks: tasksOf(key).filter((_, idx) => idx !== i) });
  const setClasses = (key, arr) => writeEdit(key, { classes: arr });
  const addClass = (key) => { const v = newKlass.trim(); if (!v) return; const cur = stock[key].classes; if (cur.some((c) => c.toLowerCase() === v.toLowerCase())) { setNewKlass(""); return; } setClasses(key, [...cur, v]); setNewKlass(""); };
  const removeClass = (key, c) => { const cur = stock[key].classes; if (cur.length <= 1) return; setClasses(key, cur.filter((x) => x !== c)); };
  const resetSpecies = (key) => setData((d) => { const e = { ...(d.stockEdits || {}) }; delete e[key]; return { ...d, stockEdits: e }; });
  const toggleMonth = (key, i, m) => { const t = tasksOf(key)[i]; const months = (t.months || []).includes(m) ? t.months.filter((x) => x !== m) : [...(t.months || []), m].sort((a, b) => a - b); updateTask(key, i, { months }); };

  return (
    <div>
      <p style={{ color: C.muted, fontSize: 13, marginBottom: 14, lineHeight: 1.5 }}>Each animal's jobs. <strong>Calendar</strong> jobs recur in set months (facial eczema, lambing); <strong>every…</strong> jobs fall due a set time after you last did them (shear, drench, hoof trim) — those track each mob's journal and show "due/overdue" in Do now. Tweak anything; your edits are saved over the built-in defaults.</p>
      <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
        {Object.values(stock).map((sp) => { const isOpen = open === sp.key; const edited = !!edits[sp.key];
          return (
          <div key={sp.key} style={card}>
            <div onClick={() => setOpen(isOpen ? null : sp.key)} style={{ display: "flex", alignItems: "center", gap: 10, cursor: "pointer" }}>
              <span style={{ fontSize: 22 }}>{sp.emoji}</span>
              <div style={{ flex: 1 }}>
                <strong style={{ fontFamily: display, fontSize: 16 }}>{sp.label}</strong>
                <div style={{ fontSize: 11.5, color: C.muted }}>{sp.tasks.length} job{sp.tasks.length === 1 ? "" : "s"} · {sp.classes.length} classes{edited ? " · edited" : ""}</div>
              </div>
              <span style={{ color: C.muted, fontSize: 13 }}>{isOpen ? "▾" : "▸"}</span>
            </div>

            {isOpen && (
              <div style={{ marginTop: 12 }}>
                <label style={lblS}>Mob classes</label>
                <div style={{ display: "flex", flexWrap: "wrap", gap: 6, marginTop: 2 }}>
                  {sp.classes.map((c) => (
                    <span key={c} style={{ ...chip, display: "inline-flex", alignItems: "center", gap: 6, background: hexA(C.fern, .1), color: C.fernDk, border: `1px solid ${hexA(C.fern, .25)}` }}>
                      {c}
                      {sp.classes.length > 1 && <button onClick={() => removeClass(sp.key, c)} title={`Remove ${c}`} style={{ cursor: "pointer", background: "none", border: "none", padding: 0, lineHeight: 1, color: C.muted, fontSize: 14 }}><X size={12} /></button>}
                    </span>
                  ))}
                </div>
                <div style={{ display: "flex", gap: 6, marginTop: 8 }}>
                  <input value={open === sp.key ? newKlass : ""} onChange={(e) => setNewKlass(e.target.value)} onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); addClass(sp.key); } }} placeholder="Add a class (e.g. Wether)" style={{ ...inpS, flex: 1 }} />
                  <button onClick={() => addClass(sp.key)} style={{ ...btnOutline, padding: "8px 14px" }}><Plus size={14} style={{ verticalAlign: -2 }} /> Add</button>
                </div>
                <p style={{ fontSize: 11, color: C.muted, margin: "6px 0 0" }}>Classes are the life-stages/types you can assign to each animal (e.g. {sp.classes.slice(0, 3).join(", ")}).</p>

                <div style={{ fontSize: 12.5, fontWeight: 600, color: C.muted, margin: "14px 0 6px" }}>JOURNAL OPTIONS</div>
                <div style={{ display: "flex", flexWrap: "wrap", gap: 5 }}>
                  {Object.entries(STOCK_LOG).filter(([lk]) => !["birth", "death", "sold", "meat"].includes(lk)).map(([lk, v]) => { const on = (sp.log || []).includes(lk); const locked = lk === "note";
                    return (
                    <button key={lk} disabled={locked} onClick={() => { if (locked) return; const next = on ? sp.log.filter((x) => x !== lk) : [...sp.log, lk]; writeEdit(sp.key, { log: next }); }}
                      style={{ ...chip, cursor: locked ? "default" : "pointer", padding: "4px 9px", fontSize: 11.5, opacity: locked ? .6 : 1, background: on ? C.fern : "#fff", color: on ? "#fff" : C.muted, border: `1px solid ${on ? C.fern : C.line}` }}>{v.icon} {v.label}</button>); })}
                </div>
                <p style={{ fontSize: 11, color: C.muted, margin: "5px 0 0" }}>These are the entry types shown in a mob's journal — eggs for the hens, wool for the sheep, and so on.</p>

                <div style={{ fontSize: 12.5, fontWeight: 600, color: C.muted, margin: "14px 0 6px" }}>JOBS</div>
                <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                  {sp.tasks.map((t, i) => (
                    <div key={i} style={{ border: `1px solid ${C.line}`, borderRadius: 9, padding: 10, background: C.panel2 }}>
                      <div style={{ display: "flex", gap: 6, alignItems: "center", marginBottom: 6 }}>
                        <input value={t.name} onChange={(e) => updateTask(sp.key, i, { name: e.target.value })} style={{ ...inpS, fontWeight: 600, flex: 1 }} />
                        <ConfirmButton onConfirm={() => removeTask(sp.key, i)} style={{ ...iconBtn, color: C.beet }} armedLabel="Remove job?"><Trash2 size={14} /></ConfirmButton>
                      </div>
                      <div style={{ display: "flex", gap: 6, marginBottom: 6 }}>
                        {[["calendar", "Set months"], ["interval", "Every…"]].map(([m, l]) => { const on = (t.mode || "calendar") === m; return (
                          <button key={m} onClick={() => updateTask(sp.key, i, { mode: m })} style={{ ...chip, cursor: "pointer", padding: "4px 10px", fontSize: 11.5, background: on ? C.fern : "#fff", color: on ? "#fff" : C.muted, border: `1px solid ${on ? C.fern : C.line}` }}>{l}</button>); })}
                      </div>
                      {(t.mode || "calendar") === "calendar" ? (
                        <div style={{ display: "flex", flexWrap: "wrap", gap: 4 }}>
                          {MONTHS.map((mn, mi) => { const on = (t.months || []).includes(mi + 1); return (
                            <button key={mn} onClick={() => toggleMonth(sp.key, i, mi + 1)} style={{ ...chip, cursor: "pointer", padding: "3px 8px", fontSize: 11, background: on ? C.fern : "#fff", color: on ? "#fff" : C.muted, border: `1px solid ${on ? C.fern : C.line}` }}>{mn}</button>); })}
                        </div>
                      ) : (
                        <div style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 13, color: C.ink }}>
                          <span style={{ fontSize: 12, color: C.muted }}>Every</span>
                          <input type="number" min="1" value={t.every || 1} onChange={(e) => updateTask(sp.key, i, { every: Math.max(1, Number(e.target.value) || 1) })} style={{ ...inpS, width: 60 }} />
                          <select value={t.unit || "months"} onChange={(e) => updateTask(sp.key, i, { unit: e.target.value })} style={{ ...inpS, width: "auto" }}>
                            {["days", "weeks", "months"].map((u) => <option key={u} value={u}>{u}</option>)}
                          </select>
                          <span style={{ fontSize: 11.5, color: C.muted }}>since last done</span>
                        </div>)}
                      <textarea value={t.detail || ""} onChange={(e) => updateTask(sp.key, i, { detail: e.target.value })} placeholder="What to do / notes"
                        style={{ width: "100%", marginTop: 6, minHeight: 36, resize: "vertical", boxSizing: "border-box", border: `1px solid ${C.line}`, borderRadius: 7, padding: 7, fontFamily: "inherit", fontSize: 12.5, color: C.ink, background: "#fff" }} />
                    </div>))}
                </div>
                <div style={{ display: "flex", gap: 8, marginTop: 10, flexWrap: "wrap" }}>
                  <button onClick={() => addTask(sp.key)} style={btn(C.fern)}><Plus size={14} /> Add job</button>
                  {edited && <ConfirmButton onConfirm={() => resetSpecies(sp.key)} style={btnOutline(C.muted)} armedLabel="Reset to defaults?"><RotateCw size={13} /> Reset {sp.label}</ConfirmButton>}
                </div>
              </div>)}
          </div>); })}
      </div>
      <p style={{ fontSize: 12, color: C.muted, marginTop: 14, lineHeight: 1.5 }}>Months follow the local calendar. "Every…" jobs read each mob's journal — logging or ticking a job done resets its clock. Facial-eczema timing here suits the upper North Island; adjust the months if your spore season runs differently.</p>
    </div>
  );
}

function PlantsView({ data, setData, month, display }) {
  const lib = useLib();
  const [guide, setGuide] = useState("plants");
  const [view, setView] = useState("veg");
  const [editing, setEditing] = useState(null); // {type, plant|null}
  const TABS = [["veg","Vegetables & herbs"],["fruit","Orchard"],["berry","Berries"]];
  const addLabel = { veg: "crop", fruit: "tree", berry: "berry" }[view];

  const editBtn = (type, p) => (
    <button onClick={() => setEditing({ type, plant: p })} style={{ ...iconBtn, color: C.fern }} title="Edit"><Pencil size={14} /></button>
  );
  const customTag = (p) => p.custom ? <span style={{ ...chip, fontSize: 10, padding: "1px 6px", background: hexA(C.harvest, .15), color: C.harvest, border: "none" }}>custom</span> : null;

  const [q, setQ] = useState("");
  const [fMonth, setFMonth] = useState(0); // 0 = any
  const [fFam, setFFam] = useState("any");
  const match = (p) => nameMatches(p.name, q);
  const vegList = lib.veg.filter((v) => match(v) && (fMonth === 0 || (v.sow || []).includes(fMonth)) && (fFam === "any" || v.fam === fFam));
  const fruitList = lib.fruit.filter(match);
  const berryList = lib.berry.filter(match);
  const selStyle = { border: `1px solid ${C.line}`, borderRadius: 7, padding: "6px 8px", fontSize: 12.5, background: C.panel2, color: C.ink, fontFamily: "inherit" };

  return (
    <div>
      <div style={{ display: "flex", gap: 7, marginBottom: 12 }}>
        {[["plants", "Plant guide"], ["stock", "Stock guide"]].map(([m, l]) => { const cur = guide === m; return (
          <button key={m} onClick={() => setGuide(m)} style={{ ...chip, cursor: "pointer", padding: "7px 14px", fontSize: 13, background: cur ? C.fernDk : C.panel2, color: cur ? "#fff" : C.muted, border: `1px solid ${cur ? C.fernDk : C.line}` }}>{l}</button>); })}
      </div>
      {guide === "stock" ? <StockGuide data={data} setData={setData} display={display} month={month} /> : <>
      <div style={{ display: "flex", gap: 8, marginBottom: 10, flexWrap: "wrap", alignItems: "center" }}>
        {TABS.map(([k, l]) => <button key={k} onClick={() => setView(k)} style={{ ...chip, cursor: "pointer", padding: "7px 13px", background: view === k ? C.fern : C.panel2, color: view === k ? "#fff" : C.muted, border: `1px solid ${view === k ? C.fern : C.line}` }}>{l}</button>)}
        <button onClick={() => setEditing({ type: view, plant: null })} style={{ ...btn(C.soil), marginLeft: "auto" }}><Plus size={14} /> Add {addLabel}</button>
      </div>

      <div style={{ display: "flex", gap: 8, marginBottom: 14, flexWrap: "wrap", alignItems: "center" }}>
        <span style={{ display: "inline-flex", alignItems: "center", gap: 6, border: `1px solid ${C.line}`, borderRadius: 7, padding: "0 8px", background: C.panel2 }}>
          <Search size={14} color={C.muted} />
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search by name…" style={{ border: "none", background: "transparent", outline: "none", padding: "7px 0", fontSize: 13, color: C.ink, fontFamily: "inherit", width: 150 }} />
        </span>
        {view === "veg" && <>
          <select value={fMonth} onChange={(e) => setFMonth(Number(e.target.value))} style={selStyle}>
            <option value={0}>Any month</option>
            {MONTHS.map((m, i) => <option key={m} value={i + 1}>Sow in {m}</option>)}
          </select>
          <select value={fFam} onChange={(e) => setFFam(e.target.value)} style={selStyle}>
            <option value="any">All types</option>
            {Object.entries(FAMILIES).map(([k, v]) => <option key={k} value={k}>{v.label}</option>)}
          </select>
        </>}
        {(q || fMonth || fFam !== "any") && <button onClick={() => { setQ(""); setFMonth(0); setFFam("any"); }} style={linkBtn}>clear</button>}
      </div>

      {view === "veg" ? (
        <div style={{ display: "grid", gap: 10, gridTemplateColumns: "repeat(auto-fill,minmax(250px,1fr))" }}>
          {vegList.map((v) => { const can = (v.sow || []).includes(month); return (
            <div key={v.name} style={{ ...card, padding: 13 }}>
              <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                <span style={{ width: 11, height: 11, borderRadius: 3, background: v.color }} />
                <strong style={{ fontFamily: display, fontSize: 15.5 }}>{v.name}</strong>
                {customTag(v)}
                <span style={{ flex: 1 }} />
                {can && <span style={{ ...chip, fontSize: 10.5, padding: "2px 7px", background: hexA(C.sage, .25), color: C.fernDk, border: "none" }}>sow now</span>}
                {editBtn("veg", v)}
              </div>
              <div style={{ fontSize: 11.5, color: C.muted, margin: "5px 0 7px" }}>{FAMILIES[v.fam]?.label || "—"} · {v.sun} · {v.spacing}cm · ~{v.d}d to harvest</div>
              <div style={{ display: "flex", gap: 2, marginBottom: 7 }}>{MONTHS.map((m, i) => { const ok = (v.sow || []).includes(i + 1); const cur = i + 1 === month; return <div key={m} title={m} style={{ flex: 1, height: 16, borderRadius: 2, background: ok ? v.color : C.line, opacity: ok ? 1 : .5, outline: cur ? `2px solid ${C.ink}` : "none", outlineOffset: -1 }} />; })}</div>
              <div style={{ fontSize: 12.5, color: C.ink, lineHeight: 1.45 }}>{v.note}</div>
              {(v.varieties || []).length > 0 && <div style={{ fontSize: 11.5, color: C.muted, lineHeight: 1.4, marginTop: 5 }}><strong style={{ color: C.fern }}>Varieties:</strong> {v.varieties.map((x) => x.name + (varietyTiming(x) ? ` (${varietyTiming(x)})` : "")).join(", ")}</div>}
            </div>); })}
        </div>
      ) : view === "fruit" ? (
        <div style={{ display: "grid", gap: 10, gridTemplateColumns: "repeat(auto-fill,minmax(260px,1fr))" }}>
          {fruitList.map((f) => <div key={f.name} style={{ ...card, padding: 13 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 8 }}><span style={{ width: 11, height: 11, borderRadius: "50%", background: f.color }} /><strong style={{ fontFamily: display, fontSize: 15.5 }}>{f.name}</strong>{customTag(f)}<span style={{ flex: 1 }} />{editBtn("fruit", f)}</div>
            <div style={{ fontSize: 11.5, color: C.muted, margin: "5px 0 6px" }}>{f.group} · plant {f.plant} · harvest {f.harvest}</div>
            <div style={{ fontSize: 12.5, color: C.ink, lineHeight: 1.45 }}><strong>Prune:</strong> {f.prune}. <strong>Feed:</strong> {f.feed}.</div>
            <div style={{ fontSize: 12.5, color: C.muted, lineHeight: 1.45, marginTop: 4 }}>{f.note}</div>
            {(f.varieties || []).length > 0 && <div style={{ fontSize: 11.5, color: C.muted, lineHeight: 1.4, marginTop: 5 }}><strong style={{ color: C.fern }}>Varieties:</strong> {f.varieties.map((x) => x.name + (varietyTiming(x) ? ` (${varietyTiming(x)})` : "")).join(", ")}</div>}
          </div>)}
        </div>
      ) : (
        <div style={{ display: "grid", gap: 10, gridTemplateColumns: "repeat(auto-fill,minmax(260px,1fr))" }}>
          {berryList.map((b) => <div key={b.name} style={{ ...card, padding: 13 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 8 }}><span style={{ width: 11, height: 11, borderRadius: "50%", background: b.color }} /><strong style={{ fontFamily: display, fontSize: 15.5 }}>{b.name}</strong>{customTag(b)}<span style={{ flex: 1 }} />{editBtn("berry", b)}</div>
            <div style={{ fontSize: 11.5, color: C.muted, margin: "5px 0 6px" }}>plant {b.plant} · harvest {b.harvest}</div>
            <div style={{ fontSize: 12.5, color: C.ink, lineHeight: 1.45 }}><strong>Prune:</strong> {b.prune}. <strong>Feed:</strong> {b.feed}.</div>
            <div style={{ fontSize: 12.5, color: C.muted, lineHeight: 1.45, marginTop: 4 }}>{b.note}</div>
            {(b.varieties || []).length > 0 && <div style={{ fontSize: 11.5, color: C.muted, lineHeight: 1.4, marginTop: 5 }}><strong style={{ color: C.fern }}>Varieties:</strong> {b.varieties.map((x) => x.name + (varietyTiming(x) ? ` (${varietyTiming(x)})` : "")).join(", ")}</div>}
          </div>)}
        </div>
      )}
      {(view === "veg" ? vegList : view === "fruit" ? fruitList : berryList).length === 0 && <p style={{ ...pMuted, marginTop: 14 }}>No {view === "veg" ? "crops" : view === "fruit" ? "trees" : "berries"} match those filters. <button onClick={() => { setQ(""); setFMonth(0); setFFam("any"); }} style={linkBtn}>clear filters</button></p>}
      <p style={{ fontSize: 12, color: C.muted, marginTop: 14, display: "flex", gap: 6, alignItems: "flex-start" }}><Ruler size={14} style={{ flexShrink: 0, marginTop: 1 }} /> Tap the pencil to tweak any plant — colour, notes, timings, pruning & feeding — or “Add {addLabel}” for your own. Sowing bars show Glenbrook months; the outlined month is now.</p>
      <p style={{ fontSize: 12, color: C.muted, marginTop: 6, lineHeight: 1.5 }}>Variety suggestions are common NZ home-garden picks. For seed, retail catalogues like Kings Seeds, Egmont or Bristol suit home plots; Lefroy Valley (just up the road in Pukekohe) is excellent but sells commercial varieties and pack sizes aimed at market growers.</p>
      </>}

      {editing && <PlantEditor type={editing.type} plant={editing.plant} data={data} setData={setData} close={() => setEditing(null)} />}
    </div>
  );
}

const SWATCHES = ["#6E8B5A","#4F7888","#B4503F","#C28F2E","#BC9A3E","#C2772E","#8A6FA0","#9B3B4E","#7FA05B","#A0703E","#5E8A6E","#A23E55","#557249","#3a6ea8","#6C7062"];

function PlantEditor({ type, plant, data, setData, close }) {
  const isNew = !plant;
  const lib = useLib();
  const [f, setF] = useState(() => isNew
    ? { name: "", fam: "asteraceae", sow: [], spacing: 30, sun: "Full sun", d: 60, hmode: "days", note: "", varieties: [], color: SWATCHES[0], group: "", plant: "", harvest: "", hmon: [], prune: "", feed: "", icon: "bush", tasks: [], availableIn: [] }
    : { name: plant.name, fam: plant.fam || "asteraceae", sow: plant.sow || [], spacing: plant.spacing || 30, sun: plant.sun || "Full sun", d: plant.d || 60, hmode: plant.hmode || "days", note: plant.note || "", varieties: varList(plant.varieties).map((v) => ({ name: v.name, d: v.d ?? "", hmon: [...(v.hmon || [])], note: v.note || "" })), color: plant.color, group: plant.group || "", plant: plant.plant || "", harvest: plant.harvest || "", hmon: plant.hmon || [], prune: plant.prune || "", feed: plant.feed || "", icon: plant.icon || "bush", tasks: (plant.tasks || []).map((t) => ({ name: t.name, months: [...(t.months || [])] })), availableIn: plant.availableIn || [] });
  const set = (k, v) => setF((s) => ({ ...s, [k]: v }));
  const toggleAvail = (kind) => setF((s) => ({ ...s, availableIn: s.availableIn.includes(kind) ? s.availableIn.filter((x) => x !== kind) : [...s.availableIn, kind] }));
  const copyFrom = (name) => { if (!name) return; const p = lib.byName[name]; if (!p) return;
    setF((s) => ({ ...s, fam: p.fam || s.fam, sow: [...(p.sow || [])], spacing: p.spacing || s.spacing, sun: p.sun || s.sun, d: p.d || s.d, hmode: p.hmode || "days",
      note: p.note || "", color: p.color || s.color, group: p.group || "", plant: p.plant || "", harvest: p.harvest || "", hmon: [...(p.hmon || [])],
      prune: p.prune || "", feed: p.feed || "", icon: p.icon || s.icon, availableIn: [...(p.availableIn || [])],
      tasks: (p.tasks || []).map((t) => ({ name: t.name, months: [...(t.months || [])] })),
      varieties: varList(p.varieties).map((v) => ({ name: v.name, d: v.d ?? "", hmon: [...(v.hmon || [])], note: v.note || "" })) })); };
  const availOptions = type === "veg" ? [["orchard", "Orchard"], ["berry", "Berry patch"]]
    : type === "fruit" ? [["garden", "Vegetable garden"], ["greenhouse", "Greenhouse"], ["berry", "Berry patch"]]
    : [["garden", "Vegetable garden"], ["greenhouse", "Greenhouse"], ["orchard", "Orchard"]];
  const toggleMonth = (m) => setF((s) => ({ ...s, sow: s.sow.includes(m) ? s.sow.filter((x) => x !== m) : [...s.sow, m].sort((a, b) => a - b) }));
  const toggleHmon = (m) => setF((s) => ({ ...s, hmon: s.hmon.includes(m) ? s.hmon.filter((x) => x !== m) : [...s.hmon, m].sort((a, b) => a - b) }));
  const toggleH = (m) => setF((s) => ({ ...s, hmon: s.hmon.includes(m) ? s.hmon.filter((x) => x !== m) : [...s.hmon, m].sort((a, b) => a - b) }));
  const addTask = () => setF((s) => ({ ...s, tasks: [...s.tasks, { name: "", months: [] }] }));
  const removeTask = (i) => setF((s) => ({ ...s, tasks: s.tasks.filter((_, j) => j !== i) }));
  const setTaskName = (i, v) => setF((s) => ({ ...s, tasks: s.tasks.map((t, j) => j === i ? { ...t, name: v } : t) }));
  const toggleTaskMonth = (i, m) => setF((s) => ({ ...s, tasks: s.tasks.map((t, j) => j === i ? { ...t, months: t.months.includes(m) ? t.months.filter((x) => x !== m) : [...t.months, m].sort((a, b) => a - b) } : t) }));
  const addVar = () => setF((s) => ({ ...s, varieties: [...s.varieties, { name: "", d: "", hmon: [], note: "" }] }));
  const removeVar = (i) => setF((s) => ({ ...s, varieties: s.varieties.filter((_, j) => j !== i) }));
  const setVarField = (i, k, v) => setF((s) => ({ ...s, varieties: s.varieties.map((x, j) => j === i ? { ...x, [k]: v } : x) }));
  const toggleVarMonth = (i, m) => setF((s) => ({ ...s, varieties: s.varieties.map((x, j) => j === i ? { ...x, hmon: x.hmon.includes(m) ? x.hmon.filter((y) => y !== m) : [...x.hmon, m].sort((a, b) => a - b) } : x) }));
  const clean = (o) => Object.fromEntries(Object.entries(o).filter(([, v]) => v !== undefined && v !== "" && !(Array.isArray(v) && v.length === 0)));
  const shift = monthShiftFor(data.place);
  const toCanonical = (arr) => shiftMonths(arr, (12 - shift) % 12); // displayed (local) → stored (NZ canonical)
  const cleanTasks = (arr) => arr.filter((t) => t.name.trim() && t.months.length).map((t) => ({ name: t.name.trim(), months: toCanonical(t.months) }));
  const cleanVars = (arr) => (arr || []).filter((v) => v.name && v.name.trim()).map((v) => { const o = { name: v.name.trim() };
    if (type === "veg") { if (v.d !== "" && v.d != null && !isNaN(Number(v.d))) o.d = Number(v.d); }
    else if (v.hmon && v.hmon.length) o.hmon = toCanonical(v.hmon);
    if (v.note && v.note.trim()) o.note = v.note.trim(); return o; });

  const save = () => {
    if (isNew && !f.name.trim()) { alert("Give it a name first."); return; }
    if (isNew) {
      const base = { name: f.name.trim(), note: f.note, varieties: cleanVars(f.varieties), color: f.color, custom: true, tasks: cleanTasks(f.tasks), availableIn: f.availableIn };
      const entry = type === "veg" ? { ...base, fam: f.fam, sow: toCanonical(f.sow), spacing: Number(f.spacing) || 30, sun: f.sun, d: Number(f.d) || 60, hmode: f.hmode, hmon: f.hmode === "months" ? toCanonical(f.hmon) : undefined }
        : type === "fruit" ? { ...base, group: f.group || "Other", plant: f.plant, harvest: f.harvest, hmon: toCanonical(f.hmon), prune: f.prune, feed: f.feed }
        : { ...base, icon: f.icon, plant: f.plant, harvest: f.harvest, hmon: toCanonical(f.hmon), prune: f.prune, feed: f.feed };
      setData((d) => ({ ...d, customPlants: { ...d.customPlants, [type]: [...(d.customPlants[type] || []), entry] } }));
    } else {
      const e = type === "veg" ? clean({ fam: f.fam, sow: toCanonical(f.sow), spacing: Number(f.spacing), sun: f.sun, d: Number(f.d), hmode: f.hmode, hmon: f.hmode === "months" ? toCanonical(f.hmon) : [], note: f.note, color: f.color, tasks: cleanTasks(f.tasks) })
        : type === "fruit" ? clean({ group: f.group, plant: f.plant, harvest: f.harvest, hmon: toCanonical(f.hmon), prune: f.prune, feed: f.feed, note: f.note, color: f.color, tasks: cleanTasks(f.tasks) })
        : clean({ icon: f.icon, plant: f.plant, harvest: f.harvest, hmon: toCanonical(f.hmon), prune: f.prune, feed: f.feed, note: f.note, color: f.color, tasks: cleanTasks(f.tasks) });
      e.varieties = cleanVars(f.varieties); // always store (may be empty to clear)
      e.availableIn = f.availableIn; // always store (may be empty to clear)
      setData((d) => ({ ...d, plantEdits: { ...d.plantEdits, [f.name]: { ...(d.plantEdits[f.name] || {}), ...e } } }));
    }
    close();
  };
  const del = () => {
    if (!confirm(`Delete "${f.name}" from your guide?`)) return;
    setData((d) => ({ ...d, customPlants: { ...d.customPlants, [type]: (d.customPlants[type] || []).filter((p) => p.name !== f.name) },
      plantEdits: Object.fromEntries(Object.entries(d.plantEdits).filter(([k]) => k !== f.name)) }));
    close();
  };
  const resetEdits = () => { setData((d) => ({ ...d, plantEdits: Object.fromEntries(Object.entries(d.plantEdits).filter(([k]) => k !== f.name)) })); close(); };

  const lbl = { fontSize: 12, fontWeight: 600, color: C.fernDk, display: "block", margin: "10px 0 4px" };
  const inp = { width: "100%", boxSizing: "border-box", border: `1px solid ${C.line}`, borderRadius: 7, padding: "7px 9px", fontSize: 13, background: C.panel2, fontFamily: "inherit", color: C.ink };

  return (
    <div onClick={close} style={{ position: "fixed", inset: 0, background: "rgba(20,28,22,.5)", display: "flex", alignItems: "center", justifyContent: "center", padding: 16, zIndex: 50 }}>
      <div onClick={(e) => e.stopPropagation()} style={{ ...card, width: 460, maxWidth: "100%", maxHeight: "86vh", overflowY: "auto" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 4 }}>
          <strong style={{ fontFamily: "'Fraunces',serif", fontSize: 18, flex: 1 }}>{isNew ? `Add a ${type === "veg" ? "crop" : type === "fruit" ? "tree" : "berry"}` : `Edit ${f.name}`}</strong>
          <button onClick={close} style={iconBtn}><X size={18} /></button>
        </div>

        <label style={lbl}>Name</label>
        <input value={f.name} disabled={!isNew} onChange={(e) => set("name", e.target.value)} placeholder="e.g. Yam" style={{ ...inp, opacity: isNew ? 1 : .6 }} />

        {isNew && <>
          <label style={lbl}>Copy details from (optional)</label>
          <select defaultValue="" onChange={(e) => { copyFrom(e.target.value); e.target.value = ""; }} style={inp}>
            <option value="">— start blank, or copy an existing one —</option>
            {lib[type].slice().sort((a, b) => a.name.localeCompare(b.name)).map((p) => <option key={p.name} value={p.name}>{p.name}</option>)}
          </select>
          <p style={{ fontSize: 11, color: C.muted, margin: "3px 0 0" }}>Prefills everything below from that plant — then just change the name and tweak.</p>
        </>}

        <label style={lbl}>Colour on the map</label>
        <div style={{ display: "flex", flexWrap: "wrap", gap: 6, alignItems: "center" }}>
          {SWATCHES.map((s) => <button key={s} onClick={() => set("color", s)} style={{ width: 24, height: 24, borderRadius: 6, background: s, border: f.color === s ? `2px solid ${C.ink}` : `1px solid ${C.line}`, cursor: "pointer" }} />)}
          <input type="color" value={f.color || "#557249"} onChange={(e) => set("color", e.target.value)} style={{ width: 28, height: 28, border: "none", background: "none", cursor: "pointer" }} title="Custom colour" />
        </div>

        {type === "veg" && <>
          <label style={lbl}>Plant family (sets rotation group)</label>
          <select value={f.fam} onChange={(e) => set("fam", e.target.value)} style={inp}>
            {Object.entries(FAMILIES).map(([k, v]) => <option key={k} value={k}>{v.label} — {GROUP_LABEL[v.group]}</option>)}
          </select>
          <label style={lbl}>Sow / plant months</label>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 4 }}>
            {MONTHS.map((m, i) => { const on = f.sow.includes(i + 1); return (
              <button key={m} onClick={() => toggleMonth(i + 1)} style={{ ...chip, cursor: "pointer", padding: "4px 9px", background: on ? f.color : "#fff", color: on ? "#fff" : C.muted, border: `1px solid ${on ? f.color : C.line}` }}>{m}</button>); })}
          </div>
          <div style={{ display: "flex", gap: 10 }}>
            <div style={{ flex: 1 }}><label style={lbl}>Spacing (cm)</label><input type="number" value={f.spacing} onChange={(e) => set("spacing", e.target.value)} style={inp} /></div>
            <div style={{ flex: 1 }}><label style={lbl}>Sun</label><input value={f.sun} onChange={(e) => set("sun", e.target.value)} style={inp} placeholder="Full sun / Part sun" /></div>
          </div>
          <label style={lbl}>How it's harvested</label>
          <div style={{ display: "flex", gap: 6, marginBottom: 6 }}>
            {[["days", "Days to harvest (one crop)"], ["months", "Picked over months (herbs, etc.)"]].map(([v, labl]) => { const on = f.hmode === v; return (
              <button key={v} onClick={() => set("hmode", v)} style={{ ...chip, cursor: "pointer", flex: 1, textAlign: "center", padding: "6px 8px", background: on ? C.fern : "#fff", color: on ? "#fff" : C.muted, border: `1px solid ${on ? C.fern : C.line}` }}>{labl}</button>); })}
          </div>
          {f.hmode === "months" ? (<>
            <label style={lbl}>Pick in these months</label>
            <div style={{ display: "flex", flexWrap: "wrap", gap: 4 }}>
              {MONTHS.map((m, i) => { const on = f.hmon.includes(i + 1); return (
                <button key={m} onClick={() => toggleHmon(i + 1)} style={{ ...chip, cursor: "pointer", padding: "4px 9px", background: on ? f.color : "#fff", color: on ? "#fff" : C.muted, border: `1px solid ${on ? f.color : C.line}` }}>{m}</button>); })}
            </div>
          </>) : (
            <div><label style={lbl}>Days to harvest</label><input type="number" value={f.d} onChange={(e) => set("d", e.target.value)} style={inp} /></div>
          )}
        </>}

        {type === "fruit" && <>
          <label style={lbl}>Group</label>
          <input value={f.group} onChange={(e) => set("group", e.target.value)} style={inp} placeholder="Pip fruit / Stone fruit / Citrus…" />
        </>}
        {type === "berry" && <>
          <label style={lbl}>Shape on the map</label>
          <select value={f.icon} onChange={(e) => set("icon", e.target.value)} style={inp}><option value="bush">Bush</option><option value="cane">Cane</option></select>
        </>}
        {(type === "fruit" || type === "berry") && <>
          <label style={lbl}>Planting time</label>
          <input value={f.plant} onChange={(e) => set("plant", e.target.value)} style={inp} placeholder="Winter, bare-root…" />
          <label style={lbl}>Harvest</label>
          <input value={f.harvest} onChange={(e) => set("harvest", e.target.value)} style={inp} placeholder="Feb–Apr…" />
          <label style={lbl}>Harvest months (drives “Do now”)</label>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 4 }}>
            {MONTHS.map((m, i) => { const on = f.hmon.includes(i + 1); return (
              <button key={m} onClick={() => toggleH(i + 1)} style={{ ...chip, cursor: "pointer", padding: "4px 9px", background: on ? f.color : "#fff", color: on ? "#fff" : C.muted, border: `1px solid ${on ? f.color : C.line}` }}>{m}</button>); })}
          </div>
          <label style={lbl}>Pruning</label>
          <input value={f.prune} onChange={(e) => set("prune", e.target.value)} style={inp} placeholder="When & how to prune" />
          <label style={lbl}>Feeding</label>
          <input value={f.feed} onChange={(e) => set("feed", e.target.value)} style={inp} placeholder="When & what to feed" />
        </>}

        <label style={lbl}>Varieties</label>
        <p style={{ fontSize: 11.5, color: C.muted, margin: "0 0 7px", lineHeight: 1.5 }}>List the cultivars you grow. {type === "veg" ? "Add a days-to-harvest for any that run early or late and the harvest estimate uses it when you pick that variety." : "Tick the harvest months for any that crop earlier or later than the species and the estimate follows the variety you pick."}</p>
        {f.varieties.map((v, i) => (
          <div key={i} style={{ border: `1px solid ${C.line}`, borderRadius: 8, padding: 8, marginBottom: 7, background: C.panel2 }}>
            <div style={{ display: "flex", gap: 6, marginBottom: 6, alignItems: "center" }}>
              <input value={v.name} onChange={(e) => setVarField(i, "name", e.target.value)} placeholder="Variety name" style={{ ...inp, padding: "5px 8px", flex: 1 }} />
              {type === "veg" && <input type="number" min="0" value={v.d} onChange={(e) => setVarField(i, "d", e.target.value)} placeholder="days" style={{ ...inp, padding: "5px 8px", width: 70 }} />}
              <button onClick={() => removeVar(i)} style={iconBtn}><Trash2 size={14} /></button>
            </div>
            {type !== "veg" && (
              <div style={{ display: "flex", flexWrap: "wrap", gap: 3, marginBottom: 6 }}>
                {MONTHS.map((m, j) => { const on = v.hmon.includes(j + 1); return (
                  <button key={m} onClick={() => toggleVarMonth(i, j + 1)} title="Harvest month" style={{ ...chip, cursor: "pointer", padding: "3px 7px", fontSize: 11, background: on ? f.color : "#fff", color: on ? "#fff" : C.muted, border: `1px solid ${on ? f.color : C.line}` }}>{m}</button>); })}
              </div>)}
            <input value={v.note} onChange={(e) => setVarField(i, "note", e.target.value)} placeholder="note (optional) — e.g. cooking, stores well…" style={{ ...inp, padding: "5px 8px" }} />
          </div>))}
        <button onClick={addVar} style={btnOutline(C.fern)}><Plus size={14} /> Add a variety</button>

        <label style={lbl}>Notes / tips</label>
        <textarea value={f.note} onChange={(e) => set("note", e.target.value)} style={{ ...inp, minHeight: 56, resize: "vertical" }} />

        <label style={lbl}>Scheduled tasks</label>
        <p style={{ fontSize: 11.5, color: C.muted, margin: "0 0 7px", lineHeight: 1.5 }}>Jobs with the months they're due (prune, feed, spray, net…). These show up on the “Do now” page when they're due this month or next.</p>
        {f.tasks.map((t, i) => (
          <div key={i} style={{ border: `1px solid ${C.line}`, borderRadius: 8, padding: 8, marginBottom: 7, background: C.panel2 }}>
            <div style={{ display: "flex", gap: 6, marginBottom: 6 }}>
              <input value={t.name} onChange={(e) => setTaskName(i, e.target.value)} placeholder="Task name (e.g. Winter prune)" style={{ ...inp, padding: "5px 8px" }} />
              <button onClick={() => removeTask(i)} style={iconBtn}><Trash2 size={14} /></button>
            </div>
            <div style={{ display: "flex", flexWrap: "wrap", gap: 3 }}>
              {MONTHS.map((m, j) => { const on = t.months.includes(j + 1); return (
                <button key={m} onClick={() => toggleTaskMonth(i, j + 1)} style={{ ...chip, cursor: "pointer", padding: "3px 7px", fontSize: 11, background: on ? C.fern : "#fff", color: on ? "#fff" : C.muted, border: `1px solid ${on ? C.fern : C.line}` }}>{m}</button>); })}
            </div>
          </div>))}
        <button onClick={addTask} style={btnOutline(C.fern)}><Plus size={14} /> Add a task</button>

        <label style={lbl}>Also available to plant in</label>
        <p style={{ fontSize: 11, color: C.muted, margin: "0 0 5px" }}>By default this shows in its own kind of area. Tick others to make it choosable there too (e.g. strawberries in a vege bed).</p>
        <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
          {availOptions.map(([kind, label]) => { const on = f.availableIn.includes(kind); return (
            <button key={kind} onClick={() => toggleAvail(kind)} style={{ ...chip, cursor: "pointer", padding: "5px 10px", background: on ? C.fern : "#fff", color: on ? "#fff" : C.muted, border: `1px solid ${on ? C.fern : C.line}` }}>{on ? <Check size={11} style={{ verticalAlign: -1, marginRight: 3 }} /> : null}{label}</button>); })}
        </div>

        <div style={{ display: "flex", gap: 8, marginTop: 14, flexWrap: "wrap" }}>
          <button onClick={save} style={{ ...btn(C.fern), flex: 1, justifyContent: "center" }}><Check size={15} /> {isNew ? "Add to guide" : "Save changes"}</button>
          {!isNew && plant?.custom && <button onClick={del} style={btnOutline(C.beet)}><Trash2 size={14} /> Delete</button>}
          {!isNew && !plant?.custom && <button onClick={resetEdits} style={btnOutline(C.muted)}>Reset</button>}
        </div>
        {!isNew && !plant?.custom && <p style={{ fontSize: 11.5, color: C.muted, marginTop: 6 }}>“Reset” returns this built-in plant to its original Glenbrook defaults.</p>}
      </div>
    </div>
  );
}

function PlaceSettings({ data, setData, close, cloud, sync, reconcile }) {
  const place = data.place || DEFAULT_PLACE;
  const [q, setQ] = useState("");
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState(null);
  const [results, setResults] = useState(null);
  const [lat, setLat] = useState(place.lat);
  const [lon, setLon] = useState(place.lon);
  const [email, setEmail] = useState("");
  const [pw, setPw] = useState("");
  const [authMsg, setAuthMsg] = useState(null);
  const [authBusy, setAuthBusy] = useState(false);

  const doAuth = async (mode) => {
    setAuthBusy(true); setAuthMsg(null);
    try { const res = mode === "up" ? await cloud.signUp(email.trim(), pw) : await cloud.signIn(email.trim(), pw);
      if (res?.error) setAuthMsg(res.error.message || "That didn't work.");
      else if (mode === "up" && !res?.session) setAuthMsg("Account created. Check your email to confirm, then sign in.");
      else setAuthMsg(null);
    } catch (e) { setAuthMsg(String(e?.message || e)); }
    setAuthBusy(false);
  };

  const search = async () => {
    if (!q.trim()) return; setBusy(true); setErr(null); setResults(null);
    try { const r = await fetch(`https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(q)}&count=6&language=en&format=json`);
      if (!r.ok) throw new Error(r.status); const j = await r.json(); setResults(j.results || []);
    } catch (e) { setErr(String(e)); } setBusy(false);
  };
  const choose = (res) => { setData((d) => ({ ...d, place: { name: res.name, region: [res.admin1, res.country].filter(Boolean).join(", "), lat: res.latitude, lon: res.longitude, hemisphere: res.latitude < 0 ? "south" : "north" } })); close(); };
  const saveManual = () => { const la = Number(lat), lo = Number(lon);
    if (Number.isNaN(la) || Number.isNaN(lo)) { alert("Enter valid numeric coordinates."); return; }
    setData((d) => ({ ...d, place: { ...(d.place || DEFAULT_PLACE), name: (d.place || DEFAULT_PLACE).name, lat: la, lon: lo, hemisphere: la < 0 ? "south" : "north" } })); close(); };

  const lbl = { fontSize: 12, fontWeight: 600, color: C.fernDk, display: "block", margin: "12px 0 4px" };
  const inp = { width: "100%", boxSizing: "border-box", border: `1px solid ${C.line}`, borderRadius: 7, padding: "7px 9px", fontSize: 13, background: C.panel2, fontFamily: "inherit", color: C.ink };

  const downloadBackup = () => {
    try {
      const blob = new Blob([JSON.stringify(data, null, 0)], { type: "application/json" });
      const url = URL.createObjectURL(blob); const a = document.createElement("a");
      a.href = url; a.download = `lifestyle-block-backup-${todayISO()}.json`; a.click();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
    } catch (e) { alert("Couldn't create the backup file."); }
  };
  const restoreBackup = (e) => {
    const f = e.target.files?.[0]; if (!f) return;
    const r = new FileReader();
    r.onload = () => { try { const parsed = JSON.parse(r.result);
        if (!parsed || typeof parsed !== "object" || !("sections" in parsed)) throw new Error("shape");
        const vs = versionStatus(parsed);
        if (vs && vs.level === "hard") { alert("This backup was made by a newer version of the app, so this older copy can't read it safely. Update the app first (Settings → Check for updates), then restore it."); return; }
        if (!confirm("Restore this backup? It replaces everything currently saved in this browser.")) return;
        setData(normalize(parsed)); close();
      } catch { alert("That doesn't look like a backup file."); } };
    r.onerror = () => alert("Couldn't read that file.");
    r.readAsText(f);
  };

  return (
    <div onClick={close} style={{ position: "fixed", inset: 0, background: "rgba(20,28,22,.5)", display: "flex", alignItems: "center", justifyContent: "center", padding: 16, zIndex: 50 }}>
      <div onClick={(e) => e.stopPropagation()} style={{ ...card, width: 440, maxWidth: "100%", maxHeight: "86vh", overflowY: "auto" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <strong style={{ fontFamily: "'Fraunces',serif", fontSize: 18, flex: 1 }}>Settings</strong>
          <button onClick={close} style={iconBtn}><X size={18} /></button>
        </div>

        <label style={lbl}>Property name</label>
        <input value={data.propertyName} onChange={(e) => setData((d) => ({ ...d, propertyName: e.target.value }))} placeholder="e.g. Our Lifestyle Block" style={inpS} />
        <p style={{ fontSize: 11.5, color: C.muted, margin: "4px 0 0", lineHeight: 1.5 }}>This is the name shown across the top of the app. You can also tap it up there to rename it.</p>

        <label style={lbl}>Property location</label>
        <div style={{ ...card, padding: 11, marginTop: 4, background: C.panel2 }}>
          <div style={{ fontSize: 13.5, fontWeight: 600, color: C.fernDk }}>{place.name}{place.region ? `, ${place.region}` : ""}</div>
          <div style={{ fontSize: 12, color: C.muted, marginTop: 2 }}>{place.lat.toFixed(3)}, {place.lon.toFixed(3)} · {place.hemisphere === "south" ? "Southern" : "Northern"} hemisphere</div>
        </div>

        <label style={lbl}>Search for a place</label>
        <div style={{ display: "flex", gap: 6 }}>
          <input value={q} onChange={(e) => setQ(e.target.value)} onKeyDown={(e) => e.key === "Enter" && search()} placeholder="Town, city or suburb…" style={inp} />
          <button onClick={search} style={btn(C.fern)}>{busy ? "…" : "Search"}</button>
        </div>
        {err && <p style={{ fontSize: 12, color: C.muted, marginTop: 6 }}>Search couldn't reach the lookup service from the in-chat preview — enter coordinates below instead (it works on a standalone site).</p>}
        {results && results.length === 0 && <p style={{ fontSize: 12, color: C.muted, marginTop: 6 }}>No matches — try a nearby larger town, or use coordinates.</p>}
        {results && results.length > 0 && (
          <div style={{ marginTop: 8, border: `1px solid ${C.line}`, borderRadius: 8, overflow: "hidden" }}>
            {results.map((r, i) => (
              <button key={i} onClick={() => choose(r)} style={{ display: "block", width: "100%", textAlign: "left", padding: "8px 10px", border: "none", borderBottom: i < results.length - 1 ? `1px solid ${C.line}` : "none", background: C.panel2, cursor: "pointer", fontSize: 13, color: C.ink }}>
                <strong>{r.name}</strong> <span style={{ color: C.muted, fontSize: 12 }}>{[r.admin1, r.country].filter(Boolean).join(", ")}</span>
              </button>))}
          </div>)}

        <label style={lbl}>…or enter coordinates</label>
        <div style={{ display: "flex", gap: 8 }}>
          <div style={{ flex: 1 }}><span style={{ fontSize: 11, color: C.muted }}>Latitude</span><input value={lat} onChange={(e) => setLat(e.target.value)} style={inp} /></div>
          <div style={{ flex: 1 }}><span style={{ fontSize: 11, color: C.muted }}>Longitude</span><input value={lon} onChange={(e) => setLon(e.target.value)} style={inp} /></div>
          <button onClick={saveManual} style={{ ...btn(C.soil), alignSelf: "flex-end" }}><Check size={14} /></button>
        </div>

        {cloud?.configured && <>
          <label style={lbl}>Sync across devices</label>
          {cloud.session ? (
            <div style={{ ...card, padding: 11, background: C.panel2 }}>
              <div style={{ fontSize: 13, color: C.ink }}>Signed in as <strong>{cloud.session.user?.email}</strong></div>
              <div style={{ fontSize: 11.5, color: C.muted, marginTop: 2 }}>{sync?.state === "syncing" ? "Syncing…" : sync?.state === "error" ? `Last sync failed — it'll retry automatically.${sync.msg ? ` (${sync.msg})` : ""}` : "Your garden is backed up to the cloud and shared with any device you sign in on."}</div>
              <div style={{ display: "flex", gap: 8, marginTop: 9, flexWrap: "wrap" }}>
                <button onClick={() => reconcile && reconcile()} style={btn(C.fern)}><RefreshCw size={14} /> Sync now</button>
                <button onClick={() => cloud.signOut()} style={btnOutline(C.muted)}>Sign out</button>
              </div>
            </div>
          ) : (
            <div style={{ ...card, padding: 11, background: C.panel2 }}>
              <div style={{ fontSize: 12, color: C.muted, marginBottom: 7, lineHeight: 1.5 }}>Sign in to keep this garden in sync across your phone, tablet and computer. Use the same email &amp; password on each device.</div>
              <input value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Email" autoComplete="username" style={{ ...inp, marginBottom: 6 }} />
              <input value={pw} onChange={(e) => setPw(e.target.value)} type="password" placeholder="Password" autoComplete="current-password" onKeyDown={(e) => e.key === "Enter" && doAuth("in")} style={inp} />
              <div style={{ display: "flex", gap: 8, marginTop: 8, flexWrap: "wrap" }}>
                <button onClick={() => doAuth("in")} disabled={authBusy} style={btn(C.fern)}>{authBusy ? "…" : "Sign in"}</button>
                <button onClick={() => doAuth("up")} disabled={authBusy} style={btnOutline(C.fern)}>Create account</button>
              </div>
              {authMsg && <p style={{ fontSize: 12, color: C.beet, marginTop: 7 }}>{authMsg}</p>}
            </div>
          )}
        </>}

        <label style={lbl}>Backup &amp; restore</label>
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
          <button onClick={downloadBackup} style={btn(C.fern)}><ArrowRight size={14} style={{ transform: "rotate(90deg)" }} /> Download backup</button>
          <label style={btnOutline(C.fern)}><ArrowRight size={14} style={{ transform: "rotate(-90deg)" }} /> Restore from file
            <input type="file" accept="application/json,.json" onChange={restoreBackup} style={{ display: "none" }} /></label>
        </div>
        <p style={{ fontSize: 11.5, color: C.muted, marginTop: 6, lineHeight: 1.5 }}>Saves your whole garden — beds, plantings, plans, photos and settings — as one file. Keep it somewhere safe; it's your safety net if you change devices, clear the browser, or want the same garden in two places.</p>

        <p style={{ fontSize: 11.5, color: C.muted, marginTop: 12, lineHeight: 1.5 }}>Changing location updates the weather, seasons and sun guidance straight away. Sowing windows shift by six months when you cross the equator, but they stay calibrated to a temperate climate — for a very different one, fine-tune each crop's months with the pencil in the Plant guide.</p>

        <div style={{ marginTop: 14, paddingTop: 10, borderTop: `1px solid ${C.line}`, fontSize: 11.5, color: C.muted, display: "flex", alignItems: "center", gap: 6 }}>
          <Info size={13} color={C.sage} /> App version: <strong style={{ color: C.fernDk }}>{APP_BUILD}</strong>
        </div>
        <UpdateChecker />
      </div>
    </div>
  );
}

// =========================== REPORT ==============================
// ===================== phone: Harvest & care logger ===============
const H_UNITS = ["handful", "kg", "g", "each", "bunch", "punnet", "litre"];

function HarvestCareView({ data, setData, display }) {
  const hasStock = data.sections.some((s) => SECTION_KINDS[s.kind].uses === "stock");
  const [sub, setSub] = useState("plants");
  return (
    <div>
      <h2 style={{ ...h2(display), marginBottom: 4 }}>Gather &amp; care</h2>
      <p style={{ color: C.muted, fontSize: 13, marginTop: 0, marginBottom: 12, lineHeight: 1.5 }}>The quick jobs you do on your feet — open a garden, then a bed, then a plant group to log a pick or a feed/spray. Eggs and feed have their own tab.</p>
      <div style={{ display: "flex", gap: 8, marginBottom: 12, flexWrap: "wrap" }}>
        {[["plants", "🌿 Garden"], ...(hasStock ? [["eggs", "🥚 Eggs & feed"], ["meat", "🥩 Meat"]] : [])].map(([kk, l]) => (
          <button key={kk} onClick={() => setSub(kk)} style={{ ...chip, cursor: "pointer", padding: "7px 13px", background: sub === kk ? C.fern : C.panel2, color: sub === kk ? "#fff" : C.muted, border: `1px solid ${sub === kk ? C.fern : C.line}` }}>{l}</button>))}
      </div>
      {sub === "plants" ? <PlantLogger data={data} setData={setData} display={display} /> : sub === "meat" ? <MeatLogger data={data} setData={setData} display={display} /> : <EggLogger data={data} setData={setData} display={display} />}
    </div>
  );
}

function MeatLogger({ data, setData, display }) {
  const livingBySpecies = {};
  data.sections.forEach((s) => (s.mobs || []).forEach((m) => (m.individuals || []).forEach((a) => {
    (livingBySpecies[m.species] = livingBySpecies[m.species] || []).push({ sectionId: s.id, mobId: m.id, aId: a.id, name: a.name, klass: a.klass || m.klass, area: s.name, species: m.species });
  })));
  const haveAnimals = Object.keys(livingBySpecies).length > 0;
  const [showAdd, setShowAdd] = useState(false);
  const [manual, setManual] = useState(false);
  const [pickSp, setPickSp] = useState(null);
  const [selInd, setSelInd] = useState(null);
  const [draft, setDraft] = useState({ animal: "", species: Object.keys(livingBySpecies)[0] || "sheep", qty: "", unit: "kg", date: todayISO(), note: "" });

  const edit = (id, patch) => setData((d) => ({ ...d, meatLog: (d.meatLog || []).map((x) => x.id !== id ? x : { ...x, ...patch }) }));
  const remove = (id) => setData((d) => ({ ...d, meatLog: (d.meatLog || []).filter((x) => x.id !== id) }));

  const cullIndividual = (ind, meat) => setData((d) => {
    let rec = null;
    const sections = d.sections.map((s) => { if (s.id !== ind.sectionId) return s;
      return { ...s, mobs: (s.mobs || []).map((m) => { if (m.id !== ind.mobId) return m;
        const a = (m.individuals || []).find((x) => x.id === ind.aId);
        if (a) rec = { ...a, species: m.species, klass: a.klass || m.klass, fromMob: m.name || SPECIES[m.species]?.label, fromArea: s.name, status: "culled", archived: meat.date || todayISO(), meat: (meat.qty !== "" && meat.qty != null && Number(meat.qty) > 0) ? { qty: Number(meat.qty), unit: meat.unit || "kg" } : undefined };
        return { ...m, individuals: (m.individuals || []).filter((x) => x.id !== ind.aId) }; }) }; });
    if (!rec) return d;
    const meatEntry = (meat.qty !== "" && meat.qty != null && Number(meat.qty) > 0) ? { id: uid(), date: meat.date || todayISO(), species: rec.species, klass: rec.klass, animal: rec.name, qty: Number(meat.qty), unit: meat.unit || "kg", note: meat.note?.trim() || undefined } : null;
    return { ...d, sections: pruneEmptyMobs(sections), archive: [...(d.archive || []), rec], meatLog: meatEntry ? [...(d.meatLog || []), meatEntry] : (d.meatLog || []) };
  });

  const resetAdd = () => { setShowAdd(false); setManual(false); setPickSp(null); setSelInd(null); setDraft((s) => ({ ...s, animal: "", qty: "", note: "" })); };
  const add = () => {
    if (!manual && selInd) { cullIndividual(selInd, { qty: draft.qty, unit: draft.unit, date: draft.date, note: draft.note }); resetAdd(); return; }
    if (manual) { if (draft.qty === "" && !draft.animal.trim()) return;
      const entry = { id: uid(), date: draft.date || todayISO(), species: draft.species, klass: null, animal: draft.animal.trim() || "Animal", qty: draft.qty === "" ? null : Number(draft.qty), unit: draft.unit, note: draft.note.trim() || undefined };
      setData((d) => ({ ...d, meatLog: [...(d.meatLog || []), entry] })); resetAdd(); }
  };

  const entries = [...(data.meatLog || [])].sort((a, b) => (b.date || "").localeCompare(a.date || ""));
  const byUnit = {}; entries.forEach((x) => { const u = x.unit || "kg"; byUnit[u] = Math.round(((byUnit[u] || 0) + (Number(x.qty) || 0)) * 100) / 100; });
  const chipSel = (on) => ({ ...chip, cursor: "pointer", padding: "5px 11px", background: on ? C.fern : "#fff", color: on ? "#fff" : C.ink, border: `1px solid ${on ? C.fern : C.line}` });

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
      <div style={{ ...card, fontSize: 12.5, color: C.muted, lineHeight: 1.5 }}>
        Meat is recorded when you <strong>cull an animal for meat</strong>. Pick the animal below (or in the Animals tab), enter the weight, and it's archived as culled and added to the log &amp; report.
      </div>

      <div style={{ ...card }}>
        {!showAdd ? <button onClick={() => setShowAdd(true)} style={{ ...btnOutline(C.harvest), width: "100%", justifyContent: "center" }}><Plus size={14} /> Cull an animal / add meat</button>
        : <>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 8 }}>
            <strong style={{ fontSize: 13.5, color: C.fernDk }}>🥩 Cull for meat</strong>
            <button onClick={resetAdd} style={iconBtn}><X size={16} /></button>
          </div>

          {!manual ? (<>
            {!haveAnimals ? <p style={{ fontSize: 12.5, color: C.muted, margin: 0 }}>No animals recorded to pick from. <button onClick={() => setManual(true)} style={linkBtn}>Add a one-off entry</button> instead.</p>
            : <>
              <div style={{ fontSize: 11.5, color: C.muted, fontWeight: 600, marginBottom: 5 }}>ANIMAL TYPE</div>
              <div style={{ display: "flex", flexWrap: "wrap", gap: 6, marginBottom: 10 }}>
                {Object.keys(livingBySpecies).map((sp) => <button key={sp} onClick={() => { setPickSp(sp); setSelInd(null); }} style={chipSel(pickSp === sp)}>{SPECIES[sp]?.emoji} {SPECIES[sp]?.label} ({livingBySpecies[sp].length})</button>)}
              </div>
              {pickSp && <>
                <div style={{ fontSize: 11.5, color: C.muted, fontWeight: 600, marginBottom: 5 }}>ANIMAL</div>
                <div style={{ display: "flex", flexWrap: "wrap", gap: 6, marginBottom: 10 }}>
                  {livingBySpecies[pickSp].map((ind) => <button key={ind.aId} onClick={() => setSelInd(ind)} style={chipSel(selInd?.aId === ind.aId)}>{ind.name} <span style={{ color: selInd?.aId === ind.aId ? "rgba(255,255,255,.8)" : C.muted, fontWeight: 400 }}>· {ind.klass} · {ind.area}</span></button>)}
                </div>
              </>}
              {selInd && <div style={{ padding: 10, borderRadius: 9, background: hexA(C.harvest, .08), border: `1px solid ${hexA(C.harvest, .4)}` }}>
                <div style={{ fontSize: 12.5, color: C.fernDk, fontWeight: 600, marginBottom: 6 }}>Culling <span style={{ color: C.harvest }}>{selInd.name}</span> — meat weight (optional)</div>
                <div style={{ display: "flex", gap: 6, flexWrap: "wrap", alignItems: "center" }}>
                  <input type="number" min="0" step="any" value={draft.qty} onChange={(e) => setDraft((s) => ({ ...s, qty: e.target.value }))} placeholder="weight" style={{ ...inpS, flex: "1 1 80px" }} />
                  <select value={draft.unit} onChange={(e) => setDraft((s) => ({ ...s, unit: e.target.value }))} style={{ ...inpS, flex: "0 0 auto", width: "auto" }}>{["kg", "g", "lb"].map((u) => <option key={u} value={u}>{u}</option>)}</select>
                  <input type="date" value={draft.date} onChange={(e) => setDraft((s) => ({ ...s, date: e.target.value }))} style={{ ...inpS, flex: "1 1 120px", fontSize: 12 }} />
                  <input value={draft.note} onChange={(e) => setDraft((s) => ({ ...s, note: e.target.value }))} placeholder="note (optional)" style={{ ...inpS, flex: "1 1 120px" }} />
                </div>
                <button onClick={add} style={{ ...btn(C.harvest), marginTop: 8, width: "100%", justifyContent: "center" }}><Check size={14} /> Confirm cull</button>
              </div>}
              <p style={{ fontSize: 11, color: C.muted, margin: "8px 0 0" }}><button onClick={() => { setManual(true); setSelInd(null); setPickSp(null); }} style={linkBtn}>or log a one-off label</button> (for an animal that isn't in your list)</p>
            </>}
          </>) : (<>
            <div style={{ display: "flex", gap: 6, flexWrap: "wrap", alignItems: "center" }}>
              <input value={draft.animal} onChange={(e) => setDraft((s) => ({ ...s, animal: e.target.value }))} placeholder="animal / label" style={{ ...inpS, flex: "1 1 110px" }} />
              <select value={draft.species} onChange={(e) => setDraft((s) => ({ ...s, species: e.target.value }))} style={{ ...inpS, flex: "0 0 auto", width: "auto" }}>{Object.entries(SPECIES).map(([k, v]) => <option key={k} value={k}>{v.label}</option>)}</select>
              <input type="number" min="0" step="any" value={draft.qty} onChange={(e) => setDraft((s) => ({ ...s, qty: e.target.value }))} placeholder="weight" style={{ ...inpS, flex: "0 0 80px" }} />
              <select value={draft.unit} onChange={(e) => setDraft((s) => ({ ...s, unit: e.target.value }))} style={{ ...inpS, flex: "0 0 auto", width: "auto" }}>{["kg", "g", "lb"].map((u) => <option key={u} value={u}>{u}</option>)}</select>
              <input type="date" value={draft.date} onChange={(e) => setDraft((s) => ({ ...s, date: e.target.value }))} style={{ ...inpS, flex: "1 1 120px", fontSize: 12 }} />
              <input value={draft.note} onChange={(e) => setDraft((s) => ({ ...s, note: e.target.value }))} placeholder="note (optional)" style={{ ...inpS, flex: "1 1 120px" }} />
              <button onClick={add} style={{ ...btn(C.harvest), flex: "0 0 auto" }}><Plus size={14} /> Add</button>
            </div>
            <p style={{ fontSize: 11, color: C.muted, margin: "8px 0 0" }}>A one-off entry doesn't archive an animal. {haveAnimals ? <button onClick={() => setManual(false)} style={linkBtn}>back to picking an animal</button> : null}</p>
          </>)}
        </>}
      </div>

      <div style={{ ...card }}>
        <strong style={{ fontSize: 13.5, color: C.fernDk }}>🥩 Meat log</strong>
        {entries.length === 0 ? <p style={{ fontSize: 12.5, color: C.muted, margin: "8px 0 0" }}>Nothing yet. Cull an animal for meat above or in the Animals tab.</p>
        : <><div style={{ maxHeight: 360, overflowY: "auto", marginTop: 8 }}>
            {(() => {
              const groups = {}; entries.forEach((e) => { const d = e.date || "—"; (groups[d] = groups[d] || []).push(e); });
              const unitStr = (list) => { const u = {}; list.forEach((x) => { const un = x.unit || "kg"; u[un] = Math.round(((u[un] || 0) + (Number(x.qty) || 0)) * 100) / 100; }); return Object.entries(u).filter(([, q]) => q > 0).map(([un, q]) => `${q} ${un}`).join(" + ") || "no weight"; };
              return Object.keys(groups).sort((a, b) => b.localeCompare(a)).map((day) => (
                <div key={day} style={{ marginBottom: 6 }}>
                  <div style={{ display: "flex", alignItems: "baseline", justifyContent: "space-between", gap: 8, padding: "6px 0 4px", borderBottom: `2px solid ${hexA(C.harvest, .4)}` }}>
                    <strong style={{ fontSize: 12.5, color: C.fernDk }}>{day === "—" ? "No date" : fmtDate(day)}</strong>
                    <span style={{ fontSize: 12, color: C.harvest, fontWeight: 600 }}>{groups[day].length} animal{groups[day].length === 1 ? "" : "s"} · {unitStr(groups[day])}</span>
                  </div>
                  {groups[day].map((e) => (
                    <div key={e.id} style={{ display: "flex", flexDirection: "column", gap: 4, padding: "6px 0", borderBottom: `1px solid ${C.line}` }}>
                      <div style={{ display: "flex", gap: 6, alignItems: "center", flexWrap: "wrap" }}>
                        <input type="date" value={e.date || ""} onChange={(ev) => edit(e.id, { date: ev.target.value })} style={{ ...inpS, flex: "0 0 auto", width: "auto", fontSize: 12 }} />
                        <span style={{ fontSize: 13 }}>{SPECIES[e.species]?.emoji || "🥩"}</span>
                        <input type="number" min="0" step="any" value={e.qty ?? ""} onChange={(ev) => edit(e.id, { qty: ev.target.value === "" ? null : Number(ev.target.value) })} placeholder="weight" style={{ ...inpS, flex: "0 0 70px" }} />
                        <select value={e.unit || "kg"} onChange={(ev) => edit(e.id, { unit: ev.target.value })} style={{ ...inpS, flex: "0 0 auto", width: "auto", fontSize: 12 }}>{["kg", "g", "lb"].map((u) => <option key={u} value={u}>{u}</option>)}</select>
                        <span style={{ flex: 1 }} />
                        <ConfirmButton onConfirm={() => remove(e.id)} style={{ ...iconBtn, color: C.beet }} armedLabel="Delete?"><Trash2 size={13} /></ConfirmButton>
                      </div>
                      <div style={{ fontSize: 11, color: C.muted }}><strong style={{ color: C.ink, fontWeight: 600 }}>{e.animal}</strong>{e.klass ? ` · ${e.klass}` : ""} · {SPECIES[e.species]?.label || e.species}</div>
                      <input value={e.note || ""} onChange={(ev) => edit(e.id, { note: ev.target.value || undefined })} placeholder="add a comment…" style={{ ...inpS, fontSize: 12, color: C.muted }} />
                    </div>))}
                </div>));
            })()}
          </div>
          <p style={{ fontSize: 11, color: C.muted, margin: "8px 0 0", lineHeight: 1.5 }}>Grouped by cull date. Overall: {Object.entries(byUnit).map(([u, q]) => `${q} ${u}`).join(", ")} from {entries.length} animal{entries.length === 1 ? "" : "s"}. Edit or remove any entry in place — removing one keeps the animal archived as culled.</p></>}
      </div>
    </div>
  );
}

function PlantLogger({ data, setData, display }) {
  const areas = data.sections.filter((s) => { const u = SECTION_KINDS[s.kind].uses; return u === "beds" || u === "plants"; });
  const [openArea, setOpenArea] = useState(null);
  const [openBed, setOpenBed] = useState(null);
  const [openItem, setOpenItem] = useState(null);
  const [mode, setMode] = useState("harvest");
  const [h, setH] = useState({ qty: "", unit: "handful", note: "", date: todayISO() });
  const [care, setCare] = useState({ note: "", date: todayISO() });
  const [showPick, setShowPick] = useState(false);
  const [pick, setPick] = useState({ crop: "", sel: {}, qty: "", unit: "handful", note: "", date: todayISO() });
  const [showLog, setShowLog] = useState(false);
  const [logFilter, setLogFilter] = useState("all");
  const editHarv = (e, patch) => setData((d) => {
    if (e.src === "mixed") return { ...d, harvests: (d.harvests || []).map((h) => h.id !== e.id ? h : { ...h, ...patch }) };
    return { ...d, sections: d.sections.map((s) => { if (s.id !== e.sectionId) return s;
      if (e.src === "bed") return { ...s, beds: (s.beds || []).map((b) => b.id !== e.bedId ? b : { ...b, plantings: (b.plantings || []).map((p) => p.id !== e.itemId ? p : { ...p, ferts: (p.ferts || []).map((f) => f.id !== e.fertId ? f : { ...f, ...patch }) }) }) };
      return { ...s, plants: (s.plants || []).map((p) => p.id !== e.itemId ? p : { ...p, ferts: (p.ferts || []).map((f) => f.id !== e.fertId ? f : { ...f, ...patch }) }) }; }) }; });
  const removeHarv = (e) => setData((d) => {
    if (e.src === "mixed") return { ...d, harvests: (d.harvests || []).filter((h) => h.id !== e.id) };
    return { ...d, sections: d.sections.map((s) => { if (s.id !== e.sectionId) return s;
      if (e.src === "bed") return { ...s, beds: (s.beds || []).map((b) => b.id !== e.bedId ? b : { ...b, plantings: (b.plantings || []).map((p) => p.id !== e.itemId ? p : { ...p, ferts: (p.ferts || []).filter((f) => f.id !== e.fertId) }) }) };
      return { ...s, plants: (s.plants || []).map((p) => p.id !== e.itemId ? p : { ...p, ferts: (p.ferts || []).filter((f) => f.id !== e.fertId) }) }; }) }; });

  const addToPlanting = (sectionId, bedId, pid, entry) => setData((d) => ({ ...d, sections: d.sections.map((s) => s.id !== sectionId ? s : { ...s, beds: (s.beds || []).map((b) => b.id !== bedId ? b : { ...b, plantings: (b.plantings || []).map((p) => p.id !== pid ? p : { ...p, ferts: [...(p.ferts || []), entry] }) }) }) }));
  const addToMarker = (sectionId, mid, entry) => setData((d) => ({ ...d, sections: d.sections.map((s) => s.id !== sectionId ? s : { ...s, plants: (s.plants || []).map((p) => p.id !== mid ? p : { ...p, ferts: [...(p.ferts || []), entry] }) }) }));
  const logHarvest = (write) => { if (h.qty === "" && !h.note.trim()) return; write({ id: uid(), date: h.date || todayISO(), type: "harvest", qty: h.qty === "" ? null : Number(h.qty), unit: h.unit, what: h.note.trim() || undefined }); setH({ qty: "", unit: h.unit, note: "", date: todayISO() }); };
  const logCare = (write) => { if (!care.note.trim()) return; write({ id: uid(), date: care.date || todayISO(), what: care.note.trim() }); setCare({ note: "", date: todayISO() }); };

  const allCrops = [...new Set(areas.flatMap((s) => SECTION_KINDS[s.kind].uses === "beds"
    ? (s.beds || []).flatMap((b) => bedPlantings(b).filter((p) => !plantingRemoved(p)).map((p) => p.plant))
    : (s.plants || []).map((p) => p.plant)).filter(Boolean))].sort();
  const pickCrop = pick.crop || allCrops[0] || "";
  const pickTargets = (() => { const out = []; areas.forEach((s) => { if (SECTION_KINDS[s.kind].uses === "beds") (s.beds || []).forEach((b) => bedPlantings(b).filter((p) => !plantingRemoved(p) && p.plant === pickCrop).forEach((p) => out.push({ key: p.id, label: `${b.name} · ${s.name}${p.variety ? ` (${p.variety})` : ""}`, write: (e) => addToPlanting(s.id, b.id, p.id, e) })));
    else (s.plants || []).filter((p) => p.plant === pickCrop).forEach((p, i) => out.push({ key: p.id, label: `${s.name}${(s.plants || []).filter((x) => x.plant === pickCrop).length > 1 ? ` #${i + 1}` : ""}`, write: (e) => addToMarker(s.id, p.id, e) })); }); return out; })();
  const pickChosen = pickTargets.filter((t) => pick.sel[t.key] !== false);
  const doPick = () => { if (!pickCrop) return; const total = pick.qty === "" ? null : Number(pick.qty); if (total == null && !pick.note.trim()) return;
    if (!pickChosen.length) { setData((d) => ({ ...d, harvests: [...(d.harvests || []), { id: uid(), date: pick.date || todayISO(), plant: pickCrop, qty: total, unit: pick.unit, what: pick.note.trim() || undefined }] })); }
    else { const share = total != null ? Math.round((total / pickChosen.length) * 100) / 100 : null; pickChosen.forEach((t) => t.write({ id: uid(), date: pick.date || todayISO(), type: "harvest", qty: share, unit: pick.unit, what: pick.note.trim() || undefined })); }
    setPick((s) => ({ ...s, qty: "", note: "" })); setShowPick(false); };

  const leaf = (it) => { const sel = openItem === it.key; const picks = (it.obj.ferts || []).filter((f) => f.type === "harvest").length; const cares = (it.obj.ferts || []).filter((f) => f.type !== "harvest" && f.type !== "task").length; const last = (it.obj.ferts || []).slice(-1)[0];
    return (
      <div key={it.key} style={{ border: `1px solid ${sel ? hexA(C.harvest, .6) : C.line}`, borderRadius: 9, background: sel ? hexA(C.harvest, .07) : C.panel2, overflow: "hidden" }}>
        <button onClick={() => { setOpenItem(sel ? null : it.key); setMode("harvest"); }} style={{ width: "100%", textAlign: "left", cursor: "pointer", background: "transparent", border: "none", padding: "8px 11px", display: "flex", alignItems: "center", gap: 8 }}>
          <span style={{ flex: 1, fontSize: 13.5, color: C.ink, fontWeight: 600 }}>{it.plant}{it.sub ? <span style={{ fontWeight: 400, color: C.muted, fontSize: 12 }}> · {it.sub}</span> : null}</span>
          {(picks > 0 || cares > 0) && <span style={{ fontSize: 11, color: C.muted }}>{picks > 0 ? `${picks} pick${picks === 1 ? "" : "s"}` : ""}{picks > 0 && cares > 0 ? " · " : ""}{cares > 0 ? `${cares} fed` : ""}</span>}
          <span style={{ color: sel ? C.harvest : C.muted, fontSize: 12 }}>{sel ? "▾" : "log ›"}</span>
        </button>
        {sel && <div style={{ padding: "0 11px 11px" }}>
          <div style={{ display: "flex", gap: 6, marginBottom: 8 }}>
            {[["harvest", "🧺 Harvest"], ["care", "💧 Feed / spray"]].map(([m, l]) => (
              <button key={m} onClick={() => setMode(m)} style={{ ...chip, cursor: "pointer", padding: "5px 11px", fontSize: 12, background: mode === m ? C.fern : "#fff", color: mode === m ? "#fff" : C.muted, border: `1px solid ${mode === m ? C.fern : C.line}` }}>{l}</button>))}
          </div>
          {mode === "harvest" ? (
            <div style={{ display: "flex", gap: 6, flexWrap: "wrap", alignItems: "center" }}>
              <input type="number" min="0" step="any" value={h.qty} onChange={(e) => setH((s) => ({ ...s, qty: e.target.value }))} placeholder="how much" style={{ ...inpS, flex: "1 1 80px" }} />
              <select value={h.unit} onChange={(e) => setH((s) => ({ ...s, unit: e.target.value }))} style={{ ...inpS, flex: "0 0 auto", width: "auto" }}>{H_UNITS.map((u) => <option key={u} value={u}>{u}</option>)}</select>
              <input type="date" value={h.date} onChange={(e) => setH((s) => ({ ...s, date: e.target.value }))} style={{ ...inpS, flex: "1 1 120px", fontSize: 12 }} />
              <input value={h.note} onChange={(e) => setH((s) => ({ ...s, note: e.target.value }))} onKeyDown={(e) => e.key === "Enter" && logHarvest(it.write)} placeholder="note (optional)" style={{ ...inpS, flex: "1 1 120px" }} />
              <button onClick={() => logHarvest(it.write)} style={{ ...btn(C.harvest), flex: "0 0 auto" }}><Plus size={14} /> Log pick</button>
            </div>
          ) : (
            <div style={{ display: "flex", gap: 6, flexWrap: "wrap", alignItems: "center" }}>
              <input type="date" value={care.date} onChange={(e) => setCare((s) => ({ ...s, date: e.target.value }))} style={{ ...inpS, flex: "1 1 120px", fontSize: 12 }} />
              <input value={care.note} onChange={(e) => setCare((s) => ({ ...s, note: e.target.value }))} onKeyDown={(e) => e.key === "Enter" && logCare(it.write)} placeholder="e.g. blood & bone, copper spray, seaweed" style={{ ...inpS, flex: "1 1 150px" }} />
              <button onClick={() => logCare(it.write)} style={{ ...btn(C.fern), flex: "0 0 auto" }}><Plus size={14} /> Log feed/spray</button>
            </div>
          )}
          {last && <p style={{ fontSize: 11, color: C.muted, margin: "7px 0 0" }}>Last: {fmtDate(last.date)} — {last.type === "harvest" ? `picked${last.qty != null ? ` ${last.qty} ${last.unit || ""}` : ""}` : (last.what || "care")}</p>}
        </div>}
      </div>); };

  if (!areas.length) return <div style={{ ...card, color: C.muted, fontSize: 13.5 }}>No garden areas yet. Add a garden, orchard or berry patch on the property map (full view) and your plants will show here to log against.</div>;

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
      <div>
        {!showPick ? <button onClick={() => setShowPick(true)} style={{ ...btn(C.harvest), width: "100%", justifyContent: "center" }}><Cherry size={15} /> Log a harvest (pick the beds)</button>
        : (
          <div style={{ ...card, padding: 12 }}>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 8 }}>
              <strong style={{ fontSize: 13.5, color: C.fernDk }}><Cherry size={14} color={C.beet} style={{ verticalAlign: -2, marginRight: 4 }} />Log a harvest</strong>
              <button onClick={() => setShowPick(false)} style={iconBtn}><X size={16} /></button>
            </div>
            {allCrops.length === 0 ? <p style={{ fontSize: 12.5, color: C.muted, margin: 0 }}>Nothing growing yet to harvest.</p> : <>
              <label style={lblS}>Crop</label>
              <select value={pickCrop} onChange={(e) => setPick((s) => ({ ...s, crop: e.target.value, sel: {} }))} style={inpS}>{allCrops.map((c) => <option key={c} value={c}>{c}</option>)}</select>
              <label style={lblS}>Which beds did it come from?</label>
              {pickTargets.length === 0 ? <p style={{ fontSize: 12, color: C.muted, margin: 0 }}>No live plantings of {pickCrop} — it'll log as a general pick.</p>
                : <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>{pickTargets.map((t) => { const onSel = pick.sel[t.key] !== false; return (
                  <button key={t.key} onClick={() => setPick((s) => ({ ...s, sel: { ...s.sel, [t.key]: !onSel } }))} style={{ display: "flex", alignItems: "center", gap: 8, textAlign: "left", cursor: "pointer", background: onSel ? hexA(C.fern, .1) : C.panel2, border: `1px solid ${onSel ? hexA(C.fern, .5) : C.line}`, borderRadius: 8, padding: "6px 10px" }}>
                    <span style={{ width: 16, height: 16, borderRadius: 4, border: `1px solid ${onSel ? C.fern : C.line}`, background: onSel ? C.fern : "#fff", color: "#fff", display: "inline-flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>{onSel && <Check size={12} />}</span>
                    <span style={{ fontSize: 13, color: C.ink }}>{t.label}</span>
                  </button>); })}</div>}
              <div style={{ display: "flex", gap: 6, flexWrap: "wrap", alignItems: "center", marginTop: 8 }}>
                <input type="number" min="0" step="any" value={pick.qty} onChange={(e) => setPick((s) => ({ ...s, qty: e.target.value }))} placeholder="total" style={{ ...inpS, flex: "1 1 70px" }} />
                <select value={pick.unit} onChange={(e) => setPick((s) => ({ ...s, unit: e.target.value }))} style={{ ...inpS, flex: "0 0 auto", width: "auto" }}>{H_UNITS.map((u) => <option key={u} value={u}>{u}</option>)}</select>
                <input type="date" value={pick.date} onChange={(e) => setPick((s) => ({ ...s, date: e.target.value }))} style={{ ...inpS, flex: "1 1 120px", fontSize: 12 }} />
              </div>
              <input value={pick.note} onChange={(e) => setPick((s) => ({ ...s, note: e.target.value }))} placeholder="note (optional)" style={{ ...inpS, marginTop: 6 }} />
              {pick.qty !== "" && pickChosen.length > 1 && <p style={{ fontSize: 11, color: C.muted, margin: "6px 0 0" }}>Splits as ~{Math.round((Number(pick.qty) / pickChosen.length) * 100) / 100} {pick.unit} across {pickChosen.length} beds.</p>}
              <button onClick={doPick} style={{ ...btn(C.harvest), marginTop: 8, width: "100%", justifyContent: "center" }}><Plus size={14} /> Log harvest{pickChosen.length ? ` to ${pickChosen.length} bed${pickChosen.length === 1 ? "" : "s"}` : ""}</button>
            </>}
          </div>
        )}
      </div>

      <div style={{ ...card }}>
        {!showLog ? <button onClick={() => setShowLog(true)} style={{ ...btnOutline(C.fern), width: "100%", justifyContent: "center" }}><FileText size={14} /> View / edit harvest log</button>
        : (() => {
          const out = [];
          data.sections.forEach((s) => { const uses = SECTION_KINDS[s.kind]?.uses;
            if (uses === "beds") (s.beds || []).forEach((b) => bedPlantings(b).forEach((p) => (p.ferts || []).forEach((f) => { if (f.type === "harvest") out.push({ src: "bed", sectionId: s.id, bedId: b.id, itemId: p.id, fertId: f.id, plant: p.plant, where: `${b.name} · ${s.name}`, date: f.date, qty: f.qty, unit: f.unit, what: f.what }); })));
            else if (uses === "plants") (s.plants || []).forEach((p) => (p.ferts || []).forEach((f) => { if (f.type === "harvest") out.push({ src: "marker", sectionId: s.id, itemId: p.id, fertId: f.id, plant: p.plant, where: s.name, date: f.date, qty: f.qty, unit: f.unit, what: f.what }); })); });
          (data.harvests || []).forEach((h) => { const sn = h.section ? data.sections.find((s) => s.id === h.section)?.name : null; out.push({ src: "mixed", id: h.id, plant: h.plant, where: sn ? `mixed · ${sn}` : "mixed / any bed", date: h.date, qty: h.qty, unit: h.unit, what: h.what }); });
          out.sort((a, b) => (b.date || "").localeCompare(a.date || ""));
          const crops = [...new Set(out.map((e) => e.plant).filter(Boolean))].sort();
          const entries = logFilter === "all" ? out : out.filter((e) => e.plant === logFilter);
          const totalPicks = out.length;
          return (<>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 8 }}>
              <strong style={{ fontSize: 13.5, color: C.fernDk }}>🧺 Harvest log</strong>
              <button onClick={() => setShowLog(false)} style={iconBtn}><X size={16} /></button>
            </div>
            {crops.length > 1 && <div style={{ display: "flex", flexWrap: "wrap", gap: 5, marginBottom: 8 }}>
              <button onClick={() => setLogFilter("all")} style={{ ...chip, cursor: "pointer", padding: "4px 10px", background: logFilter === "all" ? C.fern : C.panel2, color: logFilter === "all" ? "#fff" : C.muted, border: `1px solid ${logFilter === "all" ? C.fern : C.line}` }}>All ({out.length})</button>
              {crops.map((c) => { const n = out.filter((e) => e.plant === c).length; return <button key={c} onClick={() => setLogFilter(c)} style={{ ...chip, cursor: "pointer", padding: "4px 10px", background: logFilter === c ? C.fern : C.panel2, color: logFilter === c ? "#fff" : C.muted, border: `1px solid ${logFilter === c ? C.fern : C.line}` }}>{c} ({n})</button>; })}
            </div>}
            {entries.length === 0 ? <p style={{ fontSize: 12.5, color: C.muted, margin: 0 }}>{out.length === 0 ? "Nothing harvested yet. Log a pick above and it'll appear here." : "No picks of this crop."}</p>
            : <div style={{ maxHeight: 340, overflowY: "auto", display: "flex", flexDirection: "column", gap: 4 }}>
                {entries.map((e) => (
                  <div key={e.src + (e.fertId || e.id)} style={{ display: "flex", flexDirection: "column", gap: 4, padding: "6px 0", borderBottom: `1px solid ${C.line}` }}>
                    <div style={{ display: "flex", gap: 6, alignItems: "center", flexWrap: "wrap" }}>
                      <input type="date" value={e.date || ""} onChange={(ev) => editHarv(e, { date: ev.target.value })} style={{ ...inpS, flex: "0 0 auto", width: "auto", fontSize: 12 }} />
                      <span style={{ fontSize: 13 }}>🧺</span>
                      <input type="number" min="0" step="any" value={e.qty ?? ""} onChange={(ev) => editHarv(e, { qty: ev.target.value === "" ? null : Number(ev.target.value) })} placeholder="qty" style={{ ...inpS, flex: "0 0 64px" }} />
                      <select value={e.unit || "handful"} onChange={(ev) => editHarv(e, { unit: ev.target.value })} style={{ ...inpS, flex: "0 0 auto", width: "auto", fontSize: 12 }}>{H_UNITS.map((u) => <option key={u} value={u}>{u}</option>)}</select>
                      <span style={{ flex: 1 }} />
                      <ConfirmButton onConfirm={() => removeHarv(e)} style={{ ...iconBtn, color: C.beet }} armedLabel="Delete?"><Trash2 size={13} /></ConfirmButton>
                    </div>
                    <div style={{ fontSize: 11, color: C.muted }}><strong style={{ color: C.ink, fontWeight: 600 }}>{e.plant}</strong> · {e.where}</div>
                    <input value={e.what || ""} onChange={(ev) => editHarv(e, { what: ev.target.value || undefined })} placeholder="add a comment…" style={{ ...inpS, fontSize: 12, color: C.muted }} />
                  </div>))}
              </div>}
            <p style={{ fontSize: 11, color: C.muted, margin: "8px 0 0", lineHeight: 1.5 }}>Edit any date, amount or note in place — changes save straight away. {totalPicks} pick{totalPicks === 1 ? "" : "s"} logged in total.</p>
          </>); })()}
      </div>
      {areas.map((s) => { const k = SECTION_KINDS[s.kind]; const KI = k.icon; const on = openArea === s.id; const usesBeds = SECTION_KINDS[s.kind].uses === "beds";
        const plantCount = usesBeds ? (s.beds || []).reduce((n, b) => n + bedPlantings(b).filter((p) => !plantingRemoved(p)).length, 0) : (s.plants || []).length;
        return (
        <div key={s.id} style={{ border: `1px solid ${on ? hexA(k.color, .5) : C.line}`, borderRadius: 12, background: C.panel, overflow: "hidden" }}>
          <button onClick={() => { setOpenArea(on ? null : s.id); setOpenBed(null); setOpenItem(null); }} style={{ width: "100%", textAlign: "left", cursor: "pointer", background: on ? hexA(k.color, .12) : "transparent", border: "none", padding: "11px 12px", display: "flex", alignItems: "center", gap: 10 }}>
            <KI size={18} color={k.color} />
            <span style={{ flex: 1, fontFamily: display, fontSize: 16, fontWeight: 600, color: C.fernDk }}>{s.name}</span>
            <span style={{ fontSize: 12, color: C.muted }}>{usesBeds ? `${(s.beds || []).length} bed${(s.beds || []).length === 1 ? "" : "s"}` : `${plantCount} plant${plantCount === 1 ? "" : "s"}`}</span>
            <span style={{ color: C.muted, fontSize: 14 }}>{on ? "▾" : "▸"}</span>
          </button>
          {on && <div style={{ padding: "0 12px 12px", display: "flex", flexDirection: "column", gap: 6 }}>
            {usesBeds ? (
              (s.beds || []).length === 0 ? <p style={{ fontSize: 12.5, color: C.muted }}>No beds here yet.</p>
              : (s.beds || []).map((b) => { const bOn = openBed === b.id; const plist = bedPlantings(b).filter((p) => !plantingRemoved(p));
                return (
                <div key={b.id} style={{ border: `1px solid ${bOn ? hexA(k.color, .4) : C.line}`, borderRadius: 10, background: bOn ? hexA(k.color, .06) : "#fff", overflow: "hidden" }}>
                  <button onClick={() => { setOpenBed(bOn ? null : b.id); setOpenItem(null); }} style={{ width: "100%", textAlign: "left", cursor: "pointer", background: "transparent", border: "none", padding: "9px 11px", display: "flex", alignItems: "center", gap: 8 }}>
                    <Grid3x3 size={14} color={k.color} />
                    <span style={{ flex: 1, fontSize: 14, color: C.fernDk, fontWeight: 600 }}>{b.name}</span>
                    <span style={{ fontSize: 11, color: C.muted }}>{plist.length} group{plist.length === 1 ? "" : "s"}</span>
                    <span style={{ color: C.muted, fontSize: 13 }}>{bOn ? "▾" : "▸"}</span>
                  </button>
                  {bOn && <div style={{ padding: "0 10px 10px", display: "flex", flexDirection: "column", gap: 5 }}>
                    {plist.length === 0 ? <p style={{ fontSize: 12, color: C.muted, margin: 0 }}>Nothing growing in this bed.</p>
                      : plist.map((p) => leaf({ key: p.id, plant: p.plant, sub: p.variety || "", obj: p, write: (e) => addToPlanting(s.id, b.id, p.id, e) }))}
                  </div>}
                </div>); })
            ) : (
              (s.plants || []).length === 0 ? <p style={{ fontSize: 12.5, color: C.muted }}>Nothing planted here yet.</p>
              : (s.plants || []).map((p) => leaf({ key: p.id, plant: p.plant, sub: "", obj: p, write: (e) => addToMarker(s.id, p.id, e) }))
            )}
          </div>}
        </div>); })}
    </div>
  );
}

// "Which hens laid these?" — split a collection among the hens in that mob. Stored on the egg entry as byHen { henId: eggs }.
function AssignEggs({ mob, qty, value, onSave, onClose }) {
  const all = mob.individuals || [];
  const layers = all.filter((a) => a.klass === "Hen" || a.klass === "Pullet");
  const list = layers.length ? layers : all;
  const [counts, setCounts] = useState(() => { const o = {}; all.forEach((a) => { const n = Number((value || {})[a.id]); if (n > 0) o[a.id] = n; }); return o; });
  const total = Object.values(counts).reduce((n, v) => n + v, 0);
  const left = qty - total;
  const bump = (id, d) => setCounts((c) => { const cur = c[id] || 0; if (d > 0 && total >= qty) return c; const next = Math.max(0, cur + d); const o = { ...c }; if (next) o[id] = next; else delete o[id]; return o; });
  const save = () => { onSave(Object.keys(counts).length ? counts : undefined); onClose(); };
  return (
    <div data-assign-eggs style={{ flexBasis: "100%", marginTop: 4, padding: 10, border: `1px solid ${hexA(C.harvest, .5)}`, borderRadius: 10, background: hexA(C.harvest, .07) }}>
      <div style={{ fontSize: 12.5, fontWeight: 600, color: C.fernDk }}>Which hens laid these {qty} egg{qty === 1 ? "" : "s"}?</div>
      {all.length === 0 ? <p style={{ fontSize: 12, color: C.muted, margin: "6px 0" }}>There are no hens in this mob yet — add them under Animals first.</p> : <>
        <div style={{ fontSize: 12, margin: "4px 0 6px", color: left < 0 ? C.beet : left === 0 ? C.fern : C.muted }}>{left < 0 ? `${-left} more assigned than were collected — lower some counts.` : left === 0 ? "All assigned." : `${left} not assigned yet — that's fine, leave them if you don't know.`}</div>
        <div style={{ maxHeight: 260, overflowY: "auto", display: "flex", flexDirection: "column", gap: 4 }}>
          {list.map((a) => { const n = counts[a.id] || 0; return (
            <div key={a.id} style={{ display: "flex", alignItems: "center", gap: 8, padding: "4px 8px", background: n ? "#fff" : C.panel2, border: `1px solid ${n ? hexA(C.harvest, .6) : C.line}`, borderRadius: 8 }}>
              <span style={{ flex: 1, minWidth: 0, fontSize: 13, color: C.ink, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{a.name}{a.breed ? <span style={{ fontSize: 11, color: C.muted }}> · {a.breed}</span> : null}</span>
              <button onClick={() => bump(a.id, -1)} disabled={!n} title="One fewer" style={{ ...chip, cursor: n ? "pointer" : "default", padding: "4px 12px", fontSize: 15, lineHeight: 1, background: C.panel2, color: C.muted, border: `1px solid ${C.line}`, opacity: n ? 1 : .4 }}>−</button>
              <span style={{ minWidth: 20, textAlign: "center", fontSize: 14, fontWeight: 600, color: n ? C.fernDk : C.muted }}>{n}</span>
              <button onClick={() => bump(a.id, 1)} disabled={total >= qty} title="One more" style={{ ...chip, cursor: total >= qty ? "default" : "pointer", padding: "4px 12px", fontSize: 15, lineHeight: 1, background: C.fern, color: "#fff", border: `1px solid ${C.fern}`, opacity: total >= qty ? .4 : 1 }}>+</button>
            </div>); })}
        </div></>}
      <div style={{ display: "flex", gap: 6, marginTop: 8 }}>
        {all.length > 0 && <button onClick={save} disabled={left < 0} style={{ ...btn(left < 0 ? C.muted : C.fern), opacity: left < 0 ? .55 : 1 }}><Check size={13} /> Save</button>}
        <button onClick={onClose} style={btnOutline(C.muted)}>{all.length > 0 ? "Cancel" : "Close"}</button>
      </div>
    </div>);
}

// Collect eggs — one row per chicken mob. Used on the Eggs tab and at the foot of each coop's own page, so both log exactly the same thing.
function EggCollect({ data, setData, rows }) {
  const [egg, setEgg] = useState({});
  const [eggDate, setEggDate] = useState(todayISO());
  const [lastLogged, setLastLogged] = useState({}); // mobId -> the egg entry just logged, so "assign to hens" can offer itself
  const [assignOpen, setAssignOpen] = useState(null); // an egg entry id whose hen list is open
  const sectionOf = (id) => data.sections.find((x) => x.id === id);
  const editEgg = (sectionId, mobId, id, patch) => setData((d) => ({ ...d, sections: d.sections.map((x) => x.id !== sectionId ? x : { ...x, mobs: (x.mobs || []).map((m) => m.id !== mobId ? m : { ...m, ferts: (m.ferts || []).map((f) => f.id !== id ? f : { ...f, ...patch }) }) }) }));
  const logEggs = (sectionId, mobId) => { const n = Number(egg[mobId]); if (!n) return; const id = uid();
    setData((d) => ({ ...d, sections: d.sections.map((s) => s.id !== sectionId ? s : { ...s, mobs: (s.mobs || []).map((m) => m.id !== mobId ? m : { ...m, ferts: [...(m.ferts || []), { id, date: eggDate || todayISO(), type: "eggs", qty: n, unit: "eggs" }] }) }) }));
    setLastLogged((s) => ({ ...s, [mobId]: id })); setEgg((s) => ({ ...s, [mobId]: "" })); };
  return (
    <>
        <div style={{ marginTop: 6, marginBottom: 8 }}><input type="date" value={eggDate} onChange={(e) => setEggDate(e.target.value)} style={{ ...inpS, width: "auto", fontSize: 12 }} /></div>
        {rows.length === 0 ? <p style={{ fontSize: 12.5, color: C.muted, margin: 0 }}>No chicken mobs yet. Add one in Animals first.</p>
          : rows.map(({ m, area, sectionId }) => { const enteredToday = (m.ferts || []).some((f) => f.type === "eggs" && f.date === todayISO()); const todayQty = (m.ferts || []).filter((f) => f.type === "eggs" && f.date === todayISO()).reduce((n, f) => n + (Number(f.qty) || 0), 0); const justE = lastLogged[m.id] ? (m.ferts || []).find((f) => f.id === lastLogged[m.id]) : null; return (
            <div key={m.id} style={{ display: "flex", gap: 6, alignItems: "center", flexWrap: "wrap", padding: "6px 0", borderBottom: `1px solid ${C.line}` }}>
              <span style={{ flex: "1 1 120px", fontSize: 13, color: C.ink }}>{m.name || "Chickens"} <span style={{ color: C.muted, fontSize: 11 }}>· {area} · {mobHead(m)} birds</span>
                {enteredToday && <span style={{ ...chip, marginLeft: 6, fontSize: 10, padding: "1px 7px", background: hexA(C.fern, .16), color: C.fern, border: "none" }}><Check size={10} style={{ verticalAlign: -1 }} /> {todayQty} in today</span>}
                {eggsHeldOn(sectionOf(sectionId), eggDate || todayISO()) && <span data-egg-held-chip style={{ ...chip, marginLeft: 6, fontSize: 10, padding: "1px 7px", background: hexA(C.beet, .14), color: C.beet, border: "none" }}>🚫 on hold — not for eating</span>}</span>
              <input type="number" min="0" step="1" value={egg[m.id] || ""} onChange={(e) => setEgg((s) => ({ ...s, [m.id]: e.target.value }))} onKeyDown={(e) => e.key === "Enter" && logEggs(sectionId, m.id)} placeholder="eggs" style={{ ...inpS, flex: "0 0 80px" }} />
              <button onClick={() => logEggs(sectionId, m.id)} style={btn(C.harvest)}><Plus size={14} /></button>
              {justE && mobHead(m) > 0 && assignOpen !== justE.id && (() => { const got = Object.values(justE.byHen || {}).reduce((n, v) => n + (Number(v) || 0), 0); return (
                <button data-assign-btn onClick={() => setAssignOpen(justE.id)} style={{ ...btnOutline(C.fern), flexBasis: "100%", justifyContent: "center", padding: "6px 12px", fontSize: 12.5 }}>🐔 {got ? `Assigned ${got} of ${justE.qty} — change` : `Assign the ${justE.qty} egg${justE.qty === 1 ? "" : "s"} to hens`}</button>); })()}
              {justE && assignOpen === justE.id && <AssignEggs mob={m} qty={Number(justE.qty) || 0} value={justE.byHen} onSave={(v) => editEgg(sectionId, m.id, justE.id, { byHen: v })} onClose={() => setAssignOpen(null)} />}
            </div>); })}
        <p style={{ fontSize: 11, color: C.muted, margin: "8px 0 0" }}>A green ✓ means eggs have already been logged for today. The date above lets you back-date a collection.</p>
    </>);
}

function EggLogger({ data, setData, display }) {
  const money = (n) => "$" + (Number(n) || 0).toFixed(2);
  const coops = data.sections.filter((s) => SECTION_KINDS[s.kind].uses === "stock");
  const chickenMobs = coops.flatMap((s) => (s.mobs || []).filter((m) => m.species === "chicken").map((m) => ({ m, area: s.name, sectionId: s.id })));
  const [assignOpen, setAssignOpen] = useState(null); // an egg entry id whose hen list is open
  const sectionOf = (id) => data.sections.find((x) => x.id === id);
  const holdsNow = coops.map((x) => ({ s: x, h: holdSummary(x) })).filter((x) => x.h);
  const [feedDraft, setFeedDraft] = useState({ date: todayISO(), cost: "", kg: "", note: "" });
  const [saleDraft, setSaleDraft] = useState({ date: todayISO(), eggs: "", amount: "", note: "" });
  const [buyDraft, setBuyDraft] = useState({ date: todayISO(), birds: "", cost: "", note: "" });
  const [birdSaleDraft, setBirdSaleDraft] = useState({ date: todayISO(), birds: "", amount: "", note: "" });
  const ledgerWrite = (fn) => setData((d) => { const L = { feed: [], sales: [], purchases: [], birdSales: [], ...(d.eggLedger || {}) }; return { ...d, eggLedger: fn(L) }; });
  const editLedger = (kind, id, patch) => ledgerWrite((L) => ({ ...L, [kind]: (L[kind] || []).map((x) => x.id !== id ? x : { ...x, ...patch }) }));
  const removeLedger = (kind, id) => ledgerWrite((L) => ({ ...L, [kind]: (L[kind] || []).filter((x) => x.id !== id) }));
  const [showImport, setShowImport] = useState(false);
  const [showLog, setShowLog] = useState(false);
  const [showMoney, setShowMoney] = useState(false);
  const [logFilter, setLogFilter] = useState("all");
  const editEgg = (sectionId, mobId, id, patch) => setData((d) => ({ ...d, sections: d.sections.map((s) => s.id !== sectionId ? s : { ...s, mobs: (s.mobs || []).map((m) => m.id !== mobId ? m : { ...m, ferts: (m.ferts || []).map((f) => f.id !== id ? f : { ...f, ...patch }) }) }) }));
  const removeEgg = (sectionId, mobId, id) => setData((d) => ({ ...d, sections: d.sections.map((s) => s.id !== sectionId ? s : { ...s, mobs: (s.mobs || []).map((m) => m.id !== mobId ? m : { ...m, ferts: (m.ferts || []).filter((f) => f.id !== id) }) }) }));
  const [importText, setImportText] = useState("");
  const [importMob, setImportMob] = useState(() => chickenMobs[0]?.m.id || "");
  const [importMsg, setImportMsg] = useState(null);
  const pad2 = (n) => String(n).padStart(2, "0");
  const parseDate = (str) => { if (!str) return null; const s = str.trim(); let m;
    if ((m = s.match(/^(\d{4})[-/.](\d{1,2})[-/.](\d{1,2})$/))) return `${m[1]}-${pad2(m[2])}-${pad2(m[3])}`;
    if ((m = s.match(/^(\d{1,2})[-/.](\d{1,2})[-/.](\d{2,4})$/))) { let y = m[3]; if (y.length === 2) y = "20" + y; return `${y}-${pad2(m[2])}-${pad2(m[1])}`; }
    const t = Date.parse(s); if (!isNaN(t)) return isoOf(new Date(t)); return null; };
  const numOrNull = (x) => { if (x == null || String(x).trim() === "") return null; const v = parseFloat(String(x).replace(/[^0-9.\-]/g, "")); return isNaN(v) ? null : v; };
  const parsedRows = (() => { const lines = importText.split(/\r?\n/).map((l) => l.trim()).filter(Boolean); if (!lines.length) return [];
    let start = 0; if (!/^\d/.test(lines[0]) && /date|egg|sold|feed|collect|laid/i.test(lines[0])) start = 1;
    const rows = []; for (let i = start; i < lines.length; i++) { const p = lines[i].split(/[,\t;]/).map((x) => x.trim()); const date = parseDate(p[0]); if (!date) continue;
      rows.push({ date, collected: numOrNull(p[1]), sold: numOrNull(p[2]), sale: numOrNull(p[3]), feed: numOrNull(p[4]) }); } return rows; })();
  const sum = (key) => parsedRows.reduce((n, r) => n + (r[key] || 0), 0);
  const doImport = () => { if (!parsedRows.length) return;
    setData((d) => { let sections = d.sections;
      if (importMob) { const eggEntries = parsedRows.filter((r) => r.collected > 0).map((r) => ({ id: uid(), date: r.date, type: "eggs", qty: r.collected, unit: "eggs", imported: true }));
        sections = d.sections.map((s) => ({ ...s, mobs: (s.mobs || []).map((m) => m.id !== importMob ? m : { ...m, ferts: [...(m.ferts || []), ...eggEntries] }) })); }
      const sales = parsedRows.filter((r) => (r.sold || 0) > 0 || (r.sale || 0) > 0).map((r) => ({ id: uid(), date: r.date, eggs: r.sold || 0, amount: r.sale || 0, note: "imported" }));
      const feeds = parsedRows.filter((r) => (r.feed || 0) > 0).map((r) => ({ id: uid(), date: r.date, cost: r.feed, kg: null, note: "imported" }));
      return { ...d, sections, eggLedger: { feed: [], sales: [], purchases: [], birdSales: [], ...(d.eggLedger || {}), feed: [...((d.eggLedger || {}).feed || []), ...feeds], sales: [...((d.eggLedger || {}).sales || []), ...sales] } }; });
    setImportMsg(`Imported ${parsedRows.length} row${parsedRows.length === 1 ? "" : "s"} — ${sum("collected")} eggs collected, ${sum("sold")} sold, ${money(sum("sale"))} sales, ${money(sum("feed"))} feed.`);
    setImportText(""); };

  const addFeed = () => { const cost = Number(feedDraft.cost) || 0; const kg = feedDraft.kg === "" ? null : Number(feedDraft.kg); if (!cost && kg == null) return;
    ledgerWrite((L) => ({ ...L, feed: [...(L.feed || []), { id: uid(), date: feedDraft.date || todayISO(), cost, kg, note: feedDraft.note.trim() }] })); setFeedDraft({ date: todayISO(), cost: "", kg: "", note: "" }); };
  const addSale = () => { const eggs = Number(saleDraft.eggs) || 0; const amount = Number(saleDraft.amount) || 0; if (!eggs && !amount) return;
    ledgerWrite((L) => ({ ...L, sales: [...(L.sales || []), { id: uid(), date: saleDraft.date || todayISO(), eggs, amount, note: saleDraft.note.trim() }] })); setSaleDraft({ date: todayISO(), eggs: "", amount: "", note: "" }); };
  const addPurchase = () => { const birds = Number(buyDraft.birds) || 0; const cost = Number(buyDraft.cost) || 0; if (!birds && !cost) return;
    ledgerWrite((L) => ({ ...L, purchases: [...(L.purchases || []), { id: uid(), date: buyDraft.date || todayISO(), birds, cost, note: buyDraft.note.trim() }] })); setBuyDraft({ date: todayISO(), birds: "", cost: "", note: "" }); };
  const addBirdSale = () => { const birds = Number(birdSaleDraft.birds) || 0; const amount = Number(birdSaleDraft.amount) || 0; if (!birds && !amount) return;
    ledgerWrite((L) => ({ ...L, birdSales: [...(L.birdSales || []), { id: uid(), date: birdSaleDraft.date || todayISO(), birds, amount, note: birdSaleDraft.note.trim() }] })); setBirdSaleDraft({ date: todayISO(), birds: "", amount: "", note: "" }); };

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
      <div style={{ ...card }}>
        <strong style={{ fontSize: 13.5, color: C.fernDk }}>🥚 Eggs collected</strong>
        {holdsNow.length > 0 && <div data-egg-hold-banner style={{ marginTop: 8, padding: "8px 10px", borderRadius: 9, background: hexA(C.beet, .1), border: `1px solid ${hexA(C.beet, .5)}`, fontSize: 12.5, color: C.ink, lineHeight: 1.5 }}>
          <strong style={{ color: C.beet }}>🚫 Eggs on hold — don't eat or sell:</strong> {holdsNow.map(({ s: x, h }) => `${x.name} (${h.ongoing ? "still feeding" : "until " + fmtDate(h.until)})`).join("; ")}
        </div>}
        <EggCollect data={data} setData={setData} rows={chickenMobs} />
      </div>

      <button onClick={() => setShowMoney((v) => !v)} style={{ ...btnOutline(C.fern), justifyContent: "center" }}>{showMoney ? "▾ Hide" : "▸ Show"} feed, sales & bird costs</button>
      {showMoney && <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
        <div style={{ flex: "1 1 240px", ...card }}>
          <strong style={{ fontSize: 12.5, color: C.fernDk }}>🌾 Feed purchased</strong>
          <div style={{ display: "flex", gap: 6, flexWrap: "wrap", marginTop: 6 }}>
            <input type="date" value={feedDraft.date} onChange={(e) => setFeedDraft((s) => ({ ...s, date: e.target.value }))} style={{ ...inpS, flex: "1 1 120px", fontSize: 12 }} />
            <input type="number" min="0" step="any" value={feedDraft.cost} onChange={(e) => setFeedDraft((s) => ({ ...s, cost: e.target.value }))} placeholder="$ cost" style={{ ...inpS, flex: "1 1 70px" }} />
            <input type="number" min="0" step="any" value={feedDraft.kg} onChange={(e) => setFeedDraft((s) => ({ ...s, kg: e.target.value }))} placeholder="kg (opt)" style={{ ...inpS, flex: "1 1 70px" }} />
          </div>
          <input value={feedDraft.note} onChange={(e) => setFeedDraft((s) => ({ ...s, note: e.target.value }))} placeholder="supplier / type (optional)" style={{ ...inpS, marginTop: 6 }} />
          <button onClick={addFeed} style={{ ...btn(C.soil), marginTop: 6, width: "100%", justifyContent: "center" }}><Plus size={13} /> Add feed cost</button>
        </div>
        <div style={{ flex: "1 1 240px", ...card }}>
          <strong style={{ fontSize: 12.5, color: C.fernDk }}>🥚 Eggs sold</strong>
          {holdsNow.length > 0 && <div style={{ fontSize: 11.5, color: C.beet, margin: "4px 0 0", lineHeight: 1.45 }}>🚫 Eggs from {holdsNow.map(({ s: x }) => x.name).join(", ")} are on hold — leave those out of what you sell.</div>}
          <div style={{ display: "flex", gap: 6, flexWrap: "wrap", marginTop: 6 }}>
            <input type="date" value={saleDraft.date} onChange={(e) => setSaleDraft((s) => ({ ...s, date: e.target.value }))} style={{ ...inpS, flex: "1 1 120px", fontSize: 12 }} />
            <input type="number" min="0" step="1" value={saleDraft.eggs} onChange={(e) => setSaleDraft((s) => ({ ...s, eggs: e.target.value }))} placeholder="eggs" style={{ ...inpS, flex: "1 1 70px" }} />
            <input type="number" min="0" step="any" value={saleDraft.amount} onChange={(e) => setSaleDraft((s) => ({ ...s, amount: e.target.value }))} placeholder="$ in" style={{ ...inpS, flex: "1 1 70px" }} />
          </div>
          <input value={saleDraft.note} onChange={(e) => setSaleDraft((s) => ({ ...s, note: e.target.value }))} placeholder="buyer (optional)" style={{ ...inpS, marginTop: 6 }} />
          <button onClick={addSale} style={{ ...btn(C.harvest), marginTop: 6, width: "100%", justifyContent: "center" }}><Plus size={13} /> Add egg sale</button>
        </div>
        <div style={{ flex: "1 1 240px", ...card }}>
          <strong style={{ fontSize: 12.5, color: C.fernDk }}>🐔 Chickens purchased</strong>
          <div style={{ display: "flex", gap: 6, flexWrap: "wrap", marginTop: 6 }}>
            <input type="date" value={buyDraft.date} onChange={(e) => setBuyDraft((s) => ({ ...s, date: e.target.value }))} style={{ ...inpS, flex: "1 1 120px", fontSize: 12 }} />
            <input type="number" min="0" step="1" value={buyDraft.birds} onChange={(e) => setBuyDraft((s) => ({ ...s, birds: e.target.value }))} placeholder="birds" style={{ ...inpS, flex: "1 1 70px" }} />
            <input type="number" min="0" step="any" value={buyDraft.cost} onChange={(e) => setBuyDraft((s) => ({ ...s, cost: e.target.value }))} placeholder="$ cost" style={{ ...inpS, flex: "1 1 70px" }} />
          </div>
          <input value={buyDraft.note} onChange={(e) => setBuyDraft((s) => ({ ...s, note: e.target.value }))} placeholder="breed / source (optional)" style={{ ...inpS, marginTop: 6 }} />
          <button onClick={addPurchase} style={{ ...btn(C.soil), marginTop: 6, width: "100%", justifyContent: "center" }}><Plus size={13} /> Add bird cost</button>
        </div>
        <div style={{ flex: "1 1 240px", ...card }}>
          <strong style={{ fontSize: 12.5, color: C.fernDk }}>🐓 Chickens sold</strong>
          <div style={{ display: "flex", gap: 6, flexWrap: "wrap", marginTop: 6 }}>
            <input type="date" value={birdSaleDraft.date} onChange={(e) => setBirdSaleDraft((s) => ({ ...s, date: e.target.value }))} style={{ ...inpS, flex: "1 1 120px", fontSize: 12 }} />
            <input type="number" min="0" step="1" value={birdSaleDraft.birds} onChange={(e) => setBirdSaleDraft((s) => ({ ...s, birds: e.target.value }))} placeholder="birds" style={{ ...inpS, flex: "1 1 70px" }} />
            <input type="number" min="0" step="any" value={birdSaleDraft.amount} onChange={(e) => setBirdSaleDraft((s) => ({ ...s, amount: e.target.value }))} placeholder="$ in" style={{ ...inpS, flex: "1 1 70px" }} />
          </div>
          <input value={birdSaleDraft.note} onChange={(e) => setBirdSaleDraft((s) => ({ ...s, note: e.target.value }))} placeholder="buyer (optional)" style={{ ...inpS, marginTop: 6 }} />
          <button onClick={addBirdSale} style={{ ...btn(C.harvest), marginTop: 6, width: "100%", justifyContent: "center" }}><Plus size={13} /> Add bird sale</button>
        </div>
      </div>}
      <p style={{ fontSize: 11.5, color: C.muted, lineHeight: 1.5 }}>The full in/out summary — cost per egg, net, kept-egg value — lives in the Report (full view).</p>

      <div style={{ ...card }}>
        {!showLog ? <button onClick={() => setShowLog(true)} style={{ ...btnOutline(C.fern), width: "100%", justifyContent: "center" }}><FileText size={14} /> View / edit egg log</button>
        : (() => {
          const L = data.eggLedger || {};
          const collected = chickenMobs.flatMap(({ m, area, sectionId }) => (m.ferts || []).filter((f) => f.type === "eggs").map((f) => ({ src: "collected", id: f.id, date: f.date, qty: f.qty, imported: f.imported, byHen: f.byHen, held: eggsHeldOn(sectionOf(sectionId), f.date), mob: m, mobId: m.id, sectionId, area, mobName: m.name || "Chickens" })));
          const sold = (L.sales || []).map((x) => ({ src: "sold", ...x }));
          const feed = (L.feed || []).map((x) => ({ src: "feed", ...x }));
          const bought = (L.purchases || []).map((x) => ({ src: "purchase", ...x }));
          const birdSold = (L.birdSales || []).map((x) => ({ src: "birdSale", ...x }));
          const all = [...collected, ...sold, ...feed, ...bought, ...birdSold];
          const FILTERS = [["all", "All"], ["collected", "🥚 Collected"], ["sold", "🏷️ Eggs sold"], ["feed", "🌾 Feed"], ["birds", "🐔 Birds in/out"]];
          const counts = { all: all.length, collected: collected.length, sold: sold.length, feed: feed.length, birds: bought.length + birdSold.length };
          const entries = (logFilter === "all" ? all : logFilter === "birds" ? all.filter((e) => e.src === "purchase" || e.src === "birdSale") : all.filter((e) => e.src === logFilter)).sort((a, b) => (b.date || "").localeCompare(a.date || ""));
          const multi = chickenMobs.length > 1;
          const tEggs = collected.reduce((n, e) => n + (Number(e.qty) || 0), 0);
          return (<>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 8 }}>
              <strong style={{ fontSize: 13.5, color: C.fernDk }}>🥚 Egg log</strong>
              <button onClick={() => setShowLog(false)} style={iconBtn}><X size={16} /></button>
            </div>
            <div style={{ display: "flex", flexWrap: "wrap", gap: 5, marginBottom: 8 }}>
              {FILTERS.map(([k, lbl]) => <button key={k} onClick={() => setLogFilter(k)} style={{ ...chip, cursor: "pointer", padding: "4px 10px", background: logFilter === k ? C.fern : C.panel2, color: logFilter === k ? "#fff" : C.muted, border: `1px solid ${logFilter === k ? C.fern : C.line}` }}>{lbl} {counts[k] > 0 ? `(${counts[k]})` : ""}</button>)}
            </div>
            {entries.length === 0 ? <p style={{ fontSize: 12.5, color: C.muted, margin: 0 }}>{all.length === 0 ? "Nothing logged yet. Add collections, sales, feed or birds above." : "No entries of this type."}</p>
            : <div style={{ maxHeight: 340, overflowY: "auto", display: "flex", flexDirection: "column", gap: 4 }}>
                {entries.map((e) => { const kind = e.src === "sold" ? "sales" : e.src === "feed" ? "feed" : e.src === "birdSale" ? "birdSales" : e.src === "purchase" ? "purchases" : null;
                  const setDate = (v) => kind ? editLedger(kind, e.id, { date: v }) : editEgg(e.sectionId, e.mobId, e.id, { date: v });
                  const saveNote = (v) => kind ? editLedger(kind, e.id, { note: v }) : editEgg(e.sectionId, e.mobId, e.id, { note: v });
                  const removeRow = () => kind ? removeLedger(kind, e.id) : removeEgg(e.sectionId, e.mobId, e.id);
                  return (
                  <div key={e.src + e.id} style={{ display: "flex", flexDirection: "column", gap: 4, padding: "6px 0", borderBottom: `1px solid ${C.line}` }}>
                    <div style={{ display: "flex", gap: 6, alignItems: "center", flexWrap: "wrap" }}>
                      <input type="date" value={e.date || ""} onChange={(ev) => setDate(ev.target.value)} style={{ ...inpS, flex: "0 0 auto", width: "auto", fontSize: 12 }} />
                      {e.src === "collected" && <><span style={{ fontSize: 13 }}>🥚</span><input type="number" min="0" step="1" value={e.qty ?? ""} onChange={(ev) => editEgg(e.sectionId, e.mobId, e.id, { qty: ev.target.value === "" ? 0 : Number(ev.target.value) })} style={{ ...inpS, flex: "0 0 64px" }} /><span style={{ fontSize: 11, color: C.muted }}>eggs{multi ? ` · ${e.mobName}` : ""}</span>{e.imported && <span style={{ ...chip, fontSize: 9.5, padding: "1px 6px", background: hexA(C.sage, .2), color: C.fernDk, border: "none" }}>imp</span>}{e.held && <span data-log-held style={{ ...chip, fontSize: 9.5, padding: "1px 6px", background: hexA(C.beet, .14), color: C.beet, border: "none" }}>🚫 held</span>}
                        {mobHead(e.mob) > 0 && (() => { const got = Object.values(e.byHen || {}).reduce((n, v) => n + (Number(v) || 0), 0); return <button data-log-assign onClick={() => setAssignOpen(assignOpen === e.id ? null : e.id)} title="Which hens laid these?" style={{ ...chip, cursor: "pointer", fontSize: 11, padding: "2px 8px", background: got ? hexA(C.harvest, .16) : C.panel2, color: got ? C.harvest : C.muted, border: `1px solid ${got ? hexA(C.harvest, .5) : C.line}` }}>🐔 {got ? `${got}/${Number(e.qty) || 0}` : "assign"}</button>; })()}</>}
                      {e.src === "sold" && <><span style={{ fontSize: 13 }}>🏷️</span><input type="number" min="0" step="1" value={e.eggs ?? ""} onChange={(ev) => editLedger("sales", e.id, { eggs: Number(ev.target.value) || 0 })} style={{ ...inpS, flex: "0 0 56px" }} title="eggs sold" /><span style={{ fontSize: 11, color: C.muted }}>eggs</span><span style={{ fontSize: 11, color: C.muted }}>$</span><input type="number" min="0" step="any" value={e.amount ?? ""} onChange={(ev) => editLedger("sales", e.id, { amount: Number(ev.target.value) || 0 })} style={{ ...inpS, flex: "0 0 64px" }} title="$ in" /></>}
                      {e.src === "feed" && <><span style={{ fontSize: 13 }}>🌾</span><span style={{ fontSize: 11, color: C.muted }}>$</span><input type="number" min="0" step="any" value={e.cost ?? ""} onChange={(ev) => editLedger("feed", e.id, { cost: Number(ev.target.value) || 0 })} style={{ ...inpS, flex: "0 0 64px" }} title="$ feed" /><input type="number" min="0" step="any" value={e.kg ?? ""} onChange={(ev) => editLedger("feed", e.id, { kg: ev.target.value === "" ? null : Number(ev.target.value) })} placeholder="kg" style={{ ...inpS, flex: "0 0 56px" }} title="kg" /></>}
                      {e.src === "purchase" && <><span style={{ fontSize: 13 }}>🐔</span><input type="number" min="0" step="1" value={e.birds ?? ""} onChange={(ev) => editLedger("purchases", e.id, { birds: Number(ev.target.value) || 0 })} style={{ ...inpS, flex: "0 0 56px" }} title="birds" /><span style={{ fontSize: 11, color: C.muted }}>bought</span><span style={{ fontSize: 11, color: C.muted }}>$</span><input type="number" min="0" step="any" value={e.cost ?? ""} onChange={(ev) => editLedger("purchases", e.id, { cost: Number(ev.target.value) || 0 })} style={{ ...inpS, flex: "0 0 64px" }} title="$ cost" /></>}
                      {e.src === "birdSale" && <><span style={{ fontSize: 13 }}>🐓</span><input type="number" min="0" step="1" value={e.birds ?? ""} onChange={(ev) => editLedger("birdSales", e.id, { birds: Number(ev.target.value) || 0 })} style={{ ...inpS, flex: "0 0 56px" }} title="birds" /><span style={{ fontSize: 11, color: C.muted }}>sold</span><span style={{ fontSize: 11, color: C.muted }}>$</span><input type="number" min="0" step="any" value={e.amount ?? ""} onChange={(ev) => editLedger("birdSales", e.id, { amount: Number(ev.target.value) || 0 })} style={{ ...inpS, flex: "0 0 64px" }} title="$ in" /></>}
                      <span style={{ flex: 1 }} />
                      <ConfirmButton onConfirm={removeRow} style={{ ...iconBtn, color: C.beet }} armedLabel="Delete?"><Trash2 size={13} /></ConfirmButton>
                    </div>
                    <input value={e.note || ""} onChange={(ev) => saveNote(ev.target.value)} placeholder="add a comment…" style={{ ...inpS, fontSize: 12, color: C.muted }} />
                    {e.src === "collected" && assignOpen === e.id && <AssignEggs mob={e.mob} qty={Number(e.qty) || 0} value={e.byHen} onSave={(v) => editEgg(e.sectionId, e.mobId, e.id, { byHen: v })} onClose={() => setAssignOpen(null)} />}
                  </div>); })}
              </div>}
            <p style={{ fontSize: 11, color: C.muted, margin: "8px 0 0", lineHeight: 1.5 }}>Edit any date or number in place — changes save straight away. {logFilter === "collected" || logFilter === "all" ? `${tEggs} eggs collected in total. ` : ""}Use the filters to focus on one kind of entry.</p>
          </>); })()}
      </div>

      <div style={{ ...card }}>
        {!showImport ? <button onClick={() => { setShowImport(true); setImportMsg(null); }} style={{ ...btnOutline(C.fern), width: "100%", justifyContent: "center" }}><Upload size={14} /> Import egg history (bulk paste)</button>
        : <>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 6 }}>
            <strong style={{ fontSize: 13.5, color: C.fernDk }}>📥 Import history</strong>
            <button onClick={() => setShowImport(false)} style={iconBtn}><X size={16} /></button>
          </div>
          <p style={{ fontSize: 12, color: C.muted, lineHeight: 1.5, margin: "0 0 8px" }}>Paste one row per day from your spreadsheet. Columns in this order, separated by commas or tabs: <strong>date, eggs collected, eggs sold, $ from sales, $ feed</strong>. Only the date and one number are required — leave later columns blank. A header row is fine. Dates can be 2024-09-01 or 01/09/2024.</p>
          {chickenMobs.length > 0 && <>
            <label style={lblS}>Collected eggs go to</label>
            <select value={importMob} onChange={(e) => setImportMob(e.target.value)} style={inpS}>
              {chickenMobs.map(({ m, area }) => <option key={m.id} value={m.id}>{m.name || "Chickens"} · {area}</option>)}
            </select>
          </>}
          <textarea value={importText} onChange={(e) => { setImportText(e.target.value); setImportMsg(null); }} placeholder={"date, collected, sold, sale$, feed$\n2024-09-01, 5\n2024-09-02, 6\n2024-09-07, 4, 12, 8.00\n2024-09-10, 5, 0, 0, 32.50"}
            style={{ width: "100%", minHeight: 120, marginTop: 6, resize: "vertical", boxSizing: "border-box", border: `1px solid ${C.line}`, borderRadius: 8, padding: 8, fontFamily: "ui-monospace, monospace", fontSize: 12.5, color: C.ink, background: C.panel2 }} />
          {parsedRows.length > 0 && <div style={{ fontSize: 12, color: C.fernDk, background: hexA(C.fern, .1), borderRadius: 8, padding: "7px 9px", marginTop: 6 }}>
            Ready: <strong>{parsedRows.length}</strong> day{parsedRows.length === 1 ? "" : "s"} ({fmtDate(parsedRows[0].date)} → {fmtDate(parsedRows[parsedRows.length - 1].date)}) · {sum("collected")} eggs collected{sum("sold") ? ` · ${sum("sold")} sold` : ""}{sum("sale") ? ` · ${money(sum("sale"))} sales` : ""}{sum("feed") ? ` · ${money(sum("feed"))} feed` : ""}
          </div>}
          {importText.trim() && parsedRows.length === 0 && <p style={{ fontSize: 12, color: C.beet, marginTop: 6 }}>No rows read yet — check each line starts with a date.</p>}
          <button onClick={doImport} disabled={!parsedRows.length} style={{ ...btn(parsedRows.length ? C.fern : C.muted), marginTop: 8, width: "100%", justifyContent: "center", opacity: parsedRows.length ? 1 : .6, cursor: parsedRows.length ? "pointer" : "default" }}><Check size={14} /> Import {parsedRows.length || ""} row{parsedRows.length === 1 ? "" : "s"}</button>
        </>}
        {importMsg && <p style={{ fontSize: 12.5, color: C.fern, margin: "8px 0 0", lineHeight: 1.5 }}><Check size={13} style={{ verticalAlign: -2 }} /> {importMsg} It'll show in the Report's egg in/out summary.</p>}
      </div>
    </div>
  );
}

function EggEconChart({ points }) {
  const [selIdx, setSelIdx] = useState(null); // null = default to the most recent point
  const [showTable, setShowTable] = useState(false);
  if (!points || !points.length) return null;
  const money = (n) => "$" + (Number(n) || 0).toFixed(2);
  const si = Math.min(selIdx == null ? points.length - 1 : selIdx, points.length - 1);
  const sel = points[si];
  const toggleSel = (i) => setSelIdx((cur) => (cur == null ? points.length - 1 : cur) === i ? null : i);
  const W = 600, H = 190, padL = 28, padR = 36, padT = 10, padB = 20;
  const n = points.length;
  const maxE = Math.max(1, ...points.map((d) => d.laid));
  const cpeVals = points.map((d) => d.cpe).filter((v) => v != null);
  const maxCpe = cpeVals.length ? Math.max(...cpeVals) * 1.15 : 1;
  const innerW = W - padL - padR, innerH = H - padT - padB;
  const x = (i) => padL + (n === 1 ? innerW / 2 : (i / (n - 1)) * innerW);
  const yE = (v) => padT + innerH - (v / maxE) * innerH;
  const yC = (v) => padT + innerH - (v / maxCpe) * innerH;
  const bw = Math.max(1, Math.min(16, (innerW / n) * 0.7));
  const hitW = Math.max(bw, innerW / n, 14);
  const firstCpeIdx = points.findIndex((d) => d.cpe != null);
  const linePts = firstCpeIdx === -1 ? "" : points.slice(firstCpeIdx).map((d, j) => `${x(firstCpeIdx + j).toFixed(1)},${yC(d.cpe).toFixed(1)}`).join(" ");
  const ticks = [...new Set([0, Math.floor((n - 1) / 2), n - 1])];
  const td = { padding: "5px 7px", borderBottom: `1px solid ${C.line}`, textAlign: "right", whiteSpace: "nowrap" };
  const th = { ...td, textAlign: "right", color: C.muted, fontWeight: 600, position: "sticky", top: 0, background: C.panel };
  return (
    <div>
      <svg viewBox={`0 0 ${W} ${H}`} style={{ width: "100%", height: "auto", display: "block", marginTop: 4 }}>
        {[0, 0.5, 1].map((t) => { const v = maxE * t, yy = yE(v); return (<g key={"l" + t}>
          <line x1={padL} x2={W - padR} y1={yy} y2={yy} stroke={C.line} strokeWidth="1" />
          <text x={padL - 4} y={yy + 3} textAnchor="end" fontSize="9" fill={C.muted}>{Math.round(v)}</text></g>); })}
        {cpeVals.length > 0 && [0, 0.5, 1].map((t) => { const v = maxCpe * t, yy = yC(v);
          return <text key={"r" + t} x={W - padR + 5} y={yy + 3} textAnchor="start" fontSize="9" fill={C.fernDk}>{money(v)}</text>; })}
        {si != null && <line x1={x(si)} x2={x(si)} y1={padT} y2={padT + innerH} stroke={C.fernDk} strokeWidth="1" strokeDasharray="2,2" opacity=".4" />}
        {points.map((d, i) => (
          <g key={i} onClick={() => toggleSel(i)} style={{ cursor: "pointer" }}>
            <rect x={x(i) - hitW / 2} y={padT} width={hitW} height={innerH} fill="transparent" />
            {d.laid > 0 && <>
              <rect x={x(i) - bw / 2} y={yE(d.sold)} width={bw} height={Math.max(0, yE(0) - yE(d.sold))} rx="1" fill={hexA(C.soil, i === si ? .9 : .6)} />
              <rect x={x(i) - bw / 2} y={yE(d.laid)} width={bw} height={Math.max(0, yE(d.sold) - yE(d.laid))} rx="1" fill={hexA(C.harvest, i === si ? .85 : .5)} />
            </>}
          </g>))}
        {linePts && <polyline points={linePts} fill="none" stroke={C.fernDk} strokeWidth="2" strokeLinejoin="round" />}
        {sel && sel.cpe != null && <circle cx={x(si)} cy={yC(sel.cpe)} r="3.5" fill={C.fernDk} stroke="#fff" strokeWidth="1.5" />}
        {ticks.map((i) => <text key={i} x={x(i)} y={H - 5} textAnchor={i === 0 ? "start" : i === n - 1 ? "end" : "middle"} fontSize="9" fill={C.muted}>{points[i].label}</text>)}
      </svg>

      {sel && <div style={{ display: "flex", alignItems: "center", gap: 10, flexWrap: "wrap", justifyContent: "center", background: C.panel, border: `1px solid ${C.line}`, borderRadius: 8, padding: "7px 10px", marginTop: 6, fontSize: 12 }}>
        <strong style={{ color: C.fernDk }}>{sel.range || sel.label}</strong>
        <span>Produced <strong>{sel.laid}</strong></span>
        <span>Sold <strong>{sel.sold}</strong></span>
        <span>Home use <strong>{sel.kept}</strong></span>
        <span>Cost/egg <strong>{sel.cpe != null ? money(sel.cpe) : "—"}</strong></span>
        {selIdx != null && <button onClick={() => setSelIdx(null)} title="Back to latest period" style={{ border: "none", background: "transparent", cursor: "pointer", color: C.muted, padding: 0, display: "inline-flex" }}><X size={13} /></button>}
      </div>}

      <button onClick={() => setShowTable((s) => !s)} style={{ border: "none", background: "transparent", color: C.fern, cursor: "pointer", textDecoration: "underline", fontSize: 12, padding: 0, fontFamily: "inherit", marginTop: 8 }}>
        {showTable ? "Hide" : "Show"} data table {showTable ? "▾" : "▸"}
      </button>
      {showTable && (
        <div style={{ maxHeight: 220, overflowY: "auto", marginTop: 6, border: `1px solid ${C.line}`, borderRadius: 8 }}>
          <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 11.5 }}>
            <thead><tr><th style={th}>Period</th><th style={th}>Produced</th><th style={th}>Sold</th><th style={th}>Home use</th><th style={th}>Cost/egg</th></tr></thead>
            <tbody>
              {points.map((d, i) => (
                <tr key={i} onClick={() => toggleSel(i)} style={{ cursor: "pointer", background: i === si ? hexA(C.harvest, .1) : "transparent" }}>
                  <td style={{ ...td, textAlign: "left" }}>{d.range || d.label}</td>
                  <td style={td}>{d.laid}</td><td style={td}>{d.sold}</td><td style={td}>{d.kept}</td>
                  <td style={td}>{d.cpe != null ? money(d.cpe) : "—"}</td>
                </tr>))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

function ReportView({ data, setData, month, hemi, display }) {
  const lib = useLib();
  const today = new Date(); const tk = dayKey(today);
  const money = (n) => "$" + (Number(n) || 0).toFixed(2);
  const removeLedger = (kind, id) => setData((d) => { const L = { feed: [], sales: [], purchases: [], birdSales: [], ...(d.eggLedger || {}) }; return { ...d, eggLedger: { ...L, [kind]: (L[kind] || []).filter((x) => x.id !== id) } }; });
  const season = seasonOf(month, hemi);
  const nextMonth = (month % 12) + 1;
  const curYM = todayISO().slice(0, 7);
  const monthsLabel = (arr) => (arr || []).map((m) => MONTHS[m - 1]).join(", ");
  const soonestHarvest = (hmon) => { if (!hmon || !hmon.length) return null; const cm = today.getMonth() + 1; let best = null;
    hmon.forEach((m) => { let y = today.getFullYear(); if (m < cm) y++; const k = m === cm ? tk : dayKey(new Date(y, m - 1, 15));
      if (!best || k < best.dk) best = { dk: k, m, ready: m === cm }; }); return best; };
  const OPTIONS = [
    ["glance", "Garden at a glance"], ["growing", "What's growing now"], ["jobs", "Jobs due"], ["harvests", "Upcoming harvests"],
    ["harvestlog", "Harvest journal"], ["planned", "Planned plantings"], ["rotation", "Crop rotation status"], ["care", "Tree & berry care"], ["log", "Feed / spray / notes log"],
  ];
  const [on, setOn] = useState(() => Object.fromEntries(OPTIONS.map(([k]) => [k, true])));
  const toggle = (k) => setOn((s) => ({ ...s, [k]: !s[k] }));
  const HORIZONS = [["1 week", 7], ["1 month", 31], ["3 months", 92], ["Everything", 99999]];
  const [mode, setMode] = useState(31); // number of days, or "custom"
  const [cFrom, setCFrom] = useState(addDays(todayISO(), -30));
  const [cTo, setCTo] = useState(todayISO());
  const custom = mode === "custom";
  const winFrom = custom ? dayKey(new Date(cFrom)) : (mode >= 99999 ? tk - 99999 : tk - mode);
  const winTo = custom ? dayKey(new Date(cTo)) : (mode >= 99999 ? tk + 99999 : tk + mode);
  const limitK = winTo;
  const windowLabel = custom ? `${fmtDate(cFrom)} – ${fmtDate(cTo)}` : (mode >= 99999 ? "all time" : ((HORIZONS.find(([, d]) => d === mode) || [])[0] || ""));
  const wideHorizon = (winTo - tk) > 60;
  const [showSettings, setShowSettings] = useState(false);
  const [groupBy, setGroupBy] = useState("auto"); // auto | day | week | month | year
  const spanDays = winTo - winFrom;
  const autoUnit = spanDays <= 45 ? "day" : spanDays <= 370 ? "week" : spanDays <= 1100 ? "month" : "year";
  const gUnit = groupBy === "auto" ? autoUnit : groupBy;
  const bucketKey = (iso) => { const d = new Date(iso);
    if (gUnit === "day") return iso.slice(0, 10);
    if (gUnit === "year") return iso.slice(0, 4);
    if (gUnit === "week") { const dt = new Date(d); const off = (dt.getDay() + 6) % 7; dt.setDate(dt.getDate() - off); return isoOf(dt); }
    return iso.slice(0, 7); };
  const bucketLabel = (key) => {
    if (gUnit === "year") return key;
    if (gUnit === "month") { const m = Number(key.slice(5, 7)); return `${MONTHS[m - 1]} ${key.slice(2, 4)}`; }
    const d = new Date(key); return `${d.getDate()} ${MONTHS[d.getMonth()]}`; };
  // the full from–to span a bucket covers, for contexts with room to show it (vs. bucketLabel's compact axis form)
  const bucketRangeLabel = (key) => {
    if (gUnit === "year") return `1 Jan – 31 Dec ${key}`;
    if (gUnit === "month") { const y = Number(key.slice(0, 4)), m = Number(key.slice(5, 7)); const lastDay = new Date(y, m, 0).getDate();
      return `1–${lastDay} ${MONTHS[m - 1]} ${y}`; }
    if (gUnit === "week") { const start = new Date(key); const end = new Date(start); end.setDate(end.getDate() + 6);
      const sY = start.getFullYear(), eY = end.getFullYear(), sM = start.getMonth(), eM = end.getMonth();
      return (sM === eM && sY === eY) ? `${start.getDate()}–${end.getDate()} ${MONTHS[eM]} ${eY}` : `${start.getDate()} ${MONTHS[sM]} – ${end.getDate()} ${MONTHS[eM]} ${eY}`; }
    const d = new Date(key); return `${d.getDate()} ${MONTHS[d.getMonth()]} ${d.getFullYear()}`; };
  const capN = (arr, n = 370) => arr.length > n ? arr.slice(arr.length - n) : arr;
  const [scope, setScope] = useState("all");

  // per-crop focus (harvest history + chart + quick log)
  // crops you can report on: anything planted anywhere, plus anything with logged harvests
  const cropSet = new Set(harvestedCrops(data));
  (data.sections || []).forEach((s) => {
    (s.beds || []).forEach((b) => bedPlantings(b).map(plantingAsCell).forEach((c) => c.plant && cropSet.add(c.plant)));
    (s.plants || []).forEach((p) => p.plant && cropSet.add(p.plant));
  });
  const cropList = [...cropSet].sort();
  const [cropFocus, setCropFocus] = useState("");
  const focus = cropFocus && cropList.includes(cropFocus) ? cropFocus : "";
  const focusEntries = focus ? allHarvests(data, focus).filter((h) => { const k = dayKey(new Date(h.date)); return k >= winFrom && k <= winTo; }) : [];
  const focusStats = focus ? cropHarvestStats(data, focus) : null;
  const unitCounts = {}; focusEntries.forEach((h) => { if (h.qty != null) { const u = h.unit || "picks"; unitCounts[u] = (unitCounts[u] || 0) + 1; } });
  const chartUnit = Object.entries(unitCounts).sort((a, b) => b[1] - a[1])[0]?.[0] || null;
  const buckets = {};
  focusEntries.forEach((h) => { if (!h.date) return; const key = bucketKey(h.date); const val = chartUnit ? ((h.unit || "picks") === chartUnit && h.qty != null ? h.qty : 0) : 1; buckets[key] = Math.round(((buckets[key] || 0) + val) * 100) / 100; });
  const bars = capN(Object.entries(buckets).sort().map(([key, v]) => ({ label: bucketLabel(key), value: v })));

  // gather (scoped to the chosen area, or all)
  const sections = data.sections.filter((s) => scope === "all" || s.id === scope);
  const bedSecs = sections.filter((s) => SECTION_KINDS[s.kind].uses === "beds");
  const plantSecs = sections.filter((s) => SECTION_KINDS[s.kind].uses === "plants");
  const harvests = [], planned = [], care = [], log = [], jobs = [], harvestLog = [];
  const jobSeen = new Set();
  const addJob = (o) => { const key = `${o.what}|${o.where}`; if (jobSeen.has(key)) return; jobSeen.add(key); jobs.push(o); };
  const dueSoon = (months) => Array.isArray(months) && (months.includes(month) || (wideHorizon && months.includes(nextMonth)));
  const pushLog = (f, plant, where) => { const e = { ...f, plant, where, dk: dayKey(new Date(f.date)) }; log.push(e); if (f.type === "harvest") harvestLog.push(e); };
  sections.forEach((s) => {
    (s.beds || []).forEach((b) => bedPlantings(b).map(plantingAsCell).forEach((c) => {
      if (c.planted && dayStr(c.planted) > dayStr(today)) planned.push({ plant: c.plant, where: `${b.name} · ${s.name}`, date: c.planted, dk: dayKey(new Date(c.planted)) });
      const meta = lib.vegByName(c.plant);
      const active = !!c.planted && dayStr(c.planted) <= dayStr(today) && (!c.removed || dayStr(c.removed) >= dayStr(today));
      const vrt = (meta?.varieties || []).find((v) => v.name === c.variety);
      if (meta?.hmode === "months") { const sh = soonestHarvest(vrt?.hmon?.length ? vrt.hmon : meta.hmon);
        if (active && !c.noHarvest && sh && sh.dk <= tk + 400) harvests.push(applyHold(c, { plant: c.plant + (c.variety ? ` (${c.variety})` : ""), where: `${b.name} · ${s.name}`, dk: sh.dk, label: sh.ready ? "in season now" : `from ${MONTHS[sh.m - 1]}` }, today, tk)); }
      else { const dd = vrt?.d || meta?.d;
        if (dd && c.planted) { const hISO = addDays(c.planted, dd), hk = dayKey(new Date(hISO));
          if (active && !c.noHarvest && hk <= tk + 400) harvests.push(applyHold(c, { plant: c.plant + (c.variety ? ` (${c.variety})` : ""), where: `${b.name} · ${s.name}`, dk: hk, label: hk <= tk ? "ready now" : `~${hk - tk} days (${fmtDate(hISO)})` }, today, tk)); } }
      if (active) (meta?.tasks || []).forEach((t) => { if (dueSoon(t.months) && !(c.doneTasks || []).includes(`${t.name}|${curYM}`)) addJob({ what: `${t.name} — ${c.plant}`, where: `${b.name} · ${s.name}`, detail: monthsLabel(t.months) }); });
      (c.ferts || []).forEach((f) => pushLog(f, c.plant, `${b.name} · ${s.name}`));
    }));
    (s.plants || []).forEach((p) => { const meta = lib.fruitByName(p.plant) || lib.berryByName(p.plant);
      if (meta) { if (meta.prune && meta.prune.toLowerCase().includes(season.toLowerCase())) care.push({ what: `Prune ${p.plant}`, detail: meta.prune, where: s.name });
        if (meta.feed && meta.feed.toLowerCase().includes(season.toLowerCase())) care.push({ what: `Feed ${p.plant}`, detail: meta.feed, where: s.name });
        (meta.tasks || []).forEach((t) => { if (dueSoon(t.months) && !(p.doneTasks || []).includes(`${t.name}|${curYM}`)) addJob({ what: `${t.name} — ${p.plant}`, where: s.name, detail: monthsLabel(t.months) }); });
        const vrt = (meta.varieties || []).find((v) => v.name === p.variety);
        const sh = soonestHarvest(vrt?.hmon?.length ? vrt.hmon : meta.hmon);
        if (!p.noHarvest && sh && sh.dk <= tk + 400) harvests.push(applyHold(p, { plant: p.plant + (p.variety ? ` (${p.variety})` : ""), where: s.name, dk: sh.dk, label: sh.ready ? "in season now" : `from ${MONTHS[sh.m - 1]}` }, today, tk)); }
      (p.ferts || []).forEach((f) => pushLog(f, p.plant, s.name));
    });
  });
  (data.harvests || []).forEach((h) => { if (scope !== "all" && h.section !== scope) return; const sn = h.section ? (data.sections || []).find((s) => s.id === h.section)?.name : null; const e = { ...h, where: sn ? `mixed · ${sn}` : "mixed / any bed", dk: dayKey(new Date(h.date)) }; log.push(e); harvestLog.push(e); });
  harvests.sort((a, b) => a.dk - b.dk); planned.sort((a, b) => a.dk - b.dk); log.sort((a, b) => b.dk - a.dk);
  const harvestsIn = harvests.filter((h) => h.dk <= limitK);
  // harvest journal spans the chosen window (back/forward)
  const harvestBack = harvestLog.filter((f) => f.dk >= winFrom && f.dk <= winTo).sort((a, b) => b.dk - a.dk);
  const harvestByCrop = {};
  harvestBack.forEach((f) => { const k = f.plant; (harvestByCrop[k] = harvestByCrop[k] || { count: 0, units: {} }); harvestByCrop[k].count++; if (f.qty != null) { const u = f.unit || "picks"; harvestByCrop[k].units[u] = Math.round(((harvestByCrop[k].units[u] || 0) + f.qty) * 100) / 100; } });

  const totalBeds = bedSecs.reduce((n, s) => n + (s.beds || []).length, 0);
  const totalPlants = plantSecs.reduce((n, s) => n + (s.plants || []).length, 0);

  // ---- what's growing now (for dashboard) ----
  const growingBeds = []; bedSecs.forEach((s) => (s.beds || []).forEach((b) => { const cells = bedPlantings(b).map(plantingAsCell).filter((c) => visibleAt(c, today)); if (cells.length) { const counts = {}; cells.forEach((c) => { counts[c.plant] = (counts[c.plant] || 0) + 1; }); growingBeds.push({ where: `${b.name} · ${s.name}`, counts }); } }));
  const growingPlantSecs = []; plantSecs.forEach((s) => { if ((s.plants || []).length) growingPlantSecs.push({ where: s.name, names: [...new Set((s.plants || []).map((p) => p.plant))] }); });
  const growingCount = new Set([...growingBeds.flatMap((g) => Object.keys(g.counts)), ...growingPlantSecs.flatMap((g) => g.names)]).size;
  const topCrops = Object.entries(harvestByCrop).sort((a, b) => b[1].count - a[1].count).slice(0, 3).map(([c]) => c);

  // ---- livestock + eggs aggregates (for dashboard) ----
  const stockLib = buildStock(data);
  const allMobs = data.sections.flatMap((s) => (s.mobs || []).map((m) => ({ ...m, area: s.name, sec: s })));
  const bySpeciesStock = {}; allMobs.forEach((m) => { (bySpeciesStock[m.species] = bySpeciesStock[m.species] || []).push(m); });
  const totalHead = allMobs.reduce((n, m) => n + mobHead(m), 0);
  const products = {}; const treatments = [];
  const eachEntry = (m, cb) => { (m.ferts || []).forEach((f) => cb(f, null)); (m.individuals || []).forEach((a) => (a.ferts || []).forEach((f) => cb(f, a.name))); };
  const inWin = (x) => { const k = dayKey(new Date(x.date)); return k >= winFrom && k <= winTo; };
  allMobs.forEach((m) => eachEntry(m, (f) => { const k = dayKey(new Date(f.date)); if (k < winFrom || k > winTo) return;
    if (STOCK_LOG[f.type]?.product && f.qty != null) { const key = `${f.type}|${f.unit || ""}`; products[key] = Math.round(((products[key] || 0) + f.qty) * 100) / 100; }
    if (["health", "drench", "shear", "weight", "birth", "death", "task"].includes(f.type)) treatments.push({ ...f, mob: `${mobHead(m)} ${m.klass}${m.name ? " · " + m.name : ""}`, sp: stockLib[m.species]?.label }); }));
  (data.archive || []).forEach((rec) => (rec.ferts || []).forEach((f) => { const k = dayKey(new Date(f.date)); if (k < winFrom || k > winTo) return;
    if (STOCK_LOG[f.type]?.product && f.qty != null) { const key = `${f.type}|${f.unit || ""}`; products[key] = Math.round(((products[key] || 0) + f.qty) * 100) / 100; }
    if (["health", "drench", "shear", "weight", "birth", "death", "task"].includes(f.type)) treatments.push({ ...f, mob: `${rec.klass} · ${rec.name} (archived)`, sp: stockLib[rec.species]?.label }); }));
  treatments.sort((a, b) => (b.date || "").localeCompare(a.date || ""));
  const seenB = {}; const treatList = []; treatments.forEach((t) => { if (t.batch) { if (seenB[t.batch]) { seenB[t.batch].n++; return; } const o = { ...t, n: 1 }; seenB[t.batch] = o; treatList.push(o); } else treatList.push(t); });
  let eggsLaid = 0, eggsHeld = 0; allMobs.forEach((m) => { if (m.species !== "chicken") return; (m.ferts || []).forEach((f) => { if (f.type === "eggs" && f.qty != null) { const k = dayKey(new Date(f.date)); if (k >= winFrom && k <= winTo) { eggsLaid += f.qty; if (eggsHeldOn(m.sec, f.date)) eggsHeld += f.qty; } } }); });
  const feedW = (data.eggLedger?.feed || []).filter(inWin); const salesW = (data.eggLedger?.sales || []).filter(inWin); const buysW = (data.eggLedger?.purchases || []).filter(inWin); const birdSalesW = (data.eggLedger?.birdSales || []).filter(inWin);
  const feedCost = feedW.reduce((n, x) => n + (x.cost || 0), 0); const feedKgW = Math.round(feedW.reduce((n, x) => n + (x.kg || 0), 0) * 100) / 100; const revenue = salesW.reduce((n, x) => n + (x.amount || 0), 0);
  const birdCost = buysW.reduce((n, x) => n + (x.cost || 0), 0); const birdsBought = buysW.reduce((n, x) => n + (x.birds || 0), 0);
  const birdRevenue = birdSalesW.reduce((n, x) => n + (x.amount || 0), 0); const birdsSold = birdSalesW.reduce((n, x) => n + (x.birds || 0), 0);
  const eggsSold = salesW.reduce((n, x) => n + (x.eggs || 0), 0); const eggsKept = Math.max(0, eggsLaid - eggsSold - eggsHeld); // eggs laid while a coop was on an egg hold are neither sold nor eaten
  const meatW = (data.meatLog || []).filter(inWin);
  const meatByUnit = {}; meatW.forEach((x) => { const u = x.unit || "kg"; meatByUnit[u] = Math.round(((meatByUnit[u] || 0) + (Number(x.qty) || 0)) * 100) / 100; });
  const costPerEgg = eggsLaid > 0 ? feedCost / eggsLaid : null; const keptCost = costPerEgg != null ? eggsKept * costPerEgg : null;
  const totalIn = revenue + birdRevenue; const totalOut = feedCost + birdCost; const net = totalIn - totalOut;
  const hasChooks = allMobs.some((m) => m.species === "chicken") || feedW.length || salesW.length || buysW.length || birdSalesW.length;
  const hasStock = allMobs.length > 0 || (data.archive || []).length > 0;
  const eggBucketMap = {}, heldBucketMap = {}; allMobs.forEach((m) => { if (m.species !== "chicken") return; (m.ferts || []).forEach((f) => { if (f.type === "eggs" && f.qty != null) { const k = dayKey(new Date(f.date)); if (k >= winFrom && k <= winTo) { const key = bucketKey(f.date); eggBucketMap[key] = (eggBucketMap[key] || 0) + (Number(f.qty) || 0); if (eggsHeldOn(m.sec, f.date)) heldBucketMap[key] = (heldBucketMap[key] || 0) + (Number(f.qty) || 0); } } }); });
  const saleBucketMap = {}; salesW.forEach((x) => { const key = bucketKey(x.date); saleBucketMap[key] = (saleBucketMap[key] || 0) + (Number(x.eggs) || 0); });
  const feedBucketMap = {}; feedW.forEach((x) => { const key = bucketKey(x.date); feedBucketMap[key] = (feedBucketMap[key] || 0) + (Number(x.cost) || 0); });
  // build a continuous series so periods with no eggs count as 0 (from the first record to the window end / today),
  // carrying sold / home-use / a running (cumulative) cost-per-egg alongside production
  const eggKeys = Object.keys(eggBucketMap).sort();
  const eggEconPoints = (() => {
    if (!eggKeys.length) return [];
    const startK = dayKey(new Date(eggKeys[0]));
    const endK = Math.min(winTo, dayKey(today));
    const seen = {}; const out = []; let cumLaid = 0, cumFeed = 0;
    for (let k = startK; k <= endK; k++) { const iso = isoOf(new Date(k * 86400000)); const key = bucketKey(iso); if (seen[key]) continue; seen[key] = 1;
      const laid = eggBucketMap[key] || 0; const held = Math.min(laid, heldBucketMap[key] || 0); const sold = Math.min(laid - held, saleBucketMap[key] || 0); const kept = Math.max(0, laid - sold - held);
      cumLaid += laid; cumFeed += (feedBucketMap[key] || 0);
      out.push({ label: bucketLabel(key), range: bucketRangeLabel(key), laid, sold, kept, cpe: (cumLaid > 0 && cumFeed > 0) ? cumFeed / cumLaid : null }); }
    return capN(out);
  })();
  const ledgerRows = [...feedW.map((x) => ({ ...x, kind: "feed" })), ...salesW.map((x) => ({ ...x, kind: "sales" })), ...buysW.map((x) => ({ ...x, kind: "purchases" })), ...birdSalesW.map((x) => ({ ...x, kind: "birdSales" }))].sort((a, b) => (b.date || "").localeCompare(a.date || ""));

  const [openCard, setOpenCard] = useState(null);
  const [allOpen, setAllOpen] = useState(false);
  const cardOpen = (id) => allOpen || openCard === id;

  const H = ({ children }) => <h3 style={{ fontFamily: display, fontSize: 16.5, color: C.fernDk, margin: "18px 0 7px", borderBottom: `1px solid ${C.line}`, paddingBottom: 4 }}>{children}</h3>;
  const row = { fontSize: 13, color: C.ink, padding: "3px 0", lineHeight: 1.5 };

  return (
    <div>
      <div style={{ display: "flex", alignItems: "center", gap: 10, flexWrap: "wrap", marginBottom: 8 }}>
        <div style={{ flex: "1 1 auto", minWidth: 0 }}>
          <h2 style={{ ...h2(display), margin: 0 }}>{data.propertyName}</h2>
          <div style={{ fontSize: 12.5, color: C.muted }}>{data.place?.name || ""}{data.place?.region ? `, ${data.place.region}` : ""} · {season} · {windowLabel}</div>
        </div>
        <button onClick={() => { setAllOpen(true); setTimeout(() => window.print(), 60); }} style={btn(C.soil)}><Printer size={15} /> Print / PDF</button>
      </div>

      <div className="report-toggles" style={{ marginBottom: 14 }}>
        <div style={{ display: "flex", gap: 8, alignItems: "center", flexWrap: "wrap" }}>
          <button onClick={() => setShowSettings((v) => !v)} style={{ ...btnOutline(C.fern), flex: "1 1 auto", justifyContent: "space-between" }}>
            <span style={{ display: "inline-flex", alignItems: "center", gap: 6 }}><Settings size={14} /> Report settings</span>
            <span style={{ fontSize: 11.5, color: C.muted, fontWeight: 400 }}>{windowLabel} · by {gUnit}{scope !== "all" ? ` · ${data.sections.find((s) => s.id === scope)?.name || "area"}` : ""} {showSettings ? "▾" : "▸"}</span>
          </button>
          <button onClick={() => { setAllOpen(!allOpen); setOpenCard(null); }} style={{ ...chip, cursor: "pointer", padding: "8px 12px", background: allOpen ? C.fern : C.panel2, color: allOpen ? "#fff" : C.muted, border: `1px solid ${allOpen ? C.fern : C.line}` }}>{allOpen ? "Collapse all" : "Expand all"}</button>
        </div>

        {showSettings && <div style={{ ...card, background: C.panel2, marginTop: 8, display: "flex", flexDirection: "column", gap: 12 }}>
          <div>
            <div style={{ fontSize: 12, color: C.muted, fontWeight: 600, marginBottom: 5 }}>PERIOD</div>
            <div style={{ display: "flex", alignItems: "center", gap: 7, flexWrap: "wrap" }}>
              {HORIZONS.map(([label, d]) => <button key={d} onClick={() => setMode(d)} style={{ ...chip, cursor: "pointer", padding: "6px 12px", background: !custom && mode === d ? C.fernDk : "#fff", color: !custom && mode === d ? "#fff" : C.muted, border: `1px solid ${!custom && mode === d ? C.fernDk : C.line}` }}>{label}</button>)}
              <button onClick={() => setMode("custom")} style={{ ...chip, cursor: "pointer", padding: "6px 12px", background: custom ? C.fernDk : "#fff", color: custom ? "#fff" : C.muted, border: `1px solid ${custom ? C.fernDk : C.line}` }}>Custom</button>
              {custom && <span style={{ display: "inline-flex", alignItems: "center", gap: 5 }}>
                <input type="date" value={cFrom} onChange={(e) => setCFrom(e.target.value)} style={{ border: `1px solid ${C.line}`, borderRadius: 7, padding: "5px 7px", fontSize: 12.5, color: C.ink, background: "#fff", fontFamily: "inherit" }} />
                <span style={{ color: C.muted, fontSize: 12 }}>to</span>
                <input type="date" value={cTo} onChange={(e) => setCTo(e.target.value)} style={{ border: `1px solid ${C.line}`, borderRadius: 7, padding: "5px 7px", fontSize: 12.5, color: C.ink, background: "#fff", fontFamily: "inherit" }} />
              </span>}
            </div>
          </div>
          <div>
            <div style={{ fontSize: 12, color: C.muted, fontWeight: 600, marginBottom: 5 }}>GROUP GRAPHS BY</div>
            <div style={{ display: "flex", alignItems: "center", gap: 7, flexWrap: "wrap" }}>
              {[["auto", `Auto (${autoUnit})`], ["day", "Day"], ["week", "Week"], ["month", "Month"], ["year", "Year"]].map(([v, l]) => { const cur = groupBy === v; return <button key={v} onClick={() => setGroupBy(v)} style={{ ...chip, cursor: "pointer", padding: "6px 12px", background: cur ? C.fern : "#fff", color: cur ? "#fff" : C.muted, border: `1px solid ${cur ? C.fern : C.line}` }}>{l}</button>; })}
            </div>
            <p style={{ fontSize: 11, color: C.muted, margin: "5px 0 0", lineHeight: 1.5 }}>How the egg and harvest charts bucket time — e.g. a year by month, or ten years by year. Auto picks a sensible bucket for the period.</p>
          </div>
          <div>
            <div style={{ fontSize: 12, color: C.muted, fontWeight: 600, marginBottom: 5 }}>AREA</div>
            <select value={scope} onChange={(e) => setScope(e.target.value)} style={{ border: `1px solid ${C.line}`, borderRadius: 8, padding: "6px 9px", fontSize: 12.5, color: C.ink, background: "#fff", fontFamily: "inherit" }}>
              <option value="all">Whole property</option>
              {data.sections.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
            </select>
          </div>
        </div>}
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(210px, 1fr))", gap: 10, alignItems: "start" }}>

        {hasChooks && <StatCard icon="🥚" label={`Eggs · ${windowLabel}`} value={eggsLaid} accent={C.harvest}
          sub={`${eggsLaid} produced · ${eggsSold} sold · ${eggsKept} home use${eggsHeld ? ` · ${eggsHeld} held back` : ""}`}
          expandable open={cardOpen("eggs")} onToggle={() => setOpenCard(openCard === "eggs" ? null : "eggs")}>
          <div style={{ display: "flex", gap: 8, marginBottom: 10 }}>
            {[["Produced", eggsLaid, C.fernDk], ["Sold", eggsSold, C.soil], ["Home use", eggsKept, C.harvest], ...(eggsHeld > 0 ? [["Held back", eggsHeld, C.beet]] : [])].map(([lbl, val, col]) => (
              <div key={lbl} style={{ flex: 1, background: C.panel, border: `1px solid ${C.line}`, borderRadius: 10, padding: "8px 6px", textAlign: "center" }}>
                <div style={{ fontFamily: "'Fraunces', Georgia, serif", fontSize: 21, fontWeight: 600, color: col, lineHeight: 1.1 }}>{val}</div>
                <div style={{ fontSize: 10.5, color: C.muted, fontWeight: 600, textTransform: "uppercase", letterSpacing: .3, marginTop: 2 }}>{lbl}</div>
              </div>))}
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 10, background: hexA(C.soil, .1), border: `1px solid ${hexA(C.soil, .35)}`, borderRadius: 10, padding: "8px 10px", marginBottom: 12 }}>
            <span style={{ fontSize: 18, flexShrink: 0 }}>🌾</span>
            <div style={{ flex: 1 }}>
              <div style={{ fontSize: 10.5, color: C.muted, fontWeight: 600, textTransform: "uppercase", letterSpacing: .3 }}>Feed bought · {windowLabel}</div>
              {(feedKgW > 0 || feedCost > 0) ? <div style={{ fontSize: 14, color: C.ink, marginTop: 1 }}>{feedKgW > 0 && <strong>{feedKgW}kg</strong>}{feedKgW > 0 && feedCost > 0 ? " · " : ""}{feedCost > 0 && <strong>{money(feedCost)}</strong>}</div>
                : <div style={{ fontSize: 12.5, color: C.muted, marginTop: 1 }}>nothing logged this period</div>}
            </div>
          </div>
          {eggEconPoints.length > 1 ? <><EggEconChart points={eggEconPoints} />
            <div style={{ fontSize: 11, color: C.muted, display: "flex", gap: 12, justifyContent: "center", flexWrap: "wrap", marginTop: 2 }}>
              <span><span style={{ display: "inline-block", width: 9, height: 9, background: hexA(C.soil, .65), borderRadius: 2 }} /> sold/{gUnit}</span>
              <span><span style={{ display: "inline-block", width: 9, height: 9, background: hexA(C.harvest, .55), borderRadius: 2 }} /> home use/{gUnit}</span>
              <span><span style={{ display: "inline-block", width: 14, height: 2, background: C.fernDk, verticalAlign: 3 }} /> cost/egg (running)</span>
            </div></> : <p style={{ fontSize: 12.5, color: C.muted, margin: 0 }}>Log daily collections in Gather &amp; care to see the trend here.</p>}
          {costPerEgg != null && <div style={{ ...row, marginTop: 8 }}>Cost per egg <strong>{money(costPerEgg)}</strong> (~{money(costPerEgg * 12)}/dozen) based on feed logged so far. The {eggsKept} kept for home use cost about <strong>{money(keptCost)}</strong>.</div>}
        </StatCard>}

        <StatCard icon="🧺" label={`Harvests · ${windowLabel}`} value={harvestBack.length} accent={C.harvest}
          sub={harvestBack.length ? (topCrops.length ? `Top: ${topCrops.join(", ")}` : `across ${Object.keys(harvestByCrop).length} crops`) : "nothing logged yet"}
          expandable open={cardOpen("harvest")} onToggle={() => setOpenCard(openCard === "harvest" ? null : "harvest")}>
          <div style={{ display: "flex", alignItems: "center", gap: 7, flexWrap: "wrap", marginBottom: 6 }}>
            <span style={{ fontSize: 12, color: C.muted }}>Chart a crop:</span>
            <select value={focus} onChange={(e) => setCropFocus(e.target.value)} style={{ border: `1px solid ${C.line}`, borderRadius: 8, padding: "5px 8px", fontSize: 12.5, color: C.ink, background: C.panel2, fontFamily: "inherit" }}>
              <option value="">—</option>
              {cropList.map((c) => <option key={c} value={c}>{c}</option>)}
            </select>
            {focus && bars.length > 0 && <span style={{ fontSize: 11, color: C.muted }}>grouped by {gUnit}</span>}
          </div>
          {focus ? (bars.length > 0 ? <><BarChart bars={bars} color={C.harvest} suffix={chartUnit ? ` ${chartUnit}` : ""} />
              {focusStats && <div style={{ ...row, fontSize: 12.5, marginTop: 4 }}>{focusStats.totalLabel ? <>🧺 {focusStats.totalLabel} over {focusStats.picks} pick{focusStats.picks === 1 ? "" : "s"} (all time). </> : null}{focusStats.last && <>Last {fmtDate(focusStats.last)}.</>}</div>}
            </> : <p style={{ fontSize: 12.5, color: C.muted, margin: "0 0 8px" }}>No {focus} picks in this window.</p>) : null}
          {Object.keys(harvestByCrop).length ? <>
            <div style={{ fontSize: 11.5, color: C.muted, fontWeight: 600, margin: "6px 0 2px" }}>This window</div>
            {Object.entries(harvestByCrop).map(([crop, v]) => { const tot = Object.entries(v.units).map(([u, q]) => `${q} ${u}`).join(", ");
              return <div key={crop} style={row}>• <strong>{crop}</strong> — {v.count} pick{v.count === 1 ? "" : "s"}{tot ? `, ${tot}` : ""}</div>; })}
          </> : <p style={{ fontSize: 12.5, color: C.muted, margin: 0 }}>Log picks from Gather &amp; care, or a plant's journal.</p>}
        </StatCard>

        <StatCard icon="⏳" label="Ready soon" value={harvestsIn.length} accent={C.fern}
          sub={harvestsIn.length ? `${harvestsIn[0].plant} — ${harvestsIn[0].label}` : "none estimated"}
          expandable open={cardOpen("upc")} onToggle={() => setOpenCard(openCard === "upc" ? null : "upc")}>
          {harvestsIn.length ? harvestsIn.map((h, i) => <div key={i} style={row}>• <strong>{h.plant}</strong> — {h.label} <span style={{ color: C.muted }}>· {h.where}</span></div>) : <p style={{ fontSize: 12.5, color: C.muted, margin: 0 }}>Nothing estimated in this window.</p>}
        </StatCard>

        <StatCard icon="🌱" label="Growing now" value={growingCount} accent={C.fern}
          sub={`${totalBeds} bed${totalBeds === 1 ? "" : "s"} · ${totalPlants} tree${totalPlants === 1 ? "" : "s"} & bushes`}
          expandable open={cardOpen("grow")} onToggle={() => setOpenCard(openCard === "grow" ? null : "grow")}>
          {growingBeds.length || growingPlantSecs.length ? <>
            {growingBeds.map((g, i) => <div key={i} style={row}>• <strong>{g.where}</strong>: {Object.entries(g.counts).map(([n, q]) => `${n}${q > 1 ? ` ×${q}` : ""}`).join(", ")}</div>)}
            {growingPlantSecs.map((g, i) => <div key={"p" + i} style={row}>• <strong>{g.where}</strong>: {g.names.join(", ")}</div>)}
          </> : <p style={{ fontSize: 12.5, color: C.muted, margin: 0 }}>Nothing recorded yet.</p>}
        </StatCard>

        <StatCard icon="🛠️" label="Jobs due" value={jobs.length} accent={jobs.length ? C.harvest : C.fern}
          sub={jobs.length ? "this & next month" : "all clear"}
          expandable open={cardOpen("jobs")} onToggle={() => setOpenCard(openCard === "jobs" ? null : "jobs")}>
          {jobs.length ? jobs.map((t, i) => <div key={i} style={row}>• <strong>{t.what}</strong> <span style={{ color: C.muted }}>({t.where}){t.detail ? ` — ${t.detail}` : ""}</span></div>) : <p style={{ fontSize: 12.5, color: C.muted, margin: 0 }}>No scheduled tasks due.</p>}
        </StatCard>

        {hasStock && <StatCard icon="🐔" label="Animals" value={totalHead} accent={C.fern}
          sub={Object.entries(bySpeciesStock).map(([sp, ms]) => `${ms.reduce((n, m) => n + mobHead(m), 0)} ${stockLib[sp]?.label || sp}`).join(" · ") || "none on hand"}
          expandable open={cardOpen("animals")} onToggle={() => setOpenCard(openCard === "animals" ? null : "animals")}>
          {allMobs.length ? Object.entries(bySpeciesStock).map(([sp, ms]) => { const head = ms.reduce((n, m) => n + mobHead(m), 0);
            return <div key={sp} style={row}>{stockLib[sp]?.emoji} <strong>{stockLib[sp]?.label}</strong>: {head} — {ms.map((m) => `${mobHead(m)} ${m.klass} (${m.area})`).join(", ")}</div>; }) : <p style={{ fontSize: 12.5, color: C.muted, margin: 0 }}>No animals recorded.</p>}
          {Object.keys(products).length > 0 && <><div style={{ fontSize: 11.5, color: C.muted, fontWeight: 600, margin: "8px 0 2px" }}>Products · {windowLabel}</div>
            {Object.entries(products).map(([key, q]) => { const [type, unit] = key.split("|"); return <div key={key} style={row}>{STOCK_LOG[type]?.icon} <strong>{STOCK_LOG[type]?.label}</strong>: {q} {unit}</div>; })}</>}
          {meatW.length > 0 && (() => { const days = {}; meatW.forEach((x) => { const d = x.date || "—"; (days[d] = days[d] || []).push(x); });
            return <><div style={{ fontSize: 11.5, color: C.muted, fontWeight: 600, margin: "8px 0 2px" }}>🥩 Meat · {windowLabel}</div>
              {Object.keys(days).sort((a, b) => b.localeCompare(a)).map((d) => { const list = days[d]; const u = {}; list.forEach((x) => { const un = x.unit || "kg"; u[un] = Math.round(((u[un] || 0) + (Number(x.qty) || 0)) * 100) / 100; });
                return <div key={d} style={row}>• <strong>{d === "—" ? "No date" : fmtDate(d)}</strong>: {list.length} animal{list.length === 1 ? "" : "s"} · {Object.entries(u).map(([un, q]) => `${q} ${un}`).join(" + ") || "no weight"}</div>; })}
              <div style={{ ...row, fontWeight: 600 }}>Total: {Object.entries(meatByUnit).map(([u, q]) => `${q} ${u}`).join(", ")} · {meatW.length} animal{meatW.length === 1 ? "" : "s"}</div></>; })()}
          {treatList.length > 0 && <><div style={{ fontSize: 11.5, color: C.muted, fontWeight: 600, margin: "8px 0 2px" }}>Treatments &amp; events · {windowLabel}</div>
            {treatList.slice(0, 30).map((t, i) => <div key={i} style={{ ...row, fontSize: 12.5 }}>• {fmtDate(t.date)} {STOCK_LOG[t.type]?.icon || (t.type === "task" ? "✅" : "•")} <strong>{t.sp}</strong> ({t.mob}): {STOCK_LOG[t.type]?.label || (t.type === "task" ? "Planned job" : t.type)}{t.what && t.what !== STOCK_LOG[t.type]?.label ? ` — ${t.what}` : ""}{t.qty != null ? ` — ${t.qty}${t.unit ? " " + t.unit : ""}` : ""}{t.n > 1 ? ` ·×${t.n}` : ""}</div>)}</>}
          {(data.archive || []).length > 0 && <><div style={{ fontSize: 11.5, color: C.muted, fontWeight: 600, margin: "8px 0 2px" }}>Past animals</div>
            {[...data.archive].sort((a, b) => (b.archived || "").localeCompare(a.archived || "")).slice(0, 30).map((a, i) => <div key={i} style={{ ...row, fontSize: 12.5 }}>• {SPECIES[a.species]?.emoji} <strong>{a.name}</strong> ({a.klass}) — {a.status === "sold" ? "🏷️ sold" : a.status === "culled" ? `🥩 culled${a.meat ? ` · ${a.meat.qty} ${a.meat.unit}` : ""}` : a.status === "removed" ? "📦 mob removed" : a.status === "died" ? "❌ died" : a.status} {fmtDate(a.archived)}</div>)}</>}
        </StatCard>}

        {hasChooks && <StatCard icon="💰" label={`Net · ${windowLabel}`} value={money(net)} accent={net >= 0 ? C.fern : C.beet}
          sub={`In ${money(totalIn)} · Out ${money(totalOut)}`}
          expandable open={cardOpen("money")} onToggle={() => setOpenCard(openCard === "money" ? null : "money")}>
          <div style={row}>💰 In <strong>{money(totalIn)}</strong>{birdRevenue ? <span style={{ color: C.muted, fontSize: 12.5 }}> (eggs {money(revenue)} · birds {money(birdRevenue)})</span> : null}</div>
          <div style={row}>💸 Out <strong>{money(totalOut)}</strong>{birdCost ? <span style={{ color: C.muted, fontSize: 12.5 }}> (feed {money(feedCost)} · birds {money(birdCost)})</span> : null}</div>
          {(birdsBought > 0 || birdsSold > 0) && <div style={{ ...row, color: C.muted, fontSize: 12 }}>{birdsBought > 0 ? `${birdsBought} bought` : ""}{birdsBought > 0 && birdsSold > 0 ? " · " : ""}{birdsSold > 0 ? `${birdsSold} sold` : ""} this window</div>}
          {ledgerRows.length > 0 && <><div style={{ fontSize: 11.5, color: C.muted, fontWeight: 600, margin: "8px 0 2px" }}>Entries <span style={{ fontSize: 11, fontWeight: 400 }}>(add from Gather &amp; care)</span></div>
            {ledgerRows.slice(0, 40).map((x) => (<div key={x.kind + x.id} style={{ ...row, fontSize: 12.5, display: "flex", alignItems: "center", gap: 6 }}>
              <span style={{ flex: 1 }}>· {fmtDate(x.date)} — {x.kind === "feed" ? `🌾 Feed ${money(x.cost)}${x.kg ? ` · ${x.kg}kg` : ""}` : x.kind === "purchases" ? `🐔 Bought ${x.birds || 0} ${money(x.cost)}` : x.kind === "birdSales" ? `🐓 Sold ${x.birds || 0} ${money(x.amount)}` : `🥚 Sold ${x.eggs} eggs ${money(x.amount)}`}{x.note ? ` — ${x.note}` : ""}</span>
              <ConfirmButton onConfirm={() => removeLedger(x.kind, x.id)} style={{ ...iconBtn, color: C.beet }} armedLabel="Delete?"><Trash2 size={12} /></ConfirmButton>
            </div>))}</>}
        </StatCard>}

      </div>
    </div>
  );
}

// =========================== shared ===============================
function StatCard({ icon, label, value, sub, accent = C.fern, open, onToggle, expandable, children }) {
  return (
    <div style={{ background: "#fff", border: `1px solid ${C.line}`, borderRadius: 14, padding: 14, gridColumn: open ? "1 / -1" : "auto", boxShadow: open ? "0 1px 8px rgba(38,65,47,.08)" : "none" }}>
      <button onClick={expandable ? onToggle : undefined} style={{ width: "100%", textAlign: "left", background: "transparent", border: "none", cursor: expandable ? "pointer" : "default", padding: 0, fontFamily: "inherit" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <span style={{ fontSize: 17 }}>{icon}</span>
          <span style={{ fontSize: 12, color: C.muted, fontWeight: 600, flex: 1, textTransform: "uppercase", letterSpacing: .3 }}>{label}</span>
          {expandable && <span style={{ color: C.muted, fontSize: 13 }}>{open ? "▾" : "▸"}</span>}
        </div>
        <div style={{ fontFamily: "'Fraunces', Georgia, serif", fontSize: 27, fontWeight: 600, color: accent, lineHeight: 1.1, marginTop: 5 }}>{value}</div>
        {sub && <div style={{ fontSize: 12, color: C.muted, marginTop: 3, lineHeight: 1.45 }}>{sub}</div>}
      </button>
      {open && children && <div style={{ marginTop: 12, borderTop: `1px solid ${C.line}`, paddingTop: 12 }}>{children}</div>}
    </div>
  );
}

function BarChart({ bars, color = C.harvest, suffix = "" }) {
  const max = Math.max(1, ...bars.map((b) => b.value));
  return (
    <div style={{ display: "flex", alignItems: "stretch", gap: bars.length > 16 ? 2 : 5, height: 130, padding: "4px 0", marginTop: 6 }}>
      {bars.map((b, i) => (
        <div key={i} style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", minWidth: 0 }}>
          <div style={{ flex: 1, width: "100%", display: "flex", flexDirection: "column", justifyContent: "flex-end", alignItems: "center" }}>
            {b.value > 0 && <span style={{ fontSize: 9, color: C.muted, marginBottom: 1 }}>{Math.round(b.value * 10) / 10}</span>}
            <div title={`${b.label}: ${b.value}${suffix}`} style={{ width: "72%", height: `${(b.value / max) * 100}%`, minHeight: b.value > 0 ? 3 : 0, background: color, borderRadius: "3px 3px 0 0" }} />
          </div>
          <span style={{ fontSize: 8.5, color: C.muted, marginTop: 3, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis", maxWidth: "100%" }}>{b.label}</span>
        </div>))}
    </div>
  );
}

const card = { background: C.panel, border: `1px solid ${C.line}`, borderRadius: 12, padding: 16 };
const chip = { fontSize: 12, padding: "5px 10px", borderRadius: 999, fontWeight: 500, whiteSpace: "nowrap" };
const iconBtn = { border: "none", background: "transparent", cursor: "pointer", color: C.muted, padding: 3, display: "inline-flex" };
const linkBtn = { border: "none", background: "transparent", color: C.fern, cursor: "pointer", textDecoration: "underline", fontSize: 12.5, padding: 0, fontFamily: "inherit" };
const pMuted = { fontSize: 13, color: C.muted, margin: 0, lineHeight: 1.5 };
const h2 = (display) => ({ fontFamily: display, fontSize: 22, fontWeight: 600, color: C.fernDk, margin: "0 0 6px" });
function btn(bg) { return { display: "inline-flex", alignItems: "center", gap: 6, background: bg, color: "#fff", border: "none", borderRadius: 9, padding: "9px 13px", fontSize: 13.5, fontWeight: 600, cursor: "pointer", fontFamily: "inherit" }; }
function btnOutline(col) { return { display: "inline-flex", alignItems: "center", gap: 6, background: "transparent", color: col, border: `1px solid ${col}`, borderRadius: 9, padding: "9px 12px", fontSize: 13.5, fontWeight: 600, cursor: "pointer", fontFamily: "inherit" }; }
function Panel({ title, icon: Icon, children }) { return (<div style={card}><div style={{ display: "flex", alignItems: "center", gap: 7, marginBottom: 10 }}><Icon size={17} color={C.fern} /><strong style={{ fontSize: 14.5, color: C.fernDk }}>{title}</strong></div>{children}</div>); }
