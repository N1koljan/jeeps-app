## Cross-check with other projects

Checked on 2026-12-26 for comparison only. Nothing was copied from them.

**[waypointr](https://github.com/Mr-cmd-pip/waypointr)** builds from OpenStreetMap too, so its agreement is not independent proof.
- It has the same 45 of our 53 codes, and none of the 8 legacy ones.
- It uses the same relation pairs for the two directions, and also has one direction only for 04H, 04I, 23D and MI-03A. For 04H and 04I we now use the return trips that OSM codes 04D.
- It names outbound and inbound the other way round for many routes. That is only a label.
- It also reads 02B, 03B and 10G as two opposite directions, although their OSM from/to tags are identical.
- It treats 12D and 12I as one direction. We rebuilt two.

**[lugar-ph-routes](https://github.com/lugarph/lugar-ph-routes)** has one line per code. 28 of its Cebu lines are from OSM, the rest from archived 2017 government (DOTC) data, which is independent of OSM.
- It confirms that codes 08F, 13H, 14D and 62B existed in 2017. That data could later help fill those routes, after a check of its age and licence.
- It does not have 04B, 04H, 04M, 20A, 21A, 22A, 22D, 22I, 23, 23D or any MI code.
- It also found the OSM relations for 04I, 12D, 12G, 12I, 12L, 17B, 17C and 17D old, one-way or broken, and used the 2017 lines instead.

Our rebuilt paths against those 2017 lines (share of our path points over 100 m away):

| Code | Outbound | Inbound | Reading |
| --- | --- | --- | --- |
| 12D | 0% | 6% | agrees |
| 17B | 6% | 6% | agrees |
| 17C | 5% | 5% | agrees |
| 17D | 11% | 6% | mostly agrees |
| 12I | 18% | 5% | mostly agrees |
| 12G | 33% | 7% | outbound disagrees in places |
| 12L | 75% | 0% | **disagrees**: 2017 uses Escario both ways, OSM goes to Ayala by V. Rama and General Maxilom. Our old stop list fits OSM |

## Route 23- or 23

Our list has the code `23-`. OSM has a jeepney relation with code `23` ([3172364](https://www.openstreetmap.org/relation/3172364)), and no `23-`. It runs from Parkmall to Punta Engaño in Mactan. Our old stop list starts at Parkmall and ends in Punta Engaño, in the same order. So `23-` is very likely a typing mistake for `23`, and the OSM data is used for it. V5 expects V4 to have renamed the code.
