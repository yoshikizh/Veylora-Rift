// Asset order after Earth. Keep it stable between the offline bundle and the web manifest.
export const mapFiles=[
 'mercury','venus','venusground','mars','jupiter','saturn','uranus','neptune','saturnopal','uranusopal','neptuneopal',
 'moon','phobos','deimos','io','europa','ganymede','callisto','mimas','enceladus',
 'tethys','dione','rhea','iapetus','titan',
 'miranda','ariel','umbriel','titania','oberon','triton','proteus',
 'galileo','rings',
 'pandora','prometheus','janus','epimetheus','hyperion','phoebe'
]

// A disk or a partially lit hemisphere is not a global map. These ellipses
// are normalized source windows, measured from the top left of each photograph.
// The shaded limb is feathered into a geological analogue in the renderer.
const windows={
 Deimos:['deimos',.233,.45,.165,.295],
 Miranda:['miranda',.347,.496,.386,.331],Ariel:['ariel',.433,.325,.403,.54],
 Umbriel:['umbriel',.475,.44,.19,.267],Titania:['titania',.464,.497,.258,.277],
 Oberon:['oberon',.432,.49,.243,.277],Proteus:['proteus',.503,.501,.249,.357],
 Amalthea:['galileo',.572,.47,.154,.319],Thebe:['galileo',.188,.51,.097,.186],Metis:['galileo',.889,.493,.048,.098],
 Atlas:['rings',.466,.215,.262,.141],Daphnis:['rings',.499,.512,.065,.022],Pan:['rings',.485,.795,.24,.139],
 Prometheus:['prometheus',.56,.487,.256,.277],Pandora:['pandora',.476,.565,.41,.258],
 Janus:['janus',.551,.448,.208,.209],Epimetheus:['epimetheus',.521,.468,.092,.078],
 Hyperion:['hyperion',.49,.488,.265,.362]
}
export function imageFor(name){
 const file=name.toLowerCase()
 if(windows[name])return {source:'diskPhoto',file:windows[name][0],crop:windows[name].slice(1)}
 // The Phoebe cartographic plate has a coordinate frame outside the image.
 if(name==='Phoebe')return {source:'moonMosaic',file,crop:[.5,.504,.406,.354]}
 if(mapFiles.includes(file))return {source:'moonMosaic',file}
 return {source:'analogue',file:null}
}
