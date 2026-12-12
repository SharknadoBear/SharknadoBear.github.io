# Three-city park inventory expansion — v0.11

Reviewed **1 December 2026**. This batch adds **62 public viewing destinations** in Seattle, Boston and Denver and enriches the existing Washington Park Arboretum entry. The atlas now contains **276 sites**, **1,119 mapped inventory records**, and the existing **294 dated bloom records**. This is a documentary inventory expansion, not a new physical tree census or a bloom forecast.

| City | New destinations | Existing destination enriched | Added mapped records | New held records |
|---|---:|---:|---:|---:|
| Seattle, Washington | 24 | 1 | 157 | 49 |
| Boston, Massachusetts | 20 | 0 | 103 | 18 |
| Denver, Colorado | 18 | 0 | 242 | 10 |
| Total | 62 | 1 | 502 | 77 |

All 54 previous held records are preserved, bringing the national research queue to **131**. No additional state is claimed: the prior catalogue already covered all 50 states and D.C. This batch spans the Pacific Northwest, Mountain West and New England; it does not exhaust the three cities or the United States.

## What appears on the map

Accepted destinations have pink markers. **New city parks** selects the 62 additions plus the enriched arboretum. Provider filters select Seattle, Boston or Denver; each site's **View this site's trees** control shows accepted inventory points and the corresponding municipal park outline. The December review panel provides the 77 new held records as a CSV. The earlier 28-candidate amber layer and Louisiana review remain available and retain their explicitly labeled scope.

Examples of larger accepted subsets include Denver City Park (65 records), Seattle Green Lake Park (40), Kobe Terrace (39), Denver Town Center Park (34), Berkeley Lake Park (33), William H. Whitsell Park (23), Boston Public Garden (20), and City of Takayama Park (19). These numbers count selected source records, not all cherries in a park. Named taxa include Yoshino/Akebono, Kwanzan, Sargent, Higan, Okame and other explicitly identified ornamental cherries. Single-tree destinations are labeled as such.

## Source discovery and bounded extraction

The first discovery pass also considered Madison, Pittsburgh and Portland. Madison's current city inventory uses TreeKeeper; Pittsburgh's WPRDC download explicitly warns that its tree data have not updated since 2020; Portland publishes park and street inventories from different survey periods. These remain leads for another expansion. They contributed no accepted records in this batch.

The three selected publishers expose public ArcGIS services with tree coordinates, taxon labels and park attribution:

- [Seattle Parks and Recreation Tree View](https://services.arcgis.com/ZOyb2t4B0UYuYNYH/arcgis/rest/services/SPR_Tree_View/FeatureServer/0): **207** records matching named ornamental-cherry taxa. The service distinguishes Existing, Removed and Snag and publishes an ownership domain. Generic `Prunus sp`, cherry laurel, plums and native/fruiting cherries were outside this ornamental subset.
- [Boston BPRD Trees](https://services.arcgis.com/sFnw0xNflSi8J0uh/arcgis/rest/services/BPRD_Trees/FeatureServer/0): **2,024** broad Prunus/cherry-name matches. The [publisher's item metadata](https://www.arcgis.com/home/item.html?id=2cf6541150884f4a92911b2932272a80) describes daily publication and both park and street trees. It defines the stable `id`, the park field and planting-season field, and warns that species categories can include empty or planned planting sites. The review excluded non-target taxa/empty sites and deferred street-tree records to a separate access study.
- [Denver Parks, Medians and Parkway Trees](https://services1.arcgis.com/zdB7qR0BtYrg0Xpl/arcgis/rest/services/ODC_PARK_TREEINVENTORY_P/FeatureServer/241): **536** named ornamental-cherry matches. The inventory includes privately maintained street trees and other settings; those are not accepted merely because the city publishes them.

Queries first saved all matching object IDs, then fetched records in bounded ID batches. Returned ID sets, record counts and transfer-limit flags were checked. **2,767 source records are accounted for once each** in `candidate-review.csv`:

| Decision | Records |
|---|---:|
| Accepted park inventory records | 502 |
| Held for further evidence | 77 |
| Street/non-park records outside this batch | 1,630 |
| Non-target taxa or empty/planting sites | 555 |
| Explicitly dead trees or snag | 3 |

The 555 taxon/site exclusions include plums, other Prunus groups, Cornelian cherry (*Cornus mas*, not a true cherry) and empty sites. They are outside this batch, not claims of no viewing value. The 1,630 street/non-park records are an unreviewed expansion pool, not additions to the held-park queue.

## Public viewing access

Each accepted point lies inside a polygon whose park name matches the tree's attributed park or a documented alias. A public visitor source is also required. Coordinate containment is calculated on WGS84 rings with holes respected. No buffer is used to push a point across a boundary. Public park access is documented; current tree survival and an unobstructed sight line from every path have not been checked in the field.

**Seattle:** The [municipal park boundary service](https://services.arcgis.com/ZOyb2t4B0UYuYNYH/ArcGIS/rest/services/Park_Boundaries/FeatureServer/1) is paired with the individual operator park pages linked from [All Parks](https://www.seattle.gov/parks/allparks). Accepted records must be `Existing` and owned by Parks and Recreation. These conditions admit 157 records. The single snag is excluded; missing status/ownership, nonmatching boundaries and roadway/centerstrip cases remain held.

The visitor pages matter beyond ownership. [Albert Davis Park](https://www.seattle.gov/parks/parks/albert-davis-park) announces closure from mid-December 2026 for community-center construction, so its candidate remains held. [Magnuson Park](https://www.seattle.gov/parks/parks/magnuson-park) lists entrance detours and projects, which are carried into its visiting notes. Hiawatha and Froula project notices are also retained. [Kobe Terrace](https://www.seattle.gov/parks/parks/kobe-terrace) documents the public hillclimb and Mt. Fuji cherries; this venue-level cultivar statement is not assigned to every individual inventory record. Visitors should use public paths rather than individual community-garden plots.

**Boston:** The [municipal accessible-park layer](https://services.arcgis.com/sFnw0xNflSi8J0uh/arcgis/rest/services/BPRD_Accessible_Park_Details_Augmented/FeatureServer/0) supplies matching park polygons, addresses and surveyed visitor features. The [city's explanatory guide](https://www.boston.gov/departments/disabilities-commission/accessible-and-sensory-friendly-features-boston-parks) explains that the survey is incomplete. Its `status` is survey/project status: “Done” means the accessibility inventory is completed, not proof of a recent tree inspection. This batch requires a documented visitor feature and excludes active-project cases. It does not assert that every cherry has a wheelchair-accessible approach.

School and cemetery records need their own access review. Paula Titus records without surveyed visitor features remain held, along with boundary or park-name conflicts. One source record attributed to Prescott Square falls in Putnam Square; it is held rather than silently relabeled or admitted to Prescott. Public Garden, Boston Common and the Esplanade are separate destinations, despite their proximity.

**Denver:** The [city parkland layer](https://services1.arcgis.com/zdB7qR0BtYrg0Xpl/arcgis/rest/services/ODC_PARK_PARKLAND_A/FeatureServer/87) provides the named park, park type, address and visitor facilities. These are combined with [Denver's park visitor rules](https://www.denvergov.org/Government/Agencies-Departments-Offices/Agencies-Departments-Offices-Directory/Parks-Recreation/Urban-Parks-Trails/Park-Rules-Policies). Accepted trees must be coded `Park`, have a non-dead interpreted condition, and lie inside the corresponding public park polygon. Urban park hours are currently given as 5 a.m.–11 p.m.; posted restrictions still govern particular areas.

Two records named for Harvard Gulch Golf Course remain held even though their site designation says Park. Two park records are explicitly dead and are excluded. Six boundary/name mismatches and two uninterpretable condition records remain held. City Park's accepted subset is along the southern park area; zoo and museum admission are separate.

## Duplicate reconciliation

The catalogue unit is a destination. The 502 accepted records are grouped into **63 canonical destinations**, comprising 62 additions and one existing venue. The Washington Park Arboretum record is merged with `wa-washington-arboretum`, preserving that site ID, its prior coordinates and Azalea Way evidence. The display name now clarifies the wider arboretum scope. [UW visitor information](https://botanicgardens.uw.edu/washington-park-arboretum/visit/) documents public access; one SPR record does not become a count of the arboretum's full cherry collection.

Historical park names are retained as aliases. Denver's “Unnamed 42nd & Lisbon Park” is reconciled to William H. Whitsell Park using its containing city polygon and the [city's naming legislation](https://denver.legistar.com/LegislationDetail.aspx?G=928A1C29-26D7-4A5D-8DD4-947A533B1CC6&GUID=967BD94F-E2C4-4367-9523-AFF51089B28C&ID=6166796&Options=&Search=). Boston's Hannon, Loesch, Healy and other park aliases are reconciled with the municipal access layer.

All source tree IDs are unique. **100 pairs are less than five metres apart**: 58 Denver, 29 Seattle, 13 Boston. None has identical coordinates, and no pair is a confirmed physical duplicate. Different agency IDs are retained and flagged; counts are therefore **inventory records**, with possible physical duplication unresolved. Seventeen nearby destination pairs were checked and kept separate because their named parks/gardens and boundaries differ. No proximity-only tree deletion or destination merge was performed.

## Dates, taxonomic uncertainty and bloom history

Denver's accepted `INVENTORY_DATE` values range from **23 May 2014 to 5 December 2023**. Seattle's creation/edit timestamps are preserved as database dates; Boston supplies planting seasons for some records but no individual inspection date. A December 2026 retrieval or daily publication is not a December 2026 observation. Unknown dates remain unknown.

Common and botanical labels are retained exactly, including Seattle's `yedeoensis` spelling in some Akebono records. No cultivar is inferred from proximity, a park-wide description or a species-only field. Canonical taxonomic normalization remains a separate step before phenology modelling. No bloom observations, peak dates or forecasts are derived from these tree inventories; all prior 294 dated observations and three bloom intervals are preserved.

## Reproduction and verification

The previous state is saved in `versions/v0.10-baseline.zip`. Archived responses and request URLs/parameters live in `data/inventory/national-v0.11/raw/` and `pages/`; the source manifest records retrieval timestamps and SHA-256 hashes for 129 entries. Query snapshots are immutable inputs to offline curation. An initial overlong Denver ID request returned 404 and was recovered with 100-ID batches. A guessed Seattle arboretum page returned 404; the archived UW operator visit page supplies access instead. Third-party ArcGIS copies found during discovery were not used to certify park access.

Run from the atlas folder:

```powershell
python scripts/curate_v11.py
python scripts/build_catalog.py
python scripts/check_v11.py
node scripts/check_map.cjs
```

The data checks independently recompute park containment with a winding-number method, reconcile source IDs and coordinates, enforce status/access rules, verify archive hashes, and preserve previous site/tree/bloom records except the documented arboretum enrichment. Browser checks cover the new city filters, alias search, individual-tree view, held-record download, prior review panels, offline rendering, keyboard selection, mobile width and JavaScript errors. Results are saved under `qa/`.

Useful next work is a sidewalk-based review of the unreviewed street records, clarification of the 77 new holds, and additional primary inventories in other cities. New data collection should preserve this version and keep field-observation dates separate from database refresh dates.
