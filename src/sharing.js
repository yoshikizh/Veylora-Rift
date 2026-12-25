// Only share a fresh route. Do not forward attribution, debug flags, tokens
// or fragments supplied by the referring site.
export function routeLink(href,id){
 const base=new URL(href)
 const query='?experience='+encodeURIComponent(id)
 const host=base.hostname.toLowerCase()
 if(!['http:','https:'].includes(base.protocol)||/^(?:localhost|127\.|0\.0\.0\.0|\[::1\])/.test(host)){
    return {url:query,notice:'wonderOffline'}
 }
 const lan=/^(?:10\.|192\.168\.|172\.(?:1[6-9]|2\d|3[01])\.|169\.254\.|\[f[cd]|\[fe[89ab])/.test(host)||host.endsWith('.local')
 return {url:base.origin+base.pathname+query,notice:lan?'wonderNetwork':''}
}

export async function shareRoute(url,title,copyOnly=false){
 if(!copyOnly&&navigator.share){
    try{
       const data={url,title}
       if(!navigator.canShare||navigator.canShare(data)){
          await navigator.share(data)
          return 'shared'
       }
    }catch(e){if(e.name==='AbortError')return 'cancelled'}
 }
 try{
    await navigator.clipboard.writeText(url)
    return 'copied'
 }catch{
    // Leave the text selectable on HTTP previews and restricted webviews.
    return 'manual'
 }
}
