// The id serves as a stable deep link, a module name and a local progress key.
export const chapters=[
 ['homecoming','cvHome','cvHomeSub'],
 ['moonbase','cvMoon','cvMoonSub'],
 ['earthfuture','cvPlanet','cvPlanetSub'],
 ['dyson','cvDyson','cvDysonSub'],
 ['interstellar','cvStars','cvStarsSub']
]
export const chapterIndex=id=>chapters.findIndex(([code])=>code===id)
