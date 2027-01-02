[out:json][timeout:180];
// Every bus-like route relation and route master touching the Metro Cebu box.
// Cebu jeepneys are tagged route=bus (most with share_taxi=yes), so a tag filter alone cannot isolate them.
(
  relation["type"="route"]["route"~"^(jeepney|bus|share_taxi|minibus)$"](10.20,123.75,10.50,124.08);
  relation["type"="route_master"]["route_master"~"^(jeepney|bus|share_taxi|minibus)$"](10.20,123.75,10.50,124.08);
)->.all;
.all out meta;
// Members are only needed for city routes. Provincial coaches and city bus lines are left out to keep the file small;
// their relations above are kept so that the report can list them as rejected.
relation.all["type"="route"]["name"!~"Ceres|Chan Transit|MyBus|Bus Rapid"]->.city;
way(r.city);
out meta geom;
node(r.city);
out meta;
