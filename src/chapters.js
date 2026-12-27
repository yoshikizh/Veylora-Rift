// The id serves as a stable deep link, a module name and a local progress key.
export const chapters=[
 ['homecoming','cvHome','cvHomeSub'],
 ['moonbase','cvMoon','cvMoonSub'],
 ['earthfuture','cvPlanet','cvPlanetSub'],
 ['dyson','cvDyson','cvDysonSub'],
 ['interstellar','cvStars','cvStarsSub'],
 ['higher','cvHigher','cvHigherSub'],
 ['carrier','cvCarrier','cvCarrierSub'],
 ['skyport','cvHarbor','cvHarborSub'],
 ['depths','cvDepths','cvDepthsSub'],
 ['evolution','cvEvolution','cvEvolutionSub'],
 ['eras','cvEras','cvErasSub'],
 ['origin','cvOrigin','cvOriginSub']
]
export const chapterIndex=id=>chapters.findIndex(([code])=>code===id)
