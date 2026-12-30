import type { Case } from './matrix'
export const roomCases: Case[]=[]
for(const roomScene of ['warm-modern','wood-minimal','quiet-bedroom'])
 for(const roomArtworkSize of ['small','medium','large'])
  for(const roomFrameStyle of ['black','white','natural','frameless'])
   for(let orientation=0;orientation<4;orientation++)
    roomCases.push({id:`room-${roomScene}-${roomArtworkSize}-${roomFrameStyle}-${orientation}`,keys:['roomScene','roomArtworkSize','roomFrameStyle','filmStripGalleryId'],patch:{roomScene,roomArtworkSize,roomFrameStyle,filmStripGalleryId:`qa-${orientation}`}})
