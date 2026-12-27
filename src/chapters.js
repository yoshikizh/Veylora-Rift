// The id serves as a stable deep link, a module name and a local progress key.
export const chapters=[
 ['homecoming','cvHome','cvHomeSub']
]
export const chapterIndex=id=>chapters.findIndex(([code])=>code===id)
