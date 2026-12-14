// v0.52.0: the patch notes, opened from the menu, the version tag, the foot of the map's side panel and the shortcut card (the
// owner's ask of 14 Dec 2026). Newest first; a release adds its entry at the top, and build.py stops when the newest entry is not
// MME.VERSION. The notes are for the people who use the page: what they can do now and what behaves differently, without the
// tests and the build. Kinds: n new, c changed, f fixed. The text is Thai here and English through src/i18n/en.json like every
// other script, so a note keeps clear of the characters the English tool cuts at ( " ` = < > { } ). From v0.19.0 down the notes
// follow the README's list; the earlier ones are shorter, from the record of each release.
(function () {
  const MME = window.MME = window.MME || {};
  MME.PATCHES = [
    { v: '0.52.0', t: "Patch notes", n: [
      ['n', "A Patch notes button on the menu shows what each release added or fixed, newest at the top, with a search over the notes"],
      ['n', "The version at the bottom right of the menu, at the foot of the side panel on the map, and in the shortcut card opens the notes too"],
      ['n', "Releases that came out after you last opened the notes are marked unread, and the button carries a dot until you open them"],
      ['n', "A link to the page that ends with #patches opens it with the notes up, handy for showing friends what is new"],
    ] },
    { v: '0.51.0', t: "One food in place of another", n: [
      ['n', "A food a community has to spare (grains, or meat, milk, fish and beans) stands in for the other when it runs short, up to half of what is needed, before the market opens; set it in the numbers tab under prices and demand, and 0 turns it off"],
      ['n', "The city card in trade mode tells what was eaten in place of what, and how much"],
      ['c', "The fed-enough button tells food of the wrong kind apart from food sold away, and works faster on large maps"],
      ['f', "Holding the right button and dragging to rub out while painting governance, wild animals or peoples no longer opens the ring menu over the map (on Linux and macOS)"],
    ] },
    { v: '0.50.0', t: "A button to fit people to their food", n: [
      ['n', "A fed-enough button in the community form, and in the community table for the rows you tick"],
      ['n', "A community short of land loses people step by step with the economy worked again each time, down to one twentieth; a community with land enough loses no more than half, and gets its people back if that still does not feed them"],
      ['n', "The result gives the reason for each community; you can choose to add people to cities with food to spare; the result is written as a set head count and undoes in one step"],
    ] },
    { v: '0.49.0', t: "Search, the community table and the history of place names", n: [
      ['n', "A search button beside the zoom buttons on the map (or press / or Ctrl+K) finds communities, states, units of governance, organisations, regions, special zones, special features, place names, points of interest, peoples, cultures, religions, dishes, wild animals and words in notes; choosing one takes the camera there with its card open"],
      ['n', "A community table button under the search opens a table of every community on the map, sorted and filtered by kind, state and shortage, changes the kind and the labour law of many at once, and exports and imports CSV by community id"],
      ['n', "Place names on the map can carry a history"],
      ['f', "A state's choice of how newcomers spread out now takes effect, gathered in the big cities or spread everywhere"],
      ['c', "Pilgrims and travellers keep their old route if it costs no more than a tenth over a new one"],
    ] },
    { v: '0.48.0', t: "Steady numbers, history cards and the paint bucket", n: [
      ['f', "Working the economy again with nothing changed gives the same numbers to the last digit; before, a community's income on Gresland could swing by a quarter each time"],
      ['c', "An edit that moves the map by more than 2 percent is worked at most three more rounds until it settles, and opening a map works it twice with the page drawn in between"],
      ['n', "Hold the pointer on the name of a dish, a wild animal, a region, a people or a community in the side panel and its history card comes up with buttons to read it all or write; dishes can carry a history now, and the card of a place on the map shows its region's history"],
      ['n', "A paint bucket in every brush: one press turns the joined hexes of the same kind as the one pressed into what you chose, and undoes in one step"],
      ['n', "The status bar says when the economy is being worked out, with a switch on the map to pause it; the economy and trade panels fade while you wait"],
      ['f', "Food quality and medicinal herbs no longer push health past its ceiling"],
    ] },
    { v: '0.47.0', t: "The English page works the same world, and the web page opens offline", n: [
      ['f', "The English page works out the world the same as the Thai page; before, it gave death rates up to 2.7 times higher, and only 5 of the 10 sections of the community card in trade mode would fold"],
      ['f', "Closing a map gives its memory back; before, about 10 MB stayed behind each time a map was opened"],
      ['f', "Community links in the market select the community"],
      ['c', "Tabs and cards work out society once per press, and the trade animation rests when nothing moves, so the page lags less"],
      ['n', "The web page keeps its own files in the browser, so it opens again faster and opens without a connection"],
      ['c', "Tutorial pictures load when a lesson starts, and the page has its own icon"],
    ] },
    { v: '0.46.2', t: "Canals are still water", n: [
      ['f', "A canal is still water behind locks: each hex costs the same as a coastal boat, there is no current, both directions cost the same, and it counts capacity like the sea; before, it counted as a river, so boats went round by sea instead of using it"],
    ] },
    { v: '0.46.1', t: "Merchants count what will spoil, and freshness you can set", n: [
      ['c', "Merchants take off the value of fresh goods they expect to spoil on the way before they buy"],
      ['n', "Set the freshness of any good in its goods card"],
      ['c', "Tribal states and khanates raid with herders who need no pay"],
    ] },
    { v: '0.46.0', t: "Food energy in the grains group", n: [
      ['c', "Vegetables and fruit in the grains group feed people by their energy (vegetables 0.25, fruit 0.4, and so on)"],
    ] },
    { v: '0.45.0', t: "Fast days, offerings, cultural kitchens, famine food and provisions", n: [
      ['n', "Religions have meatless days, a fasting month, offerings and animal sacrifice"],
      ['n', "A culture can have its own kitchen"],
      ['n', "Famine food from the wild lowers deaths in hungry years"],
      ['n', "Provisions for armies and ships"],
    ] },
    { v: '0.44.0', t: "Fresh goods spoil on the way, keeping, and winter", n: [
      ['n', "Fresh goods spoil on the way by days on the road and by heat"],
      ['n', "Sending cities keep food with salt, smoke, sun, cold and food-processing works"],
      ['n', "In winter fresh greens leave the table unless they were pickled or stored"],
    ] },
    { v: '0.43.0', t: "Five parts of food quality and deficiency diseases", n: [
      ['n', "Five parts of food quality (starch, protein, fat, greens and fruit, salt) tied to health"],
      ['n', "Scurvy, pellagra, beriberi, goitre and protein-starved children"],
      ['c', "Health from herbs counts medicinal herbs only"],
    ] },
    { v: '0.42.0', t: "Ingredient groups, new ingredients and the pantry", n: [
      ['n', "11 more ingredient groups, shared with religious food rules, and 17 new ingredients"],
      ['c', "Herbs split into kitchen herbs and medicinal herbs, and some goods become ingredients by the climate they grow in"],
      ['f', "Goods that turned into the wrong ingredient now turn into the right one"],
      ['n', "19 new dishes"],
      ['n', "Map owners can add ingredients and groups, and set which ingredient a good is"],
      ['n', "A pantry in the community card"],
    ] },
    { v: '0.41.0', t: "Forest tribes per square kilometre, and counts of wild animals", n: [
      ['c', "Forest tribes count as people per 100 km² (sparse 1 to 3, some 3 to 10, dense 10 to 50) times the area of the hex"],
      ['n', "Wild animals have head counts from an editable number per km², and the yield of hunting follows the count"],
    ] },
    { v: '0.40.2', t: "Wild animals on Gresland live by the summer weather", n: [
      ['f', "On the lore map (Gresland) wild animals live by the summer weather; before, the whole-year average was used, and the White Season at about minus sixty degrees everywhere kept every temperate and tropical animal out; new maps still use the whole-year average"],
    ] },
    { v: '0.40.1', t: "Sensible yields per hex", n: [
      ['f', "The automatic yield per hex of a goods area comes from one hex on the good's best terrain; before, it was averaged over the city's whole land, so it came out 2 to 100 times too small"],
      ['n', "The card tells how many hexes of the area a city works, and warns when most of the area lies outside the city's reach"],
    ] },
    { v: '0.40.0', t: "Areas set for goods make the goods real", n: [
      ['c', "An area set for a good makes the good appear in every hex of the area: a city's fields with no grain grow the crop the area covers, and cities whose reach covers the area can harvest it"],
      ['n', "Set the yield per hex yourself, or use the automatic value from a middle-sized city making that good; hexes where the old formula gives more keep the old formula"],
      ['n', "Choose limit only if you just want to cut the area down (the natural areas of v0.38.0 work this way); the card warns when a limiting area gives nothing at all"],
    ] },
    { v: '0.39.0', t: "Canal cities and island cities", n: [
      ['n', "Community trait canals in the city: trade lines arriving at the city cost less, but still water takes the waste and breeds mosquitoes, so health suffers (running water and sewers or sanitation laws help), and plague spreads a little more easily"],
      ['n', "Community trait island city: safer, hard to raid, out of reach of beasts, but less land to work, little fresh water, and plague comes with the ships (strict sanitation laws help by holding ships back)"],
      ['n', "The community form tells you when a hex has water on four sides or more"],
    ] },
    { v: '0.38.0', t: "Basic goods grow where they grow on Earth", n: [
      ['n', "On newly made maps about 70 plant and animal goods start with natural areas from the real world, worked out from summer and winter weather, rain, growing season and height"],
      ['n', "Crops short of rain can still grow along rivers or lakes; edit, turn off or reset them in the goods card"],
      ['c', "Ores, stone, salt and fish keep the old terrain rules, and Gresland does not change"],
    ] },
    { v: '0.37.0', t: "Detailed areas for goods", n: [
      ['n', "Set a good's area by height, summer and winter weather, rain, dryness, growing season, slope and position on the map, each range fading out gradually if you like"],
      ['n', "Conditions on neighbouring hexes, navigable rivers, river mouths, special features, special zones, places and states, with several condition sets and exclusion sets combined"],
      ['n', "Save named area sets to reuse, set an area for a whole group, paint areas in or out yourself, and make scattered point sources"],
    ] },
    { v: '0.36.0', t: "Where goods can appear", n: [
      ['n', "Set where each good can appear under Economy › Goods: choose terrain, a river in the hex, a lake nearby, and distance from mountains or sea; hexes outside the area lack that good, and inside it yields follow the old formula"],
      ['n', "Works for Gresland's lore goods and for goods you added; while the goods card is open the map paints the area for you"],
    ] },
    { v: '0.35.1', t: "A warning when one population unit is too large", n: [
      ['n', "When the whole map has three times or more food than people eat, the GDP tab and the network card say it is because one population unit of the model is too large, with the right value and a button to set it"],
      ['c', "Every status figure's level names on the cards were rewritten to read naturally and not repeat; prosperity uses words for the whole life of a community (decline, stagnation, middling, thriving, golden age)"],
    ] },
    { v: '0.35.0', t: "Fields and works share one pool of people", n: [
      ['c', "Fields and works draw on the same people: a community whose fields take more hands than others of its kind has fewer in its works"],
      ['c', "Harvest labour drafts move about a fifth of the workers from works to fields"],
      ['c', "Serfs bound to the land get more out of the fields, and their children get less schooling"],
    ] },
    { v: '0.34.0', t: "Labour comes from people, and labour laws in seven groups", n: [
      ['c', "Labour comes from the working-age adults of each community, measured against the map's average"],
      ['n', "Labour laws in seven groups that the state sets and a community can override (working hours, child labour, convict labour, safety and welfare, mode of production, harvest labour, land system), seven dark measures among them"],
      ['n', "Each law has its price in health, deaths, child deaths, literacy, unrest and migration; children kept from school grow into adults who cannot read and have few skills, year by year on the timeline"],
      ['n', "The numbers of every measure can be edited and renamed in the map's labour law table"],
      ['c', "Labour camps in states whose rulers hold all power stir half the unrest, and old maps' work regimes turn into the new laws by themselves"],
      ['f', "Goods from wild animals no longer vanish when the goods table is edited"],
    ] },
    { v: '0.33.0', t: "Eras of states, main power, coal and transport", n: [
      ['n', "Each state can set one of six eras, before and after the industrial revolution; the era changes output per person, field yields, mining, transport costs, literacy, health and births, and its numbers can be edited and renamed on each map"],
      ['n', "A state can choose its main power source, including goods groups you made; the machine part of production runs on the power it can get"],
      ['n', "Coal is a group of its own, and firewood and coal stand in for each other by price"],
      ['n', "A community can tick that it has heating pipes; they give a little heat by themselves and more with the fuel its works burn"],
      ['n', "Transport: nearby communities trade along local ways, crowded trade lines cost more to haul on, and water capacity depends on the ships a port has"],
      ['n', "A transport cost table for each map, with a Roman set of ratios, and upstream costing more than downstream"],
      ['c', "Eras lower haulage separately on land, water and rail; railways in pre-industrial eras cost the same as a royal road; route search measures in kilometres"],
      ['c', "Money from works goods follows the prices they really sold at last year, and cities needing less than half a hex of fields plough their own hex and those around it"],
      ['f', "Climate-driven needs for fibre, herbs and tools, and warmth from the ground, now work (they had not worked since v0.29.0)"],
    ] },
    { v: '0.32.0', t: "Communities buy only what they can pay for", n: [
      ['c', "A community buys only what its money allows; the money comes from surplus sold and a share of what the community makes, and big cities get more from the tribute and fees around them"],
      ['c', "Food, fuel and necessities are bought first and luxuries later; when the money runs out, what is still wanted stays short"],
      ['n', "The community card shows the year's money, what it went on, and what is still short"],
    ] },
    { v: '0.31.4', t: "Roads above the ice", n: [
      ['f', "River ice is drawn on the ground with the season's snow, so roads, bridges and trade routes sit above the water and the ice"],
    ] },
    { v: '0.31.3', t: "No boats on ice in the season you view", n: [
      ['f', "Viewing a season when the water is frozen shows no boats on frozen rivers, lakes and coasts in that season while wagons on land run as usual; the year's trade still counts the months the water is open, with water haulage costing more by the share of the year it is frozen"],
    ] },
    { v: '0.31.2', t: "Movers choose nearby cities that are better places to live", n: [
      ['c', "Movers choose where to go: only cities within reach that are better to live in than their own and are not short of winter fuel, ranked by liveability minus distance"],
      ['c', "People split across the first three cities six tenths, two and a half tenths and one and a half tenths; a full city passes them on to the next, and with no better city they stay"],
      ['n', "Set it in the numbers tab under migration and tourism; it applies to the migration picture and to the timeline"],
    ] },
    { v: '0.31.1', t: "People stop moving to cities without fuel", n: [
      ['f', "People stop moving to cold cities short of fuel; without the timeline, the migration picture cuts the pull of cities where people would freeze to a tenth"],
      ['c', "On the timeline, people choosing where to go see such a city as worse still, while those already there decide to leave as before, so cities do not empty too fast"],
    ] },
    { v: '0.31.0', t: "Migrating herds, class by people, and moving to kin", n: [
      ['c', "Seasonal migration beats the cold best: those who stay home feel only two tenths of it, but half the work of the time away is lost, some die on the road, and cities that take in many herds get crowded"],
      ['n', "Land and food ceilings per people, by what they eat and how well the land suits them"],
      ['n', "City classes divide along peoples, and poorer peoples go hungrier and sicker"],
      ['n', "Moving to kin: routes people have moved along draw more after them for years"],
      ['c', "Maps without peoples count ages too, and the rates suit the pre-industrial age: births about 33 to 48 and deaths about 30 to 47 per thousand, long-run growth about 0.1% a year"],
      ['n', "The yearly charts add birth rate, death rate and child deaths"],
    ] },
    { v: '0.30.0', t: "Population counted by people and age", n: [
      ['n', "Population is counted by people and age: each people in a community has its own children, adults and elders"],
      ['n', "Births come from the adults of that people at its birth rate; long-lived peoples stay children long and have children far apart, fast-growing peoples come of age early"],
      ['n', "Children die apart from adults and elders, famine and plague hit children and elders harder, and the undying have no old age"],
      ['n', "The community card shows each people by age, births, deaths and child deaths per thousand children; set them in the numbers tab under population by age"],
    ] },
    { v: '0.29.0', t: "Fuel, each people's winter, forest tribes and population movement", n: [
      ['n', "Fuel, and each people's way through winter (hearths, burrows, thick fur, hibernation, seasonal migration, several can be ticked)"],
      ['n', "Cities short of fuel in cold lands lose health fast, and peoples that depend on fire die more than others in the same city"],
      ['n', "Hot features such as hot springs and volcanoes cut the fuel needed, and cities with fuel enough melt the snow around them"],
      ['n', "Migrating herds walk to warmer land in winter and come back"],
      ['n', "Tribes living with nature outside communities: paint their range in the peoples card, people per hex are rolled by density, and their fierceness can be set; fierce tribes make nearby communities less safe"],
      ['n', "A population movement map view draws net migration between communities with colours for the reasons, the community card shows who moved in and out, and with the timeline on there is a yearly chart of each people"],
    ] },
    { v: '0.28.1', t: "Ice", n: [
      ['n', "Rivers and lakes freeze when the season's average falls below −5°C, and the sea freezes only near the coast below −10°C, shown in the season surface layer"],
      ['n', "Ice affects trade over the whole year: boats cost more by the share of the year frozen, frozen rivers are easier to cross on land, and fishing drops; set it in the numbers tab under ice"],
    ] },
    { v: '0.28.0', t: "The season's surface, and income after food", n: [
      ['n', "A season surface layer: choose a season and snow covers land below zero, with yellow grass and dry earth where it is hot and rain is short; painted terrain stays as it is; toggle it with the snow and drought button beside the season button"],
      ['n', "Income per head after food (the grain and meat people eat at the community's prices) in the community card and the GDP table"],
      ['c', "What each people faces differently is six times stronger: a people unsuited to the land or hated by its rulers loses at least a quarter of its share in 15 years"],
      ['c', "Communities where no one ages to death get the far end of the colour scale in the lifespan view"],
    ] },
    { v: '0.27.6', t: "Brush reach on every card", n: [
      ['n', "Every brush shows its reach on the map, with a new peoples brush and a features brush that paints in the feature's colour and dashes the hexes where it cannot go"],
      ['n', "The [ ] keys change the size of whatever brush you hold"],
      ['c', "Peoples count towards the minority figure, and painting peoples or choosing the main people in a later year takes effect on the timeline from that year"],
      ['n', "The card says when a whole community is undying, there is a dial for how hard each people's unequal lot strikes, and a lesson on it"],
    ] },
    { v: '0.27.5', t: "What each people faces differently", n: [
      ['n', "The share of each people on the timeline moves with its nature: peoples unsuited to the land die more, plague hits peoples with weak resistance harder, famine hits those whose own food runs short, and peoples the rulers hate are oppressed"],
      ['n', "Migrants go to cities of their own kind and land that suits them, and hated minorities leave first"],
      ['n', "The community's peoples card shows what each people faced differently this year"],
    ] },
    { v: '0.27.4', t: "Lifespan of mixed communities, and a community's main people", n: [
      ['f', "The lifespan of a community with several peoples comes from each people's death rate weighted by its share; before, lifespans were simply averaged, so short-lived people living with long-lived ones died too late, and the undying no longer stretch others' lives"],
      ['n', "The community's health and peoples cards show each people's lifespan beside the whole community's"],
      ['n', "A community can choose its main people (at least 65%, the rest by area); if none is chosen, the people of the hex it stands on is the main one, unless several are painted there equally"],
    ] },
    { v: '0.27.3', t: "Fixes to community kinds", n: [
      ['f', "Tribal camps work land one hex further than villages (before, doubled, further than a capital), and hamlets one hex narrower than villages"],
      ['f', "Fortresses by kind always count as fortified (arms, well-being, beasts get in only half as much, safety ceiling 100), without stacking with the trait"],
      ['c', "Automatic roads for hamlets, monasteries and camps are cart tracks, and for waystations dirt roads"],
    ] },
    { v: '0.27.2', t: "A compact map view button, and many peoples in one hex", n: [
      ['c', "Map views fold into one small button at the bottom right that opens a list in four groups (map, governance, people, community figures) and closes once you choose; clicking elsewhere or Esc closes it too, and L still steps through views"],
      ['n', "Several peoples can share a hex: paint to replace, to add (painting again adds a quarter, up to four parts), or to remove this people; mixed hexes show stripes in each people's colour"],
    ] },
    { v: '0.27.1', t: "Icons on the screen", n: [
      ['n', "Icons on the economy tabs, map view buttons, status figures, people trait groups, community form sections, ways of choosing leaders and community works, from game-icons.net (CC BY 3.0); credit is in clause 11 of the terms of use"],
    ] },
    { v: '0.27.0', t: "Choosing leaders, and community stores", n: [
      ['n', "How each state chooses its leader (five kinds of election, four of inheritance, three of electoral councils, two of force, three of merit, and your own)"],
      ['n', "Leaders really change on the timeline, affecting legitimacy, stability, the discontent of classes without a voice, policies leaning to the winner, and crises of transition"],
      ['n', "Community stores in five tiers, with the state's reserve store policy"],
    ] },
    { v: '0.26.2', t: "The undying, people traits and a check of the links", n: [
      ['n', "An infinite lifespan: no death from age, only from accidents, hunger, disease and violence"],
      ['n', "79 people traits in nine groups"],
      ['f', "Every system's links checked: beasts lower safety and really kill, and last year's literacy raises state control"],
      ['f', "A timeline that jumps several years no longer stops halfway in feudal states"],
    ] },
    { v: '0.26.1', t: "Five-level people traits, and community figure ceilings", n: [
      ['c', "Lifespan, size, disease resistance, breeding speed and blood dominance of peoples are chosen on five levels"],
      ['c', "Literacy can reach 100"],
      ['n', "Community figures have ceilings that what a community has can lift: literacy by schools, health by doctors, water systems and infirmaries, safety by fences, walls and forts"],
    ] },
    { v: '0.26.0', t: "Peoples, schooling and communities that better themselves", n: [
      ['n', "Peoples of your own (body, habitat, food and favoured work, relations, breeding speed, blood dominance, and pairs that cannot have children together) painted on the map, mixing in cities, carried by migrants on the timeline"],
      ['n', "Community schooling (temple schools, town schools, craft workshops, academies) and state schooling policy, for readers, doctors, craftsmen and scholars"],
      ['n', "Communities better themselves on the timeline: building wells, granaries, schools, market squares, roads, field dykes and walls, and buying what makes life better within what their income allows; turn it off for the whole map or one community"],
    ] },
    { v: '0.25.1', t: "A state's status card on hover", n: [
      ['n', "Hold the pointer over a state's land for a second and its status card comes up (system, capital, population, legitimacy against expectation, unrest, safety, literacy, control, health, output, discontented groups, events) in the map, economy and places modes"],
    ] },
    { v: '0.25.0', t: "Reading the world from its figures", n: [
      ['n', "Every status figure breaks down into its sources (terrain, culture, religion, state, organisations, economy, people, events), with named levels and descriptions, and can be locked by hand with a reason"],
      ['c', "State control replaces tax leakage"],
      ['n', "The ruler's expectations and a report of discontented groups; the system reports and does not act by itself"],
      ['c', "Events are pinned by hand on the timeline, and plagues come only when pinned"],
      ['c', "Stability and legitimacy move year by year"],
      ['n', "What-if tries, and city and state profiles as text"],
    ] },
    { v: '0.24.1', t: "What slows and restores soil and forest", n: [
      ['n', "What slows and restores soil and forest: crop rotation and replanting (culture), fallow years and sacred groves (religion), state soil and forest care, fertiliser, manure and terraces"],
      ['n', "The city card shows how fast soil and forest are wearing out or recovering each year, and what helps"],
    ] },
    { v: '0.24.0', t: "Life of the communities over the years", n: [
      ['n', "Community life by the year: births, deaths and age structure, migration and refugees, cultures and religions blending, plague along trade routes, worn soil and lost forests"],
      ['n', "Unrest up to uprisings, the ruler's legitimacy, literacy and accumulated knowledge, safety, tax leaking with distance, and food reserves"],
      ['n', "Map views by 15 status figures, and yearly charts"],
      ['n', "Six fearsome culture traits and eight fearsome religion traits"],
      ['c', "Organisation cards fold; organisations discount goods for classes they choose and keep their own stores"],
      ['n', "A button to place wild animals by region automatically"],
    ] },
    { v: '0.23.4', t: "Food traits that repeated the food rules removed", n: [
      ['c', "The no-pork trait and strict food rules were removed because they repeat the religious food rules; maps that used them get the same food rules instead when opened"],
    ] },
    { v: '0.23.3', t: "Food rules and 20 more cultural traits", n: [
      ['n', "Food rules for each culture and religion, choosing any number of things whose food they will not eat"],
      ['n', "20 more cultural traits"],
    ] },
    { v: '0.23.2', t: "Map colour by the painted tier, and a one-second hover", n: [
      ['c', "While painting governance the map colours and outlines by the tier you paint, and the duchy and kingdom brush frames show the whole counties they will take"],
      ['c', "A county the state border takes in joins the state whole at once"],
      ['c', "Hover one second to see information, and zoom follows the pointer more smoothly"],
      ['c', "Lifespan of at most 100 years"],
    ] },
    { v: '0.23.1', t: "Painting governance from communities, map views and new lessons", n: [
      ['n', "Brush sizes for wild animals and special zones"],
      ['n', "Paint units of governance out from a community: press on the community and drag; a community with no unit gets a new one named after it"],
      ['n', "A row of map views above the minimap (terrain, states, counties, duchies, kingdoms, cultures, religions)"],
      ['n', "Three new lessons: rising and falling prices, health and cleanliness, and the multi-year timeline"],
    ] },
    { v: '0.23.0', t: "Steppe, wild animals, food, raiding, health and the multi-year timeline", n: [
      ['n', "Steppe grassland for herds"],
      ['n', "Governance coloured by tier, tickable dividing lines for each tier, and a brush that gives land to a unit"],
      ['n', "Buildings on hex edges (city walls, great walls, moats, fences and more, with kinds of your own) that are hard to cross and count as defence"],
      ['n', "Special features can carry a description and notes"],
      ['n', "Wild animals live by climate, terrain and pressure from communities; they can be hunted, tamed, are territorial, can be pinned, and you can make your own kinds"],
      ['n', "About 40 more real-world goods, and 8 new works"],
      ['n', "The middle class can buy slaves, by state or system"],
      ['n', "A food system, religious taboos and dishes of your own"],
      ['n', "Raiding, with raid zones and rings of safety pushing against each other"],
      ['n', "Five levels of prosperity"],
      ['n', "Five levels of health and sanitation, raw-food habits, and insect food (73 starting dishes)"],
      ['n', "Prices by market kind (necessities, ordinary goods, luxuries), and the worth of each good within its group"],
      ['n', "A multi-year timeline: edit the map by year with a continuing economy (production by price, stocks and hoarding, money and inflation); in an online room the map owner alone sets the year and saves"],
      ['c', "Painting and panning are smoother: only the area around the brush is redrawn, and the economy is not worked out while the button is held"],
      ['c', "Long lists in the economy panel fold, and zoom follows the pointer"],
    ] },
    { v: '0.22.1', t: "Map seed", n: [
      ['n', "The world info window shows the map's seed with its full set of making values (size, distance per hex, land shape, land share, mountains, climate, wind, rivers and the version that made it), with a button to copy the seed"],
    ] },
    { v: '0.22.0', t: "The English page", n: [
      ['n', "An English page, with a language button on the menu"],
      ['n', "Maps, the library and online rooms are shared by both languages"],
    ] },
    { v: '0.21.0', t: "Systems of government, two-level taxes, currencies, new goods and farmland", n: [
      ['n', "20 systems of government, with state traits"],
      ['n', "Central and local taxes, and the economy of each unit of governance"],
      ['n', "Currencies a state issues itself or shares"],
      ['n', "Dug canals, and organisations with headquarters"],
      ['n', "Livestock goods and processed goods in ten groups"],
      ['n', "Community farmland, with harvest areas that reach into the sea and lean towards the sources a community specialises in"],
      ['n', "Extra-large maps of 560 hexes, or your own up to 1080 hexes, with distance per hex by size"],
      ['c', "Mountain ranges when zoomed out, wind and weather worked in kilometres, and the central market sortable by column"],
      ['n', "Lessons on the new systems"],
    ] },
    { v: '0.20.1', t: "Tick boxes in the community card", n: [
      ['f', "Tick boxes in the community card sit on the left at their proper size"],
    ] },
    { v: '0.20.0', t: "Tiers of governance", n: [
      ['n', "Governance in tiers: counties, duchies, kingdoms, and communities as baronies"],
      ['n', "Titles by right, and the state holding more than half (51%)"],
      ['n', "A button for new units, and degrees of annexation (full, none, colony)"],
    ] },
    { v: '0.19.7', t: "Intensive farming and specialised communities", n: [
      ['n', "Intensive farming before food runs short, up to 2.5 times"],
      ['c', "Food lost to too little land is halved"],
      ['n', "41 kinds of specialised community in the specialty field (main good ×2, others ×0.7, mining villages can open mines at any size)"],
      ['n', "Dials for harvest reach and field reach in the numbers tab"],
    ] },
    { v: '0.19.6', t: "Shared rooms send everything", n: [
      ['f', "Shared editing rooms send every field across machines (units of governance, organisations, community traits and others that used to drop out); two people editing different fields at once both keep their work"],
      ['f', "Text being typed is not lost when someone else edits"],
      ['f', "The settings row stops flickering after leaving a room, and the auto-divide button no longer hides in a folded card"],
    ] },
    { v: '0.19.5', t: "Clear-all buttons, answering to a city, and a foldable minimap", n: [
      ['n', "Buttons to delete all cities, all states, all roads, and to reset all goods (press twice, undoable)"],
      ['n', "A community can choose from its card which city it answers to"],
      ['n', "The minimap folds away"],
      ['c', "Hamlets, monasteries, tribal camps and waystations start with fewer people"],
      ['f', "Black lines along painted edges are gone"],
    ] },
    { v: '0.19.4', t: "Maps from pictures", n: [
      ['n', "Make a new map from a picture: the browser reads it into grassland, sea and lakes (blue is water, dark or light is land, line art, or transparent PNG); the picture is not uploaded anywhere"],
      ['f', "Rivers draw over special features, and the minimap of a new map is no longer black"],
    ] },
    { v: '0.19.3', t: "Automatic page size, and a button to hide tools", n: [
      ['c', "The starting text size follows the window (13 to 22 px), and the fitted map screen works from windows 900 wide and 480 high"],
      ['c', "Windows and popups on the map open under the button row and do not cover the minimap"],
      ['n', "Shortcuts are a card under the ? button that also shows the screen size and browser"],
      ['n', "A hide button or the U key hides every tool on the map"],
    ] },
    { v: '0.19.2', t: "Music, and new ways to travel in the trip planner", n: [
      ['n', "The music is the creator's own song Worldbuilding, on loop"],
      ['n', "The trip planner adds mule or camel trains, relay riders, marching armies, flight, and walking on to passenger boats and trains at community ports"],
      ['n', "Boats and trains can leave from and stop at communities"],
    ] },
    { v: '0.19.1', t: "Clearing long-absent accounts in the back office", n: [
      ['n', "For administrators: the back office's stored maps tab shows how many accounts have not visited for over 3 years, and can delete those accounts' data and map copies under the policy (press twice)"],
    ] },
    { v: '0.19.0', t: "Belief, governance, finance, markets, armies and a game-like look", n: [
      ['n', "Cultures and religions: make your own, one per state, or spread from large communities, then paint them on the map; their traits change what people make and want, trade across cultures or religions costs more to haul, the faithful pay upkeep to their religion's centre, and pilgrims go mostly to their own religion's holy places"],
      ['n', "Units of governance: manors, counties, duchies (marches, principalities) and sovereign states, divided automatically if you like; Shift and click to annex, merge states and keep the old one as a principality; every tier can be renamed, and there is a set of old Thai names"],
      ['n', "Finance: six kinds of tax, money rising through the tiers of governance with each tier keeping a share, corruption, four budget heads and stability for every community; customs duties and embargoes are set as rules per partner state and goods group"],
      ['n', "A central goods market for each region, with supply, demand, warehouse stock and seasonal prices, shown both per share and per piece"],
      ['n', "Armies: editable unit kinds and equipment; equipment is real goods the state must buy, army size is capped by the defence budget, and fighting strength decides which state can push down its neighbours' prices"],
      ['n', "Map tools: a summary box after a two-second hover, a ruler, a trip planner by vehicle and days, special zones (war, bandits, disaster and more), formatted notes, world info, and cutting part of the map into a new map"],
      ['n', "Special features add waterfalls and sinkholes, can look like terrain if you choose, and old points of interest can become special features with one button"],
      ['n', "A game-like look: seasonal light, fog along borders, smooth camera, sound and music, a right-click ring menu, draggable floating windows, a minimap and shortcut keys"],
      ['n', "24 lessons with Nemessiah covering every system above"],
      ['n', "A terms of use button on the menu"],
    ] },
    { v: '0.18.5', t: "Community kinds and traits, taxes, the season button and joined rivers", n: [
      ['c', "Cities are called communities throughout, with four new kinds: hamlet, monastery, tribal camp and waystation"],
      ['n', "Community traits, several at once, such as major port, fortified, walled, national trade hub, religious centre and slums"],
      ['n', "A state sets its tax rate and how the tax is spent (public services, court and nobles, or the treasury), and a community can set its own rate"],
      ['n', "A season button on the map bar, and seasonal rivers that fade or dry by the season's rain"],
      ['n', "Rivers split into small-boat stretches and merchant-ship stretches"],
      ['n', "River and road ends drawn near another line are pulled to join it"],
    ] },
    { v: '0.18.3', t: "A cap on stored maps", n: [
      ['c', "Each account can store map copies of up to 100 MB in all"],
    ] },
    { v: '0.18.1', t: "The share button", n: [
      ['n', "A Share Bazaar Worldmaker button on the menu: copy the link, or share through an app on your device, Facebook, LINE or X"],
    ] },
    { v: '0.18.0', t: "People online, public chat, map copies and the back office", n: [
      ['n', "The menu shows how many people are online now"],
      ['n', "A public chat on the menu, written with a Google account and cleared every midnight Thai time"],
      ['n', "Map copies backed up with the developer; the page asks the first time, and copies can be turned off or deleted under the map library"],
      ['n', "A back office for administrators"],
    ] },
    { v: '0.17.1', t: "New lessons", n: [
      ['n', "Nemessiah's lessons grow from 12 to 17"],
    ] },
    { v: '0.17.0', t: "People on the roads, and railways", n: [
      ['n', "People travel the routes in four ways (tourism, personal trips, pilgrimage and business), spending money where they go and counted on trade lines"],
      ['n', "A city's holiness can be set at three levels: local shrine, regional pilgrimage centre and great pilgrimage centre"],
      ['n', "Railways, laid by hand in road mode, tunnelling through mountains and bridging large rivers by themselves"],
    ] },
    { v: '0.16.2', t: "Factory recipes of your own", n: [
      ['n', "Add your own works recipes"],
    ] },
    { v: '0.16.1', t: "Automatic special features, and open-sea archipelagos", n: [
      ['n', "A button to place special features automatically by the map's terrain, in small, medium or large amounts; one undo takes them all away"],
      ['n', "An open-sea archipelago special feature"],
    ] },
    { v: '0.16.0', t: "Special features", n: [
      ['n', "Special features, from oases, mangroves, hot springs, caves, salt flats and coral reefs to fjords and canyons; each one placed on the map has its own effects"],
    ] },
    { v: '0.15.0', t: "Harvest efficiency by labour on the land", n: [
      ['n', "Harvest efficiency per hex depends on the labour on the land, from 10 to 300 percent; each goods group responds differently, and rare goods dwindle the more crowded the land gets; set it in the numbers tab"],
    ] },
    { v: '0.14.0', t: "Four classes and a wealth analyser", n: [
      ['n', "The population divides into four classes by source of income (upper, middle, lower and the poorest) besides slaves"],
      ['n', "An analyser of which class the wealth gathers in, with an inequality index"],
      ['n', "The trade balance has effects: the currency strengthens with a surplus, surplus money flows to the trading classes, and balanced trade brings stability"],
      ['c', "State cards gathered in one place"],
    ] },
    { v: '0.13.0', t: "Tourists, work regimes and complete city cards", n: [
      ['n', "Tourists travel to cities with attractions and spend money there"],
      ['n', "City well-being, and a picture of that year's migration"],
      ['n', "City work regimes such as long shifts, rushed works and works with welfare"],
      ['c', "City cards gather everything in one place"],
    ] },
    { v: '0.12.0', t: "City land, tree plantations, terraces and slave transport routes", n: [
      ['c', "The land cities use is drawn as terrain hexes on the map"],
      ['n', "Tree plantations and terraced fields"],
      ['n', "Slave transport routes on the network, with head counts on each line and transport costs"],
    ] },
    { v: '0.11.1', t: "Total population of the map", n: [
      ['c', "Total map population comes down to three levels plus a typed number, accepts numbers written several ways, and its selector moves to the end of the map's button row"],
    ] },
    { v: '0.11.0', t: "Slave labour and a population level button on the map", n: [
      ['n', "Slave labour"],
      ['n', "A button on the map for choosing the population level"],
    ] },
    { v: '0.10.0', t: "Map population levels and the land cities use", n: [
      ['n', "Map population levels from a few tens of thousands to tens of billions, or your own; adding or removing cities keeps the total"],
      ['n', "A layer of the land cities use (fields on open land, fields on cleared forest, logged forest and mines in the mountains), toggled with the city land button"],
    ] },
    { v: '0.9.0', t: "State trade balance, anarchic lands and organisations", n: [
      ['n', "Click empty ground within a state in trade mode to see its exports, imports, trade balance, partners and trade by goods group"],
      ['n', "Anarchic lands, the sixth state system: a black market that sells to anyone, with dashed border lines"],
      ['n', "Organisations, a new tab in economy mode, with kinds, capital and branches in cities, raising output, value or well-being and lowering transport costs"],
      ['n', "Text size buttons: small, medium and large"],
      ['c', "New scales: one population unit is 1,000 people and one unit of value is 40,000 coins"],
      ['c', "The GDP tab sorts and folds, and borders draw beneath place names"],
    ] },
    { v: '0.8.0', t: "The web page on GitHub and online rooms", n: [
      ['n', "A web page on GitHub that opens in the browser at once with nothing to install"],
      ['n', "Shared editing rooms over the internet, joined with a Google account"],
      ['c', "The map library on the web is kept apart per account"],
    ] },
    { v: '0.7.0', t: "A new name, rooms the owner controls, and a compact screen", n: [
      ['c', "A new name, Bazaar Worldmaker (formerly Map Maker Engine)"],
      ['c', "A more compact screen: a taller map and a shorter menu"],
      ['n', "The menu background is two paintings slowly taking turns"],
      ['n', "The climate brush shows the hexes it will change before you drag"],
      ['n', "Description cards on the map drag and fold, and side panel cards fold"],
      ['c', "The map owner controls the shared room, and others do not see the owner's maps in their own library"],
    ] },
    { v: '0.6.0', t: "Seasonal climate", n: [
      ['n', "Seasonal climate"],
      ['c', "Fourteen open items from earlier releases closed"],
    ] },
    { v: '0.5.0', t: "A map screen that fits the window", n: [
      ['n', "A map screen that fits the window"],
    ] },
    { v: '0.4.0', t: "Nemessiah's lessons", n: [
      ['n', "Visual novel lessons with Nemessiah"],
      ['c', "The engine moves in as the Gresland map page"],
    ] },
    { v: '0.3.0', t: "Goods passed on by system, new groups and danger", n: [
      ['n', "Goods travel through cities by system: feudal goods pass the hub a community answers to, socialist goods pass the state's central city, and rivals trade through a capitalist state's market"],
      ['n', "Goods groups of your own, up to 24"],
      ['n', "The system judges the danger of trade lines by itself, from distance to cities, land no state holds, and hard terrain"],
    ] },
    { v: '0.2.1', t: "Climate per hex, undo, and routes around rivals", n: [
      ['n', "Edit height, rain and temperature hex by hex"],
      ['n', "Undo and redo for economy, border and climate edits"],
      ['n', "Trade lines go round rivals' land and waters"],
      ['c', "A typed population sets the tier a city works at, and transport costs follow the real distance per hex"],
    ] },
    { v: '0.2.0', t: "The first economy round", n: [
      ['n', "Edit goods, their abundance and where they appear"],
      ['n', "States, borders and five economic systems"],
      ['n', "Population per city, GDP and currency"],
    ] },
    { v: '0.1.1', t: "The first map engine", n: [
      ['n', "Make new maps in three sizes, from empty sea or random land"],
      ['n', "Buttons to place mountain ranges and rivers automatically"],
      ['n', "A map library in the browser, backed up to a file and imported back"],
      ['n', "Shared map editing rooms"],
    ] },
  ];

  // ---------------------------------------------------------------- the window
  // Any element with data-patches opens it (the value, when given, is a version to open at). It sits over the menu and over the
  // map alike. The browser keeps the newest version it has opened the notes on; every later one shows as unread, and while there
  // is one the page carries the class pfresh, which puts a dot on the buttons.
  const KIND = { n: "New", c: "Changed", f: "Fixed" }, SEEN = 'mme.patchSeen', P = MME.PATCHES, NEWEST = P[0].v;
  const cmp = (a, b) => { const x = String(a).split('.').map(Number), y = String(b).split('.').map(Number); for (let i = 0; i < 3; i++) { const d = (x[i] || 0) - (y[i] || 0); if (d) return d; } return 0; };
  const esc = s => String(s).replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
  const tf = (s, ...a) => String(s).replace(/@(\d)/g, (m, i) => a[i - 1] != null ? a[i - 1] : m);
  const ls = { get(k) { try { return localStorage.getItem(k); } catch (err) { return null; } }, set(k, v) { try { localStorage.setItem(k, v); } catch (err) { /* this visit only */ } } };
  // A browser that has used the page before (it holds any of the page's keys) and never opened the notes takes v0.51.0, the
  // release before the notes, as the last one read, so it is told about the notes themselves. A first visit has read them all.
  if (ls.get(SEEN) == null) {
    let used = false; try { for (let i = 0; i < localStorage.length; i++) if (/^mme[.-]/.test(localStorage.key(i) || '')) { used = true; break; } } catch (err) { /* no storage */ }
    ls.set(SEEN, used ? '0.51.0' : NEWEST);
  }
  const unread = () => { const s = ls.get(SEEN) || NEWEST; return P.filter(p => cmp(p.v, s) > 0); };
  const mark = () => document.documentElement.classList.toggle('pfresh', unread().length > 0);
  let veil = null, body = null, find = null, sub = null, fold = null, opener = null, fresh = new Set();
  function build() {
    veil = document.createElement('div'); veil.className = 'veil patchveil'; veil.hidden = true;
    veil.innerHTML = `<div class="sheet patchsheet" role="dialog" aria-modal="true" aria-labelledby="patchHead"><div class="patchtop"><h2 id="patchHead">Patch notes</h2><input type="search" id="patchFind" placeholder="Search the notes" aria-label="Search the patch notes" autocomplete="off" spellcheck="false"></div><p class="patchsub" id="patchSub"></p><div class="patchbody" id="patchBody" tabindex="0"></div><div class="foot"><button type="button" class="btn" id="patchFold">Expand all</button><button type="button" class="btn" id="patchClose">Close</button></div></div>`;
    document.body.appendChild(veil);
    body = veil.querySelector('#patchBody'); find = veil.querySelector('#patchFind'); sub = veil.querySelector('#patchSub'); fold = veil.querySelector('#patchFold');
    veil.addEventListener('click', e => { if (e.target === veil) close(); });
    veil.querySelector('#patchClose').onclick = close;
    fold.onclick = () => { const ds = [...body.querySelectorAll('details.pv:not([hidden])')], all = ds.every(d => d.open); for (const d of ds) d.open = !all; foldLabel(); };
    body.addEventListener('toggle', foldLabel, true);
    find.addEventListener('input', () => sift(find.value));
    // while the window is open the keys are its own: Esc closes it, and the map's keys (modes, layers, brushes) wait
    window.addEventListener('keydown', e => { if (!veil || veil.hidden) return; if (e.key === 'Escape') { e.preventDefault(); close(); } e.stopPropagation(); }, true);
  }
  function foldLabel() { if (!fold) return; const ds = [...body.querySelectorAll('details.pv:not([hidden])')]; fold.textContent = ds.length && ds.every(d => d.open) ? "Fold all" : "Expand all"; }
  const subLine = () => { sub.textContent = tf("This is v@1 · notes for @2 releases", NEWEST, P.length); };
  function render() {
    body.innerHTML = P.map((p, i) => `<details class="pv" data-v="${esc(p.v)}"${i === 0 || fresh.has(p.v) ? ' open' : ''}><summary><b>v${esc(p.v)}</b><span class="pt">${esc(p.t)}</span>${fresh.has(p.v) ? `<i class="punread">${esc("Unread")}</i>` : ''}</summary><ul>${p.n.map(([k, s]) => `<li><em class="pk ${k}">${esc(KIND[k] || '')}</em>${esc(s)}</li>`).join('')}</ul></details>`).join('');
    subLine(); foldLabel();
  }
  // the search: a version, a word of a title or a word of a note; a matching title keeps all its notes, otherwise only the
  // notes that hold the word show
  function sift(q) {
    q = String(q || '').trim().toLowerCase();
    if (!q) { render(); return; }
    let notes = 0, vers = 0;
    for (const d of body.querySelectorAll('details.pv')) {
      const p = P.find(x => x.v === d.dataset.v), head = ('v' + p.v + ' ' + p.t).toLowerCase().includes(q); let n = 0;
      for (const li of d.querySelectorAll('li')) { const on = head || li.textContent.toLowerCase().includes(q); li.hidden = !on; if (on) n++; }
      d.hidden = !n; d.open = n > 0; if (n) { vers++; notes += n; }
    }
    sub.textContent = vers ? tf("@1 notes in @2 releases", notes, vers) : "Nothing in the notes matches";
    foldLabel();
  }
  function close() { if (!veil || veil.hidden) return; veil.hidden = true; if (opener && opener.focus && document.contains(opener)) try { opener.focus(); } catch (err) { /* nothing to go back to */ } opener = null; }
  MME.patchesOpen = function (v) {
    if (!veil) build();
    opener = document.activeElement; fresh = new Set(unread().map(p => p.v));
    find.value = ''; render(); veil.hidden = false; body.scrollTop = 0;
    const at = v && body.querySelector(`details.pv[data-v="${String(v).replace(/[^0-9.]/g, '')}"]`);
    if (at) { at.open = true; at.scrollIntoView({ block: 'start' }); foldLabel(); }
    try { body.focus({ preventScroll: true }); } catch (err) { body.focus(); }
    ls.set(SEEN, NEWEST); mark();
  };
  MME.patchesClose = close;
  document.addEventListener('click', e => { const b = e.target.closest && e.target.closest('[data-patches]'); if (!b) return; e.preventDefault(); MME.patchesOpen(b.getAttribute('data-patches') || ''); });
  mark();
  // a link that ends with #patches opens the page with the notes up
  if (/^#patch/i.test(location.hash)) addEventListener('load', () => setTimeout(() => MME.patchesOpen(), 250));
})();
